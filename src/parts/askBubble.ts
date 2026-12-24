/** What someone asks T:0: a white card with the question, beside an app icon whose colours glow around it. */
import { roundRect } from "../engine/shape.ts";
import type { Stage } from "../engine/stage.ts";
import { dotShape, DOT_GAP } from "./logo.ts";
import { BLACK, WHITE } from "./palette.ts";

const CARD = { width: 1039.4, height: 299.3, radius: 28.8 } as const;
const TEXT = { font: "label", size: 48.1, tracking: -0.02, color: "#171717" } as const;
/** The lines of the question: their baselines, and where each word starts. */
const LINES: ReadonlyArray<{ readonly y: number; readonly words: ReadonlyArray<readonly [text: string, x: number]> }> = [
  { y: 101.05, words: [["Can", 182.3], ["you", 275.5], ["plot", 360.7], ["for", 447.9], ["me", 516.3], ["the", 590.8], ["next", 667.9]] },
  { y: 168, words: [["12", 181.8], ["months", 233.9], ["of", 401.6], ["revenue", 452.6], ["based", 629.7]] },
  { y: 235, words: [["on", 182.7], ["current", 244.5], ["subscriptions?", 406.1]] },
];

const ICON = { x: 29.8, y: 29.7, width: 104.5, height: 105, radius: 33.6 } as const;
const COLON = { x: 82.2, y: 81.8, size: 80.6 } as const;

interface Glow {
  /** How far outside the icon's edge the glow is half gone, and how softly it goes. */
  readonly reach: number;
  readonly blur: number;
  /** Its colours clockwise around the icon, from the top. */
  readonly colors: readonly string[];
}

/** From the wide, pale one to the thin line right at the edge. */
const GLOWS: readonly Glow[] = [
  {
    reach: 12.57, blur: 10,
    colors: ["#68deac", "#aadbd1", "#e2eff0", "#9dc2dd", "#6f94df", "#faf7ff", "#b0d3c5", "#b6e898", "#9cfe55", "#d4facb", "#81fdad", "#00f67c"],
  },
  {
    reach: 3.89, blur: 2.1,
    colors: ["#00c37d", "#009974", "#006e75", "#05689d", "#3460cd", "#547bcd", "#77b49f", "#9ce95a", "#99ff3c", "#3efa5b", "#00ff73", "#00f181"],
  },
  {
    reach: 0.84, blur: 0.3,
    colors: ["#27c68f", "#48ad98", "#c9f0f9", "#d1f6dc", "#dbebfa", "#7c96cd", "#7abfac", "#a8e966", "#aaf649", "#09ff4c", "#1bf37c", "#3ee48b"],
  },
];

/** Draws the card with its top left corner at the origin. */
export function askBubble(stage: Stage): void {
  stage.fill(roundRect(0, 0, CARD.width, CARD.height, CARD.radius), WHITE);
  for (const glow of GLOWS) drawGlow(stage, glow);
  stage.fill(iconOutline(0), WHITE);
  stage.within({ x: COLON.x, y: COLON.y, scale: COLON.size }, () => {
    for (const side of [-0.5, 0.5]) stage.within({ y: side * DOT_GAP }, () => stage.fill(dotShape, BLACK));
  });
  for (const { y, words } of LINES) for (const [text, x] of words) stage.text(text, x, y, TEXT);
}

/** The icon's outline, grown by `by` on every side. */
const iconOutline = (by: number) =>
  roundRect(ICON.x - by, ICON.y - by, ICON.width + 2 * by, ICON.height + 2 * by, ICON.radius + by);

/** A blurred edge as a stack of outlines: each adds what it takes to be as dense there as the blur is. */
const [SHELLS, SPREAD] = [36, 2.4];
function drawGlow(stage: Stage, { reach, blur, colors }: Glow): void {
  const color = aroundIcon(stage, colors);
  let before = 0;
  for (let shell = 0; shell <= SHELLS; shell++) {
    const step = SPREAD * (1 - (2 * shell) / SHELLS);
    const by = reach + step * blur;
    if (by < 0) return;
    const density = fallOff(step);
    stage.fill(iconOutline(by), color, 1 - (1 - density) / (1 - before));
    before = density;
  }
}

/** The share of a blurred edge that is left `step` standard deviations outside it (logistic stand-in for the bell curve). */
const fallOff = (step: number): number => 1 / (1 + Math.exp(1.702 * step));

function aroundIcon(stage: Stage, colors: readonly string[]): CanvasGradient {
  const gradient = stage.ctx.createConicGradient(-Math.PI / 2, ICON.x + ICON.width / 2, ICON.y + ICON.height / 2);
  [...colors, colors[0]].forEach((color, i) => gradient.addColorStop(i / colors.length, color));
  return gradient;
}
