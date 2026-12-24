/**
 * The spreadsheet overflowing: around the pink cell the others fill up ring by ring, paler the further out they are,
 * until every one of them reads "###".
 */
import type { Curve } from "../engine/ease.ts";
import { rect } from "../engine/shape.ts";
import type { Stage } from "../engine/stage.ts";
import { sample, type Keys } from "../engine/track.ts";
import { BLACK, LIGHT_PINK, PINK } from "./palette.ts";
import { RISE } from "./ruledSheet.ts";

/** The columns of cells, in film pixels: the middle of the first one, and from one to the next. */
const COLUMN = { x: 673.95, pitch: 278 } as const;
/** A cell that has grown to its full size covers the ruled lines around it. */
const FULL = { width: 278.1, height: 99.6 } as const;
const EDGE = { width: 1, color: PINK } as const;
const HOT_EDGE = { width: 1.5, color: "#c90241" } as const;
/** The marks are black on the hot cell and this dark red on the others. */
const INK = "#630001";

/** The columns are still sliding to their place when the cells begin to fill. */
export const COLUMN_PAN: Keys = [[457, 128.9], [477, 0, [0.011, -0.017, 0.238, 0.899]]];

interface Row {
  /** The middle of the row before the sheet slides. */
  readonly y: number;
  readonly color: string;
  /** While a cell grows, the gap above and below it is this fraction of the one beside it. */
  readonly gap: number;
  /** How strong the marks are: in the middle column, and in the outer ones. */
  readonly ink: readonly [middle: number, outer: number];
  /** The tick the marks appear on, and where their baseline would lie if they had no size, from the middle of the row. */
  readonly marked: number;
  readonly mark: number;
}

/** From the top. The hot cell is in the middle of the fourth. */
const ROWS: readonly Row[] = [
  { y: 610.35, color: "#ffccd8", gap: 0.36, ink: [0.31, 0.11], marked: 483, mark: -0.4 },
  { y: 710.1, color: "#ffb0c3", gap: 0.715, ink: [0.31, 0.11], marked: 480, mark: -0.2 },
  { y: 809.85, color: LIGHT_PINK, gap: 0.715, ink: [1, 0.31], marked: 477, mark: -0.9 },
  { y: 909.6, color: LIGHT_PINK, gap: 0.715, ink: [1, 1], marked: 477, mark: 2.35 },
  { y: 1009.35, color: LIGHT_PINK, gap: 0.715, ink: [1, 0.31], marked: 477, mark: 4.7 },
  { y: 1107.4, color: "#ffb0c3", gap: 0.36, ink: [0.31, 0.11], marked: 480, mark: -1.5 },
];

/** How a cell grows: the tick it appears on, how much narrower than full it is then, and when and how it gets there. */
type Growth = readonly [from: number, gap: number, to: number, curve: Curve];

/** One for every cell, by row and column; the hot cell has its own. */
const GROWTH: ReadonlyArray<readonly [Growth, Growth | null, Growth]> = [
  [
    [479, 39.9, 493, [0.058, 0.288, 0.157, 0.882]],
    [478, 33.7, 490, [0.104, 0.338, 0.235, 0.802]],
    [479, 39.9, 493, [0.058, 0.288, 0.157, 0.882]],
  ],
  [
    [477, 27.8, 488, [0.091, 0.571, 0.212, 0.927]],
    [475, 46.5, 485, [0.084, 0.647, 0.094, 0.885]],
    [477, 27.8, 488, [0.091, 0.571, 0.212, 0.927]],
  ],
  [
    [474, 35.7, 488, [0.089, 0.574, 0.223, 0.922]],
    [472, 33, 487, [0.076, 0.394, 0.107, 0.954]],
    [474, 30.5, 486, [0.094, 0.564, 0.128, 0.944]],
  ],
  [[472, 33, 487, [0.076, 0.394, 0.107, 0.954]], null, [472, 33, 487, [0.076, 0.394, 0.107, 0.954]]],
  [
    [474, 35.7, 488, [0.089, 0.574, 0.223, 0.922]],
    [472, 33, 487, [0.076, 0.394, 0.107, 0.954]],
    [474, 30.5, 486, [0.094, 0.564, 0.128, 0.944]],
  ],
  [
    [476, 42.1, 491, [0.061, 0.326, 0.15, 0.919]],
    [475, 35.3, 487, [0.104, 0.388, 0.24, 0.783]],
    [476, 42.1, 491, [0.061, 0.326, 0.15, 0.919]],
  ],
];
/** Outer rows first, so that the brighter cells lie on top. */
const PAINT_ORDER = [0, 1, 5, 2, 4, 3] as const;

const HOT = {
  row: 3, column: 1, width: 278.5, height: 100.55,
  scale: [[470, 0.88], [490, 1, [0.097, 0.51, 0.207, 1.014]]] satisfies Keys,
  marked: 474,
} as const;

/** The marks, by how many ticks they have been there. */
const MARK_SIZE: Keys = [[0, 24.2], [17, 31.2, [0.051, 0.539, 0.236, 0.977]]];
/** Of the size of the marks: how far down their size pushes them. */
const MARK_DROP = 0.29;
/** The marks do not sit quite in the middle of their columns. */
const MARK_SHIFT = [-3.9, 3, 2.1] as const;

export const HOT_FROM = HOT.scale[0][0];

const rowY = (row: number, tick: number): number => ROWS[row].y - sample(RISE, tick);
const columnX = (column: number, tick: number): number => COLUMN.x + COLUMN.pitch * column + sample(COLUMN_PAN, tick);

export function overflowCells(stage: Stage, tick: number): void {
  for (const row of PAINT_ORDER) {
    GROWTH[row].forEach((growth, column) => {
      if (!growth || tick < growth[0]) return;
      const [from, gap, to, curve] = growth;
      const left = sample([[from, gap], [to, 0, curve]], tick);
      cell(stage, tick, row, column, [FULL.width - left, FULL.height - left * ROWS[row].gap], ROWS[row].color, EDGE);
      marks(stage, tick, row, column, ROWS[row].marked, INK, ROWS[row].ink[column === HOT.column ? 0 : 1]);
    });
  }
  const scale = sample(HOT.scale, tick);
  cell(stage, tick, HOT.row, HOT.column, [HOT.width * scale, HOT.height * scale], PINK, HOT_EDGE);
  marks(stage, tick, HOT.row, HOT.column, HOT.marked, BLACK, 1);
}

function cell(
  stage: Stage, tick: number, row: number, column: number, [width, height]: readonly [number, number], color: string,
  edge: { readonly width: number; readonly color: string },
): void {
  const shape = rect(columnX(column, tick) - width / 2, rowY(row, tick) - height / 2, width, height);
  stage.fill(shape, color);
  stage.stroke(shape, edge);
}

function marks(stage: Stage, tick: number, row: number, column: number, from: number, color: string, alpha: number): void {
  if (tick < from) return;
  const size = sample(MARK_SIZE, tick - from);
  const [x, y] = [columnX(column, tick) + MARK_SHIFT[column], rowY(row, tick) + ROWS[row].mark + size * MARK_DROP];
  stage.text("###", x, y, { font: "mono", size, color, alpha, align: "center" });
}
