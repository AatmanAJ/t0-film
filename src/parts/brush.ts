/**
 * A paint brush in code. A stroke is a set of smooth runs joined end to end; its outline is the centre line pushed
 * out by half its width on either side and then roughened, so the paint has the same grain however much of it shows.
 */
import { lerp } from "../engine/ease.ts";
import { hash } from "../engine/random.ts";
import { polygon, type Shape, type Vec2 } from "../engine/shape.ts";
import type { Stage } from "../engine/stage.ts";

export interface StrokeShape {
  /** Each run is a smooth curve through its points. Where one ends and the next begins the brush turns a corner. */
  readonly runs: ReadonlyArray<readonly Vec2[]>;
  /** A plain width gives a loaded brush with round ends, a profile a dry one that lifts and presses. */
  readonly width: number | Profile;
  /** How far the edges wander, in the units of the points: both alike, or the left and the right. */
  readonly rough: number | readonly [left: Along, right: Along];
  /** Length of the finest bumps along the edge. */
  readonly grain: number;
  readonly seed: number;
}

/** One value for the whole stroke, or values at even distances from its start to its end. */
export type Along = number | readonly number[];

/** How far the paint reaches to the left and right of the centre line. */
export interface Profile {
  readonly left: Along;
  readonly right: Along;
}

/** A point of the centre line: where it is, which way the brush moves, and how far along the stroke it lies. */
interface Station {
  readonly x: number;
  readonly y: number;
  readonly dx: number;
  readonly dy: number;
  readonly at: number;
}

export interface Stroke {
  readonly shape: StrokeShape;
  readonly runs: ReadonlyArray<readonly Station[]>;
  readonly length: number;
}

/** Distance between stations, as a fraction of the grain. */
const STEP = 0.35;
const CURVE_STEPS = 24;
/** Coarse bumps are this much longer than the fine ones. */
const LUMP = 3.2;
const [FINE, COARSE] = [1.5, 1.2];
/** However rough an edge is, its fine bumps stay this low, in grains: a ragged edge is lumpy, not a saw. */
const LOW = 0.6;
/** Where a stroke is thin its edges wander by no more than this fraction of its reach. */
const STEADY = 0.6;
/** A dry edge also skips: it leaves small bare patches just inside itself. All in grains. */
const SKIP = { every: 3.6, length: [1, 3], depth: [0.6, 1.6], inset: [0.5, 1.8] } as const;
/** An edge rougher than this many grains starts to skip. */
const DRY = 0.3;
/** Where a dry stroke ends its bristles let go one by one: how far apart they are and how far they stray, in grains. */
const TORN = { every: 0.9, stray: 1.1 } as const;
/** They also throw specks of paint past the end: how many for each grain of width, how far and how large, in grains. */
const SPECKS = { density: 0.35, away: [0.8, 3.2], size: [0.15, 0.55] } as const;
/** Keeps the two edges of a stroke from wandering together. */
const [LEFT, RIGHT, CAPS, SKIPS, ENDS, SPRAY] = [1, 2, 3, 40, 60, 80];

/** Lays out a stroke once; `paint` then draws any part of it. */
export function stroke(shape: StrokeShape): Stroke {
  const runs: Station[][] = [];
  let start = 0;
  for (const points of shape.runs) {
    const run = stations(curveThrough(points), shape.grain * STEP, start);
    runs.push(run);
    start = run[run.length - 1].at;
  }
  return { shape, runs, length: start };
}

/** Paints the part of a stroke between two distances along it (all of it by default). */
export function paint(stage: Stage, line: Stroke, color: string, from = 0, to = line.length): void {
  for (const run of line.runs) {
    const part = cut(run, from, to);
    if (part.length > 1) stage.fill(outline(part, line), color);
  }
}

/** Paints several strokes as if the brush went through them in one go: distances count from the start of the first. */
export function paintAll(stage: Stage, lines: readonly Stroke[], color: string, from = 0, to = Infinity): void {
  let start = 0;
  for (const line of lines) {
    paint(stage, line, color, Math.max(0, from - start), Math.min(line.length, to - start));
    start += line.length;
  }
}

function cut(run: readonly Station[], from: number, to: number): Station[] {
  const [first, last] = [run[0].at, run[run.length - 1].at];
  if (to <= first || from >= last) return [];
  const inside = run.filter(({ at }) => at > from && at < to);
  return [stationAt(run, Math.max(from, first)), ...inside, stationAt(run, Math.min(to, last))];
}

function stationAt(run: readonly Station[], at: number): Station {
  const next = Math.max(1, run.findIndex((s) => s.at >= at));
  const [a, b] = [run[next - 1], run[next]];
  const t = (at - a.at) / (b.at - a.at);
  return { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), dx: b.dx, dy: b.dy, at };
}

/** One edge of a stroke. */
interface Edge {
  /** 1 for the left, -1 for the right. */
  readonly side: 1 | -1;
  readonly rough: Along;
  readonly seed: number;
}

/** The outline of a run: up one side, round the cap, down the other side, round the other cap. A dry brush has torn ends. */
function outline(run: readonly Station[], line: Stroke): Shape {
  const edges = edgesOf(line.shape);
  const [left, right] = edges.map((edge) => run.map((at) => beside(at, edge.side * reach(line, edge, at.at))));
  if (typeof line.shape.width !== "number") {
    const [first, last] = [run[0], run[run.length - 1]];
    const [end, start] = [torn(last, line, edges), torn(first, line, edges).reverse()];
    return [
      ...polygon([...left, ...end, ...right.reverse(), ...start]),
      ...edges.flatMap((edge) => skips(run, line, edge)),
      ...specks(first, -1, line, edges),
      ...specks(last, 1, line, edges),
    ];
  }
  return polygon([...left, ...cap(run[run.length - 1], 1, line.shape), ...right.reverse(), ...cap(run[0], -1, line.shape)]);
}

function edgesOf({ rough, seed }: StrokeShape): readonly [Edge, Edge] {
  const [left, right] = typeof rough === "number" ? [rough, rough] : rough;
  return [{ side: 1, rough: left, seed: seed + LEFT }, { side: -1, rough: right, seed: seed + RIGHT }];
}

/** The point `r` to the left of the centre line. */
const beside = ({ x, y, dx, dy }: Station, r: number): Vec2 => [x + dy * r, y - dx * r];

/** How far the paint reaches to one side, `at` along the stroke. */
function reach({ shape, length }: Stroke, { side, rough, seed }: Edge, at: number): number {
  const even = evenReach(shape.width, side, at / length);
  const stray = Math.min(valueAt(rough, at / length), even * STEADY);
  return Math.max(0, even + bumps(at / shape.grain, stray, LOW * shape.grain, seed));
}

function evenReach(width: number | Profile, side: 1 | -1, along: number): number {
  if (typeof width === "number") return width / 2;
  return valueAt(side === 1 ? width.left : width.right, along);
}

/** `along` runs from 0 at the start of the stroke to 1 at its end. */
function valueAt(values: Along, along: number): number {
  if (typeof values === "number") return values;
  const at = along * (values.length - 1);
  const i = Math.min(Math.floor(at), values.length - 2);
  return lerp(values[i], values[i + 1], at - i);
}

/** Half a circle round the end of a loaded brush. */
function cap(end: Station, side: 1 | -1, shape: StrokeShape): Vec2[] {
  const radius = evenReach(shape.width, side, 0);
  const rough = valueAt(edgesOf(shape)[0].rough, 0);
  const steps = Math.ceil((Math.PI * radius) / (shape.grain * STEP));
  return Array.from({ length: steps - 1 }, (_, i) => {
    const angle = (Math.PI * (i + 1)) / steps;
    const r = side * (radius + bumps((angle * radius) / shape.grain, rough, LOW * shape.grain, shape.seed + CAPS * side));
    const [across, on] = [Math.cos(angle) * r, Math.sin(angle) * r];
    return [end.x + end.dy * across + end.dx * on, end.y - end.dx * across + end.dy * on];
  });
}

/** The points across a dry end, from its left to its right. */
function torn(end: Station, line: Stroke, [leftEdge, rightEdge]: readonly [Edge, Edge]): Vec2[] {
  const { grain, seed } = line.shape;
  const [left, right] = [reach(line, leftEdge, end.at), -reach(line, rightEdge, end.at)];
  const count = Math.floor((left - right) / (TORN.every * grain));
  return Array.from({ length: count }, (_, i) => {
    const [x, y] = beside(end, lerp(left, right, (i + 0.5) / count));
    const on = (hash(i, seed + ENDS + Math.round(end.at)) * 2 - 1) * TORN.stray * grain;
    return [x + end.dx * on, y + end.dy * on];
  });
}

/** Specks just past a dry end; `way` is 1 past the end of the run and -1 before its start. */
function specks(end: Station, way: 1 | -1, line: Stroke, [leftEdge, rightEdge]: readonly [Edge, Edge]): Shape {
  const { grain, seed } = line.shape;
  const [left, right] = [reach(line, leftEdge, end.at), -reach(line, rightEdge, end.at)];
  const count = Math.floor(((left - right) / grain) * SPECKS.density);
  return Array.from({ length: count }, (_, i) => i).flatMap((i) => {
    const pick = (n: number): number => hash(i, seed + SPRAY * n + Math.round(end.at));
    const [x, y] = beside(end, lerp(left, right, pick(1)));
    const away = way * lerp(...SPECKS.away, pick(2)) * grain;
    const size = lerp(...SPECKS.size, pick(3)) * grain;
    const turn = pick(4) * Math.PI;
    const corner = (angle: number, r: number): Vec2 => [
      x + end.dx * away + Math.cos(turn + angle) * r, y + end.dy * away + Math.sin(turn + angle) * r,
    ];
    return polygon([corner(0, size), corner(1.9, size * 0.6), corner(3.4, size), corner(4.8, size * 0.5)]);
  });
}

/** The bare patches along a dry edge. They wind against the outline, so filling both leaves holes. */
function skips(run: readonly Station[], line: Stroke, edge: Edge): Shape {
  const { grain } = line.shape;
  const every = SKIP.every * grain;
  const first = Math.floor(run[0].at / every);
  const count = Math.ceil(run[run.length - 1].at / every) - first;
  return Array.from({ length: Math.max(0, count) }, (_, i) => first + i).flatMap((cell) => {
    const pick = (n: number, [low, high]: readonly [number, number]): number =>
      lerp(low, high, hash(cell, edge.seed + SKIPS * n)) * grain;
    if (hash(cell, edge.seed + SKIPS) > valueAt(edge.rough, Math.min(1, (cell * every) / line.length)) / grain - DRY) return [];
    const start = cell * every + pick(2, [0, SKIP.every]);
    const end = start + pick(3, SKIP.length);
    const patch = run.filter(({ at }) => at > start && at < end);
    if (patch.length < 3) return [];
    const [inset, depth] = [pick(4, SKIP.inset), pick(5, SKIP.depth)];
    if (patch.some(({ at }) => reach(line, edge, at) < inset + depth)) return [];
    const outer = patch.map((s) => beside(s, edge.side * (reach(line, edge, s.at) - inset)));
    const inner = patch.map((s, i) => {
      const bulge = Math.sin((Math.PI * i) / (patch.length - 1));
      return beside(s, edge.side * (reach(line, edge, s.at) - inset - depth * bulge));
    });
    return polygon(edge.side === 1 ? [...inner, ...outer.reverse()] : [...outer, ...inner.reverse()]);
  });
}

/** Noise that strays about `rough` from zero: fine, sharp bumps, no higher than about `low`, on top of coarse, round ones. */
const bumps = (at: number, rough: number, low: number, seed: number): number =>
  wander(at, seed, (t) => t) * FINE * Math.min(rough, low) + wander(at / LUMP, seed + 97, (t) => t * t * (3 - 2 * t)) * COARSE * rough;

function wander(at: number, seed: number, ease: (t: number) => number): number {
  const cell = Math.floor(at);
  return lerp(hash(cell, seed), hash(cell + 1, seed), ease(at - cell)) * 2 - 1;
}

/** Catmull-Rom through every point. */
function curveThrough(points: readonly Vec2[]): Vec2[] {
  if (points.length === 2) return [...points];
  const mirror = ([ax, ay]: Vec2, [bx, by]: Vec2): Vec2 => [2 * ax - bx, 2 * ay - by];
  const all = [mirror(points[0], points[1]), ...points, mirror(points.at(-1)!, points.at(-2)!)];
  const curve: Vec2[] = [points[0]];
  for (let i = 1; i < all.length - 2; i++) {
    const [a, b, c, d] = all.slice(i - 1, i + 3);
    for (let step = 1; step <= CURVE_STEPS; step++) {
      const t = step / CURVE_STEPS;
      curve.push([spline(a[0], b[0], c[0], d[0], t), spline(a[1], b[1], c[1], d[1], t)]);
    }
  }
  return curve;
}

const spline = (a: number, b: number, c: number, d: number, t: number): number =>
  0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3);

/** Walks a curve in even steps. */
function stations(curve: readonly Vec2[], step: number, start: number): Station[] {
  const out: Station[] = [];
  let walked = 0;
  let next = 0;
  let last: Station | undefined;
  for (let i = 1; i < curve.length; i++) {
    const [[ax, ay], [bx, by]] = [curve[i - 1], curve[i]];
    const length = Math.hypot(bx - ax, by - ay);
    const [dx, dy] = [(bx - ax) / length, (by - ay) / length];
    for (; next <= walked + length; next += step) {
      const t = next - walked;
      out.push({ x: ax + dx * t, y: ay + dy * t, dx, dy, at: start + next });
    }
    walked += length;
    last = { x: bx, y: by, dx, dy, at: start + walked };
  }
  if (last && last.at > out[out.length - 1].at) out.push(last);
  return out;
}
