/**
 * Keyframed values. A key is `[tick, value]` or `[tick, value, curve]`: the curve is the cubic-bezier the value rides
 * on its way into that key, and a key without one is reached in a straight line.
 */
import { bezier, lerp, type Curve } from "./ease.ts";

export type Key = readonly [tick: number, value: number, curve?: Curve];
export type Keys = readonly Key[];
/** Anything that may or may not move. */
export type Track = number | Keys;

export function sample(track: Track, tick: number): number {
  if (typeof track === "number") return track;
  const next = track.findIndex(([t]) => t > tick);
  if (next === 0) return track[0][1];
  if (next < 0) return track[track.length - 1][1];
  const [t0, v0] = track[next - 1];
  const [t1, v1, curve] = track[next];
  const t = (tick - t0) / (t1 - t0);
  return lerp(v0, v1, curve ? bezier(curve, t) : t);
}

/** Keys for a value that follows no curve: one per tick, from the given tick on. */
export const perTick = (from: number, values: readonly number[]): Keys => values.map((value, i) => [from + i, value]);

/** The value of the last key at or before `tick`: for colours, states and other hard switches. */
export function hold<T>(keys: ReadonlyArray<readonly [tick: number, value: T]>, tick: number): T {
  let value = keys[0][1];
  for (const [t, v] of keys) {
    if (t > tick) break;
    value = v;
  }
  return value;
}

/** The same track with every value passed through `change`. */
export const mapTrack = (track: Track, change: (value: number) => number): Track =>
  typeof track === "number"
    ? change(track)
    : track.map(([t, v, curve]): Key => (curve ? [t, change(v), curve] : [t, change(v)]));
