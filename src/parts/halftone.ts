/** A field of colons in brick rows, seen through a lens and fading out toward the edges. */
import { lerp } from "../engine/ease.ts";
import type { Vec2 } from "../engine/shape.ts";
import { HEIGHT, WIDTH, type Stage } from "../engine/stage.ts";
import { dotShape, DOT_GAP } from "./logo.ts";
import { WHITE } from "./palette.ts";

export type Rgb = readonly [number, number, number];

export interface Halftone {
  /** Distance between two colons in a row, and between two rows. */
  readonly pitch: number;
  /** How much the lens pulls the edges in: a point `r` half frames from the middle moves in by `pull * r^2`. */
  readonly pull: number;
  /** Colours by distance from the middle of the frame, in film pixels; `squash` counts heights that much more. */
  readonly tint: ReadonlyArray<readonly [distance: number, color: Rgb]>;
  readonly squash: number;
  /** How far the colons above and below the empty cell have slid toward it. */
  readonly slide: readonly [above: number, below: number];
}

/** The cap height of the colons and where the empty cell in the middle of the field lies, in pitches. */
const COLON = 1.1457;
const MIDDLE: Vec2 = [0.0125, 0.3545];
/** The field is laid in tiles this many colons wide, and a hairline shows where they meet. In pitches and film pixels. */
const TILE = { width: 6, seam: 0.5, hairline: 1.2, alpha: 0.65 } as const;
/** The nearest colons straight above and below the empty cell can slide into it. */
const SLIDING_ROW = 2;
const HALF = WIDTH / 2;
const CENTRE: Vec2 = [WIDTH / 2, HEIGHT / 2];

export function halftone(stage: Stage, field: Halftone): void {
  const { pitch, slide } = field;
  const [x0, y0] = [CENTRE[0] + MIDDLE[0] * pitch, CENTRE[1] + MIDDLE[1] * pitch];
  const reach = field.tint[field.tint.length - 1][0];
  const rows = Math.ceil(Math.min(reach, HEIGHT) / pitch) + 1;
  const columns = Math.ceil(Math.min(reach, WIDTH * 0.6) / pitch) + 1;
  for (let row = -rows; row <= rows; row++) {
    const indent = row % 2 === 0 ? 0 : 0.5;
    for (let column = -columns; column <= columns; column++) {
      if (row === 0 && column === 0) continue;
      const slid = column === 0 && row === -SLIDING_ROW ? slide[0] : column === 0 && row === SLIDING_ROW ? -slide[1] : 0;
      const middle: Vec2 = [x0 + (column + indent) * pitch, y0 + row * pitch + slid];
      for (const side of [-1, 1]) dot(stage, field, [middle[0], middle[1] + (side * DOT_GAP * COLON * pitch) / 2]);
    }
  }
  seams(stage, field, x0);
}

/** The hairlines between tiles, bent by the same lens. */
function seams(stage: Stage, { pitch, pull }: Halftone, x0: number): void {
  const { width, seam, hairline, alpha } = TILE;
  const across = Math.ceil(HALF / (pitch * width));
  for (let tile = -across; tile <= across; tile++) {
    const x = x0 + (tile * width + seam) * pitch;
    const at = (y: number): Vec2 => bend([x, y], pull).at;
    const steps = Array.from({ length: 13 }, (_, i) => at((HEIGHT * i) / 12));
    stage.stroke(steps.map(([u, v], i) => [i === 0 ? "M" : "L", u, v]), { width: hairline, color: WHITE, alpha });
  }
}

/** Where the lens shows a point of the field, and how much it shrinks what is there. */
function bend([x, y]: Vec2, pull: number): { at: Vec2; scale: number } {
  const [dx, dy] = [x - CENTRE[0], y - CENTRE[1]];
  const scale = 1 - (pull * (dx * dx + dy * dy)) / HALF ** 2;
  return { at: [CENTRE[0] + dx * scale, CENTRE[1] + dy * scale], scale };
}

function dot(stage: Stage, { pitch, pull, tint, squash }: Halftone, middle: Vec2): void {
  const { at: [x, y], scale } = bend(middle, pull);
  const color = colorAt(tint, Math.hypot(x - CENTRE[0], (y - CENTRE[1]) * squash));
  if (color) stage.within({ x, y, scale: COLON * pitch * scale }, () => stage.fill(dotShape, color));
}

/** Nothing beyond the last stop. */
function colorAt(tint: Halftone["tint"], distance: number): string | undefined {
  const next = tint.findIndex(([at]) => at > distance);
  if (next <= 0) return undefined;
  const [[from, a], [to, b]] = [tint[next - 1], tint[next]];
  const t = (distance - from) / (to - from);
  return `rgb(${a.map((channel, i) => Math.round(lerp(channel, b[i], t))).join(" ")})`;
}
