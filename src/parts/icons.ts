/** The product's icons as lines on a 24 by 24 grid. */
import { circle, roundRect, type Command, type Shape, type Vec2 } from "../engine/shape.ts";
import type { Stage } from "../engine/stage.ts";

/** A corner of an outline, with the radius it is rounded by. */
export type Corner = readonly [x: number, y: number, radius?: number];

/** Straight sides joined by round corners. */
export function rounded(corners: readonly Corner[], closed = false): Shape {
  const count = corners.length;
  const shape = corners.flatMap((corner, i): Command[] => {
    const [x, y, radius = 0] = corner;
    const verb = i === 0 ? "M" : "L";
    if (radius === 0 || (!closed && (i === 0 || i === count - 1))) return [[verb, x, y]];
    const [ax, ay] = toward(corner, corners[(i + count - 1) % count]);
    const [bx, by] = toward(corner, corners[(i + 1) % count]);
    const turn = Math.PI - Math.acos(Math.max(-1, Math.min(1, ax * bx + ay * by)));
    const cut = radius * Math.tan(turn / 2);
    const handle = cut - (4 / 3) * Math.tan(turn / 4) * radius;
    return [
      [verb, x + ax * cut, y + ay * cut],
      ["C", x + ax * handle, y + ay * handle, x + bx * handle, y + by * handle, x + bx * cut, y + by * cut],
    ];
  });
  return closed ? [...shape, ["Z"]] : shape;
}

/** The direction from one corner to another. */
function toward([x, y]: Corner, [tx, ty]: Corner): Vec2 {
  const length = Math.hypot(tx - x, ty - y);
  return [(tx - x) / length, (ty - y) / length];
}

const path = (...points: Vec2[]): Shape => points.map(([x, y], i): Command => [i === 0 ? "M" : "L", x, y]);

const LINES = {
  search: [...circle(11, 11, 8), ...path([16.7, 16.7], [21, 21])],
  panel: [...roundRect(3, 3, 18, 18, 2), ...path([9, 3], [9, 21])],
  dashboard: [
    ...roundRect(3, 3, 7, 9, 1), ...roundRect(14, 3, 7, 5, 1), ...roundRect(14, 12, 7, 9, 1), ...roundRect(3, 16, 7, 5, 1),
  ],
  inbox: [
    ...path([22, 12], [16, 12], [14, 15], [10, 15], [8, 12], [2, 12]),
    ...rounded([[6, 4, 2], [18, 4, 2], [22, 12, 0.6], [22, 20, 2], [2, 20, 2], [2, 12, 0.6]], true),
  ],
  chart: [...rounded([[3, 3], [3, 21, 2], [21, 21]]), ...path([18, 17], [18, 9]), ...path([13, 17], [13, 5]), ...path([8, 17], [8, 14])],
  card: [...roundRect(2, 5, 20, 14, 2), ...path([2, 10], [22, 10])],
  book: [
    ...rounded([[4, 19.5], [4, 2, 2.5], [20, 2, 1], [20, 22, 1], [4, 22, 2.5], [4, 17, 2.5], [20, 17]]),
  ],
  building: [
    ...rounded([[6, 21], [6, 3, 2], [18, 3, 2], [18, 21]]),
    ...rounded([[6, 10], [2, 10, 2], [2, 21, 2], [22, 21, 2], [22, 7, 2], [18, 7]]),
    ...rounded([[10, 21], [10, 16, 2], [14, 16, 2], [14, 21]]),
    ...path([10, 8], [14, 8]), ...path([10, 12], [14, 12]),
  ],
  upDown: [...path([7, 15], [12, 20], [17, 15]), ...path([7, 9], [12, 4], [17, 9])],
  right: path([9, 18], [15, 12], [9, 6]),
  down: path([6, 9], [12, 15], [18, 9]),
  left: path([15, 18], [9, 12], [15, 6]),
  eye: [
    ["M", 2.06, 12], ["C", 5.4, 3.1, 18.6, 3.1, 21.94, 12], ["C", 18.6, 20.9, 5.4, 20.9, 2.06, 12], ["Z"],
    ...circle(12, 12, 3),
  ],
  plus: [...path([5, 12], [19, 12]), ...path([12, 5], [12, 19])],
  minus: path([5, 12], [19, 12]),
  fit: [
    ...rounded([[5, 9], [5, 5, 2], [9, 5]]), ...rounded([[15, 5], [19, 5, 2], [19, 9]]),
    ...rounded([[19, 15], [19, 19, 2], [15, 19]]), ...rounded([[9, 19], [5, 19, 2], [5, 15]]),
  ],
  command: rounded(
    [
      [15, 3, 3], [15, 21, 3], [21, 21, 3], [21, 15, 3], [3, 15, 3], [3, 21, 3],
      [9, 21, 3], [9, 3, 3], [3, 3, 3], [3, 9, 3], [21, 9, 3], [21, 3, 3],
    ],
    true,
  ),
  check: path([4, 12], [9, 17], [20, 6]),
  square: roundRect(3, 3, 18, 18, 2),
  folders: [
    ...path([3, 7], [8, 7]), ...rounded([[3, 3], [3, 18, 2], [8, 18]]),
    ...rounded([[12, 3, 1], [15.5, 3, 1.2], [17, 5, 1.2], [21, 5, 1], [21, 10, 1], [12, 10, 1]], true),
    ...rounded([[12, 14, 1], [15.4, 14, 1.2], [16.6, 16, 1.2], [21, 16, 1], [21, 21, 1], [12, 21, 1]], true),
  ],
  clip: [
    ["M", 21.44, 11.05], ["L", 12.25, 20.24], ["C", 9.9, 22.58, 6.1, 22.58, 3.76, 20.24], ["C", 1.42, 17.9, 1.42, 14.09, 3.76, 11.75],
    ["L", 12.33, 3.18], ["C", 13.89, 1.61, 16.43, 1.61, 17.99, 3.18], ["C", 19.55, 4.74, 19.55, 7.27, 17.99, 8.84],
    ["L", 9.41, 17.41], ["C", 8.63, 18.19, 7.36, 18.19, 6.58, 17.41], ["C", 5.8, 16.63, 5.8, 15.36, 6.58, 14.58], ["L", 15.07, 6.1],
  ],
} satisfies Record<string, Shape>;

export type IconName = keyof typeof LINES;

export interface IconStyle {
  readonly color: string;
  /** Width of the lines on the icon's own grid. */
  readonly line?: number;
}

const GRID = 24;

/** Draws an icon `size` wide with its top left corner at (x, y). */
export function icon(stage: Stage, name: IconName, x: number, y: number, size: number, { color, line = 2 }: IconStyle): void {
  stage.within({ x, y, scale: size / GRID }, () => stage.stroke(LINES[name], { width: line, color, cap: "round" }));
}

const CROWN = rounded(
  [[12, 2.5, 0.5], [16, 10.1, 1], [22.3, 4.7, 0.5], [19, 17, 1], [5, 17, 1], [1.7, 4.7, 0.5], [8, 10.1, 1]],
  true,
);
/** A solid crown over a line. */
export function crown(stage: Stage, x: number, y: number, size: number, color: string): void {
  stage.within({ x, y, scale: size / GRID }, () => {
    stage.fill(CROWN, color);
    stage.stroke(CROWN, { width: 1.6, color });
    stage.line([5, 21], [19, 21], { width: 2, color, cap: "round" });
  });
}

/** An open padlock, solid, with its keyhole left out. */
export function padlock(stage: Stage, x: number, y: number, size: number, color: string): void {
  stage.within({ x, y, scale: size / GRID }, () => {
    stage.fill(roundRect(4.6, 9.2, 14.8, 12, 2.4), color);
    stage.stroke(rounded([[11, 3.9], [15.9, 3.9, 3.6], [15.9, 9.4]]), { width: 1.9, color });
    stage.fill(circle(12, 15.2, 1.9), "#ffffff");
  });
}
