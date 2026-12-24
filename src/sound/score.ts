/**
 * The score, written out: 27 bars of 4/4 in F sharp minor at 122 BPM, from the film's first sample. A bar is a little
 * over 49 frames, so beat 32 (bar 9) falls on the end of "like in the pre-AI era" and beat 64 (bar 17) on the plus sign.
 *
 * A line is a row of sixteenths. For an instrument with notes they are separated by spaces:
 *
 *   fs1       a note, s for sharp     .    nothing (a held note stops here)
 *   =         hold it on              a3+cs4  a chord
 *   fs1'      louder                  fs1, softer
 *
 * For one without, each character is a step: X loud, x normal, o soft, anything but a space nothing.
 */
import type { Ride } from "./dsp.ts";
import type { InstrumentName } from "./instruments.ts";

export const BEAT = 60 / 122;
export const STEPS_PER_BEAT = 4;
const BEATS_PER_BAR = 4;

export interface Echo {
  /** Beats between repeats, how many, and how much each one loses in dB. They answer from alternate sides. */
  readonly every: number;
  readonly times: number;
  readonly fall: number;
}

export interface Part {
  readonly instrument: InstrumentName;
  /** Beats from the start of the film. */
  readonly beat: number;
  readonly line: string;
  readonly level: number;
  readonly echo?: Echo;
  /** Seconds ahead of (negative) or behind the beat. */
  readonly nudge?: number;
}

type Options = Pick<Part, "echo" | "nudge">;

/** The first beat of a bar, counted from bar 1. */
const bar = (number: number): number => (number - 1) * BEATS_PER_BAR;

/** `line` may be a list of bars, played one after the other. */
const play = (instrument: InstrumentName, beat: number, line: string | readonly string[], level = 0, options: Options = {}): Part =>
  ({ instrument, beat, line: [line].flat().join(" "), level, ...options });

/** So many bars, going through `lines` and starting again. */
const loop = (bars: number, ...lines: readonly string[]): readonly string[] =>
  Array.from({ length: bars }, (_, i) => lines[i % lines.length]);

/** A chord held for so many beats. */
const hold = (chord: string, beats = BEATS_PER_BAR): string => `${chord}${" =".repeat(beats * STEPS_PER_BEAT - 1)}`;

/** A single note at the start of a bar. */
const strike = (note: string): string => `${note}${" .".repeat(BEATS_PER_BAR * STEPS_PER_BEAT - 1)}`;

/** The riff is played twice, on two machines, one to each side: that is what makes it wide. */
const riff = (beat: number, line: string | readonly string[], level = 0, options: Options = {}): Part[] => [
  play("pluck", beat, line, level, options),
  play("twin", beat, line, level, { nudge: 0.011 }),
];

const DOTTED: Echo = { every: 0.75, times: 3, fall: 7 };
const SHORT: Echo = { every: 0.75, times: 1, fall: 9 };
const BOUNCE: Echo = { every: 0.75, times: 2, fall: 10 };

// Chords for the pad. The bass has the roots.
const F_SHARP_MINOR = "fs3+a3+cs4+gs4";
const D_MAJOR = "fs3+a3+cs4+e4";
const B_MINOR = "fs3+a3+d4+e4";
const E_SIX = "gs3+b3+cs4+fs4";
const E_MAJOR = "gs3+b3+cs4+e4";
const A_MAJOR = "a3+cs4+e4+gs4";

// The bass talks with the kick: a held root one time round, a conversation the next.
const BASS = {
  fs: "fs1' = = = = = = . . . fs2, . . fs1 e2, .",
  d: "d2' = = = = = = . . . d2, . . a1 d2, .",
  b: "b1' = = = = = = . . . b1, . . fs1 a1, .",
  e: "e1' = = = = = = . . . e2, . . e1 gs1, .",
  a: "a1' = = = = = = . . . a1, . . e2 a1, .",
};
const BASS_ANSWER = {
  fs: "fs1' = = . . . cs2, . fs1 = . fs2, . fs1 e2, .",
  d: "d2' = = . . . a1, . d2 = . fs2, . a1 cs2, .",
  b: "b1' = = . . . fs1, . b1 = . b1, . fs1 a1, .",
  e: "e1' = = . . . b1, . e1 = . e2, . gs1 b1, .",
};

// The riff: broken chords with a limp, never two bars the same.
const RIFF = {
  fs: "fs3' . cs4 e4 . fs4' . cs4, a3 . cs4 e4 . gs4' . e4,",
  d: "d3' . a3 cs4 . e4' . a3, fs3 . a3 cs4 . fs4' . e4,",
  b: "b3' . d4 e4 . fs4' . d4, a3 . d4 e4 . a4' . fs4,",
  e: "b3' . cs4 e4 . gs4' . e4, b3 . cs4 fs4 . b4' . gs4,",
  a: "a3' . cs4 e4 . gs4' . e4, a3 . b3 cs4 . e4' . cs4,",
  /** The same bars with the middle left out. */
  fsThin: "fs3 . . e4, . . . cs4, . . cs4 . . gs4, . .",
  dThin: "d3 . . cs4, . . . a3, . . a3 . . fs4, . .",
  eThin: "b3 . . e4, . . . cs4, . . fs4 . . gs4, . .",
};

// The marimba doubles only what the riff leans on.
const MALLET = {
  fs: "fs3' . . . . fs4' . . a3 . . e4 . gs4' . .",
  d: "d3' . . . . e4' . . fs3 . . cs4 . fs4' . .",
  b: "b3' . . . . fs4' . . a3 . . e4 . a4' . .",
  e: "b3' . . . . gs4' . . b3 . . fs4 . b4' . .",
  a: "a3' . . . . gs4' . . a3 . . cs4 . e4' . .",
};

// What the Jupiter says over it, a two-bar question and a two-bar answer.
const LEAD = [
  ". . . . cs5 . . e5 . . fs5' = . . gs5 .",
  "a5' = . gs5, . . fs5 . . . e5, . . . . .",
  ". . . . fs5 . . e5 . . d5' = . . e5 .",
  "cs5' = . . . . b4 . . . gs4, . b4 . . .",
];
const LEAD_HIGH = [
  ". . cs5, . e5 . . fs5' . . a5 . . gs5 . .",
  "fs5' = . e5, . . cs5 . . . . . . . . .",
  ". . cs5, . e5 . . a5' = . . . . . . .",
  "b5' = . gs5, . . e5 . . . cs5, . b4 . . .",
];

const KICK = "X...X.x.X...X...";
const KICK_TURN = "X...X...X...X.x.";
const RIM = "....x.......x...";
const RIM_BUSY = "....x..o....x.o.";
const HAT = "..X...X...X...X.";
const SHAKER = "oxoooxXooxoooxXo";
/** Seconds: seeds and mallets lie back a little. */
const LAZY = 0.008;
// From bar 17 the small percussion comes a sixteenth late, and a hair early.
const LATE = -0.016;
const RIM_LATE = ".....x.......x..";
const HAT_LATE = "x..Xx..Xx..Xx..X";
const HAT_LATE_TURN = "x..X...Xx..X..oX";
const SHAKER_LATE = "ooxoXooxooxoXoox";

/** The drums, `bars` long. */
const groove = (first: number, bars: number, level = 0, kick = level): Part[] => [
  play("kick", bar(first), loop(bars, KICK, KICK_TURN), kick),
  play("rim", bar(first), loop(bars, RIM, RIM_BUSY), level),
  play("hat", bar(first), loop(bars, HAT), level),
  play("shaker", bar(first), loop(bars, SHAKER), level, { nudge: LAZY }),
];
const grooveLate = (first: number, bars: number, level = 0): Part[] => [
  play("kick", bar(first), loop(bars, KICK, KICK_TURN), level),
  play("rim", bar(first), loop(bars, RIM_LATE), level + 1.5, { nudge: LATE }),
  play("hat", bar(first), loop(bars, HAT_LATE, HAT_LATE_TURN), level, { nudge: LATE }),
  play("shaker", bar(first), loop(bars, SHAKER_LATE), level + 2, { nudge: LATE }),
];

export const SCORE: readonly Part[] = [
  // Bars 1-2, "You're scaling": a far-off chord comes closer, a few grains keep time.
  play("pad", bar(1), hold("fs3+cs4+gs4", 7.5), -5),
  play("glow", bar(2), hold("cs4+gs4", 3.5), -3),
  play("shaker", bar(1), loop(3, SHAKER), -3, { nudge: LAZY }),
  play("rim", bar(1), loop(2, "....o.......o..."), -5),
  play("pluck", bar(2), ". . . . . . . . . . cs4, . . e4, . fs4,", -11),
  // Bar 3, "your business": the chord opens, a knock, and the kick is in.
  play("knock", bar(3) + 0.75, "X"),
  play("kick", bar(3) + 1, "X.x.X...X...", -5),
  play("rim", bar(3) + 1, "x.......x..."),
  play("hat", bar(3), HAT),
  ...groove(4, 5, -2, -5),
  play("clap", bar(5), loop(4, RIM), -3),
  play("pad", bar(3), [D_MAJOR, E_MAJOR, F_SHARP_MINOR, F_SHARP_MINOR, D_MAJOR, E_SIX].map((chord) => hold(chord))),
  play("bass", bar(3), ["d2 = = = = = = = . . . . . . a1, .", "e2 = = = = = = = . . . . . . e2, .", hold("fs1", 3.5), ". .", hold("fs1", 3.5), ". .", hold("d2", 3.5), ". .", hold("e1", 3), "e1 . e2, ."], -4),
  ...riff(bar(3), [RIFF.dThin, RIFF.eThin], -2),
  ...riff(bar(5), [RIFF.fsThin, RIFF.fs, RIFF.dThin, ". . cs4, . e4 . . b3, . cs4 . e4 fs4 . gs4 b4"], -1),
  // Bars 9-12, the timeline: the bass at full weight and the riff in front.
  ...groove(9, 8, 0.5),
  play("clap", bar(9), loop(8, RIM)),
  play("pad", bar(9), [F_SHARP_MINOR, D_MAJOR, B_MINOR, E_SIX].map((chord) => hold(chord)), 0),
  play("bass", bar(9), [BASS.fs, BASS.d, BASS.b, BASS.e, BASS_ANSWER.fs, BASS_ANSWER.d, BASS_ANSWER.b, BASS_ANSWER.e]),
  ...riff(bar(9), loop(8, RIFF.fs, RIFF.d, RIFF.b, RIFF.e), 0, { echo: BOUNCE }),
  play("marimba", bar(9), loop(8, MALLET.fs, MALLET.d, MALLET.b, MALLET.e), 0, { nudge: LAZY }),
  play("spark", bar(11), [LEAD[2], LEAD[3]], -4, { echo: SHORT }),
  // The bell answers the ruled lines as they reach across.
  play("bell", bar(11) + 2, "cs6+e5", 3, { echo: DOTTED }),
  // Bars 13-16, the pink sheet and "Introducing T:0": everybody, wide.
  play("pad", bar(13), [F_SHARP_MINOR, D_MAJOR, B_MINOR, E_SIX].map((chord) => hold(chord)), 0),
  play("glow", bar(13), ["cs5+gs5", "cs5+fs5", "a4+e5", "b4+fs5"].map((chord) => hold(chord)), 1),
  play("spark", bar(13), LEAD, 0, { echo: DOTTED }),
  play("bell", bar(13), ["cs6", "a5", "fs5", "gs5"].map(strike), 0, { echo: DOTTED }),
  // Bars 17-20, the roles: lighter on top, the small percussion slips behind the beat.
  ...grooveLate(17, 8),
  play("pad", bar(17), [F_SHARP_MINOR, D_MAJOR, B_MINOR, E_SIX].map((chord) => hold(chord)), 0),
  play("bass", bar(17), [BASS.fs, BASS.d, BASS.b, BASS.e]),
  ...riff(bar(17), [RIFF.fs, RIFF.d, RIFF.b, RIFF.e], -1, { echo: BOUNCE }),
  play("bell", bar(17), [". . . . . . cs6 . . . . . . . . .", ". . . . . . . . . . a5 . . . . .", ". . . . . . e6, . . . . . . . . .", ". . b5 . . . . . gs5, . . . . . . ."], -1, { echo: DOTTED }),
  // Bars 21-24, the product: a second, brighter tune.
  play("pad", bar(21), [F_SHARP_MINOR, D_MAJOR, A_MAJOR, E_MAJOR].map((chord) => hold(chord)), 1),
  play("glow", bar(21), ["cs5+a4", "a4+fs5", "gs4+e5", "b4+gs5"].map((chord) => hold(chord)), -2),
  play("bass", bar(21), [BASS_ANSWER.fs, BASS_ANSWER.d, BASS.a, BASS_ANSWER.e]),
  ...riff(bar(21), [RIFF.fs, RIFF.d, RIFF.a, RIFF.e], 0, { echo: BOUNCE }),
  play("marimba", bar(19), [MALLET.b, MALLET.e, MALLET.fs, MALLET.d, MALLET.a, MALLET.e], 0, { nudge: LAZY }),
  play("spark", bar(21), LEAD_HIGH, -1, { echo: SHORT }),
  // Bar 25, "run your business": the floor drops away, then one bright chord.
  play("kick", bar(25), "X...x...x...x..."),
  play("bass", bar(25), "fs1' = = = = = = = = = = = = . . .", -1),
  play("pad", bar(25), [hold("fs3+cs4+gs4", 5), hold("fs3+b3+cs4", 5.5)], 1),
  play("glow", bar(25) + 2.75, hold("e4+b4+fs5", 5), 0),
  play("bell", bar(25) + 2.75, "fs5+b5", 1, { echo: DOTTED }),
  ...riff(bar(25), RIFF.fsThin, 0, { echo: BOUNCE }),
  play("shaker", bar(25), loop(3, SHAKER).join("").slice(0, 43), -5, { nudge: LAZY }),
  // Bars 26-27, the address: the riff walks off and the kick keeps time behind it.
  ...riff(bar(26), [RIFF.fsThin, "fs3 . cs4, e4 . fs4 . cs4, . . fs3,"], -2, { echo: SHORT }),
  play("marimba", bar(26), [MALLET.fs, "fs3' . . . . fs4' . . cs4 . fs3"], 0, { nudge: LAZY }),
  play("hat", bar(26), ["..x...x...x...x.", "..o...o...o"], -5),
  play("kick", bar(26), ["x...x...x...x...", "x...x...x..."], -4),
];

/** Filters turned by hand: [seconds, hertz]. */
const RIFF_SWEEP: Ride = [[2, 900], [7.8, 1300], [14, 2100], [15.8, 3200], [23.6, 4300], [31.5, 3100], [39.3, 4200], [47, 2800], [49.2, 1700], [52.7, 900]];
export const SWEEPS: Partial<Readonly<Record<InstrumentName, Ride>>> = {
  pad: [[0, 260], [2, 520], [3.6, 1300], [4.1, 2300], [7.9, 1500], [15.7, 1900], [23.6, 2300], [31.4, 1800], [39.3, 2300], [47.2, 1700], [50, 900]],
  pluck: RIFF_SWEEP,
  twin: RIFF_SWEEP,
  glow: [[2, 700], [3.9, 2600], [23.6, 5000], [48.5, 1800], [48.9, 3400], [50.5, 2000]],
};

/** The music's fader over the film: [seconds, dB]. */
export const MUSIC_FADER: Ride = [[0, 0], [50.5, 0], [52.6, -3]];
