/**
 * The recordings behind every effect. All of them are real, all are CC0 (see audio/CREDITS.md), and nothing is
 * synthesised. A file holds clean single hits, cut from its recording and set one second apart: take 2 starts at 2 s.
 */
export interface Recording {
  readonly file: string;
  readonly takes: number;
  /** What lands on the frame: the first transient (default) or the loudest moment, for cloth and liquids that bloom. */
  readonly align?: "attack" | "swell";
  /** Hertz. */
  readonly highpass?: number;
  readonly lowpass?: number;
  /** A small stereo reflection, in dB under the hit: the wet sounds stand in a little space, the dry ones do not. */
  readonly space?: number;
}

export const RECORDINGS = {
  // Dry and hard: switches, keys, latches.
  click: { file: "pen-click.ogg", takes: 4, highpass: 600 },
  button: { file: "pen-button.ogg", takes: 2, highpass: 500 },
  mouse: { file: "mouse-click.ogg", takes: 6, highpass: 420 },
  switch: { file: "light-switch.ogg", takes: 1, highpass: 260 },
  key: { file: "mechanical-key.ogg", takes: 4, highpass: 300 },
  tooth: { file: "toy-ratchet.ogg", takes: 24, highpass: 900, lowpass: 4600 },
  comb: { file: "comb.ogg", takes: 2, highpass: 700 },
  zipper: { file: "zipper.ogg", takes: 1, highpass: 500, lowpass: 4800 },
  // Wet and round: drops, plops, glugs.
  drip: { file: "water-drip.ogg", takes: 5, highpass: 350, space: -13 },
  droplet: { file: "water-droplet.ogg", takes: 4, highpass: 180, space: -14 },
  plop: { file: "mouth-plop.ogg", takes: 7, highpass: 220, space: -13 },
  bubble: { file: "bubble-pop.ogg", takes: 6, highpass: 260, space: -13 },
  gurgle: { file: "bottle-pour.ogg", takes: 3, highpass: 220, space: -14 },
  // Rubber and glass.
  squeak: { file: "cork-squeak.ogg", takes: 4, highpass: 500, space: -12 },
  glass: { file: "wine-glass.ogg", takes: 3, highpass: 450, space: -12 },
  bead: { file: "glass-beads.ogg", takes: 6, highpass: 900 },
  // Wood, paper, cloth.
  wood: { file: "wood-block.ogg", takes: 6, highpass: 220 },
  knock: { file: "wood-knock.ogg", takes: 5, highpass: 100 },
  card: { file: "playing-card.ogg", takes: 2, highpass: 200 },
  riffle: { file: "card-riffle.ogg", takes: 1, highpass: 350 },
  seeds: { file: "seed-shaker.ogg", takes: 3, highpass: 1500, lowpass: 9000 },
  swish: { file: "shirt-swish.ogg", takes: 1, align: "swell", highpass: 200 },
  /** The same swish played backwards: it leans into what comes next. */
  rise: { file: "shirt-rise.ogg", takes: 1, align: "swell", highpass: 200 },
  thud: { file: "soft-hit.ogg", takes: 1 },
} as const satisfies Record<string, Recording>;

export type SoundName = keyof typeof RECORDINGS;
