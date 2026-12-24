/** The T:0 mark, in units of its cap height: the T's left end and the baseline are the origin. */
import { polygon, roundRect, type Command, type Shape, type Vec2 } from "../engine/shape.ts";
import type { Stage } from "../engine/stage.ts";

export type MarkPart = "t" | "upper" | "lower" | "zero";

/** The middle of the mark at rest. */
const CENTRE: Vec2 = [0.8736, -0.5];

const T = { width: 0.6785, bar: 0.1723, stem: [0.2529, 0.4261], fillet: 0.0902 } as const;
export const DOT = { x: 0.7811, width: 0.1849, height: 0.1874, radius: 0.066, bend: 0.59, upper: -0.8043, lower: -0.3822 } as const;
const ZERO = { x: 1.1301, top: -1.0154, width: 0.6452, height: 1.0304, radius: 0.323, bend: 0.58 } as const;
/** The bare middle of the zero, and the bar that leans across it. */
const COUNTER = { x: 1.3022, top: -0.8443, width: 0.3003, height: 0.6883, radius: 0.1501, bend: 0.6 } as const;
const SLASH = { top: -0.8384, bottom: -0.1615, topLeft: 1.544, thick: 0.1506, lean: 0.4978 } as const;

const dot = (y: number): Shape => roundRect(DOT.x, y, DOT.width, DOT.height, DOT.radius, DOT.bend);

/** One dot of the colon around its own middle, and how far apart the two are, for fields of colons. */
export const dotShape: Shape = roundRect(-DOT.width / 2, -DOT.height / 2, DOT.width, DOT.height, DOT.radius, DOT.bend);
export const DOT_GAP = DOT.lower - DOT.upper;

const PARTS: Record<MarkPart, Shape> = { t: letterT(), upper: dot(DOT.upper), lower: dot(DOT.lower), zero: letterZero() };

/** Where the centre of the mark is, and its cap height. */
export interface MarkPlace {
  readonly x: number;
  readonly y: number;
  readonly size: number;
}

/** Draws the parts that have a colour. `shift` moves a part off its place at rest, in cap heights. */
export function drawMark(
  stage: Stage,
  { x, y, size }: MarkPlace,
  colors: Partial<Record<MarkPart, string>>,
  shift: Partial<Record<MarkPart, Vec2>> = {},
): void {
  stage.within({ x: x - CENTRE[0] * size, y: y - CENTRE[1] * size, scale: size }, () => {
    for (const part of ["t", "upper", "lower", "zero"] as const) {
      const [dx, dy] = shift[part] ?? [0, 0];
      const color = colors[part];
      if (color) stage.within({ x: dx, y: dy }, () => stage.fill(PARTS[part], color));
    }
  });
}

function letterT(): Shape {
  const { width, bar, fillet, stem: [left, right] } = T;
  const under = bar - 1;
  /** Handles of the round inside corners. */
  const k = fillet * 0.4;
  return [
    ["M", 0, -1], ["L", width, -1], ["L", width, under],
    ["L", right + fillet, under], ["C", right + k, under, right, under + k, right, under + fillet],
    ["L", right, 0], ["L", left, 0],
    ["L", left, under + fillet], ["C", left, under + k, left - k, under, left - fillet, under],
    ["L", 0, under], ["Z"],
  ];
}

function letterZero(): Shape {
  const ring = ({ x, top, width, height, radius, bend }: typeof ZERO | typeof COUNTER): Shape =>
    roundRect(x, top, width, height, radius, bend);
  const { top, bottom, topLeft, thick, lean } = SLASH;
  const foot = topLeft - (bottom - top) * lean;
  const slash = polygon([[topLeft, top], [topLeft + thick, top], [foot + thick, bottom], [foot, bottom]]);
  return [...ring(ZERO), ...backwards(ring(COUNTER)), ...slash];
}

/** The same outline wound the other way, which makes it a hole in whatever it is filled with. */
function backwards(shape: Shape): Shape {
  const ends = shape.map((c): Vec2 | undefined => (c[0] === "Z" ? undefined : [c[c.length - 2] as number, c[c.length - 1] as number]));
  const out: Command[] = [];
  for (let i = shape.length - 2; i > 0; i--) {
    const [c, end, start] = [shape[i], ends[i]!, ends[i - 1]!];
    if (out.length === 0) out.push(["M", ...end]);
    out.push(c[0] === "C" ? ["C", c[3], c[4], c[1], c[2], ...start] : ["L", ...start]);
  }
  return [...out, ["Z"]];
}
