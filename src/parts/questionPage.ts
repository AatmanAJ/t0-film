/** The chat while T:0 waits for an answer: its question with five options, and the box to type in. */
import { circle, rect, roundRect } from "../engine/shape.ts";
import type { Stage } from "../engine/stage.ts";
import { askedBox, BODY, BORDER, CHAT, explored, SMALL } from "./chatParts.ts";
import { icon } from "./icons.ts";
import { WHITE } from "./palette.ts";
import { uiBox, type UiBox } from "./uiBox.ts";
import { uiTexts, type UiText } from "./uiText.ts";

const [LEFT, WIDTH] = [479.5, 960.3];
const INK = { size: BODY, color: CHAT.ink } as const;
const GREY = { size: BODY, color: CHAT.grey } as const;

const TEXTS: readonly UiText[] = [
  { ...INK, text: "Can you plot for me the next 12 months of revenue", x: 506.7, y: 72.85 },
  { ...INK, text: "based on current subscriptions?", x: 506.7, y: 104.8 },
  { ...GREY, text: "Now", x: 535.8, y: 148.6, size: SMALL },
  { ...INK, text: "So a forward 12 months has to be built on an assumption, not on contract data.", x: 481.5, y: 329 },
  { ...INK, text: "Which basis do you want?", x: 481.5, y: 361 },
  { ...INK, text: "Waiting on your pick above.", x: 481.5, y: 406 },
  { ...GREY, text: "1 question", x: 501.1, y: 491.65 },
  { ...GREY, text: "1 answered", x: 621.9, y: 491.65 },
  { ...INK, text: "What basis should the 12-month projection use?", x: 501.1, y: 547.6, font: "uiSemibold" },
  { ...GREY, text: "Or add a message below before continuing", x: 501.1, y: 866 },
];
const SPINNER = { x: 516.1, y: 141.8, radius: 7.2, from: 0.3, to: 5.33, color: "#ff7a12" } as const;

const CARD: UiBox = { x: LEFT, y: 446.7, w: WIDTH, h: 454.7, radius: 25.6 };
const FOOTER = 814.1;

const OPTIONS = [
  "Flat hold at the latest month ($19,610/mo)",
  "Flat hold at the trailing-12-month average ($18,408/mo)",
  "Extend the recent trend line — no churn or new-logo assumption",
  "Repeat the last 12 months' shape — keeps the Dec trough and Jun peak",
  "Don't project yet — help me get real contract data into the books first",
];
const PICKED = 2;
const OPTION = { x: 543.1, y: 595.65, step: 48 } as const;
/** The round button of an option, from the start of its text. */
const RADIO = { x: -30, y: -8.05, radius: 10.4, dot: 4.95 } as const;

const CONTINUE: UiBox = { x: 1295.2, y: 835.8, w: 124.1, h: 44.8, radius: 16 };
/** Pressed, the button shrinks and pales by its share of this. */
const PRESSED = { shrink: 0.165, color: "#9e9e9e" } as const;

/** `press` is how far the Continue button is pressed, 0 to 1. */
export function questionPage(stage: Stage, press: number): void {
  askedBox(stage, { x: LEFT, y: 28.2, w: WIDTH });
  uiTexts(stage, TEXTS);
  const { x, y, radius, from, to, color } = SPINNER;
  const turn = Array.from({ length: 25 }, (_, i) => from + ((to - from) * i) / 24);
  stage.stroke(turn.map((a, i) => [i === 0 ? "M" : "L", x + radius * Math.cos(a), y + radius * Math.sin(a)]), {
    width: BORDER, color, cap: "round",
  });
  explored(stage, { text: "Explored: 3 reads", x: 481.8, y: 217.2 }, { x: 687.5, y: 200.2 });
  uiBox(stage, CARD, { border: CHAT.soft, line: BORDER });
  stage.fill(rect(CARD.x + BORDER, FOOTER, CARD.w - 2 * BORDER, BORDER), CHAT.soft);
  OPTIONS.forEach((text, i) => option(stage, text, OPTION.y + i * OPTION.step, i === PICKED));
  continueButton(stage, press);
}

function option(stage: Stage, text: string, y: number, picked: boolean): void {
  const [cx, cy] = [OPTION.x + RADIO.x, y + RADIO.y];
  stage.stroke(circle(cx, cy, RADIO.radius), { width: BORDER, color: CHAT.line });
  if (picked) stage.fill(circle(cx, cy, RADIO.dot), CHAT.ink);
  stage.text(text, OPTION.x, y, { font: picked ? "uiMedium" : "ui", ...(picked ? INK : GREY) });
}

function continueButton(stage: Stage, press: number): void {
  const { x, y, w, h, radius } = CONTINUE;
  const shape = roundRect(-w / 2, -h / 2, w, h, radius);
  stage.within({ x: x + w / 2, y: y + h / 2, scale: 1 - PRESSED.shrink * press }, () => {
    stage.fill(shape, CHAT.dark);
    stage.text("Continue", 1309.5 - x - w / 2, 866.3 - y - h / 2, { font: "text", size: BODY, color: WHITE });
    stage.fill(shape, PRESSED.color, press);
  });
}

const COMPOSER: UiBox = { x: LEFT, y: 919.1, w: WIDTH, h: 136.6, radius: 25.6 };
const SEND: UiBox = { x: 1381.2, y: 997.1, w: 44.8, h: 44.8, radius: 16 };
const TOOL = { y: 1006.7, size: 25.6 } as const;

/** The box to type the next message in. It rests on the page, and moves on its own. */
export function composer(stage: Stage): void {
  uiBox(stage, COMPOSER, { fill: WHITE, border: CHAT.soft, line: BORDER });
  uiTexts(stage, [{ ...GREY, text: "Type your message...", x: 500.4, y: 963.15 }]);
  icon(stage, "folders", 1282, TOOL.y, TOOL.size, { color: CHAT.grey });
  icon(stage, "clip", 1334.2, TOOL.y, TOOL.size, { color: CHAT.grey });
  uiBox(stage, SEND, { fill: CHAT.dark });
  icon(stage, "square", SEND.x + (SEND.w - TOOL.size) / 2, TOOL.y, TOOL.size, { color: WHITE });
}
