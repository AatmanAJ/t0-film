/** What the pages of the chat share: its greys, the box around what was asked, and the line about what T:0 looked up. */
import type { Stage } from "../engine/stage.ts";
import { icon } from "./icons.ts";
import { uiBox, type UiBox } from "./uiBox.ts";
import { uiText, type UiText } from "./uiText.ts";

export const CHAT = { ink: "#060607", grey: "#707070", soft: "#ececec", line: "#e5e5e5", dark: "#171717", asked: "#f6f7fa" } as const;
export const BORDER = 1.6;
/** Text sizes of the chat. */
export const [BODY, SMALL] = [22.4, 19.2];

const ASKED = { height: 150.4, radius: 12.8, border: "#ececef" } as const;

export function askedBox(stage: Stage, { x, y, w }: Pick<UiBox, "x" | "y" | "w">): void {
  uiBox(stage, { x, y, w, h: ASKED.height, radius: ASKED.radius }, { fill: CHAT.asked, border: ASKED.border, line: BORDER });
}

const CHEVRON = 22.4;

/** "Explored: ..." with the arrow that would open it. */
export function explored(stage: Stage, row: Pick<UiText, "text" | "x" | "y">, chevron: { readonly x: number; readonly y: number }): void {
  uiText(stage, { ...row, size: SMALL, font: "console", color: CHAT.grey });
  icon(stage, "right", chevron.x, chevron.y, CHEVRON, { color: CHAT.grey });
}
