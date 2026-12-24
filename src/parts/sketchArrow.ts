/** An arrow painted in three strokes: the shaft, then the left barb out to the tip, then the right one. */
import type { Place, Stage } from "../engine/stage.ts";
import { paint, stroke, type Stroke } from "./brush.ts";

const GRAIN = 4;

const SHAFT = stroke({
  runs: [[[151.2, 1278], [142.9, 1031.1], [151.3, 784.1], [152.3, 536.1], [146.3, 289.1], [139, 88]]],
  width: {
    left: [2.7, 11.5, 11, 9.7, 8.7, 11.1, 11.6, 11, 12, 12.2, 11.6, 12.9, 11.6, 11.8, 12.5, 6],
    right: [0.6, 9, 6.1, 11, 12.2, 11.4, 11.6, 11.4, 11.6, 11.8, 11.4, 12.2, 13, 13.5, 13.5, 7],
  },
  rough: [1.1, 0.9], grain: GRAIN, seed: 11,
});
const LEFT_BARB = stroke({
  runs: [[[28.9, 225.8], [74, 162.3], [116.3, 98.1], [160.3, 33.7]]],
  width: {
    left: [1, 8.4, 13.3, 18.7, 20.3, 21.6, 21.7, 22, 21.8, 22.2, 19.8, 3.8],
    right: [1.6, 11.9, 16, 19.2, 20.5, 20.9, 21.1, 21, 21, 18, 20, 5],
  },
  rough: [0.9, 1.2], grain: GRAIN, seed: 12,
});
const RIGHT_BARB = stroke({
  runs: [[[206.4, 144.1], [188.1, 103.9], [166.7, 65], [132.4, 37.4]]],
  width: {
    left: [2.6, 6.5, 7.6, 7.6, 8.6, 18.2, 20.5, 8.7],
    right: [1.1, 10.3, 5.9, 11.2, 12.2, 15, 17.6, 1.9],
  },
  rough: [1.2, 1], grain: GRAIN, seed: 13,
});
/** Where the shaft starts: the point the arrow is placed by and turns about. */
const TAIL = { x: 150, y: 1280 };

/** How far each stroke has been painted, from 0 to 1. */
export interface ArrowPaint {
  /** How much of the shaft is bare again, from its tail. */
  readonly tail?: number;
  readonly shaft: number;
  readonly left: number;
  readonly right: number;
}

/** The arrow points up from the origin of `place` and is 1240 units long. */
export function sketchArrow(stage: Stage, place: Place, painted: ArrowPaint, color: string): void {
  const part = (line: Stroke, to: number, from = 0): void => {
    if (to > from) paint(stage, line, color, line.length * from, line.length * to);
  };
  stage.within(place, () =>
    stage.within({ x: -TAIL.x, y: -TAIL.y }, () => {
      part(SHAFT, painted.shaft, painted.tail);
      part(LEFT_BARB, painted.left);
      part(RIGHT_BARB, painted.right);
    }),
  );
}
