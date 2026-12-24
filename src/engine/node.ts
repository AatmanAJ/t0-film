/** Node-only plumbing: a Skia-backed canvas and fonts from disk. */
import { readFileSync } from "node:fs";
import { createCanvas, type Canvas } from "@napi-rs/canvas";
import { HEIGHT, Stage, WIDTH } from "./stage.ts";
import { FONT_FILES, registerFont, type FontName } from "./type.ts";

export function loadFonts(): void {
  for (const [name, file] of Object.entries(FONT_FILES)) {
    const bytes = readFileSync(new URL(`../../assets/fonts/${file}`, import.meta.url));
    registerFont(name as FontName, bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length) as ArrayBuffer);
  }
}

/** A stage in film coordinates (1920x1080), rasterised at `scale`. */
export function openStage(scale = 1): { canvas: Canvas; stage: Stage } {
  const canvas = createCanvas(Math.round(WIDTH * scale), Math.round(HEIGHT * scale));
  const ctx = canvas.getContext("2d");
  ctx.scale(scale, scale);
  return { canvas, stage: new Stage(ctx as unknown as CanvasRenderingContext2D) };
}
