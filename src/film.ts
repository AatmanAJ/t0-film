/** The running order. A film frame is a pure function of its number: its tick on the film's clock, its scene, paint. */
import { tickAt } from "./cadence.ts";
import type { Stage } from "./engine/stage.ts";

export const FPS = 25;
export const FRAMES = 1316;

export interface SceneModule {
  /** Paints one frame. `tick` is the animation tick of the whole film (see `cadence.ts`) and the only input. */
  readonly draw: (stage: Stage, tick: number) => void;
}

export interface Scene {
  readonly name: string;
  /** First film frame, and the frame after the last. */
  readonly from: number;
  readonly to: number;
  readonly load: () => Promise<SceneModule>;
}

export const SCENES: readonly Scene[] = [
  { name: "opening", from: 0, to: 39, load: () => import("./scenes/opening.ts") },
  { name: "scaling", from: 39, to: 60, load: () => import("./scenes/scaling.ts") },
  { name: "stack", from: 60, to: 99, load: () => import("./scenes/stack.ts") },
  { name: "business", from: 99, to: 143, load: () => import("./scenes/business.ts") },
  { name: "prompt", from: 143, to: 253, load: () => import("./scenes/prompt.ts") },
  { name: "circles", from: 253, to: 358, load: () => import("./scenes/circles.ts") },
  { name: "preAi", from: 358, to: 431, load: () => import("./scenes/preAi.ts") },
  { name: "timeline", from: 431, to: 532, load: () => import("./scenes/timeline.ts") },
  { name: "spreadsheet", from: 532, to: 673, load: () => import("./scenes/spreadsheet.ts") },
  { name: "reveal", from: 673, to: 789, load: () => import("./scenes/reveal.ts") },
  { name: "roles", from: 789, to: 861, load: () => import("./scenes/roles.ts") },
  { name: "connected", from: 861, to: 932, load: () => import("./scenes/connected.ts") },
  { name: "map", from: 932, to: 1046, load: () => import("./scenes/map.ts") },
  { name: "chat", from: 1046, to: 1174, load: () => import("./scenes/chat.ts") },
  { name: "books", from: 1174, to: 1260, load: () => import("./scenes/books.ts") },
  { name: "finale", from: 1260, to: 1316, load: () => import("./scenes/finale.ts") },
];

export const sceneAt = (frame: number): Scene => {
  const scene = SCENES.find((s) => frame >= s.from && frame < s.to);
  if (!scene) throw new RangeError(`frame ${frame} is outside the film (0-${FRAMES - 1})`);
  return scene;
};

/** Loads the scenes that hold `frames` (all of them by default) and returns the frame painter. */
export async function openFilm(frames?: readonly number[]): Promise<(stage: Stage, frame: number) => void> {
  const wanted = frames ? new Set(frames.map(sceneAt)) : new Set(SCENES);
  const loaded = new Map(await Promise.all([...wanted].map(async (s) => [s, await s.load()] as const)));
  return (stage, frame) => {
    const scene = loaded.get(sceneAt(frame));
    if (!scene) throw new Error(`the scene for frame ${frame} was not loaded`);
    scene.draw(stage, tickAt(frame));
  };
}
