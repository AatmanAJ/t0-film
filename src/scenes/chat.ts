/**
 * "Can you plot for me the next 12 months of revenue": the question on green, then the chat itself. T:0 asks back,
 * Continue is pressed, and the page scrolls through the answer: words, a table and a chart.
 */
import type { Stage } from "../engine/stage.ts";
import { sample, type Keys } from "../engine/track.ts";
import { answerPage } from "../parts/answerPage.ts";
import { askBubble } from "../parts/askBubble.ts";
import { GREEN, WHITE } from "../parts/palette.ts";
import { composer, questionPage } from "../parts/questionPage.ts";

/** The chat replaces the green screen here. */
const CHAT_FROM = 726;
const BUBBLE = { x: 440.2, y: 398.75 } as const;
const BUBBLE_Y: Keys = [[715, 114.6], [720, -8.9, [0.162, 0.713, 0.084, 0.877]], [725, -78.2, [0.697, 0.179, 0.842, 0.432]]];

/** How far each part of the chat still lies below the place it was drawn for, and how much of it shows. */
const QUESTION_Y: Keys = [[726, 315.6], [737, 0, [0.113, 0.436, 0.358, 0.995]], [741, 0], [745, -42.1, [0.315, 0.003, 0.721, 0.14]]];
const QUESTION_ALPHA: Keys = [[726, 0.58], [727, 1], [743, 1], [744, 0.81], [745, 0.06], [746, 0]];
const COMPOSER_Y: Keys = [
  [726, 96.4], [738, -0.3, [0.124, 0.587, 0.38, 0.997]], [741, -0.3],
  [746, 80.5, [0.925, -0.002, 0.825, 0.738]], [751, 161.7, [0.18, 0.42, 0.309, 0.756]],
];
const PRESS: Keys = [[738, 0], [739, 0.254], [740, 0.474], [741, 0.349], [742, 0.181], [743, 0.02], [744, 0]];

const ANSWER_ALPHA: Keys = [[744, 0], [745, 0.39], [746, 0.92], [747, 1]];
/** The scroll skips a beat on these ticks, so its own clock runs ahead of the film's by one more on each. */
const SKIPS = [758, 775, 792];
const clockAt = (tick: number): number => tick + SKIPS.filter((skip) => skip <= tick).length;
const ANSWER_Y: Keys = [
  [745, 235.5], [762, -41.3, [0.06, 0.288, 0.196, 0.732]], [775, -441.3, [0.575, 0.105, 0.819, 0.437]],
  [790, -1151.6, [0.182, 0.352, 0.237, 0.855]], [791, -1160.8], [798, -1383.1, [0.676, 0.196, 0.875, 0.586]], [799, -1586.9], [800, -1922.5],
];

export function draw(stage: Stage, tick: number): void {
  if (tick < CHAT_FROM) {
    stage.background(GREEN);
    stage.within({ x: BUBBLE.x, y: BUBBLE.y + sample(BUBBLE_Y, tick) }, () => askBubble(stage));
    return;
  }
  stage.background(WHITE);
  stage.faded(sample(QUESTION_ALPHA, tick), () =>
    stage.within({ y: sample(QUESTION_Y, tick) }, () => questionPage(stage, sample(PRESS, tick))),
  );
  stage.within({ y: sample(COMPOSER_Y, tick) }, () => composer(stage));
  stage.faded(sample(ANSWER_ALPHA, tick), () => stage.within({ y: sample(ANSWER_Y, clockAt(tick)) }, () => answerPage(stage)));
}
