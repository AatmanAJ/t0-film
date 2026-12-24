/**
 * The colons of the halftone close up into one figure per role: a plus for the accountant, a burst for the tax
 * prepper, a ring of dots for the CFO. The last figure folds into a single dot, and "connected" grows out of it.
 */
import type { Vec2 } from "../engine/shape.ts";
import type { Stage } from "../engine/stage.ts";
import { drawLabel, type Label } from "../parts/label.ts";
import { DOT, dotShape } from "../parts/logo.ts";
import { BLACK, WHITE } from "../parts/palette.ts";

/** Dots placed alike around the middle of a figure. */
interface Ring {
  readonly spots: readonly Vec2[];
  /** Film pixels per unit of `spots`, tick by tick. `y` is given only where it differs. */
  readonly x: readonly number[];
  readonly y?: readonly number[];
}

interface Figure {
  readonly from: number;
  /** Values that change every tick are listed from the figure's first tick on; the last one stays. */
  readonly middle: readonly Vec2[];
  readonly size: readonly number[];
  readonly rings: readonly Ring[];
  /** A dot in the middle has its own size. */
  readonly core?: readonly number[];
}

const ACROSS: readonly Vec2[] = [[-1, 0], [1, 0], [0, -1], [0, 1]];
const DIAGONAL: readonly Vec2[] = [[-1, -1], [1, -1], [-1, 1], [1, 1]];

/** In film pixels. */
const FIGURES: readonly Figure[] = [
  {
    from: 583, middle: [[960.7, 532.5], [960, 532.3]], size: [46],
    core: [0, 39.5, 43.1, 44.6, 45.4, 45.8, 46],
    rings: [
      { spots: ACROSS, x: [176.6, 64.4, 54.1, 49.8, 47.8, 46.8, 46.3], y: [163.8, 62.7, 53.3, 49.5, 47.7, 46.7, 46.3] },
      { spots: ACROSS, x: [222.4, 112, 101.2, 96.7, 94.4, 93.2, 92.7], y: [209.8, 110.1, 100.4, 96.2, 94.2, 93.1, 92.5] },
    ],
  },
  {
    from: 590, middle: [[959, 532.5]], size: [68.3, 63.8, 62.1, 61.1, 60.5, 60.2, 60, 59.9],
    core: [68.3, 63.8, 62.1, 61.1, 60.5, 60.2, 60, 59.9],
    rings: [
      { spots: ACROSS, x: [128.6, 77, 68.8, 65.1, 63, 61.8, 61, 60.6] },
      { spots: DIAGONAL, x: [83.7, 67.4, 64, 62.4, 61.4, 60.9, 60.5, 60.2] },
      {
        spots: ACROSS, x: [256.6, 153.8, 137.5, 130.2, 126, 123.6, 122, 121.1],
        y: [286.3, 160.1, 140.7, 131.9, 127.1, 124.1, 122.4, 121.2],
      },
      {
        spots: DIAGONAL, x: [197, 141.1, 131.2, 126.5, 123.9, 122.3, 121.3, 120.8],
        y: [226.8, 147.4, 134.3, 128.3, 125, 122.9, 121.7, 120.9],
      },
    ],
  },
  {
    from: 598, size: [63.8],
    middle: [
      [958, 532.5], [958, 532.5], [958, 532.5], [958, 532.5], [958, 532.5], [958, 532.5], [958, 532.5], [958, 532.5],
      [958, 532.7], [958.1, 533.1], [958.4, 534], [959, 536.2],
    ],
    rings: [
      {
        spots: ACROSS, x: [72.9, 111.1, 117.9, 121.8, 124.2, 125.9, 127, 127.5, 125.1, 117.9, 102.3, 64.7],
        y: [45, 102.4, 112.6, 118.4, 122.1, 124.6, 126.3, 127.2, 125, 117.9, 102.2, 64.4],
      },
      { spots: DIAGONAL, x: [119.8, 81.6, 74.8, 70.9, 68.4, 66.8, 65.7, 64.8, 63, 59, 51.1, 32.4] },
      { spots: DIAGONAL, x: [184, 154.2, 142.5, 137.2, 134, 131.9, 130.5, 129.3, 125.9, 118, 102.3, 64.6] },
    ],
  },
  {
    from: 610, middle: [[960, 540], [960, 540], [960, 540], [960, 540], [960, 540], [960, 540], [960, 540], [960, 540], [961, 540.3]],
    size: [0], core: [62.7, 33.9, 32, 31.8, 31.8, 31.8, 31.8, 30.8, 22.2], rings: [],
  },
];

/** Every role comes on in mint and darkens to black. */
const LABELS: readonly Label[] = [
  {
    text: "the accountant", to: 590,
    places: [
      [583, 980.9, 713.8, 38.13, "#41febd"], [584, 980.7, 713.8, 38.13, "#2caa7d"], [585, 1045.5, 713.8, 38.13],
      [586, 1045.5, 701.7, 38.13], [588, 1045.5, 664.7, 38.13],
    ],
  },
  {
    text: "the tax prepper", to: 598,
    places: [
      [591, 1179.9, 258.1, 46.28, "#45febf"], [592, 1101.8, 258.1, 46.28, "#237d60"], [593, 1081.2, 258.1, 46.28],
      [594, 1081.2, 305.3, 46.28], [595, 1081.2, 336.8, 46.28],
    ],
  },
  {
    text: "the CFO", to: 610,
    places: [
      [598, 437.1, 180.9, 68.38, "#47febd"], [599, 437.1, 242.5, 68.38, "#0a2720"], [600, 437.1, 262.7, 68.38],
      [601, 437.1, 270.6, 68.38], [602, 437.1, 274.9, 68.38], [603, 437.1, 277.4, 68.38], [604, 437.1, 278.7, 68.38],
      [605, 437.1, 279.4, 68.38], [607, 437.1, 276.6, 68.38], [608, 437.1, 268.4, 68.38], [609, 437.1, 246.7, 68.38],
    ],
  },
  {
    text: "connected", to: 619,
    places: [
      [611, 1109.8, 553.5, 37.95], [612, 1032.5, 553.5, 37.95], [613, 1020.1, 553.5, 37.95], [614, 1014.6, 553.5, 37.95],
      [615, 1011.6, 553.5, 37.95], [616, 1009.9, 553.5, 37.95], [617, 1008.9, 553.5, 37.95], [618, 964.9, 558.3, 51.3],
    ],
  },
];

export function draw(stage: Stage, tick: number): void {
  stage.background(WHITE);
  drawFigure(stage, FIGURES.findLast(({ from }) => tick >= from)!, tick);
  for (const label of LABELS) drawLabel(stage, label, tick);
}

function drawFigure(stage: Stage, { from, middle, size, rings, core }: Figure, tick: number): void {
  const now = <T>(values: readonly T[]): T => values[Math.min(tick - from, values.length - 1)];
  const [x, y] = now(middle);
  const dot = (dx: number, dy: number, width: number): void =>
    stage.within({ x: x + dx, y: y + dy, scale: width / DOT.width }, () => stage.fill(dotShape, BLACK));
  for (const ring of rings) for (const [u, v] of ring.spots) dot(u * now(ring.x), v * now(ring.y ?? ring.x), now(size));
  if (core) dot(0, 0, now(core));
}
