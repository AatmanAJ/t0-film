/** "with AI": a prompt box between two words fills with requests, a green brush underlines them, then crosses one out. */
import { bezier, progress, type Curve } from "../engine/ease.ts";
import { sample, type Keys } from "../engine/track.ts";
import type { Stage } from "../engine/stage.ts";
import { paint, paintAll, stroke } from "../parts/brush.ts";
import { BLACK, BRUSH_GREEN, CREAM } from "../parts/palette.ts";
import { paperGuides } from "../parts/paperGuides.ts";
import { BOX, promptBox } from "../parts/promptBox.ts";
import { drawWord, drawWords, type Word } from "../parts/words.ts";

const WITH: Word = {
  text: "with", from: 106, to: 122,
  x: [[106, 570], [114, 370.5, [0.124, 0.676, 0.081, 0.959]], [115, 368.8], [116, 357.6], [117, 325.7], [118, 246], [119, -22.3], [120, -298.2], [121, -551]],
  y: [[106, 402.5], [116, 402.3], [117, 401], [118, 397.9], [119, 391.4], [120, 374.8], [121, 344.5]],
  size: [[106, 241.2], [115, 241.2], [116, 241.5], [117, 243.9], [118, 249.1], [119, 260.5], [120, 287.2], [121, 313.8]],
};
const AI: Word = {
  text: "AI", from: 107, to: 121,
  x: [[107, 1160.1], [108, 1269], [115, 1340.8, [0.12, 0.331, 0.217, 0.799]], [116, 1348.1], [117, 1376.5], [118, 1454.2], [119, 1754.4], [120, 2080]],
  y: [[107, 836.3], [115, 836.3], [116, 836.7], [117, 839.4], [118, 845.8], [119, 859.5], [120, 894.6]],
  size: [[107, 240.65], [115, 240.71], [116, 241], [117, 243.3], [118, 248.5], [119, 259.9], [120, 286.4]],
};

/** The box appears after "with", shows its placeholder until the first request, and leaves for a close-up of itself. */
const BOX_FROM = 107;
const REQUESTS_FROM = 131;
const CLOSE_UP_FROM = 162;
const VIEW = {
  /** Width and centre of the box in pixels. */
  width: [
    [107, 598.2], [108, 778.3], [109, 802.4], [110, 800.8], [113, 764.6, [0.34, 0.146, 0.151, 0.304]], [115, 755.2],
    [116, 756.5], [117, 762], [118, 774.5], [119, 820], [120, 905.5], [131, 1287.7, [0.099, 0.484, 0.121, 0.986]], [143, 1287.7],
    [152, 1437.8, [0.193, 0.676, 0.062, 0.893]], [161, 1473, [0.715, 0.205, 0.908, 0.249]],
  ],
  x: [[153, 960], [161, 977.6, [0.714, 0.067, 0.891, 0.275]]],
  y: [[118, 550], [131, 554.3, [0.05, 0.4, 0.3, 1]], [143, 554.3], [152, 556, [0.1, 0.5, 0.3, 1]], [157, 556.5], [160, 558.4], [161, 561]],
} satisfies Record<string, Keys>;
const CLOSE_UP = {
  scale: 2.4,
  top: 311,
  left: [[162, 304.5], [177, 316.5, [0.056, 0.51, 0.105, 1.128]], [185, 279.8, [0.688, 0.219, 0.833, 0.572]], [186, 229.7]] as Keys,
};

/** Requests are typed word by word: each word rises into its line, one after the other. In pixels and ticks. */
const RISE = { by: 38.5, ticks: 8.9, curve: [0.07, 0.83, 0.14, 1] as Curve };
const TYPE = { font: "textMedium", color: "#171715" } as const;
interface Line {
  readonly y: number;
  /** When the first word sets off, and how much later each of the others does. */
  readonly start: number;
  readonly every: number;
  /** Every word with its left end and the tick it is first seen. */
  readonly words: ReadonlyArray<readonly [text: string, x: number, from: number]>;
}
interface Request {
  readonly from: number;
  readonly to: number;
  readonly size: number;
  readonly tracking: number;
  readonly lines: readonly Line[];
}
/** Positions from the middle of the box. */
const REQUESTS: readonly Request[] = [
  {
    from: REQUESTS_FROM, to: 144, size: 57.9, tracking: -0.016,
    lines: [
      {
        y: -92.1, start: 130.3, every: 0.361,
        words: [
          ["Add", -571.2, 131], ["a", -447.1, 131], ["new", -401.4, 132], ["table", -272.3, 132], ["to", -124.4, 132],
          ["our", -57.4, 133], ["db", 45.2, 133], ["to", 131, 134], ["store", 198.5, 134],
        ],
      },
      {
        y: -22.5, start: 133.65, every: 0.3,
        words: [
          ["user", -571.1, 134], ["preferences", -439.2, 135], ["and", -103.8, 135], ["implement", 10.7, 136], ["a", 307.1, 136],
          ["settings", 353, 136],
        ],
      },
      { y: 47.3, start: 135.55, every: 0, words: [["page", -571, 136]] },
    ],
  },
  {
    from: 144, to: CLOSE_UP_FROM, size: 68.9, tracking: -0.02,
    lines: [{
      y: -85.6, start: 142.81, every: 0.9,
      words: [["Create", -568.7, 144], ["blog", -338.4, 145], ["posts,", -184, 146], ["ad", 26.9, 147], ["creatives", 122.1, 148]],
    }],
  },
];
const CLOSE_UP_WORDS: readonly Word[] = [
  {
    text: "Optimize", from: CLOSE_UP_FROM, to: 187, font: "textMedium", tracking: -0.027,
    x: [[162, 428.4], [176, 451.5, [0.061, 0.705, 0.222, 0.973]], [185, 414.4, [0.659, 0.117, 0.866, 0.595]], [186, 364.2]],
    y: [[162, 610.9], [163, 599.1], [164, 595.9], [167, 593.5, [0.2, 0.7, 0.5, 1]], [178, 589.2]],
    size: [[162, 152.66], [176, 166.2, [0.05, 0.6, 0.2, 1]]],
  },
  {
    text: "Finances", from: 163, to: 187, font: "textMedium", tracking: -0.033,
    x: [[163, 1113], [175, 1157.9, [0.091, 0.41, 0.219, 0.951]], [177, 1158.5], [185, 1195.7, [0.6, 0.1, 0.8, 0.7]], [186, 1222.5]],
    y: [[163, 659.6], [164, 609.3], [165, 602.2], [168, 595, [0.2, 0.6, 0.5, 1]], [179, 589.3, [0.2, 0.6, 0.5, 1]]],
    size: [[163, 158.54], [175, 166.15, [0.1, 0.5, 0.25, 1]]],
  },
];

const LABEL = { font: "label", size: 38.4 } as const;
const LABELS: readonly Word[] = [
  { ...LABEL, text: "code", from: 130, to: 144, x: [[130, 303.5], [132, 304.8], [143, 311.2, [0.995, -0.106, 0.101, 1.161]]], y: [[130, 315.2], [143, 292.3, [0.058, 1.2, 0.618, 0.989]]] },
  {
    ...LABEL, text: "content", from: 145, to: CLOSE_UP_FROM,
    x: [[145, 1555.8], [161, 1575.1, [0.094, 0.558, 0.187, 1.081]]],
    y: [[145, 906.8], [161, 893.2, [0.034, 0.383, 0.194, 0.966]]],
    size: [[145, 41.1], [161, 42.45, [0.08, 0.564, 0.233, 1.089]]],
  },
];

/** The arrow from "AI" to the box, in pixels around the word's place on tick 115. It keeps its place beside the word. */
const ARROW = {
  from: 110,
  at: { x: 1340.8, y: 836.3, size: 240.7 },
  shaft: stroke({
    runs: [[[1305, 785.1], [1270.1, 786.1], [1237.7, 776.6], [1208.5, 757.5], [1182.4, 735.8], [1164, 710]]],
    width: { left: [1.9, 4.2, 4.4, 4.8, 5.8, 6.7, 6.7, 9, 9, 4], right: [1.8, 3.4, 4.4, 4.9, 5.3, 5.9, 8.3, 9, 9, 4] },
    rough: [1.2, 0.5], grain: 2.5, seed: 21,
  }),
  upper: stroke({
    runs: [[[1243.6, 735.3], [1216.6, 722.2], [1188.1, 712], [1158.6, 710.5]]],
    width: { left: [1.5, 5.1, 7, 7.9, 8.4, 8.5, 7, 1], right: [1.6, 6.4, 7, 7.2, 7.7, 8, 7, 3] },
    rough: [1.2, 0.7], grain: 2.5, seed: 22,
  }),
  lower: stroke({
    runs: [[[1186.8, 793.8], [1176.8, 765.4], [1173.5, 734.4], [1168, 709]]],
    width: { left: [0.4, 8, 6.9, 8.4, 9, 9, 8, 3], right: [1.6, 4.2, 6.8, 6.9, 8, 8, 7, 3] },
    rough: [0.8, 0.9], grain: 2.5, seed: 23,
  }),
};
const ARROW_PAINT = {
  shaft: [[110, 8], [111, 65], [112, 105], [113, 127], [114, 173]],
  upper: [[112, 0], [113, 27], [114, 77], [115, 92]],
  lower: [[112, 0], [113, 44], [114, 92]],
} satisfies Record<string, Keys>;

/** The underlines are painted from their right end, and that end is wiped off first. This one lives in the box. */
const BOX_BRUSH = { grain: 3.2 };
const UNDERLINE = stroke({
  ...BOX_BRUSH, seed: 31, rough: [1.3, 0.8],
  runs: [[[-40, -32.6], [-132.2, -51.5], [-226, -66.5], [-321, -71.1], [-415, -67.8]]],
  width: { left: [1.4, 2.8, 5.1, 6.3, 8, 8.7, 6.9, 7, 8, 6.8, 6.5, 5.5, 4, 3.4], right: [1.1, 3.9, 6, 6.7, 6.5, 5.7, 5.4, 5.4, 6.1, 6.2, 7.1, 6.6, 5.7, 1] },
});
const UNDERLINE_PAINT = {
  to: [[134, 0], [135, 15], [136, 137], [137, 266], [141, 378, [0.2, 0.5, 0.4, 1]]],
  from: [[142, 0], [143, 266], [146, 378, [0.3, 0.75, 0.5, 1]]],
} satisfies Record<string, Keys>;

/** Three strokes of a zigzag, then a long one that starts again a little to the right. They stay put while the box still grows. */
const ZIGZAG_BRUSH = { grain: 2.2 };
const RAGGED_START = [3, 3, 0.8, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5];
const ZIGZAG = [
  stroke({
    ...ZIGZAG_BRUSH, seed: 41, rough: [0.5, 0.4],
    runs: [[[1161.3, 521.3], [1080.5, 534.9], [1001, 547]]],
    width: { left: [2.5, 3.5, 5.2, 6, 7, 9, 8, 9, 9, 9, 10, 9, 9, 7], right: [2.5, 5.5, 6, 8, 9.5, 10, 10.5, 10, 9.5, 9, 9, 8, 7, 6] },
  }),
  stroke({
    ...ZIGZAG_BRUSH, seed: 42, rough: [1, 0.8],
    runs: [[[1003, 550], [1026, 524], [1042, 499]]],
    width: { left: [7, 13, 12, 13, 9], right: [8, 12, 11, 11, 8] },
  }),
  stroke({
    ...ZIGZAG_BRUSH, seed: 43, rough: [[1, 1, 0.8, 0.6, 0.5, 0.5, 0.5, 0.6, 2], 0.45],
    runs: [[[1045, 493], [917, 519.6], [785.6, 547.2]]],
    width: {
      left: [5, 9, 10, 8, 7.5, 7, 6.5, 5.5, 7.5, 7, 8.5, 8, 8.8, 8.5, 9.5, 10, 10.5, 11.5, 9, 3],
      right: [3, 4.5, 5.2, 6.5, 7.5, 8.5, 8.5, 9, 9.5, 9, 9, 8.5, 8.5, 8, 7.2, 7, 7, 6.5, 5.5, 3],
    },
  }),
  stroke({
    ...ZIGZAG_BRUSH, seed: 44, rough: [RAGGED_START, RAGGED_START],
    runs: [[[801.6, 514.3], [659.3, 529.8], [518.9, 557.7], [380.4, 593.8]]],
    width: {
      left: [6, 4, 1.5, 0.8, 1, 2, 3.5, 4.5, 6, 6.5, 6.5, 7, 6, 6, 5.5, 5.5, 6, 6, 5.5, 5, 4, 3.5, 4, 4.5, 4.5, 4, 4, 2.5],
      right: [9, 11, 12, 13, 12.5, 11.5, 10.5, 9, 9, 7.5, 7, 6.5, 6.5, 6, 6.5, 6.5, 6, 6.5, 6.5, 6.5, 6.5, 6.5, 6.5, 6.5, 6, 5.5, 4.5, 2.5],
    },
  }),
];
const ZIGZAG_PAINT = {
  to: [[145, 0], [146, 8], [147, 34], [148, 85], [149, 262], [150, 617], [151, 777], [152, 852], [153, 889], [154, 930]],
  from: [[155, 0], [156, 6], [157, 31], [158, 100], [159, 316], [160, 550], [161, 710]],
} satisfies Record<string, Keys>;

/** Two dry strokes cross the word out, one a tick behind the other. */
const CROSS = [
  {
    line: stroke({
      grain: 6.4, seed: 28,
      rough: [0.9, [1, 4, 4.4, 6.8, 5.5, 7, 7, 4, 7, 3, 5, 6.5, 6, 4, 3.5, 1, 2.5, 5.5, 3.2, 8, 2, 1.2, 6.8, 4, 4.2, 1, 1.5, 1.2]],
      runs: [[[949.2, 135.5], [839.7, 418], [727.1, 700.5], [618, 983.2]]],
      width: {
        left: [
          9.5, 11.5, 16, 20, 22, 22, 24, 24.8, 26, 28, 28.5, 28.5, 30, 31.5,
          30.5, 34.5, 33, 33, 33, 32.5, 33, 31.5, 30, 29, 24, 18, 9.5, 5.8,
        ],
        right: [
          10.5, 11, 16, 21, 22.5, 22, 25, 25, 24, 32, 33.5, 36, 36, 36,
          37.5, 39.5, 39.5, 42.5, 34, 28, 25.5, 21, 23, 22.5, 20.5, 15, 11, 7.8,
        ],
      },
    }),
    to: [[167, 0], [168, 37], [169, 131], [170, 459], [171, 745], [174, 910, [0.2, 0.55, 0.5, 1]]] as Keys,
    from: [[177, 0], [178, 58], [179, 182], [180, 420], [181, 676], [182, 780], [185, 910, [0.3, 0.6, 0.5, 1]]] as Keys,
  },
  {
    line: stroke({
      grain: 4.5, seed: 12,
      rough: [
        [0.7, 1.6, 0.9, 1.1, 1, 1.9, 1, 0.9, 0.9, 0.9, 1.4, 3.3, 3, 3, 3, 1.3, 2.1, 1.2, 1.1, 3.5, 2.2, 2.5, 1.2, 1.5, 1.8, 1.5, 1.4, 0.6],
        [1.3, 1.1, 0.8, 1, 0.8, 0.6, 0.6, 1, 1, 1, 0.7, 0.9, 1.6, 2, 2, 2, 2, 2.5, 1.2, 1.2, 2.7, 2.6, 2.6, 1.1, 1.2, 1.4, 1.1, 2.7],
      ],
      runs: [[[473.4, 259.2], [694.7, 433.8], [920.7, 600.5], [1140.2, 777.3]]],
      width: {
        left: [
          2.8, 13, 13.5, 13, 16, 15, 18, 20, 19, 21.5, 21.5, 22.5, 23, 24,
          25.2, 22, 24.8, 22, 23.5, 24.5, 30.2, 29.5, 27, 29.5, 25, 26.5, 11.5, 2,
        ],
        right: [
          9.2, 15, 18.5, 20.5, 22, 21.5, 21, 21.8, 22, 20.8, 20.5, 22, 22, 21.5,
          21, 20.5, 20.5, 22.5, 22, 20.2, 20.5, 17, 16, 17.2, 19, 18.5, 16.5, 13.5,
        ],
      },
    }),
    to: [[168, 0], [169, 84], [170, 430], [171, 698], [174, 845, [0.2, 0.55, 0.5, 1]]] as Keys,
    from: [[177, 0], [178, 6], [179, 128], [180, 410], [181, 621], [182, 729], [184, 845, [0.3, 0.6, 0.5, 1]]] as Keys,
  },
];

export function draw(stage: Stage, tick: number): void {
  stage.background(CREAM);
  if (tick < CLOSE_UP_FROM) drawBoxAndWords(stage, tick);
  else drawCloseUp(stage, tick);
}

function drawBoxAndWords(stage: Stage, tick: number): void {
  paperGuides(stage, tick);
  drawWord(stage, WITH, tick, BLACK);
  if (tick >= BOX_FROM) {
    const place = { x: sample(VIEW.x, tick), y: sample(VIEW.y, tick), scale: sample(VIEW.width, tick) / BOX.width };
    stage.within(place, () => {
      promptBox(stage, { empty: tick < REQUESTS_FROM });
      drawRequests(stage, tick);
      paint(stage, UNDERLINE, BRUSH_GREEN, sample(UNDERLINE_PAINT.from, tick), sample(UNDERLINE_PAINT.to, tick));
    });
    paintAll(stage, ZIGZAG, BRUSH_GREEN, sample(ZIGZAG_PAINT.from, tick), sample(ZIGZAG_PAINT.to, tick));
  }
  drawWord(stage, AI, tick, BLACK);
  if (tick >= ARROW.from && tick < AI.to) drawArrow(stage, tick);
  drawWords(stage, LABELS, tick, BLACK);
}

function drawRequests(stage: Stage, tick: number): void {
  for (const { from, to, size, tracking, lines } of REQUESTS) {
    if (tick < from || tick >= to) continue;
    for (const { y, start, every, words } of lines) {
      words.forEach(([text, x, seen], i) => {
        if (tick < seen) return;
        const set = start + every * i;
        const below = RISE.by * (1 - bezier(RISE.curve, progress(tick, set, set + RISE.ticks)));
        stage.text(text, x, y + below, { ...TYPE, size, tracking });
      });
    }
  }
}

function drawArrow(stage: Stage, tick: number): void {
  const scale = sample(AI.size, tick) / ARROW.at.size;
  const place = { x: sample(AI.x, tick) - ARROW.at.x * scale, y: sample(AI.y, tick) - ARROW.at.y * scale, scale };
  stage.within(place, () => {
    for (const part of ["shaft", "upper", "lower"] as const) {
      paint(stage, ARROW[part], BRUSH_GREEN, 0, sample(ARROW_PAINT[part], tick));
    }
  });
}

function drawCloseUp(stage: Stage, tick: number): void {
  const { scale, top, left } = CLOSE_UP;
  const place = { x: sample(left, tick) + (BOX.width / 2) * scale, y: top + (BOX.height / 2) * scale, scale };
  stage.within(place, () => promptBox(stage, { empty: false }));
  drawWords(stage, CLOSE_UP_WORDS, tick, BLACK);
  for (const { line, from, to } of CROSS) paint(stage, line, BRUSH_GREEN, sample(from, tick), sample(to, tick));
}
