/**
 * The band: hardware synthesizers and small percussion, a handful of short CC0 recordings each, in
 * `audio/instruments/<name>/` (see audio/CREDITS.md). They are cut to the attack, tuned and matched in level, so a file
 * is its note: `cs4.ogg` is C sharp 4. What follows is each one's channel on the mixing desk.
 */
export interface Instrument {
  /** The recorded notes, one file each. A note in between is played from the nearest one. */
  readonly notes?: readonly string[];
  /** Or, for an instrument without pitch, how many recorded strokes there are. They are used in turn. */
  readonly strokes?: number;
  /** dB. With these, a part at level 0 sits where it should in the band. */
  readonly level: number;
  /** -1 left to 1 right. */
  readonly pan?: number;
  /** Strokes that alternate between the hands: how far to either side they fall. */
  readonly spread?: number;
  /** Hertz. The score turns the low-pass of some instruments by hand as well (SWEEPS in score.ts). */
  readonly highpass?: number;
  readonly lowpass?: number;
  /** Seconds a note takes to fade once its written length is over. */
  readonly release?: number;
  /** Tape: decibels of drive into a soft curve. */
  readonly drive?: number;
  /** Chorus: how much of the drifting copies is added, 0 to 1. */
  readonly width?: number;
  /** How far the kick pushes it down, in dB. */
  readonly pump?: number;
  /** What it sends to the shared room, in dB. */
  readonly room?: number;
}

export type InstrumentName =
  | "bass" | "pluck" | "twin" | "marimba" | "spark" | "bell" | "pad" | "glow"
  | "kick" | "knock" | "rim" | "clap" | "hat" | "shaker";

export const INSTRUMENTS: Readonly<Record<InstrumentName, Instrument>> = {
  bass: { notes: ["c1", "f1", "as1", "ds2", "gs2"], level: 0, lowpass: 580, release: 0.05, pump: 4 },
  pluck: { notes: ["cs3", "e3", "g3", "as3", "cs4", "e4", "g4", "as4", "cs5", "e5", "g5"], level: 2.5, highpass: 110, release: 0.105, width: 0.7, pump: 2, room: -16, pan: -0.78, drive: 3 },
  twin: { notes: ["cs3", "e3", "g3", "as3", "cs4", "e4", "g4", "as4", "cs5", "e5", "g5"], level: 3, highpass: 140, pan: 0.85, release: 0.09, pump: 2, room: -14, drive: 3 },
  marimba: { notes: ["c3", "g3", "b3", "f4", "c5", "g5"], level: -5, highpass: 180, pan: 0.38, release: 0.3, pump: 2, room: -12, drive: 2 },
  spark: { notes: ["as3", "cs4", "e4", "g4", "as4", "cs5", "e5", "g5", "as5"], level: -10, highpass: 250, release: 0.16, width: 0.8, pump: 2, room: -12, lowpass: 2900 },
  bell: { notes: ["cs4", "e4", "g4", "as4", "cs5", "e5", "g5", "as5", "cs6", "e6"], level: -11, highpass: 400, pan: -0.15, release: 0.35, width: 0.7, room: -6 },
  pad: { notes: ["e2", "g2", "as2", "cs3", "e3", "g3", "as3", "cs4", "e4", "g4", "as4", "cs5", "e5", "g5"], level: -8, highpass: 240, release: 0.28, pump: 4, room: -14, width: 0.6 },
  glow: { notes: ["e3", "g3", "as3", "cs4", "e4", "g4", "as4", "cs5", "e5", "g5", "as5", "cs6"], level: -10, highpass: 300, release: 0.7, width: 0.8, pump: 5, room: -9 },
  kick: { strokes: 1, level: 0, lowpass: 2200 },
  knock: { strokes: 1, level: -7, highpass: 80 },
  rim: { strokes: 2, level: -14, highpass: 300, pan: -0.08, room: -18 },
  clap: { strokes: 3, level: -18, highpass: 500, width: 0.5, room: -14 },
  hat: { strokes: 3, level: -15, highpass: 6000, pan: 0.18 },
  shaker: { strokes: 8, level: -14, highpass: 2500, spread: 0.6 },
};
