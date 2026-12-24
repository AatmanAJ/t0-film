/** The mark comes together on white, a brush rings it and lets go, and the address rises letter by letter. */
import type { Stage } from "../engine/stage.ts";
import { hold, sample, type Key, type Keys } from "../engine/track.ts";
import { drawMark, type MarkPart } from "../parts/logo.ts";
import { drawPainted, painted, type Painted } from "../parts/painted.ts";
import { BLACK, BRUSH_GREEN, WHITE } from "../parts/palette.ts";
import { drawWords, type Word } from "../parts/words.ts";

/** The first tick of the address. */
const ADDRESS_FROM = 864;

/** The middle of the mark, and its cap height. */
const MARK = {
  x: 960, y: 540,
  size: [[850, 300.9], [853, 208, [0.1, 0.354, 0.354, 0.719]], [862, 172, [0.101, 0.128, 0.141, 0.84]]] as Keys,
};
/** How far the letters still are from their places, in cap heights. */
const GAP = {
  t: [[850, -0.515], [863, 0, [0.082, 0.533, 0.218, 1.025]]] as Keys,
  colon: -0.006,
  /** Each dot from the middle, up or down. */
  dots: [[850, 0.1432], [863, -0.003, [0.081, 0.52, 0.21, 1.031]]] as Keys,
  zero: [[850, 0.639], [863, -0.012, [0.081, 0.52, 0.21, 1.031]]] as Keys,
};
/** The zero leaves the green of the reveal behind. */
const ZERO_COLOR = [[850, "#6efdcd"], [853, "#357d64"], [854, BLACK]] as const;

/** Once round the mark. It runs behind the T and in front of the zero. */
const RING: readonly Painted[] = [
  painted(BRUSH_GREEN, {
    runs: [[
      [769.7, 659.7], [753, 640], [751.5, 614.4], [762, 587], [782, 561], [814.2, 534.2], [866.2, 500.7], [922.3, 472.4], [978.8, 444.5],
      [1015, 429], [1054.9, 419.9], [1100.7, 416.1], [1140, 421], [1164, 437], [1169.5, 460], [1157, 484], [1136, 510], [1089.5, 553.3],
      [1031, 591.9], [970, 624.1], [904.5, 648.8], [836, 663], [766, 660.8],
    ]],
    width: {
      left: [
        4.2, 4.6, 6.2, 6.3, 6, 5, 7.8, 7.6, 7.5, 6.2, 5.9, 6.4, 6, 5.8, 5.9, 5.2, 5, 5.9, 6.7, 8.1, 13.3, 13.2, 12.7, 11.9, 11, 10.2, 9.5, 8.9, 7.6, 7.6,
        8, 8, 8.1, 9.4, 9.7, 9.6, 9.9, 9.4, 9.2, 9.1, 9.1, 9, 8.4, 9, 8.6, 8.3, 8.9, 8.8, 8.9, 8.2, 7.8, 7.8, 8.4, 7.7, 7.4, 7.2, 7.7, 8.2, 7.2, 1.3,
      ],
      right: [
        4.4, 4.6, 6.1, 6.4, 6.4, 7.3, 6.9, 6.7, 6.2, 6.7, 7.3, 7.3, 7.1, 6.7, 6.1, 6, 6, 7.5, 6.9, 9.2, 13.5, 13.4, 13, 11.9, 10.9, 10.3, 9.8, 10.1, 9.8, 8.9,
        8.5, 8.5, 8.7, 8.3, 7.4, 7.5, 9.1, 9.2, 9.4, 9.5, 9.3, 8.7, 8.2, 8.9, 8.8, 8.5, 9.1, 9.1, 8.8, 8.4, 8, 7.9, 8.2, 8.4, 8.1, 7.7, 6, 4.6, 4.9, 2.4,
      ],
    },
    rough: [
      [0.35, 0.35, 0.35, 0.35, 0.6, 0.9, 0.5, 0.35, 0.35, 0.35, 0.35, 0.35, 0.35, 0.35, 0.35, 0.35, 0.35, 0.35, 0.35, 0.35, 0.35],
      [0.5, 0.5, 0.5, 0.5, 0.8, 1.2, 1.4, 0.7, 0.5, 0.9, 1.4, 1.7, 1.4, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5],
    ],
    grain: 1.8, seed: 61,
  },
  [[850, 8], [851, 60], [852, 253], [853, 850], [854, 967], [855, 1005], [856, 1036]],
  [[856, 0], [857, 60], [858, 330], [859, 767], [860, 902], [861, 970], [862, 1006], [863, 1036]]),
  // A few bristles go their own way before the brush comes down in full.
  painted(BRUSH_GREEN, {
    runs: [[[908, 468], [930, 452.5], [955, 441], [1000, 431]]],
    width: { left: [1, 4.5, 6, 6.5, 6, 3], right: [1, 4.5, 5.5, 6, 6, 4] },
    rough: [0.8, 1.4], grain: 1.8, seed: 62,
  }, [[853, 90]], [[858, 0]]),
];

/** Every letter of the address starts below its place and comes up along the same curve; `from` is when it sets off. */
const RISE = { from: 668.1, to: 603, ticks: 5.05, curve: [0.052, 0.722, 0.063, 0.979] } as const;
const rise = (from: number): Keys => [[from, RISE.from], [from + RISE.ticks, RISE.to, RISE.curve] satisfies Key];
const letter = (text: string, x: number, from: number): Word =>
  ({ text, from: Math.floor(from), to: Infinity, x, y: rise(from), size: 177.3 });
const ADDRESS: readonly Word[] = [
  letter("t", 779.3, 863.68), letter("0", 841.7, 865), letter(".", 949.8, 866.04), letter("a", 983.7, 867.26), letter("i", 1074.3, 868.46),
];
const TRY_IT: Word = {
  text: "try it", font: "label", from: ADDRESS_FROM, to: Infinity, x: 713.8, y: [[864, 461], [872, 488.1, [0.084, 0.635, 0.202, 0.957]]], size: 28.41,
};

export function draw(stage: Stage, tick: number): void {
  stage.background(WHITE);
  if (tick >= ADDRESS_FROM) return drawWords(stage, [TRY_IT, ...ADDRESS], tick, BLACK);
  const place = { ...MARK, size: sample(MARK.size, tick) };
  const [across, apart] = [GAP.colon, sample(GAP.dots, tick)];
  const part = (colors: Partial<Record<MarkPart, string>>): void => drawMark(stage, place, colors, {
    t: [sample(GAP.t, tick), 0], upper: [across, -apart], lower: [across, apart], zero: [sample(GAP.zero, tick), 0],
  });
  part({ zero: hold(ZERO_COLOR, tick) });
  drawPainted(stage, RING, tick);
  part({ t: BLACK, upper: BLACK, lower: BLACK });
}
