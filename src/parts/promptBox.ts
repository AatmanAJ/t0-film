/** The input box of a chat assistant: a pressed pane inside a bright rim, with a round send button. */
import { circle, roundRect, type Vec2 } from "../engine/shape.ts";
import type { Stage } from "../engine/stage.ts";

/** All sizes are for a box this wide. */
export const BOX = { width: 1287.7, height: 420.4, radius: 98 };
/** Panes from the outside in: how far each sits inside the box. */
const PANES = [
  { inset: 0, color: "#e9e7e3" },
  { inset: 2.4, color: "#f7f5f3" },
  { inset: 5.7, color: "#edece9" },
  { inset: 10.7, color: "#e9e7e5" },
];
const BUTTON = { x: 538.9, y: 107, radius: 69.5, color: "#d4d4cf", glint: 5 };
const ARROW = { top: -21, bottom: 21.6, wing: 18, line: 3.9, color: "#fcfbf9" };
const PLACEHOLDER = { text: "Generate anything", x: -564, y: -84, size: 61, tracking: -0.005, color: "#8a8886" };

/** Draws the box around the origin. */
export function promptBox(stage: Stage, { empty }: { empty: boolean }): void {
  const { width, height, radius } = BOX;
  for (const { inset, color } of PANES) {
    const pane = roundRect(inset - width / 2, inset - height / 2, width - 2 * inset, height - 2 * inset, radius - inset);
    stage.fill(pane, color);
  }
  sendButton(stage);
  if (empty) {
    const { text, x, y, size, tracking, color } = PLACEHOLDER;
    stage.text(text, x, y, { font: "text", size, tracking, color });
  }
}

function sendButton(stage: Stage): void {
  const { x, y, radius, color, glint } = BUTTON;
  stage.within({ x, y }, () => {
    stage.fill(circle(0, 0, radius), color);
    stage.stroke(circle(0, 0, radius - glint / 2), { width: glint, color: glintOf(stage, radius) });
    const { top, bottom, wing, line } = ARROW;
    const tip: Vec2 = [0, top];
    for (const end of [[0, bottom], [-wing, top + wing], [wing, top + wing]] satisfies Vec2[]) {
      stage.line(tip, end, { width: line, color: ARROW.color, cap: "round" });
    }
  });
}

/** Light catches the button's rim at the top right and the bottom left. */
function glintOf(stage: Stage, radius: number): CanvasGradient {
  const reach = radius * Math.SQRT1_2;
  const light = stage.ctx.createLinearGradient(-reach, reach, reach, -reach);
  light.addColorStop(0, "rgba(233, 231, 229, 0.6)");
  light.addColorStop(0.35, "rgba(233, 231, 229, 0)");
  light.addColorStop(0.65, "rgba(233, 231, 229, 0)");
  light.addColorStop(1, "rgba(233, 231, 229, 0.6)");
  return light;
}
