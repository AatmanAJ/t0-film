/** The hairline dashes on the white screens. Along the frame's edges their pattern always falls in the same places. */
import { HEIGHT, WIDTH, type LineStyle, type Stage } from "../engine/stage.ts";
import type { Box } from "./guides.ts";
import { BLACK } from "./palette.ts";

export const FINE_DASH = { width: 1.42, color: BLACK, alpha: 0.6, dash: [11.08, 11.08] } as const satisfies LineStyle;

/** Where the first dash of the level lines and of the upright ones begins, just outside the frame. */
const FIRST = { x: -19.49, y: -10.76 } as const;

/** Dashed lines right across the frame along the four sides of `box`. */
export function fineGuides(stage: Stage, { left, right, top, bottom }: Box): void {
  for (const x of [left, right]) stage.line([x, FIRST.y], [x, HEIGHT], FINE_DASH);
  for (const y of [top, bottom]) stage.line([FIRST.x, y], [WIDTH, y], FINE_DASH);
}
