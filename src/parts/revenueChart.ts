/** The bar chart in T:0's answer: twelve months of revenue so far in green, the projection in blue. */
import { rect, type Shape } from "../engine/shape.ts";
import type { Stage } from "../engine/stage.ts";
import { BORDER, CHAT } from "./chatParts.ts";
import { GREEN } from "./palette.ts";
import { uiBox, type UiBox } from "./uiBox.ts";

const BOX: UiBox = { x: 481, y: 1409.35, w: 959, h: 637.9, radius: 12.8 };
const TITLE = { text: "RECURRING REVENUE - 12 MONTHS ACTUAL VS 12 MONTHS PROJECTED (TREND)", x: 501.8, y: 1435.4 } as const;
const TITLE_STYLE = { font: "uiMedium", size: 14, tracking: 0.025, color: CHAT.grey } as const;
const TITLE_LINE = 1450.1;

/** The value each grid line stands for and where it runs; the last one is the ground under the bars. */
const GRID = [["26000", 1550.15], ["19500", 1657.15], ["13000", 1770.2], ["6500", 1883.2], ["0", 1993.3]] as const;
const GRID_LINE = { left: 570, right: 1412.5, color: "#e5e5e5" } as const;
const LABEL = { right: 564.2, below: 3, size: 10.92 } as const;

/** The bars' top edges, left to right. */
const ACTUAL = [1662.2, 1693.3, 1720.2, 1699.3, 1685.3, 1669.1, 1657.2, 1645.3, 1632.2, 1622.2, 1661.1];
const PROJECTED = [1649.2, 1645.1, 1642.1, 1635.2, 1632.2, 1627.1, 1622.2, 1615.2, 1608.2, 1598.2, 1584.2];
const BAR = { x: 578, step: 38, width: 22.1, radius: 2.4, ground: 1993.35 } as const;
const PROJECTED_COLOR = "#4284f2";

const LEGEND = [
  { text: "Actual", square: 878, x: 899.8, color: GREEN },
  { text: "Projected", square: 962.4, x: 983.8, color: PROJECTED_COLOR },
] as const;
const LEGEND_ROW = { square: 2005.7, size: 13.2, radius: 2, y: 2017.1, text: 12.8 } as const;

export function revenueChart(stage: Stage): void {
  uiBox(stage, BOX, { border: CHAT.soft, line: BORDER });
  stage.text(TITLE.text, TITLE.x, TITLE.y, TITLE_STYLE);
  stage.fill(rect(BOX.x + BORDER, TITLE_LINE, BOX.w - 2 * BORDER, BORDER), CHAT.line);
  for (const [text, y] of GRID) {
    stage.fill(rect(GRID_LINE.left, y - BORDER / 2, GRID_LINE.right - GRID_LINE.left, BORDER), GRID_LINE.color);
    stage.text(text, LABEL.right, y + LABEL.below, { font: "ui", size: LABEL.size, color: CHAT.grey, align: "right" });
  }
  [...ACTUAL, ...PROJECTED].forEach((top, i) => {
    stage.fill(bar(BAR.x + i * BAR.step, top), i < ACTUAL.length ? GREEN : PROJECTED_COLOR);
  });
  for (const { text, square, x, color } of LEGEND) {
    const { size, radius, y } = LEGEND_ROW;
    uiBox(stage, { x: square, y: LEGEND_ROW.square, w: size, h: size, radius }, { fill: color });
    stage.text(text, x, y, { font: "ui", size: LEGEND_ROW.text, color: CHAT.grey });
  }
}

/** A bar with round upper corners. */
function bar(x: number, top: number): Shape {
  const { width, radius: r, ground } = BAR;
  const [right, k] = [x + width, r * 0.4477];
  return [
    ["M", x, ground], ["L", x, top + r], ["C", x, top + k, x + k, top, x + r, top],
    ["L", right - r, top], ["C", right - k, top, right, top + k, right, top + r], ["L", right, ground], ["Z"],
  ];
}
