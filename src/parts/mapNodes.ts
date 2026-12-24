/** The records on the accounting map: cards with a coloured left edge, joined by soft curves. */
import { rect, type Shape, type Vec2 } from "../engine/shape.ts";
import type { Stage } from "../engine/stage.ts";
import { icon } from "./icons.ts";
import { uiBox } from "./uiBox.ts";
import { UI } from "./uiText.ts";

const NODE_COLORS = { green: "#00c950", lime: "#00c738", red: "#d2002b", blue: "#2b6fb9" } as const;

export interface MapNode {
  readonly title: string;
  readonly id: string;
  readonly amount?: string;
  readonly date: string;
  readonly color: keyof typeof NODE_COLORS;
  /** Bills and payments carry an "Open" badge, which makes their header a little taller. */
  readonly open?: boolean;
}

const WIDTH = 199.1;
const RADIUS = 11.2;
/** The card is a hair smaller than the box its contents are laid out in. */
const INSET = { x: 0.2, y: 0.1 } as const;
const EDGE = { left: 3.1, others: 0.774 } as const;
const HEIGHT = 119;
const TEXT = { large: 10.85, small: 9.3 } as const;
/** Rows below the header. A node without an amount closes up. */
const BADGE_GROWS = 0.9;
const AMOUNT_ROW = 20.3;
const DIVIDER = 29.3;
/** The port in the middle of the right edge, all but hidden by it. */
const PORT = { x: 197.2, w: 1, h: 2.2 } as const;

const nodeHeight = ({ amount, open }: MapNode): number =>
  HEIGHT + (open ? BADGE_GROWS : 0) - (amount ? 0 : AMOUNT_ROW);

/** Draws a node with its top left corner at the origin. */
export function mapNode(stage: Stage, node: MapNode): void {
  const { title, id, amount, date, color, open } = node;
  const height = nodeHeight(node);
  const line = (text: string, x: number, y: number, size: number, ink: string, font: "ui" | "uiMedium" | "uiSemibold" = "ui"): void =>
    stage.text(text, x, y, { font, size, color: ink });
  const [left, top, right, bottom] = [INSET.x, INSET.y, WIDTH - INSET.x, height - INSET.y];
  stage.fill(edgeShape(left, top, right, bottom, RADIUS, RADIUS), NODE_COLORS[color]);
  stage.fill(
    edgeShape(left + EDGE.left, top + EDGE.others, right - EDGE.others, bottom - EDGE.others, RADIUS - EDGE.left, RADIUS - EDGE.others),
    "#ffffff",
  );
  line(title, 12.6, 19.15, TEXT.large, UI.ink, "uiSemibold");
  const extra = open ? BADGE_GROWS : 0;
  stage.rect(EDGE.left, DIVIDER + extra, WIDTH - EDGE.left - EDGE.others, 1, "#ebebeb");
  if (open) {
    uiBox(stage, { x: 151.5, y: 7.3, w: 37, h: 16, radius: 8 }, { fill: "#f5f5f5" });
    line("Open", 157.4, 18.65, TEXT.small, UI.ink, "uiMedium");
  }
  stage.clipped(rect(0, 0, 189.2, height), () =>
    stage.text(id, 12.8, 45.6 + extra / 2, { font: "mono", size: TEXT.small, color: UI.muted }),
  );
  if (amount) {
    line("USD", 12.6, 65.3 + extra, TEXT.large, UI.ink, "uiMedium");
    line(amount, 41.45, 65.3 + extra, TEXT.large, UI.ink, "uiMedium");
  }
  const below = extra - (amount ? 0 : AMOUNT_ROW);
  line(date, 12.6, 83.2 + below, TEXT.small, UI.muted);
  uiBox(stage, { x: 12.7, y: 93.2 + below, w: 55.6, h: 16.6, radius: 8.3 }, { border: "#e4e4e7", line: 0.95 });
  line("Synthetic", 19.4, 105.1 + below, TEXT.small, UI.faint, "uiMedium");
  icon(stage, "eye", 143.9, 95.9 + below, 10.8, { color: UI.ink });
  line("View", 158.5, 105.1 + below, TEXT.small, UI.ink, "uiMedium");
  stage.rect(PORT.x, (height - PORT.h) / 2, PORT.w, PORT.h, "#1a192b");
}

/** A box whose corners are elliptical, `rx` wide on the left and `ry` round everywhere else. */
function edgeShape(left: number, top: number, right: number, bottom: number, rx: number, ry: number): Shape {
  const [kx, ky] = [rx * 0.4477, ry * 0.4477];
  return [
    ["M", left + rx, top], ["L", right - ry, top], ["C", right - ky, top, right, top + ky, right, top + ry],
    ["L", right, bottom - ry], ["C", right, bottom - ky, right - ky, bottom, right - ry, bottom],
    ["L", left + rx, bottom], ["C", left + kx, bottom, left, bottom - ky, left, bottom - ry],
    ["L", left, top + ry], ["C", left, top + ky, left + kx, top, left + rx, top], ["Z"],
  ];
}

const LINK = { width: 0.95, color: "#b1b1b7" } as const;

/** A link between two points, level at both ends. */
export function mapLink(stage: Stage, [ax, ay]: Vec2, [bx, by]: Vec2): void {
  const middle = (ax + bx) / 2;
  stage.stroke([["M", ax, ay], ["C", middle, ay, middle, by, bx, by]], LINK);
}

/** The white patch under a link's name, from the start of its baseline. */
const PATCH = { left: 2.2, above: 10.7, below: 5.6 } as const;
const LINK_NAME = { font: "ui", size: TEXT.small, color: "#222222" } as const;

/** The name of a link with its baseline starting at (x, y), on a white patch that interrupts the line. */
export function linkName(stage: Stage, text: string, x: number, y: number, gap: number): void {
  stage.rect(x - PATCH.left, y - PATCH.above, gap, PATCH.above + PATCH.below, "#ffffff");
  stage.text(text, x, y, LINK_NAME);
}
