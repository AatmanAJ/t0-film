/** A window that closes over the spreadsheet onto one cell, which turns green and grows until it is the whole frame. */
import { rect } from "../engine/shape.ts";
import { HEIGHT, WIDTH, type Stage } from "../engine/stage.ts";
import { sample, type Keys } from "../engine/track.ts";
import { GUIDE_ALPHA } from "./guides.ts";
import { CREAM, GREEN, WHITE } from "./palette.ts";

/** The middle of the cell never moves sideways. All in film pixels. */
const X = 953;
/** The light rim, along the middle of its line. */
const RIM = {
  width: 1.55,
  half: [
    [494, 346.14], [495, 346.14], [496, 206.08], [497, 153.98], [498, 139.03], [499, 139.05], [504, 138.71], [505, 139.24], [506, 144.53], [507, 158.31], [508, 186.32], [509, 244.97], [510, 596.04],
    [511, 846.09], [512, 846.09], [513, 908.7], [514, 941.58], [515, 941.58], [516, 960], [517, 960], [518, 970],
  ],
  top: [
    [494, 523.8], [495, 526.5], [496, 726.7], [497, 803.5], [498, 829.9], [499, 836.98], [500, 842.99], [501, 847.4], [502, 850.68], [503, 852.83], [504, 854.4], [505, 855.4], [506, 850.99],
    [507, 837], [508, 807.9], [509, 746.78], [510, 378.86], [511, 116.84], [512, 116.84], [513, 50.98], [514, 16.99],
    [515, 16.99], [516, -10],
  ],
  bottom: [
    [494, 1027.25], [495, 1030], [496, 956], [497, 931], [498, 927.95], [499, 934.93], [500, 941.1], [501, 945.3], [502, 948.67], [503, 950.9], [504, 952.5], [505, 954.08], [506, 955.84],
    [507, 958.66], [508, 963.68], [509, 973.26], [510, 1029.86], [511, 1070.32], [512, 1070.32], [513, 1090],
  ],
} satisfies Record<string, number | Keys>;
/** What fills the window sits this much higher than its rim. */
const LIFT = { top: [[494, 0.7], [495, 2.4], [498, 2.85]], bottom: 1.05 } as const;

const GUIDE = {
  width: 1.75, dash: [22, 22] as const,
  half: [
    [494, 346.8], [495, 346.8], [496, 207.29], [497, 154.3], [498, 139.8], [504, 139.9], [505, 140.2], [506, 147], [507, 165.25], [508, 205.3], [509, 312.75], [510, 803.95], [511, 893.86],
    [512, 893.86], [513, 934.42], [514, 958.03], [515, 958.03], [516, 980],
  ],
  top: [
    [494, 522.56], [495, 523.62], [496, 722.21], [497, 799.37], [498, 823.09], [499, 830.3], [500, 836.6], [501, 841], [502, 844], [503, 846.1], [504, 847.9], [505, 849.1], [506, 842.9], [507, 824.5],
    [508, 783.2], [509, 672], [510, 162.89], [511, 69.71], [512, 69.71], [513, 27.65], [514, 5.57], [515, 5.57], [516, -10],
  ],
  bottom: [
    [494, 1068.55], [495, 1027.62], [496, 951.46], [497, 954.62], [498, 929.87], [499, 937], [500, 943.1], [501, 947.6], [502, 950.6], [503, 952.9], [504, 954.4], [505, 956.2], [506, 958.1],
    [507, 961.7], [508, 968.1], [509, 985.1], [510, 1062.11], [511, 1076.11], [512, 1076.11], [513, 1090],
  ],
  /** Where a dash of the upright lines starts. */
  start: [
    [494, -5], [495, -4.2], [496, -1.7], [497, 1.1], [498, 7], [499, 14], [500, 20.2], [501, 24.4], [502, 27.4], [503, 29.6], [504, 31.3], [505, 32.6], [506, 34], [508, 34.6], [510, 34.8],
  ],
} as const;

export function cellGuides(stage: Stage, tick: number): void {
  const { width, dash, half, top, bottom, start } = GUIDE;
  const style = { width, color: CREAM, alpha: GUIDE_ALPHA, dash };
  const reach = sample(half, tick);
  for (const x of [X - reach, X + reach]) stage.line([x, 0], [x, HEIGHT], { ...style, phase: -sample(start, tick) });
  for (const y of [sample(top, tick), sample(bottom, tick)]) stage.line([0, y], [WIDTH, y], style);
}

/** Paints the green, then whatever `inside` adds, cut off at the edges of the window, then the rim. */
export function greenCell(stage: Stage, tick: number, inside: () => void): void {
  const [half, top, bottom] = [sample(RIM.half, tick), sample(RIM.top, tick), sample(RIM.bottom, tick)];
  const outer = half + RIM.width / 2;
  const lift = sample(LIFT.top, tick);
  const cell = rect(X - outer, top - lift, outer * 2, bottom - LIFT.bottom - top + lift);
  stage.fill(cell, GREEN);
  stage.clipped(cell, inside);
  stage.stroke(rect(X - half, top, half * 2, bottom - top), { width: RIM.width, color: WHITE });
}
