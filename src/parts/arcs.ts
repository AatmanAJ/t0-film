/** Arcs, and the dashed drawing they are traced over. */
import { ARC, type Command, type Shape, type Vec2 } from "../engine/shape.ts";
import type { Stage } from "../engine/stage.ts";
import { CREAM } from "./palette.ts";

export interface Ellipse {
  readonly x: number;
  readonly y: number;
  readonly rx: number;
  readonly ry: number;
}

const QUARTER = 90;

/** Part of an ellipse between two angles in degrees, clockwise from its top. */
export function arc({ x, y, rx, ry }: Ellipse, from: number, to: number): Shape {
  const at = (degrees: number): Vec2 => {
    const angle = (degrees * Math.PI) / 180;
    return [Math.sin(angle), -Math.cos(angle)];
  };
  const place = ([across, down]: Vec2): Vec2 => [x + across * rx, y + down * ry];
  const pieces = Math.max(1, Math.ceil(Math.abs(to - from) / QUARTER));
  const step = (to - from) / pieces;
  const reach = ARC * (step / QUARTER);
  const curves = Array.from({ length: pieces }, (_, i): Command => {
    const [a, b] = [at(from + step * i), at(from + step * (i + 1))];
    const [out, back] = [place([a[0] - a[1] * reach, a[1] + a[0] * reach]), place([b[0] + b[1] * reach, b[1] - b[0] * reach])];
    return ["C", ...out, ...back, ...place(b)];
  });
  return [["M", ...place(at(from))], ...curves];
}

export interface DashStyle {
  /** Length of a dash plus the gap after it. */
  readonly period: number;
  readonly width: number;
  readonly alpha: number;
  /** How much of the period is dash; half by default. */
  readonly fill?: number;
}

/** A dashed line that starts in the middle of a dash. */
export function dashed(stage: Stage, shape: Shape, { period, width, alpha, fill = 0.5 }: DashStyle): void {
  stage.stroke(shape, { color: CREAM, width, alpha, dash: [period * fill, period * (1 - fill)], phase: (period * fill) / 2 });
}
