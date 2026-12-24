/** The two strokes that cross something out, measured from the middle of a circle 464 units in radius. */
import type { StrokeShape } from "./brush.ts";

const GRAIN = 5;

export const CROSS = {
  down: {
    runs: [[[-220.8, -208.4], [-107.8, -119.0], [7.9, -33.2], [125.3, 50.4], [232.2, 146.9]]],
    width: {
      left: [4, 11, 11.9, 14.4, 15.7, 16.7, 15.6, 15.5, 14.1, 17.5, 17.1, 18.6, 2.5],
      right: [6.5, 12.2, 13.6, 13.8, 14, 15.9, 15.6, 14.5, 18, 17.8, 13, 12.6, 3.7],
    },
    rough: [1.4, 1.2], grain: GRAIN, seed: 30,
  },
  across: {
    runs: [[[103.4, -294.3], [50.3, -148.6], [-7.7, -4.8], [-62.9, 140.2], [-121.5, 283.8]]],
    width: {
      left: [6, 12.6, 15.5, 15.7, 18.1, 20.2, 21.2, 21.3, 20.6, 20, 20.1, 13.5, 2.8],
      right: [7, 10.9, 12.6, 17.7, 21, 18, 21.1, 25, 24.6, 20.2, 17.9, 14.7, 1.2],
    },
    rough: [1.2, 3], grain: GRAIN, seed: 31,
  },
} satisfies Record<string, StrokeShape>;
