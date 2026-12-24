/**
 * "Everything by hand": a green cell is typed into the ruled sheet, a pointer picks it up and drags it across to
 * another table. There it turns pink, the cells around it overflow, and a window closes over the lot.
 */
import type { Curve } from "../engine/ease.ts";
import { rect } from "../engine/shape.ts";
import { HEIGHT, WIDTH, type Stage } from "../engine/stage.ts";
import { hold, mapTrack, perTick, sample, type Keys, type Track } from "../engine/track.ts";
import { cellGuides, greenCell } from "../parts/greenCell.ts";
import { GUIDE_ALPHA } from "../parts/guides.ts";
import { hand } from "../parts/hand.ts";
import { COLUMN_PAN, HOT_FROM, overflowCells } from "../parts/overflowCells.ts";
import { drawPainted, painted } from "../parts/painted.ts";
import { BLACK, CREAM, GREEN, WHITE } from "../parts/palette.ts";
import { COLUMNS, RISE, ROWS, ruledSheet } from "../parts/ruledSheet.ts";
import { drawWords, type Word } from "../parts/words.ts";

// All in film pixels and animation ticks; frame 532 is tick 403, frame 672 is tick 509.

const DEGREE = Math.PI / 180;

/** The tick the window starts to close on, and the one what it shows turns green on. */
const [CLOSES, GREEN_AGAIN] = [494, 499];

export function draw(stage: Stage, tick: number): void {
  stage.background(BLACK);
  if (tick >= CLOSES) {
    cellGuides(stage, tick);
    greenCell(stage, tick, () => tick < GREEN_AGAIN && overflowCells(stage, tick));
    return;
  }
  sheetGuides(stage, tick);
  if (tick < LIFTED) dragged(stage, tick);
  ruledSheet(stage, tick);
  headings(stage, tick);
  drawWords(stage, WORDS, tick, CREAM);
  if (tick >= HOT_FROM) stage.clipped(rect(0, 0, WIDTH, TABLE_END - sample(RISE, tick)), () => overflowCells(stage, tick));
  else if (tick >= LIFTED) dragged(stage, tick);
  drawPainted(stage, ALARM, tick);
  pointer(stage, tick);
}

/** Where the table is cut off, before it slides up. */
const TABLE_END = 1119.3;

// --- the words ------------------------------------------------------------------------------------------------------

/** "by" and "hand" slide in side by side. */
const HAND_X: Keys = [
  [439, 1843.6], [440, 1829.5], [446, 1641.3, [0.642, 0.332, 0.855, 0.722]], [449, 1316.9, [0.35, 0.271, 0.164, 0.009]],
  [450, 1225.8], [468, 876.4, [0.086, 0.313, 0.253, 0.822]], [469, 872],
];
/** They jump into place: up two steps, then down. */
const hops = (from: number): Keys => perTick(from, [364.6, 344.5, 344.5, 274.5, 274.5, 335.9]);

const WORDS: readonly Word[] = [
  {
    text: "everything", from: 403, to: 463, size: 213.2, tracking: 0.0012,
    x: [
      [406, 272.3], [424, 240.4, [0.766, -0.002, 0.814, 0.86]], [434, 194.8, [0.628, 0.249, 0.841, 0.702]],
      [443, -35.7, [0.655, 0.235, 0.781, 0.647]], [444, -79.8], [449, -529.4, [0.688, 0.346, 0.726, 0.658]], [450, -623.6],
      [457, -878.8, [0.05, 0.083, 0.252, 0.634]], [462, -948.8],
    ],
    y: [[403, 25.5], [406, 243.3, [0.299, 0.246, 0.098, 0.584]], [417, 322.9, [0.084, 0.304, 0.21, 1.057]]],
  },
  {
    text: "by", from: 439, to: 467, size: 212.7,
    x: mapTrack(HAND_X, (x) => x - 255.2),
    y: [...hops(439), [452, 335.9], [466, 236.9, [0.69, -0.021, 0.939, 0.373]]],
  },
  {
    text: "hand", from: 441, to: 470, size: 213,
    x: HAND_X,
    y: [...hops(441), [455, 335.9], [469, 225.3, [0.793, -0.012, 0.951, 0.455]]],
  },
];

// --- column letters and row numbers ---------------------------------------------------------------------------------

/** How far the sheet has been pulled to the left: its lines and numbers, and its letters, which run ahead. */
const SHEET_PAN: Keys = [
  [407, 0], [424, -31.9, [0.691, 0.014, 0.761, 0.721]], [434, -64.8, [0.628, 0.335, 0.826, 0.69]],
  [446, -312.9, [0.742, 0.218, 0.909, 0.746]], [449, -637.4, [0.352, 0.267, 0.167, 0.017]],
  [477, -1101.2, [0.074, 0.48, 0.22, 0.956]], [478, -1101.4],
];
const LETTER_PAN: Keys = [
  [406, 0], [424, -32, [0.768, 0.025, 0.737, 0.697]], [434, -64.9, [0.63, 0.336, 0.828, 0.689]],
  [439, -112.1, [0.539, 0.349, 0.892, 0.806]], [446, -455.6, [0.69, 0.216, 0.837, 0.603]],
  [449, -864.6, [0.342, 0.288, 0.174, 0.126]], [454, -1173.5, [0.05, -0.046, 0.1, 0.533]], [455, -1202.3],
];

interface Heading {
  readonly text: string;
  readonly x: number;
  readonly y: Track;
  readonly from: number;
  readonly to: number;
  readonly pan: Keys;
  readonly rise?: Keys;
}

const HEADING_SIZE = 38.4;
const letter = { to: 456, pan: LETTER_PAN };
const number = { to: 447, pan: SHEET_PAN };
const farLetter = { to: CLOSES, pan: COLUMN_PAN, rise: RISE };
const FAR_LETTER_Y = 520.55;
/** The letters of the second table drop onto their line. */
const landing = (from: number, drop: number, curve: Curve): Keys => [[from, FAR_LETTER_Y + drop], [477, FAR_LETTER_Y, curve]];

const HEADINGS: readonly Heading[] = [
  { ...letter, text: "A", from: 403, x: 649, y: [[403, 444.4], [411, 524, [0.062, 0.204, 0.265, 0.902]], [412, 524.3]] },
  { ...letter, text: "B", from: 406, x: 927.1, y: [[406, 489.1], [413, 524.8, [0.05, 0.046, 0.14, 1.023]]] },
  { ...letter, text: "C", from: 409, x: 1202.9, y: [[409, 513.3], [416, 524.7, [0.241, 0.77, 0.075, 0.838]]] },
  { ...number, text: "1", from: 413, x: 376.9, y: [[413, 629.3], [418, 624.8, [0.144, 0.404, 0.145, 0.732]]] },
  { ...number, text: "2", from: 411, x: 371.9, y: [[411, 735.1], [416, 727.3, [0.21, 0.781, 0.186, 0.725]]] },
  { ...number, text: "3", from: 410, x: 371.9, y: [[410, 831.6], [415, 826.7, [0.172, 0.446, 0.16, 0.754]]] },
  { ...farLetter, text: "X", from: 463, x: 662, y: landing(463, 15.4, [0.079, 0.559, 0.142, 0.9]) },
  { ...farLetter, text: "Y", from: 460, x: 943.2, y: landing(460, 16.2, [0.062, 0.683, 0.222, 0.936]) },
  { ...farLetter, text: "Z", from: 457, x: 1225.1, y: landing(457, 18.6, [0.041, 1.007, 0.442, 0.896]) },
];

function headings(stage: Stage, tick: number): void {
  for (const { text, x, y, from, to, pan, rise = 0 } of HEADINGS) {
    if (tick < from || tick >= to) continue;
    const place = [x + sample(pan, tick), sample(y, tick) - sample(rise, tick)] as const;
    stage.text(text, ...place, { font: "label", size: HEADING_SIZE, color: WHITE });
  }
}

// --- the cell that is dragged ---------------------------------------------------------------------------------------

/** From here on the cell lies on top of the ruled lines. */
const LIFTED = 427;

const CELL = {
  width: 275.6, height: 100.2, from: 408,
  x: [
    [408, 938], [413, 934.7], [427, 901.6, [0.62, 0.242, 0.48, 0.794]], [431, 898.7, [0.711, 0.092, 0.162, 1.133]],
    [434, 905.6, [0.739, -0.233, 0.913, 0.267]], [440, 1076.2, [0.8, 0.25, 0.95, 1.015]], [443, 1290.4, [0.339, 0.256, 0.15, 0.185]],
    [446, 1378.7, [0.316, -0.056, 0.12, 1.04]], [449, 1181.5, [0.401, -0.03, 0.87, 0.896]], [458, 1004.4, [0.123, 0.438, 0.238, 0.818]],
    [464, 980.9, [0.8, 1.012, 0.95, 1.073]], [465, 987.2], [469, 972.8, [0.056, -0.225, 0.532, 0.261]],
  ],
  y: [
    [426, 710.8], [433, 716.8, [0.629, 0.574, 0.897, 0.728]], [441, 811, [0.226, 0.072, 0.503, 0.173]], [442, 829.6],
    [452, 898.5, [0.381, 1.019, 0.728, 0.967]], [462, 896.7, [0.34, -0.13, 0.132, 0.772]], [463, 897.1],
    [466, 906.4, [0.378, -0.495, 0.201, 0.761]], [467, 907.4], [469, 905.2, [0.3, -0.077, 0.1, 0.707]],
  ],
  /** In degrees, like all turns here. */
  turn: [
    [430, 0], [439, -17.48, [0.644, 0.117, 0.814, 0.7]], [443, -24, [0.097, -0.002, 0.261, 0.933]],
    [452, -13.15, [0.207, 0.03, 0.385, -0.056]], [464, 0, [0.5, 0.919, 0.772, 0.928]],
  ],
  scale: [
    [408, 0.261], [418, 1, [0.051, 0.599, 0.102, 0.981]], [425, 1], [429, 0.95, [0.579, -0.17, 0.745, 1.46]],
    [435, 1.0575, [0.624, -0.228, 0.392, 1.11]], [462, 1.0575], [468, 0.822, [0.741, 0.085, 0.086, 1.027]], [469, 0.84],
  ],
} satisfies Record<string, number | Keys>;

const SUM = { x: -64.9, y: 10.75, size: 36.87 } as const;
const TYPED = [[0, ""], [412, "$"], [413, "$1"], [414, "$16"], [415, "$16,"], [416, "$16,3"], [417, "$16,333"]] as const;

function dragged(stage: Stage, tick: number): void {
  const { width, height, from, x, y, turn, scale } = CELL;
  if (tick < from) return;
  const place = { x: sample(x, tick), y: sample(y, tick), turn: sample(turn, tick) * DEGREE };
  const size = sample(scale, tick);
  stage.within({ ...place, scale: size }, () => stage.rect(-width / 2, -height / 2, width, height, GREEN));
  // The sum is typed at its full size while the cell still grows.
  stage.within({ ...place, scale: tick < LIFTED ? 1 : size }, () =>
    stage.text(hold(TYPED, tick), SUM.x, SUM.y, { font: "label", size: SUM.size, color: BLACK }),
  );
}

// --- the pointer ----------------------------------------------------------------------------------------------------

const POINTER = {
  from: 407, to: 485,
  x: [
    [407, 1187.7], [408, 1178.3], [411, 1066.2, [0.1, 0.056, 0.519, 0.091]], [416, 1008.8, [0.192, 0.58, 0.148, 0.802]], [417, 1005.7],
    [426, 977.6, [0.263, 0.035, 0.342, 0.635]], [431, 972.2, [0.579, 0.467, 0.464, 1.6]], [441, 1235.4, [0.675, 0.036, 0.861, 0.631]],
    [445, 1465.1, [0.575, 0.787, 0.749, 0.904]], [446, 1469.6], [447, 1439.7], [450, 1211.5, [0.327, 0.099, 0.248, 0.49]],
    [465, 1054.8, [0.111, 0.463, 0.232, 0.722]], [480, 1016.5, [0.499, 0.993, 0.74, 1.053]], [483, 1020.6, [0.497, -0.555, 0.614, -0.156]],
    [484, 1030.1],
  ],
  y: [
    [407, 1061], [408, 1040.5], [411, 915.6, [0.279, 0.14, 0.329, 0.192]], [426, 722, [0.09, 0.322, 0.181, 0.979]],
    [428, 726, [0.254, -0.6, 0.337, -0.126]], [429, 724.5], [433, 726.6], [463, 909.8, [0.424, 0.145, 0.15, 0.916]],
    [466, 916.5, [0.375, -0.485, 0.197, 0.786]], [475, 907.3, [0.622, -0.244, 0.18, 1.031]], [479, 911.2],
    [483, 950.8, [0.631, -0.2, 0.849, 0.636]], [484, 1004.1],
  ],
  turn: [
    [407, -24], [408, -32.5], [409, -44.4], [417, -5, [0.463, -0.032, 0.207, 0.87]], [424, 0, [0.089, 1.173, 0.254, 0.678]], [473, 0],
    [475, -0.7], [481, -7.4, [0.8, 0.067, 0.95, 0.491]], [483, -12.3], [484, -24.6],
  ],
  scale: [
    [426, 1], [428, 0.861, [0.7, 0.035, 0.9, 0.415]], [429, 0.915], [434, 1.013, [0.771, -0.114, 0.439, 0.797]], [462, 1.013],
    [467, 0.795, [0.722, -0.031, 0.234, 0.952]], [473, 1.013, [0.737, -0.176, 0.199, 1.117]],
  ],
} satisfies Record<string, number | Keys>;

function pointer(stage: Stage, tick: number): void {
  const { from, to, x, y, turn, scale } = POINTER;
  if (tick < from || tick >= to) return;
  const place = { x: sample(x, tick), y: sample(y, tick), scale: sample(scale, tick), turn: sample(turn, tick) * DEGREE };
  hand(stage, place, tick < LIFTED ? "point" : "grab");
}

// --- "!!" -----------------------------------------------------------------------------------------------------------

const dry = { grain: 1.6 } as const;

/** Two exclamation marks, each painted from its tip upwards over its dot, and wiped the same way. */
const ALARM = [
  painted(
    CREAM,
    {
      ...dry, seed: 11, rough: [1.5, 0.1], runs: [[[949.7, 323], [941.2, 278.6], [936, 235.8], [923.8, 194.5]]],
      width: { left: [0.2, 2.5, 5.5, 7.3, 8.4, 8.1, 8.6, 8.8, 9, 9.5, 5.3], right: [0.2, 3.2, 5.7, 7.6, 8.6, 8.2, 8.1, 8.5, 9.2, 9.4, 4.5] },
    },
    perTick(472, [57, 110, 130]),
    [[472, 0], ...perTick(482, [0, 36, 99, 130])],
  ),
  painted(
    CREAM,
    {
      ...dry, seed: 23, rough: [1.4, 0.35], runs: [[[999.2, 306], [992.3, 256.5], [981.5, 210.9], [966.8, 165.3]]],
      width: { left: [0.2, 3, 6, 7, 7.6, 10.1, 10.3, 9.7, 10.4, 9.2, 4.5], right: [0.2, 3.2, 4.7, 5.8, 5.8, 9, 10.1, 10.5, 12.1, 10.9, 4] },
    },
    perTick(472, [38, 80, 121, 137, 143]),
    [[472, 0], ...perTick(482, [0, 22, 94, 114, 119, 124, 137, 143])],
  ),
  painted(
    CREAM,
    {
      ...dry, seed: 31, rough: 0.2, runs: [[[942.1, 372.5], [939.7, 364.9], [939.7, 356]]],
      width: { left: [3.8, 4.5, 4.5, 6.4, 9.3, 7.5, 3.7], right: [4.3, 5.5, 6.9, 7.2, 6.7, 4.6, 2.5] },
    },
    [[472, 17]],
    [[472, 0], ...perTick(479, [0, 3, 6, 17])],
  ),
  painted(
    CREAM,
    {
      ...dry, seed: 43, rough: 0.6, runs: [[[995.9, 376.9], [991.6, 368.1], [998.3, 361]]],
      width: { left: [1.6, 3.2, 3.4, 6.5, 3.6, 2.7, 1.9], right: [1.4, 2.3, 5.4, 6.3, 5.7, 2.1, 1.6] },
    },
    [[472, 20]],
    [[472, 0], [480, 0]],
  ),
];

// --- guide lines ----------------------------------------------------------------------------------------------------

const GUIDE = { width: 1.57, color: CREAM, alpha: GUIDE_ALPHA * 0.8, dash: [22, 22] } as const;
/** The first upright guide runs beside the left edge of the sheet, until both have left the frame. */
const EDGE_GUIDE = { beside: 0.67, start: 38.1, to: 445 } as const;
/** The level guide falls into place under the word, then drops to the top of the second table and stays with it. */
const LEVEL: Keys = [
  [400, 9.9], [402, 46.3, [0.3, 0.484, 0.014, 1.183]], [403, 121.3], [416, 360.9, [0.088, 0.501, 0.168, 1.006]], [461, 360.9],
  ...perTick(462, [361.1, 363, 367.2, 376.1, 399.1, 435, 448.4, 454.1, 458.1]),
];
/** From here on it lies along the first row. */
const LEVEL_JOINS = 470;
/** A second pair comes in from the sides to frame the second table. */
const FRAME_GUIDES = [
  {
    from: 466,
    x: perTick(466, [1913.1, 1894.1, 1867.4, 1827.6, 1763, 1656.6, 1556.2, 1496.8, 1459.3, 1434, 1415.9, 1402.7, 1393.1, 1386.2, 1381.7, 1378.8, 1376.6, 1375.8]),
  },
  {
    from: 472,
    x: perTick(472, [19.1, 54.7, 110.4, 205.3, 318.9, 391, 434.8, 464, 484.5, 499.4, 510.1, 518, 523.4, 527.4, 530.6]),
  },
] as const;
const FRAME_GUIDE_START: Keys = perTick(466, [38, 38, 38, 37, 37, 36, 36, 35, 34, 33, 32, 30, 27.5, 22, 14, 8, 4, 2, 0.5, -0.8, -1.6, -3, -3.6, -4.4, -5]);

function sheetGuides(stage: Stage, tick: number): void {
  const upright = (x: number, start: number): void => stage.line([x, 0], [x, HEIGHT], { ...GUIDE, phase: -start });
  if (tick < EDGE_GUIDE.to) upright(sample(COLUMNS[0].at, tick) + EDGE_GUIDE.beside, EDGE_GUIDE.start);
  for (const { from, x } of FRAME_GUIDES) if (tick >= from) upright(sample(x, tick), sample(FRAME_GUIDE_START, tick));
  const y = tick < LEVEL_JOINS ? sample(LEVEL, tick) : sample(ROWS[0].at, tick) - sample(RISE, tick);
  stage.line([0, y], [WIDTH, y], { ...GUIDE, phase: -1 - sample(SHEET_PAN, tick) });
}
