/** The two broad strokes that cross out "AI", painted over the words "pre-AI era". */
import type { Stage } from "../engine/stage.ts";
import { paint, stroke } from "./brush.ts";
import { BRUSH_GREEN } from "./palette.ts";

/** Every length here is in hundredths of the size of the words, measured from the left end of the baseline of "era". */
const UNIT = 100;

/** The brush is loaded and leaves clean edges, but in a few places it runs dry and the paint breaks up. */
const LONG = stroke({
  runs: [[[47.3, -91.3], [2.6, -68.2], [-38.9, -40], [-80.1, -11.7], [-119.3, 19.7], [-157.4, 52.5]]],
  width: {
    left: [
      2.1, 5.7, 8.1, 9.2, 9, 9.1, 9.3, 10.1, 10.7, 9.8, 10.4, 10.3, 10.1, 9.8, 9.7, 9.6, 9.5, 9.2, 9, 8.3, 8.8,
      8.1, 8.1, 8, 9, 8.3, 7.9, 8.2, 8.2, 8, 7.7, 7.5, 7.4, 7.1, 6.9, 6.5, 6.3, 5.9, 5.5, 4.1, 3.7, 2.5,
    ],
    right: [
      3.2, 5.2, 8.2, 9.8, 10.4, 10.4, 10.3, 10.1, 10.2, 10.1, 10, 10.1, 10.3, 10.3, 10.5, 10.7, 10.6, 10.4, 10.1, 9.5, 8.8,
      9, 8.7, 9, 8.6, 8.2, 7.6, 7.9, 6.3, 7.6, 7.5, 7.3, 7.3, 7, 6.8, 6.5, 6.3, 5, 5.2, 3.3, 3.3, 2.7,
    ],
  },
  rough: [
    [
      0.2, 0.1, 0.06, 0.1, 0.6, 0.55, 0.35, 0.25, 0.2, 0.5, 0.06, 0.06, 0.06, 0.06, 0.2, 0.5, 0.5, 0.8, 0.2, 1.3, 0.1,
      0.2, 0.1, 2, 1.8, 0.8, 0.7, 0.1, 0.06, 0.06, 0.06, 0.06, 0.06, 0.06, 0.06, 0.06, 0.06, 0.06, 0.06, 0.6, 1, 1.1,
    ],
    [
      0.3, 0.06, 0.06, 0.06, 0.06, 0.06, 0.06, 0.06, 0.06, 0.06, 0.06, 0.1, 0.5, 1.6, 0.6, 0.9, 0.06, 0.06, 0.1, 1.6, 2.1,
      1.6, 0.1, 0.8, 0.1, 1.7, 2.1, 0.2, 1, 1.2, 0.06, 0.06, 0.06, 0.06, 0.06, 0.06, 0.06, 1.4, 0.4, 1.6, 0.5, 1,
    ],
  ],
  grain: 2, seed: 33,
});
const SHORT = stroke({
  runs: [[[-48.6, -110.7], [-38.2, -77.3], [-26.2, -44.5], [-25.7, -9.9], [-20.9, 24.8]]],
  width: {
    left: [
      2.3, 4, 3.8, 4.1, 3.7, 4.4, 4.2, 4.3, 4, 3.8, 3.5, 2.8, 2.6, 2.6, 2.7, 2.7,
      2.7, 2.6, 2.2, 3.2, 4.1, 4.8, 5.6, 6, 6.2, 6, 5.7, 5.6, 5.1, 4.3, 3, 1,
    ],
    right: [
      2, 2.3, 3.2, 1.8, 2.5, 3.7, 3.8, 3.7, 2.5, 6.2, 6, 6.6, 7.3, 7.5, 7.7, 7.8,
      7.9, 8, 8, 8, 8.1, 6.2, 6.6, 5.7, 5.3, 5.3, 6, 4.6, 3.7, 3.2, 1.8, 0.7,
    ],
  },
  rough: [
    [0.2, 0.06, 0.9, 0.06, 0.06, 0.3, 0.1, 0.1, 0.1, 0.06, 0.06, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.06, 0.1, 0.1, 0.06, 0.1, 0.06, 0.06, 0.1, 0.06, 0.06, 0.06, 0.06, 0.06, 0.1],
    [0.1, 0.1, 1.8, 0.1, 0.5, 0.5, 0.1, 0.1, 0.3, 1.8, 1, 0.5, 0.6, 0.7, 0.7, 0.7, 0.7, 0.7, 0.7, 1.1, 0.3, 0.7, 0.1, 0.1, 0.1, 0.7, 0.8, 0.3, 0.1, 0.1, 0.06, 0.1],
  ],
  grain: 1.4, seed: 22,
});

/** Where "era" stands: the left end of its baseline and its size, in film pixels. */
export interface EraPlace {
  readonly x: number;
  readonly y: number;
  readonly size: number;
}

/** `long` and `short`: how much of each stroke has been painted, from 0 to 1. */
export function crossOut(stage: Stage, { x, y, size }: EraPlace, { long, short } = { long: 1, short: 1 }): void {
  stage.within({ x, y, scale: size / UNIT }, () => {
    if (short > 0) paint(stage, SHORT, BRUSH_GREEN, 0, SHORT.length * short);
    if (long > 0) paint(stage, LONG, BRUSH_GREEN, 0, LONG.length * long);
  });
}
