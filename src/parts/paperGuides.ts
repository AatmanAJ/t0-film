/** The guide lines on the cream paper: they close in on "business", then open up around the prompt box. */
import { sample, type Keys } from "../engine/track.ts";
import type { Stage } from "../engine/stage.ts";
import { guides } from "./guides.ts";
import { BLACK } from "./palette.ts";

/** First tick, and the tick after the last. */
const [FROM, TO] = [92, 120];
const CENTRE = { x: 964.95, y: 540 };
const HALF_WIDTH: Keys = [
  [92, 510.8], [97, 504.7, [0.134, 1.186, 0.109, 1.119]], [112, 627.1, [0.728, -0.076, 0.101, 0.941]],
  [116, 640.4, [0.538, -0.014, 0.748, -0.042]], [119, 868.7, [0.14, -0.055, 0.557, 0.14]],
];
const HALF_HEIGHT: Keys = [
  [92, 189], [97, 142.6, [0.05, -0.046, 0.1, 0.767]], [112, 330.2, [0.728, -0.111, 0.102, 0.964]],
  [117, 354.7, [0.377, 0.026, 0.784, -0.162]], [118, 403.1], [119, 477.9],
];
const PERIOD: Keys = [[115, 42.35], [116, 42.42], [117, 42.81], [118, 43.73], [119, 45.7]];

export function paperGuides(stage: Stage, tick: number): void {
  if (tick < FROM || tick >= TO) return;
  const [w, h] = [sample(HALF_WIDTH, tick), sample(HALF_HEIGHT, tick)];
  const box = { left: CENTRE.x - w, right: CENTRE.x + w, top: CENTRE.y - h, bottom: CENTRE.y + h };
  guides(stage, box, { color: BLACK, period: sample(PERIOD, tick) });
}
