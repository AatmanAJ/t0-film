/** "Scaling" rushes in behind a curved lens while a green arrow shoots up through its letters. */
import { rect, type Vec2 } from "../engine/shape.ts";
import { HEIGHT, WIDTH, type Stage } from "../engine/stage.ts";
import { sample, type Keys } from "../engine/track.ts";
import { paint, stroke } from "../parts/brush.ts";
import { guides } from "../parts/guides.ts";
import { BLACK, CREAM, GREEN } from "../parts/palette.ts";

/** Everything here is laid out in em of the word, from the left end of its baseline. */
const SIZE: Keys = [
  [36, 257.3], [37, 334.6], [38, 371.8], [39, 397.6], [40, 417], [41, 444.6], [42, 454.2], [43, 462.9], [44, 469.7],
  [45, 475.4], [46, 483.5], [47, 486.3], [48, 488.2], [49, 488.3], [50, 486.6], [51, 472.4], [52, 453.6],
];
const X: Keys = [
  [36, 679.8], [37, 505.3], [38, 422], [39, 364.9], [40, 322.3], [41, 261.6], [42, 240.1], [43, 221.5], [44, 206.7],
  [45, 194.3], [46, 176.3], [47, 170.3], [48, 165.9], [49, 164.9], [50, 167.2], [51, 190.2], [52, 220.5],
];
const Y: Keys = [
  [36, 672.9], [37, 686.7], [38, 693.4], [39, 698.3], [40, 701.8], [41, 707], [42, 708.8], [43, 710.4], [44, 711.8],
  [45, 712.8], [46, 714.4], [47, 714.9], [49, 715.1], [50, 714.2], [51, 709.3], [52, 702.8],
];
const GUIDE = {
  left: [[36, 0.062], [37, 0.045], [39, 0.034], [41, 0.03], [50, 0.029], [52, 0.012]],
  right: [[36, 3.272], [37, 3.25], [41, 3.236], [50, 3.23], [52, 3.247]],
  top: [[36, -1.07], [37, -0.939], [38, -0.896], [39, -0.872], [41, -0.835], [44, -0.818], [50, -0.805], [52, -0.83]],
  bottom: [[36, 0.163], [37, 0.14], [39, 0.114], [41, 0.101], [44, 0.095], [50, 0.09], [52, 0.112]],
} satisfies Record<string, Keys>;
/** In film pixels: the lines keep their dashes while the word grows. */
const GUIDE_PERIOD = 79;
const GUIDE_REACH = { tall: 81.6 };

/** Unit vector up the shaft. */
const CLIMB = [0.7022, -0.712] as const;
const BRUSH = { width: 0.173, rough: 0.0028, grain: 0.0065 };
const SHAFT_LENGTH = 4.2;
/** The arrow's parts start at its tip. */
const SHAFT = stroke({ runs: [[[0, 0], [-CLIMB[0] * SHAFT_LENGTH, -CLIMB[1] * SHAFT_LENGTH]]], ...BRUSH, seed: 21 });
const BARBS = stroke({
  runs: [[[-0.905, 0.281], [-0.46, 0.18], [0, 0]], [[0, 0], [-0.2155, 0.501], [-0.285, 0.728]]], ...BRUSH, seed: 22,
});
const TIP: Vec2 = [2.735, -1.399];
/** How far the tip still has to climb. */
const TIP_LAG: Keys = [
  [36, 1.099], [37, 0.755], [38, 0.575], [39, 0.449], [40, 0.357], [41, 0.226], [42, 0.178], [43, 0.142], [44, 0.113],
  [45, 0.089], [46, 0.06], [48, 0.041], [50, 0], [51, -0.188], [52, -0.53],
];
const TAIL: Keys = [[36, 3.19], [37, SHAFT_LENGTH], [50, SHAFT_LENGTH], [51, 2.36], [52, 1]];
/** Letters the arrow passes behind. */
const IN_FRONT = "l";

/** The lens pulls the edges of the frame in: a point at distance `r` was `r (1 + BULGE r^2)` away before it. */
const BULGE = 0.17;
const HALF = WIDTH / 2;
/** The picture behind the lens is a little larger than the frame, so that its edges stay out of sight. */
const MARGIN = 51;
const lens = ([x, y]: Vec2): Vec2 => {
  const [u, v] = [(x - WIDTH / 2) / HALF, (y - HEIGHT / 2) / HALF];
  const source = Math.hypot(u, v);
  let r = source;
  for (let i = 0; i < 20; i++) r = source / (1 + BULGE * r * r);
  const pull = source > 0 ? r / source : 1;
  return [WIDTH / 2 + u * pull * HALF, HEIGHT / 2 + v * pull * HALF];
};

export function draw(stage: Stage, tick: number): void {
  stage.background(BLACK);
  drawThroughLens(stage, tick);
}

export function drawThroughLens(stage: Stage, tick: number): void {
  const size = sample(SIZE, tick);
  stage.through(lens, () => {
    stage.clipped(rect(-MARGIN, -MARGIN, WIDTH + 2 * MARGIN, HEIGHT + 2 * MARGIN), () => {
      stage.within({ x: sample(X, tick), y: sample(Y, tick), scale: size }, () => {
        drawLetters(stage, (letter) => letter !== IN_FRONT);
        drawArrow(stage, tick);
        drawLetters(stage, (letter) => letter === IN_FRONT);
        const box = {
          left: sample(GUIDE.left, tick), right: sample(GUIDE.right, tick),
          top: sample(GUIDE.top, tick), bottom: sample(GUIDE.bottom, tick),
        };
        guides(stage, box, { color: CREAM, period: GUIDE_PERIOD / size, reach: GUIDE_REACH });
      });
    });
  });
}

function drawLetters(stage: Stage, wanted: (letter: string) => boolean): void {
  stage.text("Scaling", 0, 0, { size: 1, color: CREAM }, ({ char }, _, paintGlyph) => {
    if (wanted(char)) paintGlyph();
  });
}

function drawArrow(stage: Stage, tick: number): void {
  const lag = sample(TIP_LAG, tick);
  stage.within({ x: TIP[0] - CLIMB[0] * lag, y: TIP[1] - CLIMB[1] * lag }, () => {
    paint(stage, SHAFT, GREEN, 0, sample(TAIL, tick));
    paint(stage, BARBS, GREEN);
  });
}
