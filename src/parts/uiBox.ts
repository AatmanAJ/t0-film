/** The product's panels, buttons and pills: round boxes with a hairline border and a touch of shadow. */
import { roundRect } from "../engine/shape.ts";
import type { Stage } from "../engine/stage.ts";

export interface UiBox {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
  readonly radius: number;
}

export interface UiBoxStyle {
  readonly fill?: string;
  readonly border?: string;
  /** Width of the border, which lies inside the box. */
  readonly line?: number;
  /** How dark the shadow under the box is. */
  readonly shadow?: number;
}

/** Copies of the box that add up to a soft shadow just below it: how far down, and how much larger on every side. */
const SHADOW = [{ down: 0.5, grow: 0.4 }, { down: 1, grow: 0.7 }, { down: 1.4, grow: 1.1 }] as const;

export function uiBox(stage: Stage, { x, y, w, h, radius }: UiBox, { fill, border, line = 1, shadow = 0 }: UiBoxStyle): void {
  for (const { down, grow } of shadow > 0 ? SHADOW : []) {
    stage.fill(roundRect(x - grow, y + down - grow, w + 2 * grow, h + 2 * grow, radius + grow), "#000000", shadow / SHADOW.length);
  }
  if (fill) stage.fill(roundRect(x, y, w, h, radius), fill);
  if (border) {
    const edge = line / 2;
    stage.stroke(roundRect(x + edge, y + edge, w - line, h - line, radius - edge), { width: line, color: border });
  }
}
