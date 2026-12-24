/** The accounting map's canvas: a dotted sheet with its buttons, legend, zoom controls and key hints. */
import { roundRect, type Shape } from "../engine/shape.ts";
import type { Place, Stage } from "../engine/stage.ts";
import { icon, padlock } from "./icons.ts";
import { uiBox, type UiBox } from "./uiBox.ts";
import { uiText, uiTexts, UI, type UiText } from "./uiText.ts";

export interface MapSheet extends UiBox {
  /** How much further than usual the buttons at the top sit from the corners. */
  readonly inset?: number;
  /** Where its dots lie, from its corner: a touch smaller and further out when the sheet is on its own. */
  readonly dots?: Place;
}

const BORDER = "#e6e6e6";
const BUTTON = { h: 31, radius: 9 } as const;

/** Everything on the sheet hangs from one of its corners; the distances are from that corner. */
export function mapSheet(stage: Stage, sheet: MapSheet, content: () => void): void {
  const { x, y, w, h, radius, inset = 0, dots: { x: dotsX = 0, y: dotsY = 0, scale = 1 } = {} } = sheet;
  uiBox(stage, sheet, { fill: "#ffffff" });
  stage.clipped(roundRect(x, y, w, h, radius), () => {
    stage.within({ x: x + dotsX, y: y + dotsY, scale }, () => dots(stage, w / scale, h / scale));
    content();
    stage.within({ x: x + inset, y: y + inset }, () => leftButtons(stage));
    stage.within({ x: x + w - inset, y: y + inset }, () => rightButtons(stage));
    stage.within({ x, y: y + h }, () => controls(stage));
    stage.within({ x: x + w - 0.4, y: y + h - 0.3 }, () => legend(stage));
    stage.within({ x: x + w / 2, y: y + h }, () => hints(stage));
  });
  uiBox(stage, sheet, { border: BORDER });
}

/** The dots come in tiles of ten by eight, a hair closer together across the seams and further apart below them. */
const DOTS = { left: 4.72, top: 7.22, step: 11.14, across: 10, down: 8, tileWidth: 110.2, tileHeight: 91.35, size: 0.72, color: "#91919a" } as const;

function dots(stage: Stage, w: number, h: number): void {
  const { left, top, step, across, down, tileWidth, tileHeight, size, color } = DOTS;
  const place = (i: number, count: number, tile: number): number => Math.floor(i / count) * tile + (i % count) * step;
  const [columns, rows] = [Math.ceil((w / tileWidth) * across), Math.ceil((h / tileHeight) * down)];
  const shape = Array.from({ length: rows }, (_, row) => row).flatMap((row) =>
    Array.from({ length: columns }, (_, column): Shape => {
      const [cx, cy] = [left + place(column, across, tileWidth), top + place(row, down, tileHeight)];
      return [["M", cx, cy], ["L", cx + size, cy], ["L", cx + size, cy + size], ["L", cx, cy + size], ["Z"]];
    }).flat(),
  );
  stage.fill(shape, color);
}

/** The text size of the legend and the key hints. */
const SMALL = 11.91;
const TEXT_BUTTON = { y: 36.8, size: 13.9, font: "uiMedium", color: UI.ink } as const;

function button(stage: Stage, x: number, w: number, enabled = true): void {
  uiBox(stage, { x, y: 16.2, w, ...BUTTON }, { fill: "#ffffff", border: enabled ? BORDER : "#f2f2f2", shadow: enabled ? 0.06 : 0.03 });
}

function leftButtons(stage: Stage): void {
  button(stage, 15.5, 86.2);
  button(stage, 106, 61);
  uiText(stage, { ...TEXT_BUTTON, text: "Select all", x: 28.4 });
  uiText(stage, { ...TEXT_BUTTON, text: "Clear", x: 119 });
}

function rightButtons(stage: Stage): void {
  button(stage, -281, 163.3);
  button(stage, -109.2, 93.5, false);
  uiText(stage, { ...TEXT_BUTTON, text: "50 links per node", x: -268.1, font: "ui" });
  uiText(stage, { ...TEXT_BUTTON, text: "Expand all", x: -96.8, font: "ui", color: "#868686" });
  icon(stage, "down", -146.8, 23.8, 16, { color: "#a8a8aa", line: 1.6 });
}

const CONTROL = { x: 15, w: 26, h: 25.9, icon: 17.6, bottom: 17.8 } as const;

function controls(stage: Stage): void {
  const { x, w, h, icon: size, bottom } = CONTROL;
  const icons = ["padlock", "fit", "minus", "plus"] as const;
  icons.forEach((name, i) => {
    const y = -bottom - (i + 1) * h;
    stage.rect(x, y, w, h, "#fefefe");
    if (i > 0) stage.rect(x, y + h - 1, w, 1, "#eeeeee");
    const [left, top] = [x + (w - size) / 2, y + (h - 1 - size) / 2];
    if (name === "padlock") padlock(stage, left + 1.6, top + 1.6, size - 3, UI.ink);
    else icon(stage, name, left, top, size, { color: UI.ink, line: 2.4 });
  });
}

const LEGEND_BOX: UiBox = { x: -117, y: -110.7, w: 100.8, h: 93, radius: 8 };
const LEGEND = [
  { text: "Customer", y: -69.9, color: "#00c738" },
  { text: "Invoice", y: -50.1, color: "#d2002b" },
  { text: "Invoice Line", y: -30.3, color: "#00c653" },
] as const;

function legend(stage: Stage): void {
  uiBox(stage, LEGEND_BOX, { fill: "#ffffff", border: "#e8e8e8", shadow: 0.1 });
  uiText(stage, { text: "Object types", x: -108.3, y: -89.7, size: SMALL, color: "#737373" });
  for (const { text, y, color } of LEGEND) {
    uiBox(stage, { x: -108.4, y: y - 9.1, w: 10, h: 10, radius: 5 }, { fill: color });
    uiText(stage, { text, x: -92.4, y, size: SMALL, color: "#262626" });
  }
}

const HINT = { y: -21.25, size: SMALL, color: "#737373" } as const;
const HINTS: readonly UiText[] = [
  { ...HINT, text: "Click a node, or", x: -181.7 }, { ...HINT, text: "+click for multiple", x: -66 },
  { ...HINT, text: "·", x: 41, color: "#a0a0a0" }, { ...HINT, text: "all", x: 89.2 },
  { ...HINT, text: "·", x: 107.6, color: "#a0a0a0" }, { ...HINT, text: "clear", x: 153.9 },
];
const KEYS = [
  { x: -89.9, w: 23.8, sign: -83.1 }, { x: 50.7, w: 34.7, sign: 57.7, text: "A", at: 71.1 }, { x: 117.4, w: 33, text: "Esc", at: 124.25 },
] as const;

function hints(stage: Stage): void {
  uiTexts(stage, HINTS);
  for (const key of KEYS) {
    uiBox(stage, { x: key.x, y: -35.6, w: key.w, h: 19.7, radius: 4 }, { fill: "#f6f6f6", border: "#ececec" });
    if ("sign" in key) icon(stage, "command", key.sign, -30.9, 10.2, { color: "#222222", line: 2.4 });
    if ("text" in key) uiText(stage, { text: key.text, x: key.at, y: -22.25, size: 11.16, font: "uiMedium", color: "#222222" });
  }
}
