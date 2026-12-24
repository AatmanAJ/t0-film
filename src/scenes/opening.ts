/** "You're" drops in, a green zigzag draws itself up through it, and "scaling" lands as the camera starts to dive. */
import { sample, type Keys } from "../engine/track.ts";
import type { Stage } from "../engine/stage.ts";
import { paint, stroke } from "../parts/brush.ts";
import { CREAM, GREEN, INK } from "../parts/palette.ts";
import { drawWord, type Word } from "../parts/words.ts";

/** The camera zooms about the middle of the frame while its centre pans to the right. */
const CENTER = [960, 540] as const;
const ZOOM: Keys = [[23, 1], [35, 1.4365, [0.773, 0.045, 0.944, 0.563]]];
const PAN: Keys = [[22, 960], [23, 960.5], [31, 1056.7, [0.191, 0.036, 0.594, 0.129]], [35, 1226.7, [0.589, 0.353, 0.95, 0.832]]];

const YOURE: Word = {
  text: "You're", from: 0, to: 36,
  x: [
    [5, 77.1], [6, 440.3], [7, 565.1], [8, 573.1], [15, 523.9, [0.693, 0.055, 0.905, 0.454]], [16, 331.5],
    [23, 284.2, [0.166, 0.566, 0.235, 0.679]], [35, 276.4, [0.428, 0.971, 0.73, 0.986]],
  ],
  y: [[0, 1199.1], [1, 1069.5], [5, 870.2, [0.05, 0.094, 0.334, 0.698]], [6, 687.7], [7, 630], [8, 626.3]],
  size: [[5, 799.6], [6, 414.4], [7, 252.7], [8, 242.3]],
};
const SCALING: Word = {
  text: "scaling", from: 20, to: 36,
  x: 954.3, y: [[20, 646.7], [35, 626.4, [0.094, 0.407, 0.241, 0.949]]], size: 242,
};

const BRUSH = { width: 33.8, rough: 0.95, grain: 3 };
const TIP = [1358.6, 340.9] as const;
const SHAFT = stroke({
  runs: [
    [[476.5, 823.6], [941.9, 389.2]],
    [[941.9, 389.2], [956.4, 501], [1015, 702.6]],
    [[1015, 702.6], [1090, 617], TIP],
  ],
  ...BRUSH, seed: 11,
});
const BARBS = [
  stroke({ runs: [[TIP, [1333.2, 404], [1313, 466]]], ...BRUSH, seed: 12 }),
  stroke({ runs: [[TIP, [1329.5, 361], [1218, 389], [1203, 393]]], ...BRUSH, seed: 13 }),
];
/** How much of the shaft is painted. */
const DRAWN: Keys = [
  [6, 3.7], [8, 24], [18, 590.6, [0.659, 0.133, 0.852, 0.658]], [21, 983, [0.316, 0.227, 0.121, 0.286]],
  [26, 1291, [0.05, -0.127, 0.1, 0.465]], [28, 1389], [33, SHAFT.length], [35, SHAFT.length - 9],
];
/** How far the arrow's head still has to travel along the last stretch of the shaft. */
const TIP_LAG: Keys = [[23, 256], [25, 148], [33, 0, [0.067, 0.114, 0.343, 0.848]]];
const BARB_LENGTHS: readonly Keys[] = [
  [[23, 14.4], [24, 23.5], [25, 39.4], [26, 62.9], [27, 93.8], [28, 114.6], [30, 133.4], [32, 133.8]],
  [[25, 0], [26, 18.7], [27, 33.5], [28, 52.8], [29, 84], [30, 116.4], [31, 135.6], [33, 146.5], [35, 161]],
];
/** While everything zooms in, the head keeps its size on the screen for a moment: it shrinks towards its tip. */
const HEAD_SIZE: Keys = [[33, 1], [34, 0.88], [35, 0.78]];
/** Unit vector up the last stretch of the shaft. */
const CLIMB = [0.697, -0.717] as const;

export function draw(stage: Stage, tick: number): void {
  stage.background(CREAM);
  const zoom = sample(ZOOM, tick);
  stage.within({ x: CENTER[0] - sample(PAN, tick) * zoom, y: CENTER[1] * (1 - zoom), scale: zoom }, () => {
    drawWord(stage, YOURE, tick, INK);
    if (tick >= DRAWN[0][0]) paint(stage, SHAFT, GREEN, 0, sample(DRAWN, tick));
    drawHead(stage, tick);
    drawWord(stage, SCALING, tick, INK);
  });
}

function drawHead(stage: Stage, tick: number): void {
  const [lag, size] = [sample(TIP_LAG, tick), sample(HEAD_SIZE, tick)];
  stage.within({ x: TIP[0] * (1 - size) - CLIMB[0] * lag, y: TIP[1] * (1 - size) - CLIMB[1] * lag, scale: size }, () => {
    BARBS.forEach((barb, i) => {
      const lengths = BARB_LENGTHS[i];
      if (tick >= lengths[0][0]) paint(stage, barb, GREEN, 0, sample(lengths, tick));
    });
  });
}
