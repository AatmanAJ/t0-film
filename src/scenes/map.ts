/**
 * "so we understand your data" over a map of linked records that keeps growing, until it turns out to be a page of the
 * product; a hand comes up and the camera follows it to the box that says "Ask T:0...".
 */
import type { Vec2 } from "../engine/shape.ts";
import type { Stage } from "../engine/stage.ts";
import { sample, type Keys } from "../engine/track.ts";
import { CHAIN, drawMap, FULL_MAP, type MapContent } from "../parts/accountingMap.ts";
import { appWindow } from "../parts/appWindow.ts";
import { fineGuides } from "../parts/fineGuides.ts";
import { hand } from "../parts/hand.ts";
import { mapSheet, type MapSheet } from "../parts/mapCard.ts";
import { BLACK, WHITE } from "../parts/palette.ts";
import { drawWords, type Word } from "../parts/words.ts";

/** The words and the lone sheet first, then the whole product. */
const PRODUCT = 683;

const WORDS: readonly Word[] = [
  {
    text: "understand", from: 659, to: 670, size: 202.89, x: [[659, 781.5], [669, 747, [0.74, 0.019, 0.901, -0.2]]],
    y: [[659, 591.6], [666, 406.2, [0.056, 0.663, 0.084, 0.931]], [669, 394.7, [0.1, 0.232, 0.43, -0.077]]],
  },
  {
    text: "so we", from: 662, to: 670, size: 204.35, x: [[662, 146.1], [669, 190.7, [0.738, -0.038, 0.886, 0.051]]],
    y: [[662, 291.5], [666, 299.8, [0.188, 0.78, 0.026, 1.457]], [669, 297]],
  },
  {
    text: "your", from: 670, to: 682, size: 202.77, x: [[670, 185.1], [680, 146.3, [0.099, 0.544, 0.198, 1.063]]],
    y: [[670, 355.5], [676, 270.3, [0.263, 0.463, 0.081, 0.944]], [679, 189.1, [0.264, 0.077, 0.681, -0.009]], [680, 46.2], [681, -28.3]],
  },
  {
    text: "data", from: 670, to: 681, size: 202.12, x: [[670, 1353.2], [680, 1394.4, [0.09, 0.434, 0.14, 1.075]]],
    y: [[670, 376.9], [671, 339.9], [676, 291.7, [0.119, 0.499, 0.211, 0.919]], [680, 67.8, [0.583, 0.036, 0.774, 0.207]]],
  },
];

/** The guides around the words. On the first tick the upright ones are still outside the frame, mirrored about MIDDLE. */
const MIDDLE = 961.3;
const LEFT: Keys = [
  [658, -60], [659, 41.8], [670, 120.8, [0.094, 0.433, 0.234, 0.972]], [677, 120.8],
  [678, 118], [679, 110.2], [680, 88.1], [681, 10.1], [682, -120],
];
const TOP: Keys = [
  [658, 578.8], [670, 122.5, [0.077, 0.946, 0.091, 0.959]], [671, 120.8], [675, 120.8],
  [680, 6.1, [0.771, 0.015, 0.843, -0.165]], [681, -60],
];
const BOTTOM: Keys = [
  [658, 639.8], [666, 452.9, [0.111, 0.792, 0.074, 0.954]], [671, 394.8, [0.696, 0.038, 0.906, 0.341]],
  [676, 346.6, [0.12, 0.495, 0.208, 0.923]], [679, 265.3, [0.676, 0.061, 0.87, 0.582]], [682, 16.4, [0.281, 0.107, 0.089, 0.762]],
];

/** The sheet hangs from the middle of its upper edge. */
const SHEET: MapSheet = { x: -552.2, y: 0, w: 1104.4, h: 873, radius: 124, inset: 58.4, dots: { x: -0.85, y: -1, scale: 0.9945 } };
const SHEET_FROM = 659;
const SHEET_X: Keys = [[677, 960], [678, 960.5], [679, 963], [680, 970.5], [681, 984.5], [682, 989.5]];
const SHEET_TOP: Keys = [
  [659, 781], [667, 601.2, [0.102, 0.576, 0.206, 0.932]], [671, 491.9, [0.699, 0.03, 0.899, 0.403]],
  [677, 381.9, [0.174, 0.537, 0.064, 0.75]], [681, 342.5, [0.086, 0.073, 0.458, 0.234]], [682, 307.4],
];
const SHEET_SCALE: Keys = [[678, 0.95], [679, 0.9437], [680, 0.924], [681, 0.8879], [682, 0.8752]];
/** The map on the sheet: how large it is, and the point of it that lies under the middle of the sheet's upper edge. */
const MAP = { scale: 0.9389, x: 1060, y: 116 } as const;

/** At first the invoice lies further down the sheet. */
const CHAIN_LOW: Keys = [[660, 20.9], [661, 12], [667, 0, [0.138, 0.412, 0.26, 0.828]]];

/** When the bills arrive, and then the rest of the map: each record and each link slides out from the bills on its own. */
const FULL_FROM = 670;
const RECORD_STARTS = [672.65, 670.28, 672.13, 671.5, 672.13, 0, 0, 0, 674] as const;
const LINK_STARTS = [674, 670.28, 674.3, 672.13, 674.3, 671.5, 672.13, 675.1, 676.7] as const;
/** The middle of the bills: what lies left of it comes from the right, and the other way round. */
const BILLS_MIDDLE = 1100;
/** How far something still has to slide, by the ticks since its start. */
const SLIDE: Keys = [[0, 73], [0.35, 50.5], [0.87, 33.3], [10, 0, [0.03, 0.342, 0.169, 0.812]]];

/** The product. The sheet in it still grows about its own middle while the page comes up. */
const PAGE_SHEET: MapSheet = { x: 400.8, y: 197.9, w: 1385.2, h: 770.4, radius: 15, dots: { x: -0.45, y: -0.65 } };
const PAGE_SHEET_SCALE: Keys = [[683, 0.9306], [696, 1.0072, [0.016, 0.781, 0.081, 1.009]]];

/** The camera zooms about a point near the corner of the frame while the page rises, stands, and rises away. */
const ZOOM: Keys = [[690, 1], [698, 1.4201, [0.702, -0.012, 0.907, 0.345]], [707, 1.9, [0.085, 0.473, 0.141, 1.009]]];
const ZOOM_ABOUT = { x: 15.6, y: 16.7 } as const;
const RISE: Keys = [
  [683, 64.7], [696, -8.2, [0.021, 0.664, 0.073, 1.03]], [704, -8.2], [705, -8.35], [714, -91.6, [0.699, 0.013, 0.891, 0.413]],
];

/** The hand pops up, flies to the box and presses on it. It turns and shrinks about its middle, and rises with the page. */
const HAND_FROM = 690;
const HAND_MIDDLE = { x: 6.5, y: 28 } as const;
const HAND_X: Keys = [[690, 660.9], [697, 629.5, [0.723, 0.02, 0.919, 0.224]], [698, 563.8], [714, 466.9, [0.094, 1.071, 0.019, 0.994]]];
const HAND_Y: Keys = [[690, 852.5], [692, 844.9, [0.3, 0.086, 0.1, -0.121]], [709, 460.8, [0.521, 0.134, 0.156, 0.986]]];
const HAND_SCALE: Keys = [
  [690, 0.649], [694, 1.225, [0.1, 0.065, 0.17, 1.38]], [707, 1.005, [0.325, 1.2, 0.208, 1.128]],
  [712, 0.821, [0.512, -0.119, 0.143, 1.247]], [713, 0.895], [714, 0.989],
];
const HAND_TURN: Keys = [[690, -0.071], [698, -0.775, [0.684, 0.117, 0.918, 0.429]], [708, -0.01, [0.385, -0.024, 0.031, 1.014]]];

export function draw(stage: Stage, tick: number): void {
  stage.background(WHITE);
  if (tick < PRODUCT) drawWordsAndSheet(stage, tick);
  else drawProduct(stage, tick);
  if (tick >= HAND_FROM) drawHand(stage, tick);
}

function drawWordsAndSheet(stage: Stage, tick: number): void {
  if (tick >= SHEET_FROM) {
    stage.within({ x: sample(SHEET_X, tick), y: sample(SHEET_TOP, tick), scale: sample(SHEET_SCALE, tick) }, () =>
      mapSheet(stage, SHEET, () =>
        stage.within({ x: -MAP.x * MAP.scale, y: -MAP.y * MAP.scale, scale: MAP.scale }, () => {
          if (tick < FULL_FROM) stage.within({ y: sample(CHAIN_LOW, tick) }, () => drawMap(stage, CHAIN, true));
          else drawMap(stage, unfolding(tick), false);
        }),
      ),
    );
  }
  const left = sample(LEFT, tick);
  fineGuides(stage, { left, right: 2 * MIDDLE - left, top: sample(TOP, tick), bottom: sample(BOTTOM, tick) });
  drawWords(stage, WORDS, tick, BLACK);
}

/** The part of the full map that has started to arrive, slid to where it is by now. */
function unfolding(tick: number): MapContent {
  const slid = ([x, y]: Vec2, start: number): Vec2 => [x + Math.sign(BILLS_MIDDLE - x) * sample(SLIDE, tick - start), y];
  const { records, links } = FULL_MAP;
  return {
    records: records.flatMap(({ node, at }, i) => {
      const start = RECORD_STARTS[i];
      if (tick < start) return [];
      return [{ node, at: start === 0 ? at : slid(at, start) }];
    }),
    links: links.flatMap((link, i) => {
      const start = LINK_STARTS[i];
      if (tick < start) return [];
      if (link.from[0] < BILLS_MIDDLE) return [{ ...link, from: slid(link.from, start) }];
      return [{ ...link, to: reached(link.from, slid(link.to, start), link.to) }];
    }),
  };
}

/** The links to the customer also climb or fall as they reach out: `end` moved back towards the height of `from`. */
function reached([fromX, fromY]: Vec2, [x]: Vec2, end: Vec2): Vec2 {
  const left = (end[0] - x) / (end[0] - fromX);
  return [x, end[1] + (fromY - end[1]) * left ** 0.85];
}

function drawProduct(stage: Stage, tick: number): void {
  const zoom = sample(ZOOM, tick);
  stage.within({ x: ZOOM_ABOUT.x * (1 - zoom), y: sample(RISE, tick) + ZOOM_ABOUT.y * (1 - zoom), scale: zoom }, () =>
    appWindow(stage, () => {
      const { x, y, w, h } = PAGE_SHEET;
      const [cx, cy, grown] = [x + w / 2, y + h / 2, sample(PAGE_SHEET_SCALE, tick)];
      stage.within({ x: cx * (1 - grown), y: cy * (1 - grown), scale: grown }, () =>
        mapSheet(stage, PAGE_SHEET, () => drawMap(stage, FULL_MAP, true)),
      );
    }),
  );
}

function drawHand(stage: Stage, tick: number): void {
  const [x, y] = [sample(HAND_X, tick), sample(HAND_Y, tick) + sample(RISE, tick)];
  stage.within({ x, y, scale: sample(HAND_SCALE, tick), turn: sample(HAND_TURN, tick) }, () =>
    hand(stage, { x: -HAND_MIDDLE.x, y: -HAND_MIDDLE.y }),
  );
}
