/** The dashed construction lines that run across the whole frame, just outside whatever they measure. */
import { lerp } from "../engine/ease.ts";
import { polygon, type Shape, type Vec2 } from "../engine/shape.ts";
import type { Stage } from "../engine/stage.ts";

/** The box the lines are drawn around. */
export interface Box {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
}

export interface GuideStyle {
  readonly color: string;
  /** Length of a dash plus the gap after it. */
  readonly period: number;
  readonly alpha?: number;
  /** Where the dashes fall: how many periods long the rectangles are that the upright and the level lines belong to. */
  readonly reach?: { readonly tall?: number; readonly wide?: number };
}

export const GUIDE_ALPHA = 0.387;
/** Lines are this fraction of a dash period wide. */
const WIDTH_PER_PERIOD = 1 / 24;
/**
 * Two rectangles make the four lines, one much taller and one much wider than the frame. Their long side decides where
 * the dashes fall, since each outline is dashed clockwise from its top right corner.
 */
const REACH = 81.3;

/** Dashed lines along all four sides of `box`, drawn as filled dashes so that a lens can bend them. */
export function guides(stage: Stage, box: Box, { color, period, alpha = GUIDE_ALPHA, reach = {} }: GuideStyle): void {
  const [x, y] = [(box.left + box.right) / 2, (box.top + box.bottom) / 2];
  const [up, along] = [reach.tall ?? REACH, reach.wide ?? REACH].map((periods) => (periods * period) / 2);
  const tall = { ...box, top: y - up, bottom: y + up };
  const wide = { ...box, left: x - along, right: x + along };
  for (const { left, right, top, bottom } of [tall, wide]) {
    const corners: Vec2[] = [[right, top], [right, bottom], [left, bottom], [left, top]];
    stage.fill(dashes(corners, period), color, alpha);
  }
}

/** The dashes along a closed outline, starting at its first corner. */
function dashes(corners: readonly Vec2[], period: number): Shape {
  const shape: Shape[number][] = [];
  let start = 0;
  corners.forEach((from, i) => {
    const to = corners[(i + 1) % corners.length];
    const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
    for (let dash = Math.floor(start / period) * period - start; dash < length; dash += period) {
      shape.push(...bar(from, to, Math.max(0, dash) / length, Math.min(length, dash + period / 2) / length, period));
    }
    start += length;
  });
  return shape;
}

/** One dash between two fractions of a side. */
function bar(from: Vec2, to: Vec2, start: number, end: number, period: number): Shape {
  if (end <= start) return [];
  const [ax, ay] = [lerp(from[0], to[0], start), lerp(from[1], to[1], start)];
  const [bx, by] = [lerp(from[0], to[0], end), lerp(from[1], to[1], end)];
  const half = (period * WIDTH_PER_PERIOD) / 2;
  const [nx, ny] = ax === bx ? [half, 0] : [0, half];
  return polygon([[ax - nx, ay - ny], [bx - nx, by - ny], [bx + nx, by + ny], [ax + nx, ay + ny]]);
}
