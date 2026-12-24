/** "connected" in three nested outlines ringed by its sources; the rings drop away into a clock on "in real-time". */
import { ovalRect } from "../engine/shape.ts";
import { HEIGHT, WIDTH, type Stage } from "../engine/stage.ts";
import { sample, type Keys, type Track } from "../engine/track.ts";
import { FINE_DASH } from "../parts/fineGuides.ts";
import { BLACK, BRUSH_GREEN, WHITE } from "../parts/palette.ts";
import { sketchArrow } from "../parts/sketchArrow.ts";
import { drawWord, drawWords, type Word } from "../parts/words.ts";

/** Everything here stands still on these ticks of the film: the clock below leaves them out. */
const STALLS = [627, 631, 632, 642];
const clockAt = (tick: number): number => tick - STALLS.filter((stall) => stall <= tick).length;

/** The camera jumps in and settles again, in ticks of the film. */
const ZOOM: Keys = [[626, 1], [627, 1.1027], [628, 1.118], [629, 1.118], [630, 1.0698], [631, 1.03], [632, 1]];

/** From here on all times are on the scene's own clock. The last label of the scene before is still flying in. */
const ARRIVING: Word = { text: "connected", from: 619, to: 620, x: 812.2, y: 574.9, size: 97.8, font: "label" };
const CONNECTED: Word = {
  text: "connected", from: 620, to: 640,
  x: [[620, 512.6], [624, 453.6, [0.196, 0.452, 0.065, 0.854]], [630, 499, [0.101, 0.958, 0.071, 1.005]]],
  y: [
    [620, 591.6], [624, 600.8, [0.185, 0.434, 0.067, 0.86]], [634, 593.7, [0.061, 1.123, 0.026, 0.991]],
    [639, 672.1, [0.7, -0.05, 0.869, 0.497]],
  ],
  size: [[620, 195.93], [624, 221.78, [0.234, 0.601, 0.123, 0.845]], [639, 201.93, [0.029, 1.2, 0.003, 0.982]]],
};

const SOURCES: readonly Word[] = [
  {
    text: "expense management", from: 625, to: 641, font: "label",
    x: [
      [625, 855.5], [631, 956.5, [0.678, 0.131, 0.867, 0.752]], [635, 1065.8, [0.182, 0.226, 0.439, 0.698]],
      [639, 1107.5, [0.37, 0.518, 0.684, 0.642]], [640, 1121.8],
    ],
    y: [[625, 205.7], [640, 234.8, [0.046, 0.952, 0.043, 1.107]]],
    size: [[625, 32.23], [640, 28.5, [0.964, 0.009, 0.866, -0.2]]],
  },
  {
    text: "payroll provider", from: 626, to: 638, font: "label", y: 366.2,
    x: [[626, 571.7], [634, 777.8, [0.074, 0.322, 0.188, 0.871]], [637, 792.4, [0.329, 0.526, 0.137, -0.177]]],
    size: [[626, 32.51], [637, 30.27, [0.849, -0.005, 0.865, -0.184]]],
  },
  {
    text: "bank accounts", from: 624, to: 638, font: "label",
    x: [
      [624, 1228.9], [627, 1131.8, [0.246, 0.703, 0.082, 0.532]], [630, 1016.5, [0.38, 0.423, 0.241, -0.198]],
      [633, 780.9, [0.286, 0.075, 0.135, 0.327]], [637, 677.8, [0.379, 0.827, 0.852, 0.983]],
    ],
    y: [[634, 727.9], [637, 748, [0.757, -0.009, 0.919, -0.105]]],
    size: [[624, 32.02], [637, 29.38, [0.92, 0.014, 0.843, -0.2]]],
  },
  {
    text: "credit cards", from: 628, to: 639, font: "label",
    x: [
      [628, 1469.8], [632, 1362.2, [0.104, 0.13, 0.626, 0.169]], [635, 1043.7, [0.304, 0.197, 0.378, 0.207]],
      [638, 818, [0.294, 0.162, 0.092, 0.507]],
    ],
    y: [[635, 952], [638, 1036.3, [0.254, 0.016, 0.663, -0.177]]],
    size: [[628, 32.48], [638, 30.18, [0.57, -0.013, 0.891, -0.2]]],
  },
  {
    text: "payment processor", from: 630, to: 639, font: "label",
    x: [
      [630, 907.3], [633, 566.6, [0.222, 0.235, 0.162, -0.09]], [634, 450.2],
      [638, 255.1, [0.05, 0.064, 0.328, 0.766]],
    ],
    y: [[630, 880.6], [635, 854.2, [0.145, 0.6, 0.144, 0.86]], [638, 937.8, [0.316, -0.039, 0.714, -0.061]]],
    size: [[630, 32.3], [638, 31.53, [0.611, -0.011, 0.952, -0.2]]],
  },
  {
    text: "invoices", from: 629, to: 640, font: "label",
    x: [
      [629, 72.8], [630, 82.2], [635, 146.6, [0.8, 0.335, 0.95, 0.976]], [639, 260, [0.161, 0.113, 0.442, 0.57]],
    ],
    y: 292,
    size: [[629, 31.81], [639, 27.42, [0.876, 0.045, 0.803, -0.172]]],
  },
];

/** One of the nested outlines, in its own units; it grows to `scale` 1 while its height opens up. */
interface Ring {
  readonly from: number;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly radius: number;
  readonly halfHeight: Track;
  readonly scale: Keys;
  readonly alpha?: Track;
  readonly dashed: boolean;
  /** How much further than the middle outline its lower edge drops. */
  readonly stretch: number;
}
const RINGS: readonly Ring[] = [
  {
    from: 621, x: 959.5, y: 538, width: 1619, radius: 374, dashed: true, stretch: 1.22,
    halfHeight: [[621, 276.2], [628, 374, [0.109, 0.551, 0.21, 1.025]]],
    scale: [[621, 0.802], [627, 1.1, [0.087, 0.748, 0.181, 0.917]], [631, 1.012, [0.6, 0.041, 0.2, 0.131]], [632, 1]],
    alpha: [[621, 0.72], [622, 0.88], [623, 0.95], [625, 1]],
  },
  {
    from: 622, x: 960.4, y: 539.3, width: 1340.8, radius: 247.3, dashed: false, stretch: 1,
    halfHeight: [[622, 209.4], [629, 247.3, [0.054, 0.461, 0.12, 1.047]]],
    scale: [[622, 0.914], [628, 1.1088, [0.048, 0.669, 0.096, 0.937]], [632, 1.0106, [0.602, 0.258, 0.24, 0.278]], [633, 1]],
  },
  {
    from: 620, x: 960.1, y: 537.8, width: 1050.2, radius: 116.7, dashed: true, stretch: 1.027, halfHeight: 116.7,
    scale: [
      [620, 0.8539], [625, 1.1094, [0.05, 0.298, 0.1, 0.937]], [628, 1.0623, [0.369, -0.038, 0.438, -0.103]],
      [631, 1, [0.318, -0.048, 0.123, 0.769]],
    ],
  },
];
const SOLID = { width: 5.1, color: BLACK };

/** How far the upper and the lower edges of the outlines have dropped. Everything on the clock hangs from the upper. */
const DROP: Keys = [
  [634, 0], [639, 43.1, [0.694, -0.022, 0.883, 0.447]], [648, 131, [0.113, 0.474, 0.147, 0.983]],
  [653, 32.6, [0.8, -0.021, 0.95, 0.854]],
];
const DROP_BELOW: Keys = [[634, 0], [635, 0.3], [636, 3.3], [637, 23.4], [638, 79.8], [639, 252.2], [640, 530], [641, 1200]];

/** The clock's face, measured from the middle outline's upper edge at rest. */
const FACE_Y = 292.2;
const TIME: readonly Word[] = [
  {
    text: "in", from: 640, to: 654, size: 202.8,
    x: [[644, 491.8], [653, 539.8, [0.032, 0.953, 0.107, 0.994]]],
    y: [[640, 299.4], [641, 344.2], [650, 364.4, [0.087, 0.272, 0.118, 1.013]]],
  },
  {
    text: "real-time", from: 642, to: 654, size: 202.6,
    x: [[646, 481.8], [653, 647, [0.032, 0.854, 0.067, 0.951]]],
    y: [[642, 532.5], [643, 542.2], [644, 547.2], [645, 587.9], [652, 603.3, [0.111, 0.446, 0.203, 1.048]]],
  },
];

/** The hours that fit on screen, where each one comes to rest and the side it slides in from. */
interface Hour {
  readonly text: string;
  readonly from: number;
  readonly x: number;
  readonly y: number;
  readonly size: number;
  readonly slide: readonly [x: number, y: number];
}
const HOURS: readonly Hour[] = [
  { text: "10", from: 642, x: 92.9, y: 180, size: 32.95, slide: [-1, 0] },
  { text: "9", from: 643, x: 98.6, y: 668, size: 32.5, slide: [-1, 0] },
  { text: "3", from: 644, x: 1800.3, y: 668, size: 32.1, slide: [1, 0] },
  { text: "2", from: 645, x: 1796.1, y: 180.7, size: 32.3, slide: [1, 0] },
  { text: "1", from: 646, x: 1435.1, y: -163.8, size: 33, slide: [0, -1] },
  { text: "12", from: 647, x: 944.9, y: -164, size: 32.3, slide: [0, -1] },
  { text: "11", from: 648, x: 474.6, y: -166, size: 30.85, slide: [0, -1] },
];
/** How far an hour still has to slide, by the ticks since it appeared. */
const SLIDE: Keys = [[0, 20.4], [8, 0, [0.124, 0.452, 0.185, 0.957]]];

/** The hands are painted while they turn, clockwise in degrees from pointing straight up. */
interface ClockHand {
  readonly from: number;
  readonly scale: number;
  readonly turn: Keys;
  /** The painted part of each stroke; the long hand starts to vanish from its tail before the cut. */
  readonly tail?: Track;
  readonly shaft: Keys;
  readonly left: Keys;
  readonly right: Keys;
}
const PIVOT = { x: 970.5, y: 394 };
const HANDS: readonly ClockHand[] = [
  {
    from: 641, scale: 0.5,
    turn: [
      [641, -67.4], [642, -64.4], [643, -62.2], [644, -58.7], [645, -52.5], [646, -41.2],
      [653, 34.1, [0.269, 0.395, 0.201, 0.87]],
    ],
    tail: [[652, 0], [653, 0.06]],
    shaft: [[641, 0.082], [642, 0.228], [643, 0.675], [644, 0.818], [645, 0.9], [646, 0.948], [650, 1, [0.2, 0.5, 0.4, 1]]],
    left: [[644, 0], [645, 0.125], [652, 1, [0.161, 0.397, 0.142, 0.794]]],
    right: [[646, 0], [647, 0.15], [651, 1, [0.101, 0.269, 0.294, 0.704]]],
  },
  {
    from: 644, scale: 0.3,
    turn: [[644, -40], [645, -37], [650, 23.4, [0.696, 0.129, 0.785, 0.571]], [653, 58.9, [0.262, 0.162, 0.087, 0.585]]],
    shaft: [[644, 0.164], [653, 1, [0.226, 0.545, 0.015, 0.956]]],
    left: [[646, 0], [647, 0.034], [653, 0.975, [0.347, 0.485, 0.083, 0.595]]],
    right: [[648, 0], [649, 0.075], [653, 1, [0.234, 0.546, 0.074, 0.189]]],
  },
];

export function draw(stage: Stage, tick: number): void {
  stage.background(WHITE);
  const clock = clockAt(tick);
  const zoom = sample(ZOOM, tick);
  stage.within({ x: WIDTH / 2, y: HEIGHT / 2, scale: zoom }, () =>
    stage.within({ x: -WIDTH / 2, y: -HEIGHT / 2 }, () => {
      for (const ring of RINGS) drawRing(stage, ring, clock);
      drawWords(stage, [ARRIVING, ...SOURCES, CONNECTED], clock, BLACK);
    }),
  );
  stage.within({ y: FACE_Y + sample(DROP, clock) }, () => {
    for (const word of TIME) drawWord(stage, word, clock, BLACK);
    for (const hour of HOURS) drawHour(stage, hour, clock);
    for (const hand of HANDS) drawHand(stage, hand, clock);
  });
}

/** The outline starts at the end of its upper left corner as designed, even where its height cuts the corner short. */
function drawRing(stage: Stage, ring: Ring, clock: number): void {
  const { from, x, y, width, radius, halfHeight, scale, alpha = 1, dashed, stretch } = ring;
  if (clock < from) return;
  const s = sample(scale, clock);
  const half = sample(halfHeight, clock);
  const top = sample(DROP, clock) / s - half;
  const height = (sample(DROP_BELOW, clock) * stretch) / s + half - top;
  const corner = Math.min(radius, height / 2);
  const line = dashed ? { ...FINE_DASH, alpha: FINE_DASH.alpha * sample(alpha, clock), phase: corner - radius } : SOLID;
  stage.within({ x, y, scale: s }, () => stage.stroke(ovalRect(-width / 2, top, width, height, radius, corner), line));
}

function drawHour(stage: Stage, { text, from, x, y, size, slide: [dx, dy] }: Hour, clock: number): void {
  if (clock < from) return;
  const away = sample(SLIDE, clock - from);
  stage.text(text, x + dx * away, y + dy * away, { font: "label", size, color: BLACK });
}

function drawHand(stage: Stage, { from, scale, turn, tail = 0, shaft, left, right }: ClockHand, clock: number): void {
  if (clock < from) return;
  const place = { ...PIVOT, scale, turn: (sample(turn, clock) * Math.PI) / 180 };
  const painted = {
    tail: sample(tail, clock), shaft: sample(shaft, clock), left: sample(left, clock), right: sample(right, clock),
  };
  sketchArrow(stage, place, painted, BRUSH_GREEN);
}
