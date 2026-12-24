/** T:0's answer: the projection in words, month by month in a table, and as a chart. */
import type { Stage } from "../engine/stage.ts";
import { rect } from "../engine/shape.ts";
import { askedBox, BODY, BORDER, CHAT, explored, SMALL } from "./chatParts.ts";
import { icon } from "./icons.ts";
import { GREEN } from "./palette.ts";
import { revenueChart } from "./revenueChart.ts";
import { uiBox, type UiBox } from "./uiBox.ts";
import { uiTexts, type UiText } from "./uiText.ts";

const INK = { size: BODY, color: CHAT.ink } as const;
const BOLD = { ...INK, font: "uiBold" } as const;
const STRONG = { ...INK, font: "uiSemibold" } as const;

const TEXTS: readonly UiText[] = [
  { ...BOLD, text: "What basis should the 12-month projection use?", x: 508.2, y: 145.1 },
  { ...INK, text: "Extend the recent trend line — no churn or new-logo assumption", x: 508.2, y: 177.1 },
  { ...INK, text: "Now", x: 537, y: 222, size: SMALL, color: CHAT.grey },
  { ...BOLD, text: "Projection: $269,500 over the next 12 months", x: 481, y: 368.3 },
  { ...INK, text: ", rising from ~$20,600 in Sep 2026 to", x: 982.8, y: 368.3 },
  { ...INK, text: "~$24,300 by Aug 2027 - about +24% year over year.", x: 481, y: 400.3 },
  { ...STRONG, text: "The numbers on the table", x: 481, y: 467.3 },
  { ...INK, text: "I created a chart for you.", x: 483, y: 1372.3 },
  { ...INK, text: "Same numbers, bar form - green actual, blue projected. I dropped the Aug 2026 duplicate", x: 480, y: 2111.3 },
  { ...INK, text: "bar that bridged the two series in the line chart, so each month now shows one.", x: 480, y: 2143.3 },
];

const PROJECTION = [
  ["Sep 2026", "$20,602"], ["Oct 2026", "$20,940"], ["Nov 2026", "$21,278"], ["Dec 2026", "$21,615"],
  ["Jan 2027", "$21,953"], ["Feb 2027", "$22,291"], ["Mar 2027", "$22,628"], ["Apr 2027", "$22,966"],
  ["May 2027", "$23,304"], ["Jun 2027", "$23,641"], ["Jul 2027", "$23,979"], ["Aug 2027", "$24,317"],
] as const;
const TABLE: UiBox = { x: 482, y: 495.4, w: 960, h: 810.8, radius: 12.8 };
/** Baseline of the heads, first line and first baseline below them, and the height of a row. */
const ROWS = { head: 535.4, line: 557.65, y: 597.75, step: 62.4 } as const;
/** No line follows this month, and the rows below close the gap it leaves. */
const UNLINED = 4;
const [MONTHS_X, VALUES_X] = [509.2, 962];

export function answerPage(stage: Stage): void {
  askedBox(stage, { x: 480.7, y: 100.3, w: 960.4 });
  icon(stage, "check", 507.6, 205.7, SMALL, { color: GREEN });
  explored(stage, { text: "Explored: 1 read", x: 482.7, y: 301.1 }, { x: 677.5, y: 284 });
  uiTexts(stage, TEXTS);
  table(stage);
  revenueChart(stage);
}

function table(stage: Stage): void {
  uiBox(stage, TABLE, { border: CHAT.line, line: BORDER });
  uiTexts(stage, [{ ...STRONG, text: "Month", x: MONTHS_X, y: ROWS.head }, { ...STRONG, text: "Projected", x: VALUES_X, y: ROWS.head }]);
  const rule = (y: number): void => stage.fill(rect(TABLE.x + BORDER, y, TABLE.w - 2 * BORDER, BORDER), CHAT.line);
  rule(ROWS.line);
  PROJECTION.forEach(([month, value], i) => {
    const top = i * ROWS.step - (i > UNLINED ? BORDER : 0);
    uiTexts(stage, [{ ...INK, text: month, x: MONTHS_X, y: ROWS.y + top }, { ...INK, text: value, x: VALUES_X, y: ROWS.y + top }]);
    if (i !== UNLINED && i < PROJECTION.length - 1) rule(ROWS.line + top + ROWS.step);
  });
}
