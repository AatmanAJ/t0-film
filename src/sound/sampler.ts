/** Plays the score: finds the recording for each note, tunes it, lays it on the beat, and mixes the band. */
import { seeded } from "../engine/random.ts";
import { decibels, decode, excerpt, FILM_SAMPLES, RATE, silence, type Clip } from "./clip.ts";
import { attack, fade, highpass, lowpass, mix, pump, repitch, room, saturate, sweep, widen } from "./dsp.ts";
import { INSTRUMENTS, type Instrument, type InstrumentName } from "./instruments.ts";
import { BEAT, SCORE, STEPS_PER_BEAT, SWEEPS, type Part } from "./score.ts";

/** One note or stroke of a line, before it is given a sound. */
export interface Event {
  /** Sixteenths from the start of the line, and how many it lasts. */
  readonly step: number;
  readonly steps: number;
  /** MIDI number; strokes have none. */
  readonly pitch?: number;
  /** dB against the rest of the line. */
  readonly accent: number;
}

const STEP = BEAT / STEPS_PER_BEAT;
const ACCENTS: Readonly<Record<string, number>> = { X: 3, x: 0, o: -6, "'": 2.5, ",": -4 };
const SEMITONES: Readonly<Record<string, number>> = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
const NOTE = /^([a-g])(s?)(\d)$/;

/** "fs1" is 30, "a4" is 69. */
export function midi(note: string): number {
  const [, letter, sharp, octave] = NOTE.exec(note) ?? [];
  if (!letter) throw new Error(`"${note}" is not a note`);
  return 12 * (Number(octave) + 1) + SEMITONES[letter] + sharp.length;
}

/** Reads a line in the notation of score.ts. */
export function read({ instrument, line }: Pick<Part, "instrument" | "line">): Event[] {
  if (INSTRUMENTS[instrument].strokes) {
    return [...line.replace(/\s/g, "")].flatMap((mark, step) =>
      mark in ACCENTS ? [{ step, steps: 1, accent: ACCENTS[mark] }] : []);
  }
  const cells = line.trim().split(/\s+/);
  return cells.flatMap((cell, step) => {
    if (cell === "." || cell === "=") return [];
    let steps = 1;
    while (cells[step + steps] === "=") steps++;
    const mark = cell.at(-1)!;
    const accent = ACCENTS[mark] ?? 0;
    return (mark in ACCENTS ? cell.slice(0, -1) : cell).split("+").map((note) => ({ step, steps, pitch: midi(note), accent }));
  });
}

/** When an event is heard, in seconds from the start of the film. */
const time = ({ beat, nudge = 0 }: Part, { step }: Event): number => beat * BEAT + step * STEP + nudge;

/** Even a sequencer driving old machines is not perfect: each note strays by up to this much. */
const LOOSE = { seconds: 0.0015, db: 0.6 };
/** The room everyone stands in, by its reverberation time. */
const ROOM_SECONDS = 1.1;
/** The breath after each kick. */
const RECOVERY_SECONDS = 0.2;
/** How far to the sides the repeats of an echo answer. */
const ECHO_PAN = 0.8;

const recordings = new Map<string, Clip>();

function recording(name: InstrumentName, file: string): Clip {
  const path = `audio/instruments/${name}/${file}.ogg`;
  const clip = recordings.get(path) ?? decode(path);
  recordings.set(path, clip);
  return clip;
}

const nearest = (notes: readonly string[], pitch: number): string =>
  notes.reduce((best, note) => (Math.abs(midi(note) - pitch) < Math.abs(midi(best) - pitch) ? note : best));

/** The sound of one event at its written length. A stroke rings as long as it likes. */
function voice(name: InstrumentName, { notes, strokes = 1, release = 0.05 }: Instrument, event: Event, turn: number): Clip {
  if (event.pitch === undefined || !notes) return recording(name, String(1 + (turn % strokes)));
  const root = nearest(notes, event.pitch);
  const clip = repitch(recording(name, root), event.pitch - midi(root));
  const length = Math.round((event.steps * STEP + release) * RATE);
  const note = excerpt(clip, 0, Math.min(clip.left.length, length));
  fade(note, 0, release);
  return note;
}

/** Every note of one instrument, on its own tape. */
function record(name: InstrumentName, parts: readonly Part[], random: () => number): Clip {
  const tape = silence(FILM_SAMPLES);
  const stray = (most: number) => (2 * random() - 1) * most;
  const { spread = 0 } = INSTRUMENTS[name];
  let turn = 0;
  for (const part of parts) {
    const { times = 0, every = 0, fall = 0 } = part.echo ?? {};
    for (const event of read(part)) {
      const clip = voice(name, INSTRUMENTS[name], event, turn++);
      const hand = turn % 2 === 0 ? spread : -spread;
      const start = time(part, event) + stray(LOOSE.seconds);
      const level = part.level + event.accent + stray(LOOSE.db);
      for (let repeat = 0; repeat <= times; repeat++) {
        const at = Math.round((start + repeat * every * BEAT) * RATE) - (event.pitch === undefined ? attack(clip) : 0);
        const pan = repeat === 0 ? hand : repeat % 2 === 0 ? ECHO_PAN : -ECHO_PAN;
        mix(tape, clip, at, decibels(level - repeat * fall), pan);
      }
    }
  }
  return tape;
}

/** The whole band, dry and in its room. */
export function perform(score: readonly Part[] = SCORE): Clip {
  const random = seeded(1976);
  const kicks = score.filter((part) => part.instrument === "kick")
    .flatMap((part) => read(part).map((event) => time(part, event)))
    .sort((a, b) => a - b);
  const band = silence(FILM_SAMPLES);
  const send = silence(FILM_SAMPLES);
  for (const name of Object.keys(INSTRUMENTS) as InstrumentName[]) {
    const channel = INSTRUMENTS[name];
    const tape = record(name, score.filter((part) => part.instrument === name), random);
    const cutoff = SWEEPS[name];
    if (channel.highpass) highpass(tape, channel.highpass);
    if (channel.lowpass) lowpass(tape, channel.lowpass);
    if (cutoff) sweep(tape, cutoff);
    if (channel.drive) saturate(tape, channel.drive);
    if (channel.width) widen(tape, channel.width);
    if (channel.pump) pump(tape, kicks, channel.pump, RECOVERY_SECONDS);
    const level = decibels(channel.level);
    mix(band, tape, 0, level, channel.pan);
    if (channel.room !== undefined) mix(send, tape, 0, level * decibels(channel.room), channel.pan);
  }
  mix(band, room(send, ROOM_SECONDS), 0);
  return band;
}
