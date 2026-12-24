/** A small seeded generator: the same seed always deals the same numbers. */
export function seeded(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A stable pseudo-random value in 0..1 for a lattice position. */
export const hash = (x: number, y: number, salt = 0): number =>
  seeded((x * 73856093) ^ (y * 19349663) ^ (salt * 83492791))();
