/**
 * "Introducing T:0": the green cell fills the frame while the mark comes together on it. On white the mark shrinks
 * under a burst of sketches, then reads on as the first word of "T:0 is your AI accountant & finance team".
 */
import type { Stage } from "../engine/stage.ts";
import { hold, sample, type Keys } from "../engine/track.ts";
import { doodles } from "../parts/doodles.ts";
import { cellGuides, greenCell } from "../parts/greenCell.ts";
import { halftone, type Halftone, type Rgb } from "../parts/halftone.ts";
import { drawLabel, type Label } from "../parts/label.ts";
import { drawMark, type MarkPart } from "../parts/logo.ts";
import { BLACK, WHITE } from "../parts/palette.ts";
import { drawWords, type Word } from "../parts/words.ts";

/** First tick on white, the first without the mark, and the first with dots behind the words. */
const [ON_WHITE, NO_MARK, DOTS] = [526, 553, 563];

/** The mark on green. The parts slide to their places by these many cap heights. */
const MARK = { x: 958, y: 539.95 } as const;
const MARK_SIZE: Keys = [[521, 359.5], [522, 358.6], [523, 354.8], [524, 354.8], [525, 343.9]];
const SLIDE: Record<MarkPart, { readonly axis: "x" | "y"; readonly by: Keys }> = {
  t: {
    axis: "x",
    by: [
      [510, -0.4115], [511, -0.2383], [512, -0.2383], [513, -0.1557], [514, -0.1055], [515, -0.1055], [516, -0.0719],
      [517, -0.0719], [518, -0.0479], [519, -0.0312], [520, -0.0187], [521, -0.01], [522, -0.0043], [523, 0.0005], [525, 0.0023],
    ],
  },
  upper: {
    axis: "y",
    by: [
      [511, -0.1416], [512, -0.1416], [513, -0.0843], [514, -0.0564], [515, -0.0564], [516, -0.0386], [517, -0.0386],
      [518, -0.0264], [519, -0.0175], [520, -0.0105], [521, -0.0058], [522, -0.0023], [523, 0],
    ],
  },
  lower: {
    axis: "y",
    by: [
      [513, 0.1735], [514, 0.0934], [515, 0.0934], [516, 0.06], [517, 0.06], [518, 0.0386], [519, 0.0244], [520, 0.0155],
      [521, 0.0074], [522, 0.0029], [523, 0],
    ],
  },
  zero: {
    axis: "x",
    by: [
      [510, 0.5291], [511, 0.3088], [512, 0.3088], [513, 0.2039], [514, 0.1385], [515, 0.1385], [516, 0.0943], [517, 0.0943],
      [518, 0.0628], [519, 0.0406], [520, 0.0239], [521, 0.0125], [522, 0.0052], [523, -0.0005], [525, -0.0026],
    ],
  },
};
/** The first tick of each part of the colon, and the colours the zero goes through. */
const [UPPER_FROM, LOWER_FROM] = [511, 513];
const ZERO_COLOR = [[510, "#6efdcd"], [514, "#357d64"], [516, BLACK]] as const;

const INTRODUCING: Label = {
  text: "Introducing", to: ON_WHITE,
  places: [
    [512, 321.4, 624, 53.53], [513, 349.2, 667.25, 42.86], [515, 349.2, 743.25, 42.86], [516, 353.3, 742.8, 41.3],
    [517, 411.3, 742.8, 41.3], [518, 501.2, 742, 38.26], [524, 501.2, 760, 38.26], [525, 501.2, 790, 38.26],
  ],
};

/** On white: where the middle of the mark is, and its cap height. */
const WORDMARK = {
  x: [
    [538, 958], [539, 955.4], [540, 951.35], [541, 943.1], [542, 929.3], [543, 806.5], [544, 599.6], [545, 589.7], [546, 585.2],
    [547, 582.5], [548, 580.6], [549, 579.5], [550, 578.6], [552, 577.7],
  ],
  y: [[538, 540], [539, 540.45], [549, 540.5], [550, 538.9], [551, 533.9], [552, 518.9]],
  size: [
    [526, 186.9], [527, 165.8], [528, 158.7], [529, 155.1], [530, 153.4], [531, 152.9], [532, 152.3], [533, 152], [534, 151.5],
    [535, 151.4], [536, 152.6], [537, 155.4], [538, 172.5], [539, 188.9], [540, 192.7], [541, 193.6], [542, 194],
  ],
} satisfies Record<string, Keys>;
/** The cap height at which the sketches are drawn full size. */
const SKETCHED_AT = 152;

const WORDS: readonly Word[] = [
  { text: "is", from: 544, to: 553, x: 804, y: [[544, 656.6], [549, 633.2, [0.121, 0.38, 0.235, 0.819]], [552, 609.5, [0.221, 0.12, 0.676, -0.002]]], size: 260.6 },
  { text: "your", from: 548, to: 553, x: 1026.3, y: [[548, 661.2], [549, 646.9], [552, 613.5, [0.1, 0.445, 0.372, -0.192]]], size: 260.58 },
  { text: "AI", from: 553, to: 567, x: [[553, 830.5], [557, 815.4, [0.577, -0.031, 0.848, -0.077]], [560, 266.8, [0.627, -0.338, 0.347, 1.331]], [565, 218.4, [0.03, 0.281, 0.677, -0.2]], [566, 148]], y: [[553, 670], [558, 631.5, [0.028, 0.654, 0.23, 0.819]], [566, 626, [0, 1.2, 0, 0.995]]], size: 240.7 },
  { text: "accountant", from: 559, to: 568, x: [[559, 514.6], [563, 514.6], [567, 459.6, [0.667, -0.076, 0.857, 0.543]]], y: [[559, 654.4], [567, 627.4, [0.063, 0.645, 0.185, 0.85]]], size: 241.31 },
  { text: "&", from: 568, to: 583, x: [[568, 324.6], [579, 194.6, [0.029, 0.662, 0.102, 1.018]]], y: 625.9, size: 241.34 },
  { text: "finance", from: 571, to: 583, x: [[571, 451.2], [582, 385.6, [0.082, 0.571, 0.222, 1.05]]], y: 627.5, size: 241.47 },
  { text: "team", from: 573, to: 583, x: [[573, 1276.2], [582, 1181.6, [0.062, 0.606, 0.213, 0.964]]], y: 627.2, size: 241.07 },
];

/** The dots behind the words grow in three jumps. In film pixels. */
const PITCH: Keys = [
  [563, 12.6], [564, 20.98], [565, 25.03], [566, 27.37], [567, 56.63], [568, 65.01], [569, 68.93], [570, 71.48], [571, 73.23],
  [572, 74.4], [573, 136.68], [574, 157.22], [575, 164.94], [576, 169.48], [577, 172.44], [578, 174.61], [579, 176.18],
  [580, 177.36], [581, 178.23], [582, 178.84],
];
const PULL: Keys = [[567, 0], [568, 0.0024], [569, 0.0369], [570, 0.0493], [571, 0.0574], [572, 0.0633], [573, 0.0222], [574, 0.02]];
/** Small dots fade out evenly up to this far from the middle, large ones by `FAR_TINT`. */
const REACH: Keys = [[563, 200], [564, 300], [565, 370], [566, 430], [567, 855], [568, 955], [569, 970], [570, 985]];
const LARGE = 573;
const [NEAR, PAPER]: readonly [Rgb, Rgb] = [[165, 181, 244], [255, 255, 255]];
const FAR_TINT: Halftone["tint"] = [
  [0, NEAR], [550, [177, 192, 244]], [650, [183, 197, 246]], [750, [195, 206, 250]], [850, [208, 216, 253]],
  [950, [221, 229, 254]], [1050, [235, 241, 254]], [1200, PAPER],
];
const COLUMN_FROM_ABOVE: Keys = [
  [573, 0], [574, 2], [575, 4], [576, 7], [577, 10.5], [578, 16], [579, 22.5], [580, 32.5], [581, 47.5], [582, 78.5],
];
const COLUMN_FROM_BELOW: Keys = [
  [573, 0], [574, 3.5], [575, 6], [576, 9.5], [577, 14], [578, 20.5], [579, 29], [580, 42], [581, 61.5], [582, 100.5],
];

export function draw(stage: Stage, tick: number): void {
  if (tick < ON_WHITE) return onGreen(stage, tick);
  stage.background(WHITE);
  if (tick >= DOTS) halftone(stage, dotsAt(tick));
  if (tick < NO_MARK) wordmark(stage, tick);
  drawWords(stage, WORDS, tick, BLACK);
}

function onGreen(stage: Stage, tick: number): void {
  stage.background(BLACK);
  cellGuides(stage, tick);
  greenCell(stage, tick, () => {
    const colors = {
      t: BLACK, upper: tick < UPPER_FROM ? undefined : BLACK, lower: tick < LOWER_FROM ? undefined : BLACK,
      zero: hold(ZERO_COLOR, tick),
    };
    const slid = (part: MarkPart): readonly [number, number] => {
      const by = sample(SLIDE[part].by, tick);
      return SLIDE[part].axis === "x" ? [by, 0] : [0, by];
    };
    const shift = { t: slid("t"), upper: slid("upper"), lower: slid("lower"), zero: slid("zero") };
    drawMark(stage, { ...MARK, size: sample(MARK_SIZE, tick) }, colors, shift);
    drawLabel(stage, INTRODUCING, tick);
  });
}

function wordmark(stage: Stage, tick: number): void {
  const place = { x: sample(WORDMARK.x, tick), y: sample(WORDMARK.y, tick), size: sample(WORDMARK.size, tick) };
  const scale = place.size / SKETCHED_AT;
  drawMark(stage, place, { t: BLACK, upper: BLACK, lower: BLACK, zero: BLACK });
  stage.within({ x: place.x * (1 - scale), y: place.y * (1 - scale), scale }, () => doodles(stage, tick));
}

function dotsAt(tick: number): Halftone {
  const large = tick >= LARGE;
  return {
    pitch: sample(PITCH, tick), pull: sample(PULL, tick),
    tint: large ? FAR_TINT : [[0, NEAR], [sample(REACH, tick), PAPER]], squash: large ? 1.75 : 1.1,
    slide: [sample(COLUMN_FROM_ABOVE, tick), sample(COLUMN_FROM_BELOW, tick)],
  };
}
