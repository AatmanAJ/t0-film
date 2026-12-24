/** "your" grows on a cream card between the guides; the card fills the frame and becomes the paper for "business". */
import { sample, type Keys } from "../engine/track.ts";
import type { Stage } from "../engine/stage.ts";
import { guides, type Box } from "../parts/guides.ts";
import { BLACK, CREAM } from "../parts/palette.ts";
import { paperGuides } from "../parts/paperGuides.ts";
import { drawWords, type Word } from "../parts/words.ts";

/** The tick the card has become the paper. */
const PAPER = 92;

/** The guides keep their shape and only zoom; their dash period says how far. */
const GUIDES = {
  centre: { x: 960, y: 543.95 },
  /** Dash period in pixels. */
  period: [
    [79, 55.31], [80, 58.65], [81, 60.47], [85, 63, [0.26, 0.5, 0.5, 1]], [88, 61.73, [0.5, 0, 0.9, 0.7]], [89, 60.75],
    [90, 57.51], [91, 54.71],
  ] as Keys,
  /** In dash periods. */
  halfWidth: [[79, 6.607], [86, 5.338, [0.106, 0.333, 0.22, 0.951]]] as Keys,
  halfHeight: 2.8317,
  /** One grey that reads on the black and on the card. */
  color: "#989794",
  alpha: 0.617,
};

/** The card fills the guides until it breaks out of them. Half sizes and centre height in pixels. */
const BREAKOUT = {
  tick: 90,
  halfWidth: [[90, 391.9], [91, 619.4]] as Keys,
  halfHeight: [[90, 208.9], [91, 330.4]] as Keys,
  y: [[90, 546.1], [91, 551.9]] as Keys,
};

const WORDS: readonly Word[] = [
  {
    text: "your", from: 79, to: PAPER,
    x: [[79, 782.9], [81, 729.8, [0.3, 0.257, 0.1, 0.327]], [89, 679.2, [0.397, 1.135, 0.804, 1.089]], [91, 703.4]],
    y: [[79, 590.4], [89, 610.1, [0.319, 1.2, 0.892, 1.063]], [91, 604.2]],
    size: [[79, 183.92], [81, 239.05, [0.3, 0.27, 0.1, 0.322]], [89, 291.61, [0.371, 1.066, 0.768, 1.112]], [91, 266.56]],
  },
  {
    text: "business", from: PAPER, to: 106,
    x: [[92, -5.1], [95, 404.7, [0.249, 0.238, 0.046, 0.71]], [101, 479.7, [0.137, 0.351, 0.264, 0.876]], [105, 193.2, [0.631, -0.01, 0.903, 0.687]]],
    y: [[92, 719.1], [101, 628, [0.1, 0.678, 0.184, 0.986]], [105, 681.8, [0.664, -0.02, 0.95, 0.809]]],
    size: [
      [92, 494.28], [95, 281.77, [0.273, 0.3, 0.065, 0.711]], [101, 242.85, [0.158, 0.393, 0.263, 0.865]],
      [104, 309.57, [0.1, 0.026, 0.544, -0.105]], [105, 391.42],
    ],
  },
];

export function draw(stage: Stage, tick: number): void {
  if (tick < PAPER) drawCard(stage, tick);
  else {
    stage.background(CREAM);
    paperGuides(stage, tick);
  }
  drawWords(stage, WORDS, tick, BLACK);
}

function drawCard(stage: Stage, tick: number): void {
  stage.background(BLACK);
  const period = sample(GUIDES.period, tick);
  const { x, y } = GUIDES.centre;
  const lines = around(x, y, sample(GUIDES.halfWidth, tick) * period, GUIDES.halfHeight * period);
  const card = tick < BREAKOUT.tick
    ? lines
    : around(x, sample(BREAKOUT.y, tick), sample(BREAKOUT.halfWidth, tick), sample(BREAKOUT.halfHeight, tick));
  stage.rect(card.left, card.top, card.right - card.left, card.bottom - card.top, CREAM);
  guides(stage, lines, { color: GUIDES.color, alpha: GUIDES.alpha, period });
}

const around = (x: number, y: number, w: number, h: number): Box => ({ left: x - w, right: x + w, top: y - h, bottom: y + h });
