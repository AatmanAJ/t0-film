/** "like in the pre-AI era": the three circles from afar, a yes and a no; they fold away and the pre-AI era is crossed out. */
import type { Shape, Vec2 } from "../engine/shape.ts";
import type { LineStyle, Stage } from "../engine/stage.ts";
import { sample, type Key, type Keys, type Track } from "../engine/track.ts";
import { arc, dashed, type DashStyle } from "../parts/arcs.ts";
import { CROSS } from "../parts/cross.ts";
import { crossOut } from "../parts/crossOut.ts";
import { drawPainted, painted, type Painted } from "../parts/painted.ts";
import { BLACK, BRUSH_GREEN, CREAM, PINK, WHITE } from "../parts/palette.ts";
import { drawWords, type Word } from "../parts/words.ts";

/** Where the upright through the middle circle stands. The drawing, the first two words and the labels move with it. */
const MIDDLE: Keys = [[277, 1178.7], [298, 960.7, [0.036, 0.928, 0.219, 0.978]], [300, 959.9]];
const withMiddle = (x: number): Keys => MIDDLE.map(([tick, at, curve]): Key => (curve ? [tick, at + x, curve] : [tick, at + x]));

/** At the end everything zooms in on the right: the lines about one point, the words and the cross about a lower one. */
const ZOOM: Keys = [[320, 1], [330, 2.4728, [0.704, 0.024, 0.893, 0.441]]];
const FOCUS_X = 1650.3;
const LINES_FOCUS_Y = 667.8;
const WORDS_FOCUS_Y = 722.2;
/** On the way the words sink a little against that point, in units of the drawing. */
const SINK: Keys = [
  [320, 0], [321, 0.6], [322, 1.4], [323, 2.4], [324, 3.6], [325, 5], [326, 6.4], [327, 7.4], [328, 7.7], [329, 6.1], [330, 0],
];

/** The level dashed line falls when the circles have gone. */
const HORIZON: Keys = [[295, 508.6], [296, 510.5], [297, 514.5], [298, 526.5], [299, 564.5], [303, 582.5, [0.262, 0.323, 0.087, 0.854]]];
/** On the last frame its dashes already have the timeline's length. */
const NEXT_DASHES = { tick: 329, style: { period: 17.33, width: 1, alpha: 0.33 } };
const DASHES: DashStyle = { period: 27.16, width: 1.05, alpha: 0.355, fill: 0.6 };
/** The middles of the first dashes, off the edges of the frame. */
const FIRST_DASH = { x: -12.6, y: -8.2 };
const FAR = 2200;
/** The outer uprights, left and right of the middle; they fade as the zoom gets close. */
const OUTER = 718;
const OUTER_FADE: Keys = [[326, 1], [327, 0.84], [328, 0.37], [329, 0.14]];
/** The dashed upright in the middle is pulled up out of the frame. */
const PULLED: Keys = [[295, 508.5], [296, 501], [297, 490], [298, 471], [299, 438], [300, 370], [301, 147], [302, 25], [303, -FAR]];
const PULLED_DASHES: DashStyle = { period: 26.38, width: 1.85, alpha: 0.27 };
/** Below its last dash the line ends in this much of a gap, and half a dash. */
const PULLED_END = 8 + PULLED_DASHES.period / 4;

/** The solid drawing. Every piece is drawn in full at first and taken back later. */
const LINE = { color: CREAM, width: 2.2 };
const OUTER_LINE = { color: CREAM, width: 1.5 };
const CIRCLES = { left: -439.2, middle: 0.4, right: 440.4 };
const CIRCLE = { y: 929.7, rx: 149.6, ry: 149.6 };
const [CIRCLE_TOP, FRAME_BOTTOM] = [780.1, 1080];
const UPRIGHTS: ReadonlyArray<{ readonly x: number; readonly top: Track; readonly until: number; readonly line?: LineStyle }> = [
  { x: -718.4, top: [[293, 508.5], [294, 530], [295, 728]], until: 296, line: OUTER_LINE },
  { x: CIRCLES.left, top: CIRCLE_TOP, until: 298 },
  { x: CIRCLES.middle, top: [[294, 508.5], [295, CIRCLE_TOP]], until: 299 },
  { x: CIRCLES.right, top: [[299, CIRCLE_TOP], [300, 944]], until: 301 },
  { x: 720.1, top: [[293, 508.5], [294, 530], [295, 728]], until: 296, line: OUTER_LINE },
];
/** Arcs from `start`, in degrees clockwise from the top. */
const ARCS: ReadonlyArray<{ readonly x: number; readonly start: number; readonly sweep: Keys }> = [
  { x: CIRCLES.left, start: 0, sweep: [[296, 180], [297, 27], [298, 0]] },
  { x: CIRCLES.left, start: 180, sweep: [[297, 180], [298, 0]] },
  { x: CIRCLES.middle, start: 0, sweep: [[298, 180], [299, 0]] },
  { x: CIRCLES.middle, start: 180, sweep: [[294, 90], [295, 0]] },
  { x: CIRCLES.middle, start: 270, sweep: [[295, 90], [296, 0]] },
  { x: CIRCLES.right, start: 0, sweep: [[299, 180], [300, 0]] },
  { x: CIRCLES.right, start: 180, sweep: [[295, 90], [296, 0]] },
  { x: CIRCLES.right, start: 270, sweep: [[295, 90], [296, 73], [297, 0]] },
];
/** The slanted lines from the outer uprights to the tops of the outer circles, and how much of them is left. */
const SLANT_RISE = 56.3;
const SLANTS: ReadonlyArray<{ readonly from: number; readonly to: number; readonly length: Keys }> = [
  { from: -718.4, to: CIRCLES.left, length: [[291, 1], [292, 0.62], [293, 0]] },
  { from: 720.1, to: CIRCLES.right, length: [[293, 1], [294, 0]] },
];

/** A ring round the left circle, measured from the middle upright. */
const YES = painted(BRUSH_GREEN, {
  runs: [[
    [-443, 877], [-415, 893.8], [-392.3, 927.2], [-412.7, 960.1], [-450.6, 974.2], [-487.9, 960.1], [-495, 921], [-468.9, 890.2],
    [-438, 876.5],
  ]],
  width: {
    left: [4, 4.5, 5.6, 5.4, 8.1, 9.5, 6.7, 6.8, 7, 4.9, 7.4, 6.6, 7.1, 5.7, 5, 4.5],
    right: [4, 4.9, 4.9, 6.6, 7.2, 6.3, 7.2, 7.8, 5.9, 4.8, 6.1, 6.2, 7.8, 5.2, 4.5, 4.5],
  },
  rough: [1, 1], grain: 2, seed: 41,
},
[[280, 12], [281, 40], [282, 94], [283, 222], [284, 258], [285, 281], [286, 294], [287, 303], [289, 324]],
[[293, 0], [294, 3], [295, 25], [296, 53], [297, 131], [298, 196], [299, 228], [300, 259], [301, 272], [302, 281], [303, 300], [304, 324]]);
/** The cross of the close-up, small; here its first stroke lies a little lower. */
const NO: readonly Painted[] = [
  painted(PINK, { ...CROSS.down, runs: CROSS.down.runs.map((run) => run.map(([x, y]): Vec2 => [x, y + 12])) },
    [[286, 27], [287, 83], [288, 253], [289, 458], [290, 525], [291, 553], [293, 560]],
    [[295, 0], [296, 5], [297, 20], [298, 40], [299, 114], [300, 300], [301, 400], [302, 470], [303, 524], [304, 548], [305, 576]]),
  painted(PINK, CROSS.across,
    [[285, 15], [286, 45], [287, 110], [288, 275], [289, 485], [290, 555], [291, 600], [293, 620]],
    [[285, 0], [286, 18], [296, 20], [297, 40], [298, 66], [299, 145], [300, 278], [301, 437], [302, 501], [303, 545], [304, 574], [305, 590], [306, 620]]),
];
const NO_SCALE = 0.3221;

/** Where the two strokes through "AI" are painted, and how much of each there is. */
const ERA_PLACE = { x: 1371.3, y: 548.9, size: 213 };
const CROSSED = {
  long: [[317, 0], [318, 0.066], [319, 0.375], [320, 0.712], [321, 0.834], [322, 0.907], [323, 0.931], [324, 0.952], [325, 0.967], [326, 1]],
  short: [[318, 0], [319, 0.462], [320, 1]],
} satisfies Record<string, Keys>;

const WORDS: readonly Word[] = [
  {
    text: "like", from: 278, to: 300, x: withMiddle(-507.5), size: 212.9,
    y: [[278, 250.6], [294, 314.1, [0.07, 0.333, 0.134, 0.984]], [298, 373.8, [0.692, -0.003, 0.89, 0.478]], [299, 497.6]],
  },
  {
    text: "like", from: 300, to: 308, size: 212.9,
    x: [[300, 452.7], [307, 410.7, [0.69, 0.044, 0.872, 0.521]]],
    y: [[299, 497.6], [304, 555.7, [0.05, 0.076, 0.1, 1.058]]],
  },
  { text: "in", from: 283, to: 300, x: withMiddle(300), y: [[283, 405.3], [299, 354.5, [0.068, 0.6, 0.198, 0.966]]], size: 213.1 },
  {
    text: "in", from: 300, to: 310, size: 213.1,
    x: [[303, 1260.3], [304, 1260.8], [309, 1319.7, [0.62, 0.08, 0.86, 0.52]]],
    y: [[300, 426.3], [307, 553.8, [0.061, 0.498, 0.103, 1.017]]],
  },
  {
    text: "the", from: 308, to: 330, size: 212.7,
    x: [[308, 313.3], [320, 271.3, [0.059, 0.526, 0.176, 0.911]]], y: 554.8,
  },
  { text: "era", from: 310, to: 330, x: [[310, 1321.5], [320, 1371.3, [0.046, 0.78, 0.131, 0.965]]], y: 548.9, size: 213 },
  { text: "pre-", from: 314, to: 330, x: 787.9, y: [[314, 509.4], [323, 548.6, [0.091, 0.665, 0.196, 0.953]]], size: 212.1 },
  { text: "AI", from: 315, to: 330, x: 1155.4, y: [[315, 455], [324, 549, [0.016, 0.842, 0.086, 0.964]]], size: 212.4 },
];

const LABEL_FALL: Keys = [[289, 571.5], [291, 568.1, [0.2, 0.6, 0.6, 1]], [294, 567.3], [295, 568.9], [296, 572.6], [297, 578.8], [298, 588.8], [299, 605.7]];
const NUMBER_FALL: Keys = [[294, 571.3], [295, 573.6], [296, 577.6], [297, 582.8], [298, 593.7], [299, 609.8]];
const LABELS: readonly Word[] = [
  { text: "0", font: "label", from: 286, to: 300, x: withMiddle(-68.6), y: NUMBER_FALL, size: 40 },
  { text: "1", font: "label", from: 286, to: 300, x: withMiddle(11.7), y: NUMBER_FALL, size: 40 },
  { text: "you", font: "label", from: 289, to: 300, x: withMiddle(-695.5), y: LABEL_FALL, size: 37.9 },
  { text: "pre-AI", font: "label", from: 289, to: 300, x: withMiddle(571.6), y: LABEL_FALL.map(([t, y]): Key => [t, y + 3.7]), size: 38.2 },
];

/** The first marks of the timeline grow down from the level line. */
const MARKS: ReadonlyArray<{ readonly x: Keys; readonly gap: number; readonly length: Keys }> = [
  {
    x: [[324, 1453], [326, 1454.4], [327, 1455.3], [328, 1456.7], [329, 1459]], gap: -1,
    length: [[319, 2], [322, 3.5], [324, 6.5], [325, 9], [326, 12.3], [327, 16.5], [328, 23], [329, 32.5]],
  },
  {
    x: [[325, 1677.8], [326, 1677.1], [327, 1676.6], [328, 1675.5], [329, 1674]], gap: 9.2,
    length: [[319, 1.5], [321, 3], [322, 5], [323, 9.4], [324, 13.5], [325, 20.5], [326, 30], [327, 43.5], [328, 63], [329, 93.7]],
  },
];
const MARK_WIDTH = 1.58;

export function draw(stage: Stage, tick: number): void {
  stage.background(BLACK);
  const scale = sample(ZOOM, tick);
  const zoomAbout = (y: number, sink = 0): { x: number; y: number; scale: number } =>
    ({ x: FOCUS_X * (1 - scale), y: y * (1 - scale) + sink * scale, scale });
  stage.within(zoomAbout(LINES_FOCUS_Y), () => {
    drawDashes(stage, tick);
    drawMarks(stage, tick);
  });
  stage.within({ x: sample(MIDDLE, tick) }, () => drawCircles(stage, tick));
  stage.within(zoomAbout(WORDS_FOCUS_Y, sample(SINK, tick)), () => {
    drawWords(stage, WORDS, tick, CREAM);
    crossOut(stage, ERA_PLACE, { long: sample(CROSSED.long, tick), short: sample(CROSSED.short, tick) });
  });
  drawWords(stage, LABELS, tick, WHITE);
}

function drawDashes(stage: Stage, tick: number): void {
  const middle = sample(MIDDLE, tick);
  const [horizon, end] = [sample(HORIZON, tick), sample(PULLED, tick) - PULLED_END];
  dashed(stage, [["M", FIRST_DASH.x, horizon], ["L", FAR, horizon]], tick === NEXT_DASHES.tick ? NEXT_DASHES.style : DASHES);
  for (const x of [middle - OUTER, middle + OUTER]) {
    dashed(stage, [["M", x, FIRST_DASH.y], ["L", x, FAR]], { ...DASHES, alpha: DASHES.alpha * sample(OUTER_FADE, tick) });
  }
  if (end > 0) dashed(stage, [["M", middle, end], ["L", middle, -PULLED_DASHES.period]], PULLED_DASHES);
}

function drawMarks(stage: Stage, tick: number): void {
  for (const { x, gap, length } of MARKS) {
    if (tick < length[0][0]) continue;
    const [at, top] = [sample(x, tick), sample(HORIZON, tick) + gap];
    stage.line([at, top], [at, top + sample(length, tick)], { color: CREAM, width: MARK_WIDTH });
  }
}

function drawCircles(stage: Stage, tick: number): void {
  for (const { x, top, until, line = LINE } of UPRIGHTS) {
    if (tick < until) stage.line([x, sample(top, tick)], [x, FRAME_BOTTOM], line);
  }
  for (const { x, start, sweep } of ARCS) {
    if (sample(sweep, tick) > 0) stage.stroke(arc({ ...CIRCLE, x }, start, start + sample(sweep, tick)), LINE);
  }
  for (const { from, to, length } of SLANTS) {
    if (sample(length, tick) > 0) stage.stroke(slant(from, to, sample(length, tick)), LINE);
  }
  drawPainted(stage, [YES], tick);
  stage.within({ x: CIRCLES.right, y: CIRCLE.y, scale: NO_SCALE }, () => drawPainted(stage, NO, tick));
}

/** Part of a slanted line, starting at its outer upright. */
const slant = (from: number, to: number, part: number): Shape =>
  [["M", from, CIRCLE_TOP + 0.7 - SLANT_RISE], ["L", from + (to - from) * part, CIRCLE_TOP + 0.7 - SLANT_RISE * (1 - part)]];
