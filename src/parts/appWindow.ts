/** The product's window: its sidebar, its header, and room for a page. */
import { rect, roundRect } from "../engine/shape.ts";
import type { Stage } from "../engine/stage.ts";
import { crown, icon, type IconName } from "./icons.ts";
import { dotShape, drawMark, DOT_GAP } from "./logo.ts";
import { uiBox, type UiBox } from "./uiBox.ts";
import { uiText, uiTexts, UI, type UiText } from "./uiText.ts";

/** Where the window lies on the film's frame; everything else here is in the same units. */
const WINDOW: UiBox = { x: 101.9, y: 88.1, w: 1715.6, h: 919.8, radius: 24 };
const SIDEBAR = { right: 357.3, line: "#e4e5e8" } as const;
const FRAME = "#d2d4d4";
const ICON = 16;

export function appWindow(stage: Stage, page: () => void): void {
  const { x, y, w, h, radius } = WINDOW;
  stage.fill(roundRect(x, y, w, h, radius), "#ffffff");
  stage.clipped(roundRect(x, y, w, h, radius), () => {
    stage.fill(rect(x, y, SIDEBAR.right - x, h), UI.panel);
    stage.rect(SIDEBAR.right - 0.5, y, 1, h, SIDEBAR.line);
  });
  sidebar(stage);
  header(stage);
  page();
  uiBox(stage, WINDOW, { border: FRAME });
}

const LINE = 1.2;
const NAV = { x: 146.1, size: 14, color: UI.muted } as const;
const CHEVRON = "#1c1c1e";

/** The rows with an icon, and those of the open section below them. `y` is the middle of the first row. */
const ROWS = { y: 287.3, step: 36, icon: 121.9, chevron: 323 } as const;
const ITEMS: ReadonlyArray<{ readonly text: string; readonly icon: IconName; readonly chevron?: IconName }> = [
  { text: "Dashboard", icon: "dashboard" },
  { text: "Inbox", icon: "inbox" },
  { text: "Reports", icon: "chart", chevron: "right" },
  { text: "Banks & Cards", icon: "card", chevron: "right" },
  { text: "Accounting", icon: "book", chevron: "down" },
];
const SUB_ROWS = { y: 463.3, step: 32, chevron: 320.9 } as const;
const SUB_ITEMS: ReadonlyArray<{ readonly text: string; readonly chevron?: boolean }> = [
  { text: "Revenue", chevron: true }, { text: "Expenses", chevron: true }, { text: "Team", chevron: true },
  { text: "Journal Entries" }, { text: "Journal Entry Audit" }, { text: "Chart of Accounts" }, { text: "FX Revaluation" }, { text: "Data Audit" },
];
/** From the middle of a row down to the baseline of its text. */
const BASELINE = 5;
const BADGE: UiBox = { x: 311.3, y: 314.4, w: 25.6, h: 17.8, radius: 8.9 };

const ACCOUNTS: readonly UiText[] = [
  { text: "Acme Co", x: 162, y: 169.35, size: 14, font: "uiMedium", color: UI.ink },
  { text: "Demo entity", x: 162, y: 187.4, size: 13, color: UI.muted },
  { text: "Ask T:0...", x: 147.4, y: 247.25, size: 14, font: "console", color: UI.faint },
  { text: "87", x: 317.1, y: 327.95, size: 11.14, color: "#1f1e22" },
  { text: "D", x: 132.5, y: 981.35, size: 14, color: UI.ink },
  { text: "dev@t0.ai", x: 162, y: 981.6, size: 14, font: "uiMedium", color: UI.ink },
];
const ASK: UiBox = { x: 113.8, y: 221.3, w: 231.5, h: 42, radius: 9 };
const COLON = { x: 132.8, y: 242.6, size: 13.5 } as const;

function sidebar(stage: Stage): void {
  drawMark(stage, { x: 130.3, y: 120.4, size: 18.66 }, { t: "#000000", upper: "#000000", lower: "#000000", zero: "#000000" });
  icon(stage, "search", 281.1, 112.4, ICON, { color: "#5f5e62", line: LINE });
  icon(stage, "panel", 321.1, 112.3, ICON, { color: "#5f5e62", line: LINE });
  uiBox(stage, { x: 122.5, y: 156.6, w: 30.4, h: 31, radius: 9 }, { border: "#e4e4e7" });
  icon(stage, "building", 130, 164.3, ICON, { color: "#707072" });
  icon(stage, "upDown", 321.2, 164.3, ICON, { color: "#7c7b7f" });
  stage.rect(114.2, 204.4, 230.8, 1, "#e2e3e6");
  uiBox(stage, ASK, { fill: "#ffffff", border: "#e4e4e7", shadow: 0.06 });
  stage.within({ x: COLON.x, y: COLON.y, scale: COLON.size }, () => {
    for (const side of [-0.5, 0.5]) stage.within({ y: side * DOT_GAP }, () => stage.fill(dotShape, "#000000"));
  });
  ITEMS.forEach(({ text, icon: name, chevron }, i) => {
    const y = ROWS.y + i * ROWS.step;
    icon(stage, name, ROWS.icon, y - ICON / 2, ICON, { color: "#5f5e62", line: LINE });
    uiText(stage, { ...NAV, text, y: y + BASELINE });
    if (chevron) icon(stage, chevron, ROWS.chevron, y - ICON / 2, ICON, { color: CHEVRON, line: LINE });
  });
  SUB_ITEMS.forEach(({ text, chevron }, i) => {
    const y = SUB_ROWS.y + i * SUB_ROWS.step;
    uiText(stage, { ...NAV, text, y: y + BASELINE });
    if (chevron) icon(stage, "right", SUB_ROWS.chevron, y - ICON / 2, ICON, { color: CHEVRON, line: LINE });
  });
  crown(stage, 281.1, 583.4, 16.5, "#1f1f21");
  uiBox(stage, BADGE, { fill: "#e1e2e7" });
  uiBox(stage, { x: 122, y: 962, w: 30, h: 30, radius: 8 }, { fill: "#f4f4f5" });
  icon(stage, "upDown", 321.2, 968.7, ICON, { color: "#707072", line: LINE });
  uiTexts(stage, ACCOUNTS);
}

function header(stage: Stage): void {
  icon(stage, "left", 400.6, 137.1, ICON, { color: UI.ink });
  uiTexts(stage, [
    { text: "Back", x: 420.5, y: 149.85, size: 14, font: "uiMedium", color: UI.ink },
    { text: "Connected accounting map", x: 471.5, y: 149.85, size: 20, font: "uiSemibold", color: UI.ink },
    { text: "Invoice · t0_invoice_stg_731d32a8f0a5ab01ec38 — expand a node to walk its links.", x: 471.7, y: 171.85, size: 14, color: UI.muted },
  ]);
}
