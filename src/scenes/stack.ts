/** "Scaling" multiplies into a wall of sliced copies, then folds back and dives into its own "a". */
import { rect, type Shape } from "../engine/shape.ts";
import { HEIGHT, WIDTH, type Stage } from "../engine/stage.ts";
import { sample, type Keys, type Track } from "../engine/track.ts";
import { guides, type Box } from "../parts/guides.ts";
import { BLACK, CREAM, WHITE } from "../parts/palette.ts";
import { drawWords, type Word } from "../parts/words.ts";
import { drawThroughLens } from "./scaling.ts";

/** The wall is laid out in em of the word in its middle, from the left end of that word's baseline. */
const SIZE: Keys = [
  [52, 275.1], [53, 231.8], [64, 196.7, [0.079, 0.288, 0.193, 0.656]], [74, 189.9, [0.176, 0.25, 0.272, 0.625]],
  [75, 190.5], [76, 192.2], [77, 195.75], [78, 202.25],
];
/** The middle of the wall, and the point of the frame it stays on. */
const MIDDLE = { x: 1.63, y: -0.3575 };
const ANCHOR = { x: 960, y: 543.8 };

/** Copies slide out from the middle one and are cut off where the copy in front of them begins. */
const CUTS = { left: -0.211, right: 3.46, above: [-0.949, -1.702], below: [0.246, 1.019] } as const;
/** On the first and the last tick the cuts lie further out: at the sides by this much, above and below by a part of it. */
const CUT_OUT: Keys = [[54, 0.035], [55, 0], [76, 0], [77, 0.06]];
const CUT_OUT_ROWS = 0.4;
/** The copies above and below start and end a little too large. */
const SWELL: Keys = [[54, 1.017], [55, 1.0125], [56, 1.0085], [57, 1.005], [59, 1], [75, 1], [76, 1.008], [77, 1.028]];
const FAR = 9;

/** How far the copies to the left of each row have slid; those to the right follow at their own rate. */
const SLIDE_0: Keys = [
  [54, 0.696], [64, 1.687, [0.075, 0.597, 0.318, 0.986]], [72, 1.687], [73, 1.68], [74, 1.593], [75, 1.494], [76, 1.316],
  [77, 0.837],
];
const SLIDE_1: Keys = [
  [56, 0.424], [66, 1.318, [0.04, 0.494, 0.208, 0.98]], [71, 1.318], [74, 1.112, [0.715, 0.082, 0.905, 0.297]], [75, 0.906],
];
const SLIDE_2: Keys = [
  [59, 0.546], [69, 0.849, [0.087, 0.309, 0.234, 1.036]], [70, 0.848], [74, 0.488, [0.808, 0.105, 0.955, 0.253]],
];

interface Row {
  /** Height of the copies at the sides, and of the one in the middle column. A copy is there from its first key to its last. */
  readonly sides: number;
  readonly middle?: Keys;
  readonly slide: Keys;
  /** What the slide to the right adds to and multiplies the slide to the left by. */
  readonly right: readonly [offset: number, rate: number];
  readonly top: number;
  readonly bottom: number;
}
const ROWS: readonly Row[] = [
  { sides: 0.0125, slide: SLIDE_0, right: [0.141, 0.81], top: -FAR, bottom: FAR },
  {
    sides: -0.809, slide: SLIDE_1, right: [0.013, 0.974], top: CUTS.above[1], bottom: CUTS.above[0],
    middle: [
      [54, -0.375], [63, -0.81, [0.073, 0.484, 0.229, 0.973]], [71, -0.81], [74, -0.757, [0.713, -0.033, 0.904, 0.323]],
      [77, -0.407, [0.662, 0.21, 0.85, 0.541]],
    ],
  },
  {
    sides: 0.755, slide: SLIDE_1, right: [0.013, 0.974], top: CUTS.below[0], bottom: CUTS.below[1],
    middle: [
      [54, 0.259], [55, 0.477], [63, 0.755, [0.102, 0.271, 0.212, 0.941]], [71, 0.755], [74, 0.693, [0.738, -0.024, 0.913, 0.265]],
      [77, 0.306, [0.664, 0.226, 0.857, 0.534]],
    ],
  },
  {
    sides: -1.403, slide: SLIDE_2, right: [0.151, 0.733], top: -FAR, bottom: CUTS.above[1],
    middle: [
      [56, -1.202], [65, -1.416, [0.088, 0.317, 0.219, 0.931]], [70, -1.416], [74, -1.273, [0.783, 0.035, 0.95, 0.323]],
      [75, -1.056],
    ],
  },
  {
    sides: 1.301, slide: SLIDE_2, right: [0.151, 0.733], top: CUTS.below[1], bottom: FAR,
    middle: [
      [56, 1.062], [65, 1.278, [0.109, 0.399, 0.244, 0.918]], [70, 1.277], [74, 1.136, [0.772, 0.042, 0.924, 0.288]],
      [75, 0.92],
    ],
  },
];

/** The guides are symmetrical about the middle of the wall: how far right of and below it they run. */
interface Guide { readonly from: number; readonly to: number; readonly halfWidth: Track; readonly halfHeight: Track }
const INNER: Guide = {
  from: 52, to: 79,
  halfWidth: [[52, 1.672], [53, 1.751], [54, 1.752], [58, 1.735], [62, 1.73]],
  halfHeight: [[52, 0.4885], [53, 0.501], [54, 0.4975], [56, 0.4842], [58, 0.4725], [60, 0.4685], [62, 0.467], [75, 0.4683], [76, 0.472], [77, 0.481], [78, 0.5035]],
};
const ROW_GUIDE: Guide = {
  from: 56, to: 78, halfWidth: FAR,
  halfHeight: [[56, 1.048], [66, 1.238, [0.075, 0.329, 0.263, 0.919]], [70, 1.238], [77, 1.1395, [0.643, 0.147, 0.264, 0.261]]],
};
const OUTER: Guide = {
  from: 58, to: 79,
  halfWidth: [
    [58, 2.941], [69, 3.381, [0.04, 0.087, 0.192, 0.913]], [70, 3.38], [74, 3.26, [0.71, 0.192, 0.891, 0.362]], [77, 3.088],
    [78, FAR],
  ],
  halfHeight: [[58, 1.498], [69, 1.938, [0.056, 0.33, 0.248, 0.994]], [73, 1.938], [78, 2.125, [0.7, -0.064, 0.883, 0.475]]],
};
/** In film pixels. */
const GUIDE_PERIOD: Keys = [
  [52, 45.4], [53, 39.2], [55, 36.36], [58, 34.36], [62, 32.9], [66, 32.08], [74, 31.32], [75, 31.52], [76, 32.1], [77, 33.33],
  [78, 35.95],
];
const GUIDE_REACH = { wide: 81.86 };

/** The word in the middle ends by zooming into itself behind the innermost guides, in em of the wall. */
const DIVE = {
  size: [[73, 1], [74, 1.038], [75, 1.35], [76, 2.112], [77, 3.801], [78, 8.504]],
  x: [[73, 0], [74, -0.055], [75, -0.463], [76, -1.336], [77, -3.526], [78, -10.692]],
  y: [[73, 0], [74, 0.011], [75, 0.095], [76, 0.305], [77, 0.768], [78, 2.057]],
} satisfies Record<string, Keys>;

const LABEL = { font: "label", size: 38.6 } as const;
const LABELS: readonly Word[] = [
  { ...LABEL, text: "team size", from: 62, to: 72, x: [[62, 692.1], [70, 668.3, [0.1, 0.6, 0.3, 1]], [71, 672.3]], y: 140.5 },
  {
    ...LABEL, text: "raised funds", from: 62, to: 78, y: 950.6,
    x: [[62, 979.2], [70, 1028.1, [0.096, 0.382, 0.25, 0.785]], [74, 1012.6, [0.769, -0.387, 0.923, 0.037]], [77, 897, [0.1, 0.275, 0.483, -0.2]]],
  },
  {
    ...LABEL, text: "valuation", from: 64, to: 74, y: 294.6,
    x: [[64, 326.3], [69, 306.5, [0.16, 0.185, 0.113, 0.621]], [73, 318.5, [0.259, -0.017, 0.598, -0.131]]],
  },
  {
    ...LABEL, text: "$10m ARR", from: 64, to: 74, y: 499.4,
    x: [[64, 1622], [67, 1648.6, [0.305, 0.284, 0.106, 0.488]], [73, 1582, [0.676, -0.249, 0.894, 0.57]]],
  },
  {
    ...LABEL, text: "$1m", from: 65, to: 74, y: 379.4,
    x: [[65, 286], [70, 256.1, [0.122, 0.415, 0.224, 0.751]], [73, 260.2, [0.448, -0.246, 0.571, -0.196]]],
  },
  {
    ...LABEL, text: "$5m ARR", from: 65, to: 75, y: 625.7,
    x: [
      [65, 1602.8], [66, 1628.6], [67, 1639], [69, 1650.8], [70, 1651.9], [71, 1649.3], [72, 1641.7], [73, 1627.3], [74, 1542.4],
    ],
  },
  {
    ...LABEL, text: "$10m", from: 67, to: 76, y: 499.4,
    x: [[67, 189.5], [72, 168.4, [0.117, 0.042, 0.244, 0.903]], [75, 189.8, [0.1, -0.173, 0.314, -0.174]]],
  },
  {
    ...LABEL, text: "$100k MRR", from: 67, to: 76, y: 757.4,
    x: [[67, 1555], [71, 1588.6, [0.3, -0.045, 0.1, 0.748]], [74, 1551.7, [0.475, 0.057, 0.748, -0.147]], [75, 1513.1]],
  },
  {
    ...LABEL, text: "$50m", from: 69, to: 78, y: 625.4,
    x: [[69, 141.6], [73, 125.9, [0.1, 0.098, 0.296, 0.841]], [77, 171.4, [0.684, 0.139, 0.88, 0.541]]],
  },
  {
    ...LABEL, text: "revenue", from: 69, to: 77, y: 831.7,
    x: [[69, 1451.4], [73, 1473, [0.05, -0.206, 0.268, 1.307]], [76, 1382.3, [0.1, 0.377, 0.413, -0.18]]],
  },
];

/** On the first frame the scene before still shows in the corners. */
const LEFTOVER = { tick: 52, left: 457, right: 1463, top: 175, bottom: 920 };
const CORNERS: Shape = [
  ...rect(0, 0, LEFTOVER.left, LEFTOVER.top),
  ...rect(LEFTOVER.right, 0, WIDTH - LEFTOVER.right, LEFTOVER.top),
  ...rect(0, LEFTOVER.bottom, LEFTOVER.left, HEIGHT - LEFTOVER.bottom),
  ...rect(LEFTOVER.right, LEFTOVER.bottom, WIDTH - LEFTOVER.right, HEIGHT - LEFTOVER.bottom),
];

export function draw(stage: Stage, tick: number): void {
  stage.background(BLACK);
  if (tick === LEFTOVER.tick) stage.clipped(CORNERS, () => drawThroughLens(stage, tick));
  const size = sample(SIZE, tick);
  stage.within({ x: ANCHOR.x - MIDDLE.x * size, y: ANCHOR.y - MIDDLE.y * size, scale: size }, () => {
    for (const row of ROWS) drawRow(stage, row, tick);
    drawMiddle(stage, tick);
    const style = { color: CREAM, period: sample(GUIDE_PERIOD, tick) / size, reach: GUIDE_REACH };
    for (const guide of [INNER, ROW_GUIDE, OUTER]) {
      if (tick >= guide.from && tick < guide.to) guides(stage, around(guide, tick), style);
    }
  });
  drawWords(stage, LABELS, tick, WHITE);
}

const around = ({ halfWidth, halfHeight }: Guide, tick: number): Box => {
  const [w, h] = [sample(halfWidth, tick), sample(halfHeight, tick)];
  return { left: MIDDLE.x - w, right: MIDDLE.x + w, top: MIDDLE.y - h, bottom: MIDDLE.y + h };
};

function drawRow(stage: Stage, { sides, middle, slide, right, top, bottom }: Row, tick: number): void {
  const further = sample(CUT_OUT, tick);
  const away = middle ? Math.sign(sides) * further * CUT_OUT_ROWS : 0;
  const copy = (x: number, y: number, left: number, end: number, size = 1): void =>
    stage.clipped(rect(left, top + away, end - left, bottom - top), () => stage.text("Scaling", x, y, { size, color: CREAM }));
  if (middle && shows(middle, tick)) {
    const size = sample(SWELL, tick);
    copy(MIDDLE.x * (1 - size), sample(middle, tick), -FAR, FAR, size);
  }
  if (!shows(slide, tick)) return;
  const out = sample(slide, tick);
  copy(-out, sides, -FAR, CUTS.left - further);
  copy(right[0] + right[1] * out, sides, CUTS.right + further, FAR);
}

const shows = (keys: Keys, tick: number): boolean => tick >= keys[0][0] && tick <= keys[keys.length - 1][0];

function drawMiddle(stage: Stage, tick: number): void {
  const box = around(INNER, tick);
  const word = (): void =>
    stage.text("Scaling", sample(DIVE.x, tick), sample(DIVE.y, tick), { size: sample(DIVE.size, tick), color: CREAM });
  if (tick < DIVE.size[1][0]) word();
  else stage.clipped(rect(box.left, box.top, box.right - box.left, box.bottom - box.top), word);
}
