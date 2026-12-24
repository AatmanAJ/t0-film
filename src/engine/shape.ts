/** Outlines as lists of path commands, in whatever units the caller draws them. */
export type Vec2 = readonly [x: number, y: number];

/** One path command, y down: move, line, quadratic, cubic or close. */
export type Command =
  | readonly ["M" | "L", number, number]
  | readonly ["Q", number, number, number, number]
  | readonly ["C", number, number, number, number, number, number]
  | readonly ["Z"];
export type Shape = readonly Command[];

export const polygon = (points: readonly Vec2[]): Shape => [
  ...points.map(([x, y], i): Command => [i === 0 ? "M" : "L", x, y]),
  ["Z"],
];

export const rect = (x: number, y: number, w: number, h: number): Shape =>
  polygon([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]);

/** How far a cubic's handles reach to follow a quarter circle of radius 1. */
export const ARC = 0.5523;

/** A rectangle with rounded corners; `bend` above `ARC` squares them off like a superellipse. */
export function roundRect(x: number, y: number, w: number, h: number, radius: number, bend = ARC): Shape {
  const r = Math.min(radius, w / 2, h / 2);
  return ovalRect(x, y, w, h, r, r, bend);
}

/** A rectangle whose corners are quarters of an ellipse `rx` wide and `ry` high. */
export function ovalRect(x: number, y: number, w: number, h: number, rx: number, ry: number, bend = ARC): Shape {
  const [kx, ky] = [rx * (1 - bend), ry * (1 - bend)];
  const [right, bottom] = [x + w, y + h];
  return [
    ["M", x + rx, y],
    ["L", right - rx, y], ["C", right - kx, y, right, y + ky, right, y + ry],
    ["L", right, bottom - ry], ["C", right, bottom - ky, right - kx, bottom, right - rx, bottom],
    ["L", x + rx, bottom], ["C", x + kx, bottom, x, bottom - ky, x, bottom - ry],
    ["L", x, y + ry], ["C", x, y + ky, x + kx, y, x + rx, y],
    ["Z"],
  ];
}

export const circle = (x: number, y: number, radius: number): Shape =>
  roundRect(x - radius, y - radius, radius * 2, radius * 2, radius);

/** Replaces every curve by short straight steps, so that the outline can be bent. */
export function flatten(shape: Shape, steps = 12): Vec2[][] {
  const contours: Vec2[][] = [];
  let contour: Vec2[] = [];
  for (const command of shape) {
    if (command[0] === "M") contours.push((contour = [[command[1], command[2]]]));
    else if (command[0] !== "Z") {
      const from = contour[contour.length - 1];
      for (let i = 1; i <= steps; i++) contour.push(pointOn(from, command, i / steps));
    }
  }
  return contours;
}

function pointOn([x0, y0]: Vec2, command: Exclude<Command, readonly ["Z"]>, t: number): Vec2 {
  const u = 1 - t;
  switch (command[0]) {
    case "Q": {
      const [, x1, y1, x2, y2] = command;
      return [u * u * x0 + 2 * u * t * x1 + t * t * x2, u * u * y0 + 2 * u * t * y1 + t * t * y2];
    }
    case "C": {
      const [, x1, y1, x2, y2, x3, y3] = command;
      const [a, b, c, d] = [u ** 3, 3 * u * u * t, 3 * u * t * t, t ** 3];
      return [a * x0 + b * x1 + c * x2 + d * x3, a * y0 + b * y1 + c * y2 + d * y3];
    }
    default:
      return [u * x0 + t * command[1], u * y0 + t * command[2]];
  }
}
