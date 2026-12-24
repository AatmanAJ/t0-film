/** The mouse pointer: a small outlined hand that points at things, and closes to drag them. */
import type { Shape } from "../engine/shape.ts";
import type { Place, Stage } from "../engine/stage.ts";

export type HandPose = "point" | "grab";

interface HandDrawing {
  readonly outline: Shape;
  /** Lines between the fingers, all but the one that shapes the thumb. */
  readonly creases: Shape;
  readonly thumb: Shape;
}

const [SKIN, LINE] = ["#ffffff", "#262527"];
const LINE_WIDTH = 2.8;

/** Everything is drawn from the bottom of the crease beside the thumb; the tip of the pointing finger is the origin. */
const TIP = { x: 4.05, y: -36.6 };
/** The lines between the fingers and the outer edge of the last one. */
const [A, B, C, D] = [8.1, 16.5, 24.65, 32.1];

/** The last two fingers, the palm and the thumb look the same open and closed. */
const PALM: Shape = [
  ["C", B + 2.6, -18.6, C - 1, -19, C, -14.9],
  ["C", C + 2.4, -15.8, D, -16.2, D, -10.3],
  ["L", D, 1],
  ["C", D, 9.5, 29.6, 17.6, 24, 23.8],
  ["L", 6.2, 23.8],
  ["C", -2.2, 17.8, -8.9, 7.4, -8.9, -2.7],
  ["C", -8.9, -8.6, -4.6, -12.4, 0, -13.4],
  ["Z"],
];

const HANDS: Record<HandPose, HandDrawing> = {
  point: {
    outline: [
      ["M", 0, -13.4],
      ["L", 0, -31.5],
      ["C", 0, -36.9, A, -36.9, A, -31.5],
      ["L", A, -20.4],
      ["C", A + 2.4, -21, B - 1, -21.2, B, -17.6],
      ...PALM,
    ],
    creases: [["M", A, -20.4], ["L", A, -6], ["M", B, -17.6], ["L", B, -6], ["M", C, -14.9], ["L", C, -4.2]],
    thumb: [["M", 0, -20], ["L", 0, -1]],
  },
  grab: {
    outline: [
      ["M", 0, -13.4],
      ["L", 0, -14],
      ["C", 0, -19, 5.6, -19.8, A, -18.4],
      ["C", A + 1.4, -21.3, B - 1.4, -21.6, B, -17.9],
      ...PALM,
    ],
    creases: [["M", A, -18.4], ["L", A, -5.8], ["M", B, -17.9], ["L", B, -5.4], ["M", C, -14.9], ["L", C, -3.7]],
    thumb: [["M", 0, -12], ["L", 0, 3.3]],
  },
};

export function hand(stage: Stage, place: Place, pose: HandPose = "point"): void {
  const { outline, creases, thumb } = HANDS[pose];
  const line = { width: LINE_WIDTH, color: LINE };
  stage.within(place, () =>
    stage.within({ x: -TIP.x, y: -TIP.y }, () => {
      stage.fill(outline, SKIN);
      stage.stroke(outline, line);
      stage.stroke(creases, line);
      stage.stroke(thumb, { ...line, cap: "round" });
    }),
  );
}
