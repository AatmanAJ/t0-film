import assert from "node:assert/strict";
import { test } from "node:test";
import { tickAt } from "../cadence.ts";
import { FRAMES } from "../film.ts";
import { bezier } from "./ease.ts";
import { seeded } from "./random.ts";
import { circle, flatten, ovalRect, roundRect } from "./shape.ts";
import { hold, mapTrack, perTick, sample } from "./track.ts";

test("tracks interpolate between keys and hold outside them", () => {
  const keys = [[10, 0], [20, 5], [21, 100]] as const;
  assert.equal(sample(keys, 0), 0);
  assert.equal(sample(keys, 15), 2.5);
  assert.equal(sample(keys, 99), 100);
  assert.equal(sample(7, 99), 7);
  assert.equal(sample(perTick(10, [1, 4, 9]), 11), 4);
  assert.equal(sample(mapTrack(keys, (value) => value * 2), 15), 5);
  assert.equal(hold([[0, "red"], [12, "green"]], 11), "red");
  assert.equal(hold([[0, "red"], [12, "green"]], 12), "green");
});

test("a curve starts at nothing, ends at one, and a straight one changes nothing", () => {
  for (const curve of [[0.3, 0, 0.1, 1], [0.8, 0, 0.2, 1]] as const) {
    assert.equal(bezier(curve, 0), 0);
    assert.equal(bezier(curve, 1), 1);
  }
  for (const x of [0.1, 0.5, 0.9]) assert.ok(Math.abs(bezier([0.25, 0.25, 0.75, 0.75], x) - x) < 1e-3);
});

test("the film's clock never runs backwards", () => {
  assert.ok(Number.isNaN(tickAt(FRAMES)), "one entry for every frame and no more");
  for (let frame = 1; frame < FRAMES; frame++) {
    const step = tickAt(frame) - tickAt(frame - 1);
    assert.ok(step >= 0 && step <= 2, `frame ${frame} moves on by ${step}`);
  }
});

test("shapes flatten to points on their outline", () => {
  for (const [x, y] of flatten(circle(100, 50, 20)).flat()) assert.ok(Math.abs(Math.hypot(x - 100, y - 50) - 20) < 0.05);
  const xs = flatten(roundRect(10, 20, 100, 60, 12)).flat().map(([x]) => x);
  assert.deepEqual([Math.min(...xs), Math.max(...xs)], [10, 110]);
  const oval = flatten(ovalRect(0, 0, 100, 60, 30, 10)).flat();
  assert.ok(oval.some(([x, y]) => x === 30 && y === 0) && oval.some(([x, y]) => x === 0 && y === 10));
});

test("seeded noise repeats", () => {
  const [a, b] = [seeded(7), seeded(7)];
  assert.deepEqual(Array.from({ length: 5 }, a), Array.from({ length: 5 }, b));
});
