/** Lines of interface text laid out in tables. */
import type { Stage } from "../engine/stage.ts";
import type { FontName } from "../engine/type.ts";

export interface UiText {
  readonly text: string;
  /** Left end of the baseline. */
  readonly x: number;
  readonly y: number;
  readonly size: number;
  readonly font?: FontName;
  readonly color: string;
}

export function uiText(stage: Stage, { text, x, y, size, font = "ui", color }: UiText): void {
  stage.text(text, x, y, { font, size, color });
}

export function uiTexts(stage: Stage, texts: readonly UiText[]): void {
  for (const text of texts) uiText(stage, text);
}

/** The greys of the interface. */
export const UI = {
  ink: "#0d0d0f",
  muted: "#747377",
  faint: "#8f9196",
  panel: "#f7f7fa",
} as const;
