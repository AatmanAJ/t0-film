/** Small captions that cut from place to place instead of moving. */
import type { Stage } from "../engine/stage.ts";
import { BLACK } from "./palette.ts";

export interface Label {
  readonly text: string;
  /** Where it cuts to, from which tick on: the left end of its baseline, its size, and its colour unless black. */
  readonly places: ReadonlyArray<readonly [tick: number, x: number, y: number, size: number, color?: string]>;
  /** The tick after its last. */
  readonly to: number;
}

export function drawLabel(stage: Stage, { text, places, to }: Label, tick: number): void {
  const place = places.findLast(([from]) => tick >= from);
  if (!place || tick >= to) return;
  const [, x, y, size, color = BLACK] = place;
  stage.text(text, x, y, { font: "label", size, color });
}
