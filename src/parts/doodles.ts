/** Sketches around the mark, painted in green: a cross, a circle with an arrow into it, three lines, a loop with an arrow. */
import { sample, type Keys } from "../engine/track.ts";
import type { Vec2 } from "../engine/shape.ts";
import type { Stage } from "../engine/stage.ts";
import { paint, stroke, type Profile, type Stroke } from "./brush.ts";
import { BRUSH_GREEN } from "./palette.ts";

/** Length of the finest bumps on these thin strokes, in film pixels. */
const GRAIN = 1.3;

interface Doodle {
  readonly line: Stroke;
  /** How far the paint has come along the stroke, tick by tick, in film pixels. */
  readonly drawn: Keys;
  /** From where on it is still there, once it is being wiped off. */
  readonly wiped: Keys;
  /** The first tick without it. */
  readonly gone: number;
}

interface DoodleShape {
  readonly points: readonly Vec2[];
  readonly width: number | Profile;
  readonly rough: number | readonly [number, number];
}

/** One value per tick, from the given tick on. */
interface Run {
  readonly from: number;
  readonly at: readonly number[];
}

/** In film pixels, around the mark at its smallest. */
const SKETCHES: ReadonlyArray<readonly [shape: DoodleShape, drawn: Run, wiped: Run]> = [
  // The cross: first the stroke down to the left, then the one down to the right.
  [
    {
      points: [[684.2, 398.3], [649, 462.2], [620.6, 529.4], [596.2, 597.2], [574.3, 666.8]],
      width: {
        left: [3.3, 10.4, 10.8, 11.7, 11.4, 10.9, 10.1, 9.3, 8.4, 8.8, 8.3, 7.5, 6.4, 3.4],
        right: [3.3, 12, 12.8, 12.3, 11.9, 11.6, 10.2, 10.9, 9.2, 7.1, 9.3, 8.5, 5.8, 3.1],
      },
      rough: [0.35, 0.6],
    },
    { from: 526, at: [32, 222, 265, 277, 289] },
    { from: 532, at: [61, 197, 247, 274] },
  ],
  [
    {
      points: [[578.7, 438.9], [618.4, 473.8], [655.1, 513.2], [690.1, 552.8]],
      width: {
        left: [2.1, 4.7, 5.3, 6, 6.6, 7, 7.4, 6.9, 5.8, 1.5],
        right: [2.1, 3.2, 4.6, 6.3, 6.6, 6.4, 6.1, 6.9, 6.2, 2.3],
      },
      rough: [0.6, 0.4],
    },
    { from: 527, at: [159.6] },
    { from: 532, at: [20, 155] },
  ],
  // The circle goes round almost twice.
  [
    {
      points: [
        [1125, 336], [1125.5, 321], [1133.5, 308], [1148, 301.5], [1165, 301], [1179, 306], [1190.5, 317.5], [1194, 332],
        [1188, 347], [1173, 357.5], [1156, 361], [1140, 358.5], [1130, 354],
      ],
      width: { left: [3, 3.4, 3.4, 3.4, 3.2, 3, 3, 3, 3, 3.4, 3.4, 3], right: [3, 3.4, 3.4, 3.4, 3.2, 3, 3, 3, 3, 3.4, 3.4, 3] },
      rough: 0.4,
    },
    { from: 528, at: [4, 84, 166, 177, 190] },
    { from: 534, at: [23, 92, 155, 172, 182, 191] },
  ],
  [
    {
      points: [[1132, 354], [1127, 342], [1130, 328], [1146, 314], [1172, 309.5], [1194, 311], [1205, 315.5]],
      width: { left: [2, 3, 3, 3.6, 3.8, 3, 1], right: [2, 3, 3, 3.6, 3.8, 3, 1] }, rough: 0.5,
    },
    { from: 528, at: [16, 98] },
    { from: 534, at: [20, 94] },
  ],
  // The arrow into the circle.
  [
    {
      points: [[1023.2, 474.2], [1022.4, 442.3], [1034.6, 412.8], [1055.9, 390.4], [1081.5, 373.4], [1110, 363.2]],
      width: {
        left: [1.2, 3, 3.8, 5.5, 5.7, 5.4, 5.6, 6.2, 6.4, 6, 5.5, 3],
        right: [1.3, 2.9, 3.9, 4.5, 5.4, 6, 5.8, 5.6, 5.7, 6.2, 5.5, 3],
      },
      rough: [0.45, 0.25],
    },
    { from: 528, at: [16, 107, 138] },
    { from: 534, at: [24, 95, 138] },
  ],
  [
    {
      points: [[1072, 357.1], [1091, 361.4], [1110, 365.8]],
      width: { left: [1.6, 3.7, 5.5, 7.3, 5.7, 0.4], right: [1.8, 1.4, 5.2, 5.9, 5.6, 4] }, rough: 0.6,
    },
    { from: 530, at: [20, 34] },
    { from: 537, at: [29] },
  ],
  [
    {
      points: [[1096.6, 396.6], [1104.3, 376], [1106, 360]],
      width: { left: [1.9, 3.7, 4.2, 5.7, 5.5, 5], right: [2.3, 4.3, 4.4, 5, 5.2, 3.3] }, rough: 0.8,
    },
    { from: 530, at: [6, 32] },
    { from: 536, at: [14, 30] },
  ],
  // Three lines under the mark, from the top one down.
  [
    {
      points: [[957.6, 608.6], [1029.4, 590.4], [1101.9, 575], [1174.9, 562.7]],
      width: {
        left: [0.2, 1.3, 2.8, 3.3, 3.7, 3.8, 3.6, 3.6, 3.5, 3.6, 2.5, 1],
        right: [2, 1.9, 2.5, 3.8, 3.4, 3.8, 3.1, 4.3, 4.3, 4.7, 3.2, 1.4],
      },
      rough: [0.3, 0.5],
    },
    { from: 529, at: [47, 181, 206, 220] },
    { from: 534, at: [4, 74, 163, 196, 211, 219] },
  ],
  [
    {
      points: [[984.1, 620.3], [1045.7, 607.8], [1107.8, 597.8], [1170, 588]],
      width: {
        left: [0.8, 3.8, 3.9, 3.9, 3.7, 3.4, 3.8, 4.4, 4.4, 3.9, 2.9, 0.8],
        right: [1.4, 2.1, 2.4, 3.3, 3.5, 3.2, 3.6, 4.4, 4, 2.9, 2.2, 1],
      },
      rough: [0.3, 0.5],
    },
    { from: 530, at: [103, 181] },
    { from: 535, at: [0, 99, 168] },
  ],
  [
    {
      points: [[1018, 635], [1069.8, 624], [1122.2, 616.1], [1175, 611]],
      width: {
        left: [1.7, 2.8, 3.4, 3.7, 3.8, 4.2, 4.2, 4.3, 4, 3.8, 2.6, 0.7],
        right: [1.7, 3.2, 3.8, 3.7, 3.7, 3.9, 4.3, 4.3, 3.7, 2.6, 1.4, 0.7],
      },
      rough: 0.3,
    },
    { from: 531, at: [111] },
    { from: 537, at: [99] },
  ],
  // The loop, and a dashed arrow that leaves it.
  [
    {
      points: [
        [707.5, 752], [698.5, 739], [701.5, 719.5], [720.5, 694.5], [752.5, 672.5], [781.5, 657], [812, 642], [844.7, 628.8],
        [880, 624.4], [909.4, 630.3], [918.8, 646.5], [908, 667], [883, 690.6], [850.6, 712.6], [809.4, 734.7],
        [768, 749.4], [736, 754.8], [706.5, 752.8],
      ],
      width: {
        left: [3, 3.6, 3.7, 3.7, 3.7, 3.8, 4.6, 5.4, 5.6, 5.4, 4.9, 4.8, 4.3, 4.3, 4.6, 4.6, 4.4, 4.6, 4.2, 4, 3.6, 3],
        right: [3, 3.6, 3.7, 3.7, 3.7, 3.8, 4.6, 5.4, 5.6, 5.3, 4.8, 4.3, 4.5, 4.6, 4.6, 4.7, 4.7, 4.6, 4.3, 3.9, 3.8, 3],
      },
      rough: 0.35,
    },
    { from: 528, at: [27, 98, 440, 507, 541] },
    { from: 534, at: [22, 127, 384, 478, 518, 541] },
  ],
  [
    {
      points: [[776, 653.5], [793, 641.5], [812, 632.5], [835, 626], [858, 623.5]],
      width: { left: [0.5, 1.5, 2, 2.5, 3], right: [0.5, 1.5, 2, 2.5, 3] }, rough: 0.8,
    },
    { from: 530, at: [90] },
    { from: 535, at: [0] },
  ],
  [
    {
      points: [[804.7, 691.2], [786.1, 683.8], [768.1, 672.9]],
      width: { left: [2.8, 6.2, 6.4, 5.6, 5.6, 5.1, 2], right: [2.3, 3.7, 4.9, 5.6, 6.6, 5.9, 2] }, rough: 0.4,
    },
    { from: 527, at: [18, 17, 18] },
    { from: 535, at: [24] },
  ],
  [
    {
      points: [[753.3, 661.7], [740.6, 649.2], [725.9, 637.3]],
      width: { left: [2.4, 4.4, 5.4, 6.3, 6, 5.1, 2], right: [3.3, 6.5, 6.2, 6.3, 6, 4.3, 2] }, rough: 0.4,
    },
    { from: 530, at: [36.8] },
    { from: 535, at: [0] },
  ],
  [
    {
      points: [[715.1, 633.1], [704.9, 620.6], [692.8, 610]],
      width: { left: [2.5, 3.7, 4.7, 5.3, 5, 3.9, 1.6], right: [2.9, 6.3, 5.9, 5.3, 4.6, 3.6, 1.4] }, rough: 0.4,
    },
    { from: 530, at: [23] },
    { from: 536, at: [8] },
  ],
  [
    {
      points: [[718.1, 601.8], [692.2, 591], [667.1, 581]],
      width: { left: [2.6, 6.8, 6.5, 5.5, 6, 4], right: [2.5, 4.4, 6.3, 6.3, 5.8, 4] }, rough: 0.5,
    },
    { from: 530, at: [2] },
    { from: 537, at: [33, 52] },
  ],
  [
    {
      points: [[668.9, 632], [668.4, 603.8], [671, 580]],
      width: { left: [1, 4.6, 6, 6.2, 5.7, 4], right: [1.8, 4.2, 5, 6, 5.8, 4] }, rough: 0.5,
    },
    { from: 531, at: [45] },
    { from: 537, at: [16] },
  ],
];

const DOODLES: readonly Doodle[] = SKETCHES.map(([{ points, width, rough }, drawn, wiped], i) => {
  const line = stroke({ runs: [points], width, rough, grain: GRAIN, seed: 31 + i });
  return {
    line,
    drawn: [[drawn.from - 1, 0], ...keysOf(drawn), [drawn.from + drawn.at.length, line.length]],
    wiped: [[wiped.from - 1, 0], ...keysOf(wiped)],
    gone: wiped.from + wiped.at.length,
  };
});

function keysOf({ from, at }: Run): Keys {
  return at.map((length, i) => [from + i, length]);
}

/** Everything that is painted at `tick`, in film pixels. */
export function doodles(stage: Stage, tick: number): void {
  for (const { line, drawn, wiped, gone } of DOODLES) {
    if (tick <= drawn[0][0] || tick >= gone) continue;
    paint(stage, line, BRUSH_GREEN, sample(wiped, tick), sample(drawn, tick));
  }
}
