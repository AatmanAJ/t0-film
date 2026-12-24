export const clamp = (v: number, lo = 0, hi = 1): number => Math.min(hi, Math.max(lo, v));
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
/** Progress of `now` through [start, end], clamped to 0..1. */
export const progress = (now: number, start: number, end: number): number => clamp((now - start) / (end - start));

/** The two handles of a cubic-bezier curve: x1, y1, x2, y2. */
export type Curve = readonly [x1: number, y1: number, x2: number, y2: number];

const HALVINGS = 26;
const axis = (a: number, b: number, t: number): number =>
  3 * (1 - t) ** 2 * t * a + 3 * (1 - t) * t * t * b + t ** 3;

/** A CSS-style cubic-bezier at progress `x`. */
export function bezier([x1, y1, x2, y2]: Curve, x: number): number {
  if (x <= 0 || x >= 1) return clamp(x);
  let [lo, hi] = [0, 1];
  for (let i = 0; i < HALVINGS; i++) {
    const mid = (lo + hi) / 2;
    if (axis(x1, x2, mid) < x) lo = mid;
    else hi = mid;
  }
  return axis(y1, y2, (lo + hi) / 2);
}
