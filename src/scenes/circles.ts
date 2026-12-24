/** "but your finances are run by you": three dashed circles pass by; lines, arrows and a cross are drawn over them. */
import type { Shape } from "../engine/shape.ts";
import type { Stage } from "../engine/stage.ts";
import { sample, type Keys, type Track } from "../engine/track.ts";
import { arc, dashed, type DashStyle, type Ellipse } from "../parts/arcs.ts";
import { CROSS } from "../parts/cross.ts";
import { drawPainted, painted, type Painted } from "../parts/painted.ts";
import { BLACK, BRUSH_GREEN, CREAM, PINK, WHITE } from "../parts/palette.ts";
import { drawWords, type Word } from "../parts/words.ts";

/** Everything lies on one wide sheet. Its origin, the middle of the first circle, crosses the frame. */
const PAN: Keys = [
  [187, 490.1], [196, 516.9, [0.109, 0.414, 0.242, 0.819]], [204, 602.2, [0.693, 0.067, 0.908, 0.417]],
  [210, 714.1, [0.115, 0.517, 0.234, 0.88]], [213, 718, [0.311, -0.1, 0.114, 1.051]], [214, 714.6],
  [222, 524.6, [0.662, 0.138, 0.887, 0.654]], [223, 422.6], [224, 243.9], [225, 97.9], [226, 15.8],
  [229, -103.7, [0.271, 0.199, 0.104, 0.416]], [234, -184.9, [0.161, 0.226, 0.218, 0.365]],
  [238, -257, [0.53, 0.385, 0.921, 0.829]], [239, -295.3], [240, -363.5], [241, -466], [242, -537.3], [243, -579.5],
  [248, -669.8, [0.191, 0.3, 0.224, 0.452]], [252, -753.1, [0.636, 0.407, 0.795, 0.645]], [253, -809.9], [254, -940],
  [255, -1037.9], [256, -1085.7], [263, -1194.5, [0.147, 0.325, 0.302, 0.609]], [266, -1221.7, [0.263, 0.309, 0.138, 0.081]],
  [270, -1278.5, [0.645, 0.444, 0.829, 0.78]], [275, -1522.9, [0.8, 0.343, 0.95, 0.926]], [276, -1733.5],
];
const ZOOM: Keys = [
  [196, 0.663], [204, 0.8027, [0.693, 0.03, 0.912, 0.41]], [205, 0.8997], [214, 1, [0.106, 0.467, 0.226, 0.977]],
];
const MIDDLE_Y = 540;

/** The dashed drawing. It shines through the paint. All lengths are in film pixels at the end of the zoom. */
const FAINT: DashStyle = { period: 39.6, width: 2.45, alpha: 0.235 };
const FINE: DashStyle = { period: 26.53, width: 1.85, alpha: 0.27 };
const FIRST: Ellipse = { x: -0.7, y: -1.13, rx: 455, ry: 455 };
const SECOND: Ellipse = { x: 1332.6, y: -1.13, rx: 454.3, ry: 454.3 };
const THIRD: Ellipse = { x: 2688, y: -0.92, rx: 463.9, ry: 463.9 };
/** The second circle slides into place, and lights up for one frame as the first word lands in it. */
const SECOND_FROM = 189;
const SECOND_SLIDE: Keys = [[189, -19.5], [199, 0, [0.095, 0.737, 0.207, 0.901]]];
const FLASH = { tick: 226, alpha: 0.42 };
const THIRD_FROM = 220;

/** Slanted lines leave the outer circles, one from the top and one from below the bottom. They rise by this much per unit. */
const SLOPE = 0.2009;
const FAR = 1200;
const slant = (x: number, y: number, away: number, reach = FAR): Shape =>
  [["M", x, y], ["L", x + away * reach, y + Math.sign(y) * SLOPE * reach]];

/** Solid lines are drawn over it by hand, a little off the dashes. */
const LINE = { color: CREAM, width: 6.1 };

/** An upright line that has been drawn between two heights since tick `from`. */
interface Upright { readonly x: number; readonly from: number; readonly top: Track; readonly bottom: Track }
const [ABOVE, BELOW] = [-540, 540];
const UPRIGHTS: readonly Upright[] = [
  { x: 1.6, from: 211, top: -456.5, bottom: [[211, 228.5], [212, 455.4]] },
  { x: 1335.8, from: 225, top: [[230, 463.5], [231, -65], [232, -468], [238, -468], [239, ABOVE]], bottom: BELOW },
  { x: 1337.7, from: 232, top: [[245, -468], [246, ABOVE]], bottom: [[232, -190], [233, 465], [259, 465], [260, BELOW]] },
  { x: 2686, from: 255, top: [[255, 452], [256, 329], [257, 84], [258, -267], [259, -468]], bottom: 463.5 },
];

/** An arc that has been drawn from `start` through `sweep` degrees, clockwise from the top. */
interface Trace { readonly on: Ellipse; readonly start: number; readonly sweep: Keys }
const LEFT_HALF: Ellipse = { x: 1337.7, y: -0.93, rx: 461.9, ry: 464.3 };
const RIGHT_HALF: Ellipse = { x: 1337.7, y: 1.4, rx: 460, ry: 464.3 };
const LAST_LEFT: Ellipse = { x: 2686, y: -0.93, rx: 460.2, ry: 464.3 };
const TRACES: readonly Trace[] = [
  { on: { x: 1.6, y: -0.82, rx: 452.4, ry: 453.6 }, start: 0, sweep: [[212, 0], [213, 26.1], [214, 99.1], [215, 162.6], [216, 180]] },
  { on: LEFT_HALF, start: 270, sweep: [[232, 0], [233, 5.7], [234, 90]] },
  { on: LEFT_HALF, start: 180, sweep: [[235, 0], [236, 56], [237, 90]] },
  { on: RIGHT_HALF, start: 90, sweep: [[253, 0], [254, 5.8], [255, 90]] },
  { on: RIGHT_HALF, start: 0, sweep: [[256, 0], [257, 56.4], [258, 90]] },
  { on: { ...LAST_LEFT, rx: 464 }, start: 0, sweep: [[258, 0], [259, 27.4], [260, 100], [261, 163.3], [262, 180]] },
  { on: LAST_LEFT, start: 270, sweep: [[261, 0], [262, 60.2], [263, 90]] },
  { on: LAST_LEFT, start: 180, sweep: [[263, 0], [264, 19.3], [265, 90]] },
];
/** How far to the right the last two slanted lines have been drawn. */
const LAST_SLANTS: ReadonlyArray<{ readonly y: number; readonly reach: Keys }> = [
  { y: -462.5, reach: [[264, 0], [265, 106], [266, FAR]] },
  { y: 470, reach: [[267, 0], [268, 182], [269, FAR]] },
];

/** The green arrows, measured from the top of the frame. */
const PEN = { grain: 2.6 } as const;
const ARROWS: readonly Painted[] = [
  painted(BRUSH_GREEN, {
    runs: [[[208.2, 696.5], [352.2, 761.1], [495.1, 825.7], [638.9, 891], [699.4, 915.8]]],
    width: { left: [5, 14.4, 15.6, 14.4, 12, 12.1, 12.4, 9.2, 7.3, 8, 6.9, 3.8], right: [2.5, 13.6, 13.9, 13.7, 12.4, 12.5, 11.8, 11.5, 10.8, 9.4, 9, 2.9] },
    rough: [2.2, 0.2], ...PEN, seed: 21,
  },
  [[218, 5], [219, 28], [220, 41], [221, 82], [222, 198], [223, 402], [224, 472], [225, 500], [226, 538]],
  [[225, 0], [226, 10], [227, 59], [228, 152], [229, 288], [230, 381], [231, 449], [232, 482], [233, 515], [236, 538]]),
  painted(BRUSH_GREEN, {
    runs: [[[560.2, 918.5], [611.1, 920.4], [659.9, 911.4], [706.7, 894.6]]],
    width: { left: [3, 6.2, 11.4, 10, 9, 10, 11, 9], right: [3.2, 9.3, 9.8, 10.6, 12.5, 16, 19, 16] },
    rough: [1.8, 0.3], ...PEN, seed: 22,
  },
  [[223, 0], [224, 52], [225, 104], [226, 152]], [[230, 0], [231, 36], [232, 83], [233, 118], [236, 152]]),
  painted(BRUSH_GREEN, {
    runs: [[[603.4, 796.9], [635.3, 832.9], [668, 869.2], [698.3, 902.8]]],
    width: { left: [0.6, 3.4, 3.3, 6.1, 5.7, 8, 7, 5], right: [3.1, 4.1, 5.1, 6.3, 6.5, 7.4, 8, 5] },
    rough: [1.4, 0.4], ...PEN, seed: 23,
  },
  [[223, 0], [224, 69], [225, 110], [226, 145]], [[230, 0], [231, 51], [232, 86], [233, 126], [235, 145]]),
  painted(BRUSH_GREEN, {
    runs: [[[986.7, 820.1], [1136.3, 750.8], [1285.5, 683], [1435.3, 613.9], [1478, 592]]],
    width: { left: [8, 16.1, 15.6, 15, 14.3, 13.1, 12.5, 12, 8, 9, 6, 5], right: [3, 14.9, 16.5, 15.2, 13.9, 12.9, 13.4, 10.2, 8, 9, 8, 5] },
    rough: [0.2, 2.2], ...PEN, seed: 24,
  },
  [[225, 5], [226, 13], [227, 28], [228, 42], [229, 72], [230, 114], [231, 212], [232, 391], [233, 455], [234, 494], [236, 540]],
  [[234, 0], [235, 17], [236, 43], [237, 91], [238, 174], [239, 304], [240, 388], [241, 449], [242, 479], [243, 507], [246, 540]]),
  painted(BRUSH_GREEN, {
    runs: [[[1355, 584], [1408.8, 582.2], [1462.3, 586.8], [1507, 596]]],
    width: { left: [3.1, 10.7, 10.8, 10.5, 11, 12, 14, 12], right: [3.3, 5.5, 11.3, 10.7, 9, 9, 9, 7] },
    rough: [0.4, 2], ...PEN, seed: 25,
  },
  [[232, 0], [233, 19], [234, 80], [235, 103], [236, 121], [237, 147], [238, 154]],
  [[240, 0], [241, 14], [242, 58], [243, 77], [244, 108], [245, 122], [246, 138], [247, 154]]),
  painted(BRUSH_GREEN, {
    runs: [[[1406.6, 709.7], [1439.5, 669.6], [1474.8, 633], [1505, 598]]],
    width: { left: [2.9, 4.2, 4.8, 6, 7.3, 8, 9, 8], right: [2, 3.2, 4.2, 8, 7.3, 8.5, 9.5, 8] },
    rough: [0.2, 1.6], ...PEN, seed: 26,
  },
  [[232, 0], [233, 5], [234, 72], [235, 111], [236, 127], [237, 143], [238, 149]],
  [[240, 0], [241, 34], [242, 58], [243, 89], [244, 108], [245, 130], [246, 142], [247, 149]]),
  painted(BRUSH_GREEN, {
    runs: [[[1782.4, 349.6], [1849.6, 291.2], [1932.4, 260.5], [2022, 264.8], [2107.1, 290.3], [2190, 337]]],
    width: { left: [3, 6.8, 8.7, 11.1, 15.6, 15.2, 15.8, 15.7, 15.8, 17.3, 15.8, 15.7, 15], right: [4, 7.9, 10, 9.7, 12.4, 15, 15.4, 15.3, 15.5, 16.2, 16.9, 17.5, 16] },
    rough: [0.6, 0.4], ...PEN, seed: 27,
  },
  [[251, 12], [252, 66], [253, 216], [254, 337], [255, 390], [256, 418], [257, 453]],
  [[258, 0], [259, 47], [260, 152], [261, 272], [262, 336], [263, 381], [264, 415], [266, 453]]),
  painted(BRUSH_GREEN, {
    runs: [[[2142, 252], [2168, 288], [2190, 316], [2205, 336]]],
    width: { left: [3, 5, 7, 9, 9, 9, 9, 6], right: [3, 4.7, 7, 8.2, 11, 13, 13, 12] },
    rough: [0.3, 0.9], ...PEN, seed: 28,
  },
  [[255, 0], [256, 46], [257, 71], [258, 106]], [[262, 0], [263, 14], [264, 44], [265, 62], [266, 80], [268, 106]]),
  painted(BRUSH_GREEN, {
    runs: [[[2064.6, 399.5], [2116.7, 378.7], [2160, 361], [2206, 338]]],
    width: { left: [2.1, 16.9, 20.9, 21.4, 21.4, 20, 17, 9], right: [1.2, 14.7, 20.3, 21, 22, 23, 21, 13] },
    rough: [0.3, 0.6], ...PEN, seed: 29,
  },
  [[254, 0], [255, 20], [256, 73], [257, 127], [258, 154]], [[261, 0], [262, 14], [263, 40], [264, 58], [265, 93], [266, 112], [268, 154]]),
];
const CROSSED: readonly Painted[] = [
  painted(PINK, CROSS.down,
    [[264, 10], [265, 74], [266, 365], [267, 487], [268, 552], [270, 576]],
    [[273, 0], [274, 18], [275, 115], [276, 326], [277, 576]]),
  painted(PINK, CROSS.across,
    [[263, 4], [264, 28], [265, 105], [266, 387], [267, 523], [268, 584], [270, 620]],
    [[272, 0], [273, 13], [274, 46], [275, 145], [276, 367], [277, 620]]),
];

const WORDS: readonly Word[] = [
  {
    text: "finances", from: 187, to: 202, y: 90.8, size: 321.2,
    x: [[187, 642.5], [196, 734.8, [0.088, 0.364, 0.267, 0.953]], [198, 734.8], [199, 760.1], [200, 906.3], [201, 1364.9]],
  },
  {
    text: "your", from: 191, to: 204, y: 83.7, size: 314.6,
    x: [
      [191, -13.4], [197, 18.2, [0.122, 0.463, 0.229, 0.885]], [198, 25.9], [199, 103.9], [200, 274], [201, 543.3], [202, 918.5],
      [203, 1405],
    ],
  },
  {
    text: "but", from: 193, to: 205, y: 83.4, size: 314.5,
    x: [
      [193, -602.2], [197, -554.2, [0.221, 0.439, 0.074, 0.737]], [198, -545], [199, -465.7], [200, -294.6], [201, -24.7],
      [202, 351.2], [203, 836.9], [204, 1415.7],
    ],
  },
  { text: "are", from: 205, to: 242, x: [[205, -59.5], [214, 66.6, [0.061, 0.461, 0.194, 0.954]]], y: 47.3, size: 249.6 },
  { text: "run", from: 226, to: 272, x: 960.7, y: [[226, -10.2], [238, 54.7, [0.067, 0.295, 0.247, 0.981]]], size: 212.8 },
  { text: "by", from: 243, to: 277, x: 1487, y: [[243, 13.2], [254, 56.9, [0.075, 0.437, 0.213, 0.991]]], size: 212.7 },
  { text: "you", from: 253, to: 277, x: 1837.5, y: [[253, 121.1], [267, 58, [0.083, 0.531, 0.219, 0.98]]], size: 213 },
];
const LABELS: readonly Word[] = [
  {
    text: "bookkeeping", font: "label", from: 193, to: 214, size: 57.7,
    x: [
      [193, 970.6], [202, 963, [0.109, 0.179, 0.302, 0.886]], [204, 970.9], [205, 978.8], [206, 992.3], [207, 1014.5],
      [208, 1065.7], [209, 1159.1],
    ],
    y: [[193, -468.7], [204, -502.3, [0.095, 0.475, 0.217, 0.925]]],
  },
  {
    text: "spreadsheets", font: "label", from: 193, to: 212, size: 57.7,
    x: [
      [193, 954.8], [199, 948, [0.2, 0.4, 0.5, 0.95]], [201, 948.3], [203, 956.5], [204, 964.8], [205, 979.8], [206, 1005.3],
      [207, 1072], [208, 1143],
    ],
    y: [[193, 460.1], [204, 513, [0.067, 0.506, 0.123, 0.933]]],
  },
];

export function draw(stage: Stage, tick: number): void {
  stage.background(BLACK);
  stage.within({ x: sample(PAN, tick), y: MIDDLE_Y, scale: sample(ZOOM, tick) }, () => {
    stage.within({ y: -MIDDLE_Y }, () => drawPainted(stage, ARROWS, tick));
    drawLines(stage, tick);
    stage.within({ x: LAST_LEFT.x }, () => drawPainted(stage, CROSSED, tick));
    drawDashes(stage, tick);
    drawWords(stage, WORDS, tick, CREAM);
    drawWords(stage, LABELS, tick, WHITE);
  });
}

function drawDashes(stage: Stage, tick: number): void {
  const ring = (on: Ellipse, style: DashStyle): void => dashed(stage, arc(on, 0, 360), style);
  const upright = (x: number, half: number, style: DashStyle): void => dashed(stage, [["M", x, -half], ["L", x, half]], style);
  ring(FIRST, FAINT);
  upright(0, FIRST.ry, FAINT);
  for (const y of [-454.1, 461.1]) dashed(stage, slant(0, y, -1), FAINT);
  if (tick >= SECOND_FROM) {
    stage.within({ x: sample(SECOND_SLIDE, tick) / sample(ZOOM, tick) }, () => {
      const style = tick === FLASH.tick ? { ...FAINT, alpha: FLASH.alpha } : FAINT;
      ring(SECOND, style);
      upright(1331.3, FAINT.period * 21, style);
    });
  }
  if (tick >= THIRD_FROM) {
    ring(THIRD, FINE);
    upright(2685, THIRD.ry, FINE);
    for (const { y } of LAST_SLANTS) dashed(stage, slant(2685, y, 1), FINE);
  }
}

function drawLines(stage: Stage, tick: number): void {
  for (const { x, from, top, bottom } of UPRIGHTS) {
    if (tick >= from) stage.line([x, sample(top, tick)], [x, sample(bottom, tick)], LINE);
  }
  for (const { on, start, sweep } of TRACES) {
    if (sample(sweep, tick) > 0) stage.stroke(arc(on, start, start + sample(sweep, tick)), LINE);
  }
  for (const { y, reach } of LAST_SLANTS) {
    if (sample(reach, tick) > 0) stage.stroke(slant(2686, y, 1, sample(reach, tick)), LINE);
  }
}
