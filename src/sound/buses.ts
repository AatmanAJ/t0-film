/** The two stems, effects and music, each rendered onto its own film-length clip. */
import { decibels, decode, excerpt, FILM_SAMPLES, RATE, SAMPLES_PER_FRAME, silence, type Clip } from "./clip.ts";
import { attack, fade, highpass, lowpass, mix, peak, repitch, ride, swell } from "./dsp.ts";
import { EFFECTS, EFFECTS_FADER, type Effect } from "./effects.ts";
import { RECORDINGS, type Recording } from "./recordings.ts";
import { perform } from "./sampler.ts";
import { MUSIC_FADER } from "./score.ts";

/** When the reflection of a wet sound comes back, on the left and on the right. */
const REFLECTION_SECONDS = [0.067, 0.091] as const;

const recordings = new Map<string, Clip>();

function recording({ file, highpass: low, lowpass: high }: Recording): Clip {
  let clip = recordings.get(file);
  if (!clip) {
    clip = decode(`audio/effects/${file}`);
    if (low) highpass(clip, low);
    if (high) lowpass(clip, high);
    recordings.set(file, clip);
  }
  return clip;
}

function take({ sound, take: index = 0, length = 1, pitch = 0, glide = 0 }: Effect): Clip {
  const source: Recording = RECORDINGS[sound];
  const from = (index % source.takes) * RATE;
  const clip = excerpt(recording(source), from, from + Math.round(length * RATE));
  if (length < 1) fade(clip, 0, length / 3);
  return repitch(clip, pitch, pitch + glide);
}

export function effectsBus(): Clip {
  const bus = silence(FILM_SAMPLES);
  for (const effect of EFFECTS) {
    const { align, space }: Recording = RECORDINGS[effect.sound];
    const { frame, level, pan = 0 } = effect;
    const clip = take(effect);
    const at = Math.round(frame * SAMPLES_PER_FRAME) - (align === "swell" ? swell(clip) : attack(clip));
    const gain = decibels(level) / peak(clip);
    mix(bus, clip, at, gain, pan);
    if (space === undefined) continue;
    for (const [side, seconds] of REFLECTION_SECONDS.entries()) {
      mix(bus, clip, at + Math.round(seconds * RATE), gain * decibels(space), side === 0 ? -1 : 1);
    }
  }
  ride(bus, EFFECTS_FADER);
  return bus;
}

/** The score, or `track` in its place: a finished piece of music that starts with the film. */
export function musicBus(track?: string): Clip {
  if (track) {
    const bus = silence(FILM_SAMPLES);
    mix(bus, decode(track), 0);
    return bus;
  }
  const bus = perform();
  ride(bus, MUSIC_FADER);
  return bus;
}

