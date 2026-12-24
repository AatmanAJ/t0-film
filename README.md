# t0-film

![Nine frames from the film](docs/preview.png)

A 53-second launch film rendered entirely from TypeScript: 1,316 frames at 1920x1080 and 25 fps, plus its soundtrack,
from one command. No video footage, images or After Effects project went into it. Every frame is a pure function of its
number, down to the bristle marks in the green paint.

https://github.com/user-attachments/assets/da5a955f-5542-42ab-901f-a4eb6613899c

Fork it and make it yours. If you are a coding agent, start with [AGENTS.md](AGENTS.md).

It is a study: a shot-for-shot recreation in code of the launch film for T:0 (t0.ai), made to learn how that film moves.
It is unofficial, and not affiliated with or endorsed by T:0. The name, logo, product screens and design that appear in
it belong to their owners. If you build on it, swap in your own brand (see [Licences](#licences)).

## Build it

You need Node 22.18 or newer and `ffmpeg` with libx264 on your `PATH`.

```sh
npm install
npm run build        # picture + sound -> out/t0-film.mp4
```

Rendering uses every core but one and no GPU. On 16 vCPUs the whole build takes well under a minute.

You get the whole film: picture, effects and music. The score is original, written in code and played on CC0 recordings,
so you can keep it, change it, or bring your own with `npm run sound -- --music track.mp3 && npm run mux`.

| Command | What it does |
| --- | --- |
| `npm run dev` | Plays the picture live in the browser, with a scrubber. Space plays, the arrow keys step a frame. |
| `npm run still -- 56 588 1152` | Renders single frames to PNG. |
| `npm run render -- --from 532 --to 673` | Renders a range. |
| `npm run sound -- --stems` | Mixes the soundtrack, and writes music and effects separately. |
| `npm run mux` | Joins the picture and the soundtrack again, without rendering. |
| `npm run sheet` | Makes a timecoded contact sheet from the finished MP4. |
| `npm run fonts` | Rebuilds the fonts from their sources. Needs `uv`. |
| `npm test` and `npm run typecheck` | The checks. |

## How it works

```
src/film.ts        the running order: which scene owns which frames
src/cadence.ts     the film's clock: how far the animation moves on each frame
src/scenes/        one module per scene, each exporting draw(stage, tick)
src/parts/         what scenes are made of: the brush, the guides, the mark, the product's screens
src/engine/        the renderer: stage, shapes, easing, keyframes, type
src/sound/         the soundtrack as data, and the mixer that plays it
src/cli/           render, sound, mux, still, sheet, compare
web/               the browser player
```

**Picture.** `Stage` is a thin layer over Canvas 2D that draws flat shapes, outlines and glyphs. Type is set with
opentype.js and painted as outlines, so letters can be sliced, bent through a lens or cut out of a card. The same code
paints to Skia in Node and to a `<canvas>` in the browser.

**Time.** A scene gets one number and nothing else. There is no state carried between frames, and every random choice
comes from a fixed seed, so workers can paint frames in any order. The number is not the frame but a *tick*: this film
was cut at several speeds, so on some frames the animation holds still. [`src/cadence.ts`](src/cadence.ts) maps one to
the other, and the scenes only ever see smooth movement.

**Movement.** Values are keyframes, `[tick, value]` or `[tick, value, curve]`, in plain tables next to the shot they
move. A curve is a cubic bezier, as in CSS.

**Paint.** [`src/parts/brush.ts`](src/parts/brush.ts) is the brush. A stroke is a list of points and a width; the brush
pushes the outline out from that line, roughens it with seeded noise that stays fixed to the paper, frays the ends and
leaves holes where it runs dry. [`src/parts/painted.ts`](src/parts/painted.ts) paints strokes on and wipes them off.

**Sound.** The soundtrack is two tables:

- [`src/sound/effects.ts`](src/sound/effects.ts): every effect, by frame. The mixer finds the transient in the
  recording and puts that sample on `frame * 1920`, not the start of the file.
- [`src/sound/score.ts`](src/sound/score.ts): the music, written as rows of sixteenths (`"fs2 = . a2 . cs3"`) and placed
  by beat, at 122 BPM. A small sampler plays it on the instruments in
  [`src/sound/instruments.ts`](src/sound/instruments.ts).

[`src/sound/buses.ts`](src/sound/buses.ts) mixes them, and `npm run sound` masters the result to -14 LUFS with 2 dB of
headroom for AAC. Nothing is synthesised in code: a drop is a drop, a squeak is a cork, and the synthesizers in the band
are recordings of real ones.

**Encoding.** RGB is converted to limited-range BT.709 and tagged as such, and a failed or short encode stops the build.

## Change it

- **Words and timing** live in the scene modules, as plain data near the top of each file.
- **Colours** are in [`src/parts/palette.ts`](src/parts/palette.ts).
- **The product's screens** are in `src/parts/`: `appWindow.ts`, `accountingMap.ts`, `questionPage.ts`, `answerPage.ts`.
- **Music** is in [`src/sound/score.ts`](src/sound/score.ts), in a notation explained at the top of the file.
- **A new scene** is a module with `draw(stage, tick)` and one line in [`src/film.ts`](src/film.ts).

`src/cli/compare.ts` puts any frame next to a reference frame with an amplified difference and a mean error, which is
how the movements here were checked. It needs a folder of reference frames that you supply; none are included.

## Licences

| What | Licence |
| --- | --- |
| Code | [MIT](LICENSE) |
| Inter, JetBrains Mono and Ledger Grotesk in `assets/fonts` | SIL Open Font License 1.1, texts alongside. Ledger Grotesk is a modified Zalando Sans, built by [`tools/build_fonts.py`](tools/build_fonts.py). |
| Ledger Mono in `assets/fonts` | [Bitstream Vera and DejaVu licence](assets/fonts/LICENSE-DejaVu.txt). It is DejaVu Sans Mono with a slashed zero. |
| Sound effects in `audio/effects` | CC0 1.0, credited one by one in [`audio/CREDITS.md`](audio/CREDITS.md) |
| Instruments in `audio/instruments` | CC0 1.0, credited in [`audio/CREDITS.md`](audio/CREDITS.md) |
| The score in `src/sound/score.ts` | [MIT](LICENSE), like the code |
| `docs/preview.png`, the video and the film you build | Here to show the film, not MIT: they carry the name and design described below |

The MIT licence covers the code. It does not cover the T:0 name and logo, its product screens, or the design of the
original film, whose layout, words, timing and colours were measured from it. The original video, its frames and its
soundtrack are not in this repository, and none of its audio was used.
