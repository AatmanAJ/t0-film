/** Brush strokes that paint themselves on and are wiped off again, end by end, as time goes by. */
import type { Stage } from "../engine/stage.ts";
import { sample, type Keys } from "../engine/track.ts";
import { paint, stroke, type Stroke, type StrokeShape } from "./brush.ts";

/** Where the paint of a stroke begins and ends, measured along it. It shows from the first key of `to` to the last of `from`. */
export interface Painted {
  readonly line: Stroke;
  readonly color: string;
  readonly from: Keys;
  readonly to: Keys;
}

export const painted = (color: string, shape: StrokeShape, to: Keys, from: Keys): Painted => ({ line: stroke(shape), color, from, to });

export function drawPainted(stage: Stage, strokes: readonly Painted[], tick: number): void {
  for (const { line, color, from, to } of strokes) {
    if (tick < to[0][0] || tick >= from[from.length - 1][0]) continue;
    const [start, end] = [sample(from, tick), sample(to, tick)];
    if (end > start) paint(stage, line, color, start, end);
  }
}
