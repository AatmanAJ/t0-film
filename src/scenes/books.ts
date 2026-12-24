/** "run your business, not your books" on white, "your business" underlined with a quick scribble. */
import type { Stage } from "../engine/stage.ts";
import { sample, type Keys } from "../engine/track.ts";
import { drawPainted, painted, type Painted } from "../parts/painted.ts";
import { BLACK, GREEN, WHITE } from "../parts/palette.ts";
import { UI } from "../parts/uiText.ts";
import { drawWords, type Word } from "../parts/words.ts";

/** Every word fades in, and all but the last three fade out, along the same two curves. In ticks. */
const FADE_IN = { length: 5.7, curve: [0.019, 0.805, 0.439, 0.964] } as const;
const FADE_OUT = { length: 5.76, curve: [0.633, 0.006, 0.904, 0.451] } as const;
const fadeIn = (from: number): Keys => [[from, 0], [from + FADE_IN.length, 1, FADE_IN.curve]];
const fadeOut = (from: number): Keys => [[from, 1], [from + FADE_OUT.length, 0, FADE_OUT.curve]];

const WORDS: readonly Word[] = [
  {
    text: "run", from: 798, to: 809, alpha: [...fadeIn(797.01), ...fadeOut(803.42)], size: 241.22,
    x: [[798, 774.6], [807, 761.3, [0.776, 0.006, 0.768, -0.157]], [808, 730.7]], y: [[798, 623], [808, 602.1, [0.147, 0.718, 0.181, 1.097]]],
  },
  {
    text: "your", from: 808, to: 827, alpha: [...fadeIn(806.62), ...fadeOut(820.97)], size: 241.5, y: 606.2,
    x: [[808, 247.9], [821, 226.2, [0.117, 1.2, 0.364, 0.989]], [826, 174.9, [0.8, 0.163, 0.95, 0.903]]],
  },
  {
    text: "business,", from: 811, to: 830, alpha: [...fadeIn(809.98), ...fadeOut(824.24)], size: 241.66, y: 606.2,
    x: [[811, 753.8], [822, 725.3, [0.119, 1.199, 0.447, 0.977]], [829, 682.6, [0.707, -0.074, 0.863, 0.533]]],
  },
  {
    text: "not", from: 830, to: 850, alpha: fadeIn(829.58),
    x: [[830, 239.6], [836, 196, [0.091, 0.41, 0.232, 0.962]], [849, 258.2, [0.241, 0.021, 0.775, -0.2]]],
    y: [[830, 604.6], [849, 599.4, [0.569, 0.015, 0.833, -0.198]]],
    size: [[830, 241.7], [840, 241.74], [849, 222.01, [0.66, 0.058, 0.876, 0.563]]],
  },
  {
    text: "your", from: 832, to: 850, alpha: fadeIn(831.81),
    x: [[832, 630.4], [843, 577.4, [0.068, 0.761, 0.186, 1.202]], [849, 606.4, [0.681, 0.21, 0.89, 0.734]]],
    y: [[832, 604.7], [849, 599.4, [0.441, 0.011, 0.832, -0.2]]], size: [[832, 241.5], [849, 221.89, [0.48, 0.016, 0.819, -0.2]]],
  },
  {
    text: "books", from: 835, to: 850, alpha: fadeIn(834.01),
    x: [[835, 1101.8], [839, 1074.5, [0.206, 0.258, 0.081, 0.594]], [849, 1065, [0.051, 0.091, 0.664, -0.2]]],
    y: [[835, 604.4], [849, 599.2, [0.437, 0.019, 0.77, -0.153]]], size: [[835, 241.31], [849, 221.69, [0.309, 0.02, 0.789, -0.2]]],
  },
];

/** One line there, back, and there again, each a stroke of its own. */
const SCRIBBLE: readonly Painted[] = [
  painted(GREEN, {
    runs: [[[192.4, 774.6], [296.3, 728.1], [403.3, 692.1], [514.6, 667.7], [626.5, 651.5], [741, 642.5]]],
    width: {
      left: [6, 11.4, 10.7, 10.7, 11.3, 10.9, 10.5, 11.6, 11.8, 12.4, 12.2, 11.9, 12.4, 13, 13.3, 13.3, 13.8, 14.1, 14, 14, 14, 14, 14, 12],
      right: [8, 8.3, 9, 10, 10.6, 11.3, 12.1, 11.8, 12.3, 12.4, 11.2, 12.2, 12.2, 13, 13.3, 11.7, 11.3, 14, 14, 14, 15, 15, 15, 14],
    },
    rough: [0.4, 0.7], grain: 2, seed: 51,
  },
  [[812, 10], [813, 50], [814, 123], [815, 279], [816, 568]], [[819.4, 0], [819.5, 10], [819.8, 42], [820, 90], [821, 169], [822, 468], [823, 568]]),
  painted(GREEN, {
    runs: [[[736.4, 640], [634, 664.5], [534, 701.8], [435, 742.6], [334.1, 775]]],
    width: {
      left: [12, 13, 13, 13, 13, 13.7, 11.6, 11.3, 11.1, 10.6, 9.8, 8.3, 8.3, 10, 10, 10, 10, 10, 8, 4],
      right: [8, 8, 8, 9.4, 12.4, 13.7, 13.1, 9.3, 8.2, 9.4, 10.6, 11.4, 13, 12.9, 14, 15, 15, 14, 11, 4],
    },
    rough: [0.5, 0.5], grain: 2, seed: 52,
  }, [[816, 261], [817, 428], [823, 428], [824, 350]], [[822, 0], [823, 226], [824, 273], [825, 428]]),
  painted(GREEN, {
    runs: [[[328.7, 773], [405.4, 759.3], [481.6, 748.7], [557.6, 738], [600, 735.5], [620, 740.5], [614, 751]]],
    width: {
      left: [3, 8.5, 11.5, 13, 12.5, 12, 11.6, 11.1, 10.7, 10.5, 11.1, 11.6, 11.1, 11.1, 11.4, 11.2, 11, 12.5, 16, 11],
      right: [1, 8.5, 11.4, 12.7, 12.4, 12.1, 11.9, 11.6, 11.3, 10.2, 10.9, 10.5, 10.9, 11.5, 11.4, 10.5, 10, 10, 11, 12],
    },
    rough: [0.3, 0.9], grain: 2, seed: 53,
  }, [[817, 130], [818, 246], [819, 293], [819.4, 312], [825, 312], [826, 301]], [[823, 0], [824, 80], [825, 242], [826, 275], [827, 312]]),
];

/** The end of the chat, on its way out over the top: the foot of the card and the last lines. From the baseline of the lower line. */
const CHAT = {
  y: [[798, 114], [799, 57.8], [800, 22.9], [801, 0.1], [802, -50]] as Keys,
  lines: [
    { text: "Same numbers, bar form - green actual, blue projected. I dropped the Aug 2026 duplicate", x: 479.8, y: -32, size: 22.36 },
    { text: "bar that bridged the two series in the line chart, so each month now shows one.", x: 481, y: 0, size: 22.48 },
  ],
  card: { left: 481.6, right: 1439, top: -130, bottom: -97.2, radius: 13, color: "#ececec", width: 1.8 },
};

export function draw(stage: Stage, tick: number): void {
  stage.background(WHITE);
  if (tick < CHAT.y[CHAT.y.length - 1][0]) stage.within({ y: sample(CHAT.y, tick) }, () => drawChat(stage));
  drawWords(stage, WORDS, tick, BLACK);
  drawPainted(stage, SCRIBBLE, tick);
}

function drawChat(stage: Stage): void {
  const { lines, card: { left, right, top, bottom, radius, color, width } } = CHAT;
  for (const { text, x, y, size } of lines) stage.text(text, x, y, { font: "text", size, color: UI.ink });
  stage.stroke([
    ["M", left, top], ["L", left, bottom - radius], ["Q", left, bottom, left + radius, bottom],
    ["L", right - radius, bottom], ["Q", right, bottom, right, bottom - radius], ["L", right, top],
  ], { color, width });
}
