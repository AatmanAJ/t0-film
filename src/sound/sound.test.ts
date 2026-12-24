import assert from "node:assert/strict";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { FPS, FRAMES } from "../film.ts";
import { decibels, decode, FILM_SAMPLES, RATE, SAMPLES_PER_FRAME, silence, writeWav, type Clip } from "./clip.ts";
import { attack, limit, loudness, peak, pump, repitch, ride, room, sweep, widen } from "./dsp.ts";
import { EFFECTS } from "./effects.ts";
import { INSTRUMENTS } from "./instruments.ts";
import { RECORDINGS } from "./recordings.ts";
import { midi, read } from "./sampler.ts";
import { BEAT, SCORE, STEPS_PER_BEAT } from "./score.ts";

const tone = (hz: number, amplitude: number, seconds: number): Clip => {
  const clip = silence(seconds * RATE);
  for (let i = 0; i < clip.left.length; i++) {
    clip.left[i] = clip.right[i] = amplitude * Math.sin((2 * Math.PI * hz * i) / RATE);
  }
  return clip;
};

test("a picture frame is a whole number of samples", () => {
  assert.equal(SAMPLES_PER_FRAME, 1920);
  assert.equal(FILM_SAMPLES, 2_526_720);
});

test("a clip survives being written and read back", () => {
  const folder = mkdtempSync(join(tmpdir(), "t0-film-"));
  try {
    const clip = tone(440, 0.5, 0.1);
    clip.right.fill(-1);
    writeWav(join(folder, "tone.wav"), clip);
    const back = decode(join(folder, "tone.wav"));
    assert.equal(back.left.length, clip.left.length);
    for (let i = 0; i < clip.left.length; i++) {
      assert.ok(Math.abs(back.left[i] - clip.left[i]) < 1e-6 && Math.abs(back.right[i] - clip.right[i]) < 1e-6, `sample ${i}`);
    }
  } finally {
    rmSync(folder, { recursive: true });
  }
});

test("the loudness meter reads the BS.1770 reference tone", () => {
  assert.ok(Math.abs(loudness(tone(997, decibels(-20), 3)) - -20) < 0.1);
});

test("the limiter holds its ceiling", () => {
  const clip = tone(220, 1.6, 1);
  limit(clip, decibels(-2));
  assert.ok(peak(clip) <= decibels(-2) * 1.0001);
});

test("repitching up an octave halves the length", () => {
  assert.ok(Math.abs(repitch(tone(440, 0.5, 1), 12).left.length - RATE / 2) <= 1);
});

test("a slide of an octave plays at a speed in between", () => {
  const slid = repitch(tone(440, 0.5, 1), 0, 12);
  assert.ok(slid.left.length > RATE / 2 && slid.left.length < RATE);
});

test("the kick pushes a held chord down and lets it back up", () => {
  const clip = tone(220, 0.5, 1);
  const before = clip.left.slice();
  pump(clip, [0.25], 6, 0.2);
  const level = (from: number, to: number) => {
    let [a, b] = [0, 0];
    for (let i = from * RATE; i < to * RATE; i++) {
      a += clip.left[i] ** 2;
      b += before[i] ** 2;
    }
    return 10 * Math.log10(a / b);
  };
  assert.ok(Math.abs(level(0, 0.2)) < 0.01 && level(0.25, 0.27) < -5 && Math.abs(level(0.5, 1)) < 0.01);
});

test("faders and filters ride along straight lines", () => {
  const clip = tone(100, 0.5, 2);
  ride(clip, [[0, 0], [1, -20]]);
  assert.ok(Math.abs(peak({ left: clip.left.slice(1.5 * RATE), right: clip.right.slice(1.5 * RATE) }) - 0.05) < 1e-3);
  const bright = tone(5000, 0.5, 1);
  sweep(bright, [[0, 20_000], [0.5, 200]]);
  assert.ok(peak({ left: bright.left.slice(0.6 * RATE), right: bright.right.slice(0.6 * RATE) }) < 0.005);
});

test("the chorus sets the two sides apart", () => {
  const clip = tone(330, 0.25, 1);
  widen(clip, 0.7);
  const apart = clip.left.reduce((most, v, i) => Math.max(most, Math.abs(v - clip.right[i])), 0);
  assert.ok(apart > 0.2, `${apart}`);
});

test("the room dies away", () => {
  const clap = silence(2 * RATE);
  clap.left[0] = clap.right[0] = 1;
  const tail = room(clap, 0.8);
  assert.ok(peak(tail) > 0.05);
  assert.ok(peak({ left: tail.left.slice(RATE), right: tail.right.slice(RATE) }) < peak(tail) / 1000);
});

test("the attack is the transient, not the start of the file", () => {
  const clip = silence(RATE);
  clip.right[1200] = 0.5;
  assert.equal(attack(clip), 1200);
});

test("every cue is inside the film and points at a file in the repository", () => {
  for (const { sound, frame } of EFFECTS) assert.ok(frame >= 0 && frame < FRAMES, `${sound} at ${frame}`);
  for (const { file } of Object.values(RECORDINGS)) assert.ok(existsSync(`audio/effects/${file}`), file);
});

test("the notation reads the way score.ts describes it", () => {
  assert.equal(midi("fs1"), 30);
  assert.equal(midi("a4"), 69);
  assert.throws(() => midi("h2"));
  assert.deepEqual(read({ instrument: "pluck", line: "d4 = . gs3+ds4' e4," }), [
    { step: 0, steps: 2, pitch: 62, accent: 0 },
    { step: 3, steps: 1, pitch: 56, accent: 2.5 },
    { step: 3, steps: 1, pitch: 63, accent: 2.5 },
    { step: 4, steps: 1, pitch: 64, accent: -4 },
  ]);
  assert.deepEqual(read({ instrument: "kick", line: "X..x o" }).map(({ step, accent }) => [step, accent]), [[0, 3], [3, 0], [4, -6]]);
});

test("every instrument's recordings are in the repository", () => {
  for (const [name, { notes, strokes = 0 }] of Object.entries(INSTRUMENTS)) {
    const files = notes ?? Array.from({ length: strokes }, (_, i) => String(i + 1));
    assert.ok(files.length > 0, name);
    for (const file of files) assert.ok(existsSync(`audio/instruments/${name}/${file}.ogg`), `${name}/${file}`);
  }
});

test("the score stays inside the film, and close to a recorded note", () => {
  for (const { instrument, beat, line } of SCORE) {
    const roots = INSTRUMENTS[instrument].notes?.map(midi);
    const events = read({ instrument, line });
    assert.ok(events.length > 0, `${instrument} at beat ${beat} plays nothing`);
    for (const { step, pitch } of events) {
      const at = beat + step / STEPS_PER_BEAT;
      assert.ok(beat >= 0 && at * BEAT < FRAMES / FPS, `${instrument} at beat ${at}`);
      if (pitch === undefined || !roots) continue;
      const shift = Math.min(...roots.map((root) => Math.abs(root - pitch)));
      assert.ok(shift <= 4, `${instrument} at beat ${at} is ${shift} semitones from the nearest recording`);
    }
  }
});
