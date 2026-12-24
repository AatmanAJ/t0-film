/** Type as outlines: fonts are read with opentype.js and every glyph is drawn as a shape, so any canvas agrees. */
import opentype from "opentype.js";
import type { Command, Shape } from "./shape.ts";

export type FontName = "display" | "label" | "text" | "textMedium" | "textSemibold" | "ui" | "uiMedium" | "uiSemibold" | "uiBold" | "mono" | "console";

export const FONT_FILES: Record<FontName, string> = {
  display: "LedgerGrotesk-Medium.ttf",
  label: "LedgerGrotesk-Regular.ttf",
  text: "Inter-Regular.ttf",
  textMedium: "Inter-Medium.ttf",
  textSemibold: "Inter-SemiBold.ttf",
  ui: "Inter3-Regular.ttf",
  uiMedium: "Inter3-Medium.ttf",
  uiSemibold: "Inter3-SemiBold.ttf",
  uiBold: "Inter3-Bold.ttf",
  mono: "JetBrainsMono-Regular.ttf",
  console: "LedgerMono-Regular.ttf",
};

export interface Glyph {
  readonly char: string;
  /** In em, y down, from the glyph's origin. */
  readonly shape: Shape;
  /** Where the pen stands when it draws the glyph, in em. */
  readonly x: number;
}

export interface Line {
  readonly glyphs: readonly Glyph[];
  /** Advance width in em. */
  readonly width: number;
}

const fonts = new Map<FontName, opentype.Font>();
const lines = new Map<string, Line>();

export function registerFont(name: FontName, file: ArrayBuffer): void {
  fonts.set(name, opentype.parse(file));
}

/** Sets one line of text with the font's kerning. `tracking` is extra space per glyph, in em. */
export function setLine(name: FontName, text: string, tracking = 0): Line {
  const key = `${name} ${tracking} ${text}`;
  const known = lines.get(key);
  if (known) return known;
  const font = fonts.get(name);
  if (!font) throw new Error(`font "${name}" is not registered`);
  const glyphs: Glyph[] = [];
  let pen = 0;
  let before: opentype.Glyph | undefined;
  for (const char of text) {
    const glyph = font.charToGlyph(char);
    if (before) pen += font.getKerningValue(before, glyph) / font.unitsPerEm + tracking;
    glyphs.push({ char, x: pen, shape: outline(glyph) });
    pen += (glyph.advanceWidth ?? 0) / font.unitsPerEm;
    before = glyph;
  }
  const line = { glyphs, width: pen };
  lines.set(key, line);
  return line;
}

const outline = (glyph: opentype.Glyph): Shape =>
  glyph.getPath(0, 0, 1).commands.map((c): Command => {
    switch (c.type) {
      case "M": case "L": return [c.type, c.x, c.y];
      case "Q": return ["Q", c.x1, c.y1, c.x, c.y];
      case "C": return ["C", c.x1, c.y1, c.x2, c.y2, c.x, c.y];
      default: return ["Z"];
    }
  });
