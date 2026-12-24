import { clamp } from "./ease.ts";
import { flatten, rect, type Shape, type Vec2 } from "./shape.ts";
import { setLine, type FontName, type Glyph } from "./type.ts";

export const WIDTH = 1920;
export const HEIGHT = 1080;

/** A nested coordinate system: its origin in the parent's units, its scale, and its turn in radians. */
export interface Place {
  readonly x?: number;
  readonly y?: number;
  readonly scale?: number;
  readonly turn?: number;
}

/** Moves a point of the film's 1920x1080 frame, as a curved piece of glass would. */
export type Lens = (point: Vec2) => Vec2;

export interface TextStyle {
  readonly font?: FontName;
  readonly size: number;
  readonly color: string;
  /** Extra space per glyph, in em. */
  readonly tracking?: number;
  readonly align?: "left" | "center" | "right";
  readonly alpha?: number;
}

export interface LineStyle {
  readonly width: number;
  readonly color: string | CanvasGradient;
  readonly alpha?: number;
  /** Dash and gap lengths; `phase` is how far into the pattern the line starts. */
  readonly dash?: readonly [dash: number, gap: number];
  readonly phase?: number;
  /** How open ends and dashes finish; cut off square by default. */
  readonly cap?: CanvasLineCap;
}

/** A thin layer over Canvas 2D: shapes, lines and type in nested coordinate systems, optionally seen through a lens. */
export class Stage {
  readonly ctx: CanvasRenderingContext2D;
  #lens: Lens | undefined;
  /** What the canvas had set up before the film drew anything: its output scale. */
  readonly #base: DOMMatrix;

  constructor(ctx: CanvasRenderingContext2D) {
    this.ctx = ctx;
    this.#base = ctx.getTransform();
  }

  background(color: string): void {
    this.ctx.fillStyle = color;
    this.ctx.fillRect(0, 0, WIDTH, HEIGHT);
  }

  within({ x = 0, y = 0, scale = 1, turn = 0 }: Place, draw: () => void): void {
    this.ctx.save();
    this.ctx.translate(x, y);
    this.ctx.rotate(turn);
    this.ctx.scale(scale, scale);
    draw();
    this.ctx.restore();
  }

  /** Every shape `draw` fills is bent by `lens`. */
  through(lens: Lens, draw: () => void): void {
    this.#lens = lens;
    draw();
    this.#lens = undefined;
  }

  /** Runs `draw` at a fraction of the current opacity. */
  faded(alpha: number, draw: () => void): void {
    if (alpha <= 0) return;
    const before = this.ctx.globalAlpha;
    this.ctx.globalAlpha = before * clamp(alpha);
    draw();
    this.ctx.globalAlpha = before;
  }

  /** Everything `draw` paints is cut to the given shape. */
  clipped(shape: Shape, draw: () => void): void {
    this.ctx.save();
    this.#trace(shape);
    this.ctx.clip();
    draw();
    this.ctx.restore();
  }

  fill(shape: Shape, color: string | CanvasGradient, alpha = 1): void {
    if (alpha <= 0 || shape.length === 0) return;
    this.#trace(shape);
    this.ctx.fillStyle = color;
    this.faded(alpha, () => this.ctx.fill());
  }

  rect(x: number, y: number, w: number, h: number, color: string, alpha = 1): void {
    this.fill(rect(x, y, w, h), color, alpha);
  }

  /** Strokes an outline or an open path. Lines ignore the lens: use `dashes` or `fill` there. */
  stroke(shape: Shape, { width, color, alpha = 1, dash, phase = 0, cap = "butt" }: LineStyle): void {
    if (alpha <= 0) return;
    const { ctx } = this;
    this.#trace(shape);
    ctx.lineWidth = width;
    ctx.lineCap = cap;
    ctx.strokeStyle = color;
    ctx.setLineDash(dash ? [...dash] : []);
    ctx.lineDashOffset = phase;
    this.faded(alpha, () => ctx.stroke());
    ctx.setLineDash([]);
  }

  line([x0, y0]: Vec2, [x1, y1]: Vec2, style: LineStyle): void {
    this.stroke([["M", x0, y0], ["L", x1, y1]], style);
  }

  /** One line of text with its baseline at `y`; `each` may draw every glyph its own way. */
  text(text: string, x: number, y: number, style: TextStyle, each?: (glyph: Glyph, index: number, paint: () => void) => void): void {
    const { font = "display", size, color, tracking = 0, align = "left", alpha = 1 } = style;
    const { glyphs, width } = setLine(font, text, tracking);
    const shift = align === "left" ? 0 : align === "center" ? width / 2 : width;
    this.within({ x: x - shift * size, y, scale: size }, () => {
      glyphs.forEach((glyph, index) => {
        const paint = (): void => this.within({ x: glyph.x }, () => this.fill(glyph.shape, color, alpha));
        if (each) each(glyph, index, paint);
        else paint();
      });
    });
  }

  #trace(shape: Shape): void {
    if (this.#lens) this.#traceBent(shape, this.#lens);
    else this.#traceStraight(shape);
  }

  #traceStraight(shape: Shape): void {
    const { ctx } = this;
    ctx.beginPath();
    for (const c of shape) {
      switch (c[0]) {
        case "M": ctx.moveTo(c[1], c[2]); break;
        case "L": ctx.lineTo(c[1], c[2]); break;
        case "Q": ctx.quadraticCurveTo(c[1], c[2], c[3], c[4]); break;
        case "C": ctx.bezierCurveTo(c[1], c[2], c[3], c[4], c[5], c[6]); break;
        case "Z": ctx.closePath(); break;
      }
    }
  }

  /** Points go to film coordinates, through the lens, and onto the canvas without its nested transforms. */
  #traceBent(shape: Shape, lens: Lens): void {
    const { ctx } = this;
    const toFilm = this.#base.inverse().multiply(ctx.getTransform());
    ctx.save();
    ctx.setTransform(this.#base);
    ctx.beginPath();
    for (const contour of flatten(shape)) {
      contour.forEach(([x, y], i) => {
        const [fx, fy] = lens([toFilm.a * x + toFilm.c * y + toFilm.e, toFilm.b * x + toFilm.d * y + toFilm.f]);
        if (i === 0) ctx.moveTo(fx, fy);
        else ctx.lineTo(fx, fy);
      });
      ctx.closePath();
    }
    ctx.restore();
  }
}
