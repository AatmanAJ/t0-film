/** Mixes the soundtrack from the recordings in `audio/`: `npm run sound [-- --music track.mp3 --stems --out out/audio]` */
import { mkdirSync } from "node:fs";
import { parseArgs } from "node:util";
import { decibels, FILM_SAMPLES, silence, writeWav, type Clip } from "../sound/clip.ts";
import { effectsBus, musicBus } from "../sound/buses.ts";
import { fade, limit, loudness, mix, peak, scale } from "../sound/dsp.ts";

/** Web delivery loudness. The ceiling leaves headroom for what AAC adds between samples. */
const TARGET_LUFS = -14;
const CEILING_DB = -2;

/** Loudness of each stem before mastering, in LUFS: the effects are one more player in the band. */
const MIX = { music: -15, effects: -27 } as const;

const { values } = parseArgs({
  options: {
    out: { type: "string", default: "out/audio" },
    music: { type: "string" },
    stems: { type: "boolean", default: false },
  },
});
mkdirSync(values.out, { recursive: true });

const music = musicBus(values.music);
const effects = effectsBus();
level(music, MIX.music);
level(effects, MIX.effects);

const master = silence(FILM_SAMPLES);
for (const stem of [music, effects]) mix(master, stem, 0);
// The limiter takes a little loudness away, so aim twice.
for (let pass = 0; pass < 2; pass++) {
  level(master, TARGET_LUFS);
  limit(master, decibels(CEILING_DB));
}
fade(master, 0, 0.05);

writeWav(`${values.out}/soundtrack.wav`, master);
if (values.stems) {
  for (const [name, stem] of Object.entries({ music, effects })) writeWav(`${values.out}/${name}.wav`, stem);
}
const report = (name: string, clip: Clip) =>
  console.log(name.padEnd(9), peak(clip) === 0
    ? "silent"
    : `${loudness(clip).toFixed(1)} LUFS, peak ${(20 * Math.log10(peak(clip))).toFixed(1)} dBFS`);
report("music", music);
report("effects", effects);
report("master", master);

function level(clip: Clip, lufs: number): void {
  if (peak(clip) === 0) return;
  scale(clip, decibels(lufs - loudness(clip)));
}
