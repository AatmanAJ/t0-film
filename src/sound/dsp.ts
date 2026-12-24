/** The little signal processing a mix needs. Nothing here makes sound; it only shapes recordings. */
import { channels, decibels, RATE, silence, type Clip } from "./clip.ts";

type Coefficients = readonly [b0: number, b1: number, b2: number, a1: number, a2: number];

function biquad(clip: Clip, [b0, b1, b2, a1, a2]: Coefficients): void {
  for (const x of channels(clip)) {
    let x1 = 0;
    let x2 = 0;
    let y1 = 0;
    let y2 = 0;
    for (let i = 0; i < x.length; i++) {
      const input = x[i];
      const output = b0 * input + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
      x2 = x1;
      x1 = input;
      y2 = y1;
      y1 = output;
      x[i] = output;
    }
  }
}

/** Second-order Butterworth filters (Robert Bristow-Johnson's cookbook). */
export function highpass(clip: Clip, hz: number): void {
  const { cos, alpha } = pole(hz);
  biquad(clip, normalise((1 + cos) / 2, -(1 + cos), (1 + cos) / 2, 1 + alpha, -2 * cos, 1 - alpha));
}

export function lowpass(clip: Clip, hz: number): void {
  const { cos, alpha } = pole(hz);
  biquad(clip, normalise((1 - cos) / 2, 1 - cos, (1 - cos) / 2, 1 + alpha, -2 * cos, 1 - alpha));
}

const pole = (hz: number) => {
  const w = (2 * Math.PI * hz) / RATE;
  return { cos: Math.cos(w), alpha: Math.sin(w) / Math.SQRT2 };
};

const normalise = (b0: number, b1: number, b2: number, a0: number, a1: number, a2: number): Coefficients => [
  b0 / a0,
  b1 / a0,
  b2 / a0,
  a1 / a0,
  a2 / a0,
];

/** Varispeed, like tape: pitch and length change together. With `to`, the pitch slides there from `semitones`. */
export function repitch(clip: Clip, semitones: number, to = semitones): Clip {
  if (semitones === 0 && to === 0) return clip;
  const last = clip.left.length - 1;
  const places: number[] = [];
  for (let at = 0; at < last; at += 2 ** ((semitones + ((to - semitones) * at) / last) / 12)) places.push(at);
  const out = silence(places.length);
  for (const [c, x] of channels(clip).entries()) {
    const y = channels(out)[c];
    for (const [i, at] of places.entries()) {
      const k = Math.floor(at);
      y[i] = x[k] + (x[k + 1] - x[k]) * (at - k);
    }
  }
  return out;
}

/** Raised-cosine fades at both ends, in seconds. */
export function fade(clip: Clip, into: number, out: number): void {
  const head = Math.min(clip.left.length, Math.round(into * RATE));
  const tail = Math.min(clip.left.length, Math.round(out * RATE));
  for (const x of channels(clip)) {
    for (let i = 0; i < head; i++) x[i] *= 0.5 - 0.5 * Math.cos((Math.PI * i) / head);
    for (let i = 0; i < tail; i++) x[x.length - 1 - i] *= 0.5 - 0.5 * Math.cos((Math.PI * i) / tail);
  }
}

export const peak = (clip: Clip): number =>
  channels(clip).reduce((most, x) => x.reduce((m, v) => Math.max(m, Math.abs(v)), most), 0);

export function scale(clip: Clip, gain: number): void {
  for (const x of channels(clip)) for (let i = 0; i < x.length; i++) x[i] *= gain;
}

/** Index of the transient: the first sample within 20 dB of the peak. This is what lands on the frame. */
export function attack(clip: Clip): number {
  const threshold = peak(clip) * decibels(-20);
  return clip.left.findIndex((v, i) => Math.abs(v) >= threshold || Math.abs(clip.right[i]) >= threshold);
}

/** Index of the loudest 10 ms: where a swish passes the listener. */
export function swell(clip: Clip): number {
  const window = 0.01 * RATE;
  let best = 0;
  let loudest = 0;
  let energy = 0;
  for (let i = 0; i < clip.left.length; i++) {
    energy += clip.left[i] ** 2 + clip.right[i] ** 2;
    if (i >= window) energy -= clip.left[i - window] ** 2 + clip.right[i - window] ** 2;
    if (energy > loudest) {
      loudest = energy;
      best = i - window / 2;
    }
  }
  return Math.max(0, best);
}

/** Adds `clip` into `bus`, starting at sample `at`. `pan` runs from -1 (left) to 1 (right). */
export function mix(bus: Clip, clip: Clip, at: number, gain = 1, pan = 0): void {
  const gains = [gain * Math.min(1, 1 - pan), gain * Math.min(1, 1 + pan)];
  for (const [c, x] of channels(clip).entries()) {
    const y = channels(bus)[c];
    const last = Math.min(x.length, y.length - at);
    for (let i = Math.max(0, -at); i < last; i++) y[at + i] += x[i] * gains[c];
  }
}

/** A knob or a fader over the film: straight lines between the points, the end values outside them. */
export type Ride = readonly (readonly [seconds: number, value: number])[];

/** Reads a ride at times that only move forward. */
function follow(points: Ride): (seconds: number) => number {
  let k = 0;
  return (t) => {
    while (k < points.length - 2 && t >= points[k + 1][0]) k++;
    const [t0, v0] = points[k];
    const [t1, v1] = points[Math.min(k + 1, points.length - 1)];
    return t1 > t0 ? v0 + (v1 - v0) * Math.min(1, Math.max(0, (t - t0) / (t1 - t0))) : v1;
  };
}

/** Multiplies both channels by a gain that depends on the time in seconds. */
function shape(clip: Clip, gain: (seconds: number) => number): void {
  for (let i = 0; i < clip.left.length; i++) {
    const g = gain(i / RATE);
    clip.left[i] *= g;
    clip.right[i] *= g;
  }
}

/** A fader move, in decibels. */
export function ride(clip: Clip, points: Ride): void {
  const level = follow(points);
  shape(clip, (t) => decibels(level(t)));
}

/** A low-pass whose cutoff is turned by hand, in hertz: Andrew Simper's state-variable filter. */
export function sweep(clip: Clip, points: Ride): void {
  const STRIDE = 32;
  const cutoff = follow(points.map(([t, hz]) => [t, Math.log2(hz)]));
  const cuts = Array.from({ length: Math.ceil(clip.left.length / STRIDE) }, (_, k) => 2 ** cutoff((k * STRIDE) / RATE));
  for (const x of channels(clip)) {
    let band = 0;
    let low = 0;
    for (const [k, hz] of cuts.entries()) {
      const g = Math.tan((Math.PI * hz) / RATE);
      const a1 = 1 / (1 + g * (g + Math.SQRT2));
      const end = Math.min(x.length, (k + 1) * STRIDE);
      for (let i = k * STRIDE; i < end; i++) {
        const input = x[i] - low;
        const v1 = a1 * band + g * a1 * input;
        const v2 = low + g * v1;
        band = 2 * v1 - band;
        low = 2 * v2 - low;
        x[i] = v2;
      }
    }
  }
}

/** The breathing of a dance record: `depth` dB down on every hit, back up within `recovery` seconds. */
export function pump(clip: Clip, hits: readonly number[], depth: number, recovery: number): void {
  const LEAD = 0.004;
  let next = 0;
  let last = -Infinity;
  shape(clip, (t) => {
    while (next < hits.length && t >= hits[next] - LEAD) last = hits[next++] - LEAD;
    const since = t - last;
    const down = Math.min(1, since / LEAD) * (0.5 + 0.5 * Math.cos(Math.PI * Math.min(1, since / recovery)));
    return decibels(-depth * down);
  });
}

/** Tape: `drive` dB into a soft curve that rounds off peaks and adds a little warmth. Quiet passages stay as they are. */
export function saturate(clip: Clip, drive: number): void {
  const gain = decibels(drive);
  for (const x of channels(clip)) for (let i = 0; i < x.length; i++) x[i] = Math.tanh(x[i] * gain) / gain;
}

/** An ensemble chorus: two slowly drifting copies, one for each side, turn a mono recording into a wide one. */
export function widen(clip: Clip, amount: number): void {
  const [DELAY, DRIFT, SPEED] = [0.0085, 0.0022, 0.43];
  const mono = clip.left.map((v, i) => (v + clip.right[i]) / 2);
  for (const [c, x] of channels(clip).entries()) {
    const side = c === 0 ? 1 : -1;
    for (let i = 0; i < x.length; i++) {
      const at = i - (DELAY + side * DRIFT * Math.sin((2 * Math.PI * SPEED * i) / RATE)) * RATE;
      const k = Math.floor(at);
      const copy = k < 0 ? 0 : mono[k] + (mono[k + 1] - mono[k]) * (at - k);
      x[i] += side * amount * copy;
    }
  }
}

/** The reflections of a room, without the sound that caused them: a feedback network of eight delays. */
export function room(clip: Clip, seconds: number, damping = 0.35): Clip {
  const LENGTHS = [1423, 1699, 1987, 2239, 2557, 2851, 3137, 3463];
  const lines = LENGTHS.map((n) => new Float32Array(n));
  const decay = LENGTHS.map((n) => 10 ** ((-3 * n) / (seconds * RATE)));
  const dull = new Float32Array(LENGTHS.length);
  const out = silence(clip.left.length);
  for (let i = 0; i < clip.left.length; i++) {
    let sum = 0;
    for (let l = 0; l < lines.length; l++) {
      const heard = lines[l][i % LENGTHS[l]];
      dull[l] = heard + (dull[l] - heard) * damping;
      sum += dull[l];
      if (l % 2 === 0) out.left[i] += l % 4 === 0 ? dull[l] : -dull[l];
      else out.right[i] += l % 4 === 1 ? dull[l] : -dull[l];
    }
    for (let l = 0; l < lines.length; l++) {
      const input = l % 2 === 0 ? clip.left[i] : clip.right[i];
      lines[l][i % LENGTHS[l]] = input + (dull[l] - (2 * sum) / lines.length) * decay[l];
    }
  }
  scale(out, 1 / Math.sqrt(lines.length));
  return out;
}

/** Integrated loudness in LUFS (ITU-R BS.1770-4: K-weighting, 400 ms blocks, two gates). */
export function loudness(clip: Clip): number {
  const weighted: Clip = { left: clip.left.slice(), right: clip.right.slice() };
  biquad(weighted, [1.53512485958697, -2.69169618940638, 1.19839281085285, -1.69065929318241, 0.73248077421585]);
  biquad(weighted, [1, -2, 1, -1.99004745483398, 0.99007225036621]);
  const block = 0.4 * RATE;
  const hop = block / 4;
  const powers: number[] = [];
  for (let start = 0; start + block <= clip.left.length; start += hop) {
    let sum = 0;
    for (const x of channels(weighted)) for (let i = start; i < start + block; i++) sum += x[i] * x[i];
    powers.push(sum / block);
  }
  const lufs = (power: number) => -0.691 + 10 * Math.log10(power);
  const mean = (values: readonly number[]) => values.reduce((a, b) => a + b, 0) / values.length;
  const audible = powers.filter((p) => lufs(p) > -70);
  const gate = lufs(mean(audible)) - 10;
  return lufs(mean(audible.filter((p) => lufs(p) > gate)));
}

/** A look-ahead limiter: the gain is already down when the peak arrives, then recovers over `release`. */
export function limit(clip: Clip, ceiling: number, lookahead = 0.004, release = 0.09): void {
  const ahead = Math.round(lookahead * RATE);
  const n = clip.left.length;
  const needed = new Float32Array(n + ahead).fill(1);
  for (let i = 0; i < n; i++) {
    const v = Math.max(Math.abs(clip.left[i]), Math.abs(clip.right[i]));
    if (v > ceiling) needed[i] = ceiling / v;
  }
  // The lowest gain needed within the look-ahead window, then a moving average of the same length to round the corners.
  const window: number[] = [];
  const held = new Float32Array(n + ahead);
  const recover = Math.exp(-1 / (release * RATE));
  let gain = 1;
  for (let i = n + ahead - 1; i >= 0; i--) {
    while (window.length > 0 && needed[window[window.length - 1]] >= needed[i]) window.pop();
    window.push(i);
    if (window[0] >= i + ahead) window.shift();
    held[i] = needed[window[0]];
  }
  for (let i = 0; i < held.length; i++) {
    gain = Math.min(held[i], 1 - (1 - gain) * recover);
    held[i] = gain;
  }
  let sum = ahead * held[0];
  const history = new Float32Array(ahead).fill(held[0]);
  for (let i = 0; i < n; i++) {
    sum += held[i] - history[i % ahead];
    history[i % ahead] = held[i];
    clip.left[i] *= sum / ahead;
    clip.right[i] *= sum / ahead;
  }
}
