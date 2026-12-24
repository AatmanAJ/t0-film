/** Words that move: where each one starts, how large it is, and when it is on screen. */
import { sample, type Track } from "../engine/track.ts";
import type { Stage } from "../engine/stage.ts";
import type { FontName } from "../engine/type.ts";

export interface Word {
  readonly text: string;
  /** First animation tick, and the tick after the last. */
  readonly from: number;
  readonly to: number;
  /** Left end of the baseline. */
  readonly x: Track;
  readonly y: Track;
  readonly size: Track;
  readonly font?: FontName;
  readonly color?: string;
  readonly alpha?: Track;
  /** Extra space per glyph, in em. */
  readonly tracking?: number;
}

export function drawWord(stage: Stage, word: Word, tick: number, color: string): void {
  if (tick < word.from || tick >= word.to) return;
  stage.text(word.text, sample(word.x, tick), sample(word.y, tick), {
    size: sample(word.size, tick),
    font: word.font,
    tracking: word.tracking,
    color: word.color ?? color,
    alpha: sample(word.alpha ?? 1, tick),
  });
}

export function drawWords(stage: Stage, words: readonly Word[], tick: number, color: string): void {
  for (const word of words) drawWord(stage, word, tick, color);
}
