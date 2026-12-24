/**
 * Out of the crossed-out words and onto a line through the years: 2026, 2022 where the AI era starts, 2020, and a long
 * way back to 1920. Then a hard cut: the years lie on their sides, and the lines beside them become a spreadsheet.
 */
import { clamp } from "../engine/ease.ts";
import { circle } from "../engine/shape.ts";
import { HEIGHT, WIDTH, type Stage } from "../engine/stage.ts";
import { hold, perTick, sample, type Keys, type Track } from "../engine/track.ts";
import { crossOut } from "../parts/crossOut.ts";
import { GUIDE_ALPHA } from "../parts/guides.ts";
import { BLACK, CREAM, WHITE } from "../parts/palette.ts";
import { ROWS, ruledSheet } from "../parts/ruledSheet.ts";
import { dashedArrow, pointingArrows } from "../parts/timelineArrows.ts";
import { drawWord, drawWords, type Word } from "../parts/words.ts";

/** The tick of the hard cut from the line to the years on their sides. */
const CUT = 379;

export function draw(stage: Stage, tick: number): void {
  stage.background(BLACK);
  if (tick < CUT) lineOfYears(stage, tick);
  else yearsOnTheirSides(stage, tick);
}

// --- the line -------------------------------------------------------------------------------------------------------

/** The dashed line: where it lies, and the length of a dash plus the gap after it. In film pixels. */
const LINE = {
  y: [[330, 456.5], [350, 195.8, [0.087, 0.485, 0.104, 0.988]], [356, 195.8], [378, 15.8, [0.674, -0.022, 0.934, 0.403]]],
  period: [[330, 34.09], [332, 46.59, [0.3, 0.089, 0.1, 0.438]], [351, 63.68, [0.102, 0.354, 0.227, 1.015]]],
  /** Where its first dash starts. */
  start: perTick(330, [
    28.8, 14.2, 42.8, 13.2, 15.4, 2.3, 13.1, 42, 28, 29.1, 46.5, 22.5, 24.8, 3.1, 28.9, 18.8, 46.2, 35.8, 63.2, 12.1, 17.6, 25, 38.6,
    26.2, 56, 35.3, 54.5, 14.2, 9.8, 51.6, 18, 41.1, 59.3, 9.7, 20.2, 28.1, 33.8, 37, 39.2, 39.3, 39.6, 39.4,
  ]),
  alpha: 0.42,
} satisfies Record<string, Track>;
/** At this period everything on the line has the size given below; closer or further away it grows and shrinks with it. */
const FULL_PERIOD = 63.68;

/** A year on the line: a dot, and a line down from it. Lengths are in film pixels at full size. */
interface Year {
  readonly from: number;
  readonly to: number;
  readonly x: Keys;
  /** The bottom end of the line, in the frame. */
  readonly end: Track;
  readonly width: Track;
  readonly dot: number;
  /** How far the middle of the dot lies under the dashed line. */
  readonly drop: Track;
}

const YEARS: Readonly<Record<"y2026" | "y2022" | "y2020" | "y1920", Year>> = {
  y2026: {
    from: 330, to: 342,
    x: [[330, 1702.4], [331, 1706.3], [333, 1700.5], [339, 1754.5, [0.308, -0.136, 0.659, -0.187]], [341, 1848.3, [0.3, 0.176, 0.1, -0.076]]],
    end: [[330, 846], [331, HEIGHT]],
    width: [[330, 7], [331, 6.9], [332, 1.74], [333, 0.46], [334, 0.44], [335, 2.78]],
    dot: 4.5, drop: [[330, 30], [331, 23.2], [338, 0, [0.444, 0.959, 0.836, 0.859]], [341, -2.4, [0.325, 0.366, 0.197, 0.427]]],
  },
  y2022: {
    from: 330, to: 351,
    x: [
      [330, 1187.3], [331, 1053.6], [334, 890.7, [0.3, 0.45, 0.5, 0.85]], [338, 861.4, [0.283, 1.114, 0.675, 1.571]],
      [344, 1307.3, [0.8, 0.132, 0.95, 1.005]], [348, 1870, [0.22, 0.266, 0.41, 0.646]], [349, 1947], [352, 2170],
    ],
    end: perTick(330, [575.6, 672, 818, 909, 975, 1026, 1067, HEIGHT]),
    width: perTick(330, [7.05, 7.14, 4.13, 3.25, 2.96, 2.84, 2.75, 2.55, 2.02, 1.06, 0.19, 0.32, 0.69, 1.09, 1.54, 1.96, 2.4, 2.77]),
    dot: 6, drop: -0.4,
  },
  y2020: {
    from: 344, to: 356,
    x: [
      [344, 272.9], [349, 1033.7, [0.183, 0.148, 0.185, 0.583]], [352, 1271.1, [0.335, 0.403, 0.145, 0.062]],
      [355, 1909.5, [0.1, 0.017, 0.431, 0.11]],
    ],
    end: perTick(344, [428, 642, 938, 1024, 1075, HEIGHT]),
    width: 2.77, dot: 4.5, drop: -4.85,
  },
  y1920: {
    from: 353, to: CUT,
    x: [
      [353, 58], [354, 292.4], [357, 966.3, [0.153, 0.369, 0.434, 0.595]], [362, 1267, [0.05, -0.028, 0.1, 0.607]],
      [371, 1351.9, [0.387, 1.064, 0.831, 0.94]], [374, 1354.5],
    ],
    end: [...perTick(353, [333, 406, 546, 767, 902, 981, 1036, 1076, HEIGHT]), [377, HEIGHT], [378, 1055]],
    width: 2.76, dot: 6, drop: -0.35,
  },
};

const YEAR_WORDS: readonly Word[] = [
  { text: "2020", from: 330, to: 333, x: perTick(330, [464.9, 58, -224.9]), y: perTick(330, [587.1, 558.8, 538.8]), size: perTick(330, [94.54, 126.87, 148.68]) },
  {
    text: "2026", from: 332, to: 346,
    x: [[332, 1290.3], [335, 1216.2, [0.312, 0.285, 0.169, 0.506]], [343, 1510.4, [0.755, -0.224, 0.967, 0.943]], [344, 1671], [345, 1830.1]],
    y: [[332, 666.8], [344, 503.5, [0.064, 0.272, 0.234, 0.808]], [345, 500.3]],
    size: [[332, 152.06], [343, 208.9, [0.07, 0.191, 0.209, 0.801]], [344, 209.87], [345, 211.3]],
  },
  {
    text: "2022", from: 335, to: 354,
    x: [
      [335, 377.6], [337, 341.1, [0.3, -0.108, 0.1, 0.619]], [344, 760.5, [0.651, -0.059, 0.866, 0.621]],
      [347, 1207.4, [0.301, 0.276, 0.101, 0.303]], [349, 1362.4], [351, 1503.7], [352, 1584.4], [353, 1696.3],
    ],
    y: [[335, 639.8], [353, 490.8, [0.068, 0.466, 0.252, 0.979]]],
    size: [[335, 183.34], [351, 213.23, [0.039, 0.068, 0.215, 1.03]], [353, 213.33]],
  },
  {
    text: "2020", from: 344, to: CUT,
    x: [
      [344, -277.1], [345, -66.6], [349, 416.3, [0.128, 0.2, 0.366, 0.603]], [352, 650.5, [0.201, 0.28, 0.217, 0.127]], [353, 765.1],
      [356, 1435.3, [0.346, -0.132, 0.16, 0.583]], [357, 1523.3], [369, 1740.8, [0.058, 0.193, 0.219, 1.017]],
    ],
    y: [[344, 488.5], [354, 486, [0.141, 0.198, 0.151, 1.175]], [356, 486], [378, 306, [0.674, -0.022, 0.934, 0.403]]],
    size: [[344, 206.33], [354, 209.9, [0.18, 0.557, 0.204, 1.096]], [360, 209.9], [364, 210.3]],
  },
  {
    text: "1920", from: 353, to: CUT,
    x: [[353, -439], [354, -203.8], [355, 119.2], [367, 748.7, [0.121, 0.472, 0.21, 0.917]], [378, 759, [0.098, 0.479, 0.227, 1.087]]],
    y: [[355, 487.5], [357, 487.5], [378, 307.4, [0.686, -0.006, 0.936, 0.441]]], size: 209.14,
  },
];

/** The words of the scene before are still on their way out, with the strokes that cross them out. */
const ERA: Word = {
  text: "era", from: 330, to: 333, x: perTick(330, [960.4, 722.7, 553]), y: perTick(330, [293.6, 92.4, -76]), size: perTick(330, [526.81, 707.64, 838]),
};
const PRE_AI: readonly Word[] = [
  ERA,
  { text: "pre-", from: 330, to: 331, x: -483.4, y: 292.9, size: 524.55 },
  { text: "AI", from: 330, to: 332, x: perTick(330, [425, 3.4]), y: perTick(330, [293.7, 92.4]), size: perTick(330, [525.32, 706]) },
];

/** An upright guide line from the scene before fades out near the right edge. */
const OLD_GUIDE = {
  to: 334, width: 1.4, x: perTick(330, [1717.5, 1738.7, 1753.7, 1762.9]), period: perTick(330, [65.6, 88.1, 103.6, 114]),
  start: perTick(330, [38, 86.2, 87.8, 80]), alpha: perTick(330, [0.1, 0.062, 0.05, 0.012]),
} as const;

/** "AI era" stands on the line above 2022. Its letters start out of order: each is this many places on in the alphabet. */
const AI_ERA = {
  text: "AI era", from: 338,
  ahead: [[338, 3], [339, 1], [340, 0]],
  /** From the 2022 dot on the line to the left end of the words. */
  x: [[338, -39.2], [339, -44.1], [348, -60.6, [0.149, 0.119, 0.285, 0.765]]],
  y: [[338, -54], [348, -36.4, [0.062, 0.431, 0.232, 1.053]]],
  size: [[338, 36.8], [340, 37.28], [348, 39.02, [0.514, 0.915, 0.807, 0.903]]],
} as const;

function lineOfYears(stage: Stage, tick: number): void {
  const [y, period] = [sample(LINE.y, tick), sample(LINE.period, tick)];
  const scale = period / FULL_PERIOD;
  oldGuide(stage, tick);
  stage.line([sample(LINE.start, tick) - period, y], [WIDTH, y], { width: 1.7 * scale, color: CREAM, alpha: LINE.alpha, dash: [period / 2, period / 2] });
  drawWords(stage, PRE_AI, tick, CREAM);
  if (tick < ERA.to) crossOut(stage, { x: sample(ERA.x, tick), y: sample(ERA.y, tick), size: sample(ERA.size, tick) });
  for (const year of Object.values(YEARS)) drawYear(stage, year, tick, y, scale);
  drawWords(stage, YEAR_WORDS, tick, WHITE);
  aiEra(stage, tick, y);
  dashedArrow(stage, tick, arrowX(tick), y, scale);
  pointingArrows(stage, tick, sample(YEARS.y1920.x, tick), y);
}

function oldGuide(stage: Stage, tick: number): void {
  if (tick >= OLD_GUIDE.to) return;
  const { width, x, period, start, alpha } = OLD_GUIDE;
  const [at, length] = [sample(x, tick), sample(period, tick)];
  const style = { width, color: CREAM, alpha: sample(alpha, tick), dash: [length / 2, length / 2] as const, phase: length - sample(start, tick) };
  stage.line([at, 0], [at, HEIGHT], style);
}

function drawYear(stage: Stage, { from, to, x, end, width, dot, drop }: Year, tick: number, y: number, scale: number): void {
  if (tick < from || tick >= to) return;
  const at = sample(x, tick);
  const top = y + sample(drop, tick) * scale;
  const thick = sample(width, tick) * scale;
  // A line thinner than a pixel is a pixel wide and fainter.
  stage.line([at, top], [at, sample(end, tick)], { width: Math.max(1, thick), color: WHITE, alpha: clamp(thick) });
  stage.fill(circle(at, top, dot * scale), WHITE);
}

function aiEra(stage: Stage, tick: number, y: number): void {
  if (tick < AI_ERA.from) return;
  const by = hold(AI_ERA.ahead, tick);
  const [left, base] = [sample(YEARS.y2022.x, tick) + sample(AI_ERA.x, tick), y + sample(AI_ERA.y, tick)];
  const style = { font: "label", size: sample(AI_ERA.size, tick), color: WHITE } as const;
  stage.text(AI_ERA.text, left, base, style, ({ char, x }, _, paint) => {
    if (by === 0 || char === " ") paint();
    else stage.within({ x }, () => stage.text(String.fromCharCode(char.charCodeAt(0) + by), 0, 0, { ...style, size: 1 }));
  });
}

/** Where the right end of the dashed arrow is, in film pixels. */
const ARROW_X: Keys = [
  [339, 318], [343, 557, [0.659, 0.205, 0.847, 0.724]], [346, 1051, [0.341, 0.198, 0.152, 0.231]],
  [350, 1411, [0.223, 0.194, 0.062, 0.3]], [353, 1674, [0.1, 0.285, 0.26, -0.034]], [357, 2426, [0.31, -0.025, 0.113, 0.672]],
  [361, 2579, [0.145, 0.238, 0.382, 0.679]],
];
const arrowX = (tick: number): number => sample(ARROW_X, tick);

// --- the years on their sides ---------------------------------------------------------------------------------------

/** A year read upwards, under the start of its line. It slides to the right just before it is cut. In film pixels. */
interface SideYear extends Pick<Word, "text" | "size" | "tracking"> {
  /** How far the end of its first letter lies under its line. */
  readonly under: number;
  readonly to: number;
  readonly slide: Keys;
}

const SIDE_X = 279.55;
/** One for every row of the sheet, from the top. */
const SIDE_YEARS: readonly SideYear[] = [
  { text: "2026", size: 40.27, under: 103.9, to: 399, slide: [[392, 0], [398, 12.02, [0.8, 0.092, 0.95, 1.013]]] },
  { text: "2022", size: 40.27, under: 101.3, to: 398, slide: [[390, 0], [391, 0.19], [397, 16.96, [0.8, 0.148, 0.95, 0.909]]] },
  { text: "2000", size: 41.64, under: 113.2, to: 394, slide: [[387, 0.5], [393, 12.72, [0.647, 0.06, 0.883, 0.727]]] },
  { text: "1990", size: 40.7, under: 97.9, to: 397, slide: [[389, 0.2], [396, 23.2, [0.696, 0.104, 0.859, 0.576]]] },
];

/** The dashed guides that cross where the sheet starts: one down its left side, one that comes in from above. */
const SHEET_GUIDE = { width: 1.57, color: CREAM, alpha: GUIDE_ALPHA * 0.8, dash: [22, 22] } as const;
const SIDE_GUIDE = {
  from: 381, x: 244.22, end: perTick(381, [47, 154, 444, 798, 951, 1036, HEIGHT]),
  start: perTick(381, [24, 42.7, 24.5, 25.5, 4.3, 1.5, 10.3, 0.5, 21.3, 33.2, 38.1]),
} as const;
const LEVEL_GUIDE = { from: 400, start: 1, y: [[400, 9.95], [402, 46.3, [0.3, 0.484, 0.014, 1.183]]] } as const;

function yearsOnTheirSides(stage: Stage, tick: number): void {
  if (tick >= SIDE_GUIDE.from) {
    const { x, end, start } = SIDE_GUIDE;
    stage.line([x, 0], [x, sample(end, tick)], { ...SHEET_GUIDE, phase: -sample(start, tick) });
  }
  if (tick >= LEVEL_GUIDE.from) {
    const y = sample(LEVEL_GUIDE.y, tick);
    stage.line([LEVEL_GUIDE.start, y], [WIDTH, y], SHEET_GUIDE);
  }
  ruledSheet(stage, tick);
  SIDE_YEARS.forEach(({ text, size, tracking, under, to, slide }, row) => {
    if (tick < ROWS[row].first || tick >= to) return;
    const y = sample(ROWS[row].at, tick) + under;
    const word: Word = { text, size, tracking, from: 0, to, x: 0, y: 0 };
    stage.within({ x: SIDE_X + sample(slide, tick), y, turn: -Math.PI / 2 }, () => drawWord(stage, word, tick, CREAM));
  });
}
