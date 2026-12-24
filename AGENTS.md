# Working on this film

A 53-second film drawn by TypeScript on Canvas 2D: 1,316 frames, 1920x1080, 25 fps. `README.md` explains how it works.
This file is what you need to change it safely.

## Set up

```sh
gh repo fork AatmanAJ/t0-film --clone && cd t0-film
npm install          # Node 22.18+; ffmpeg with libx264 on PATH
npm run build        # out/t0-film.mp4
```

Node runs the TypeScript directly, so there is no compile step. Run everything from the repository root.

## Look at what you change

You cannot judge a frame from its code. Render it and open the image.

```sh
npm run still -- 56 588 1152                 # out/stills/00056.png ...
npm run still -- 600:640:5 --scale 0.5       # every 5th frame from 600 up to 640
npm run render -- --from 532 --to 673        # out/picture.mp4 with only those frames
npm run build && npm run sheet               # the whole film, then one frame a second on out/contact-sheet.jpg
```

Check both sides of every cut: the last frame of one scene and the first of the next.

Sound is the same. `npm run sound -- --stems` writes the mix and each stem to `out/audio/` and prints their loudness.
Listen to them, or give them to a model that can hear; do not describe a sound you have not checked.

Before you call a change done: `npm run typecheck`, `npm test`, `npm run build`. CI runs the same three.

## Where things are

| To change | Go to |
| --- | --- |
| Which scene owns which frames, the film's length | `src/film.ts` |
| Frames on which the animation holds or skips | `src/cadence.ts` |
| Words, timing and layout of a shot | the scene in `src/scenes/`, as data near the top of the file |
| Colours | `src/parts/palette.ts` |
| Fonts | `src/engine/type.ts` and `assets/fonts/` |
| The paint: grain, dry edges, how a stroke draws itself on | `src/parts/brush.ts` and `painted.ts` |
| The logo | `src/parts/logo.ts` |
| The product's screens | `src/parts/appWindow.ts`, `mapCard.ts`, `accountingMap.ts`, `questionPage.ts`, `answerPage.ts` |
| Sound effects | `src/sound/effects.ts` (cues, by frame) and `recordings.ts` (files and takes) |
| The music's notes | `src/sound/score.ts`: parts by beat, lines in sixteenths; the notation is at the top |
| The band: levels, panning, samples | `src/sound/instruments.ts` and `audio/instruments/` |

## Rules the code depends on

- **A frame depends on its number only.** No clock, no `Math.random` (use `src/engine/random.ts` with a fixed seed), and
  nothing remembered from the last frame: workers paint out of order.
- **Frames and ticks are not the same.** `film.ts` and every sound cue count film frames. Scenes count animation ticks,
  which `tickAt(frame)` in `src/cadence.ts` gives. By the end of the film a tick is hundreds behind its frame, so
  convert before you compare the two.
- **Both are absolute.** Moving a scene in `film.ts` does not move the numbers inside it or its sound cues. Shift all of
  them together.
- **Sound cues are frames**: 1 frame is 1,920 samples, and the mixer puts a recording's transient on the cue. A cue may
  fall between two frames.
- **Music is beats**: beat `b` falls at `b * 60 / 122` seconds, which is frame `b * 12.295`. Move a scene and its music
  moves in `score.ts`, by hand.
- **Draw through `Stage`**, in 1920x1080 pixels whatever the scale.
- Scenes run in Node and in the browser: no Node imports outside `src/cli`, `src/sound` and `src/engine/node.ts`.
- `out/` is generated. Do not commit it.

## Make it your own film

1. Replace the brand first. "T:0", its logo and its product are not covered by the licence:
   `grep -rnE "T:0|t0" src/scenes src/parts` finds the words, `src/parts/logo.ts` draws the mark.
2. Set your colours in `src/parts/palette.ts`.
3. Keep, cut or reorder scenes in `src/film.ts`, then update `FRAMES`. For an even clock, make every step in
   `src/cadence.ts` a 1 and empty `PART_WAY`.
4. Rewrite the score in `src/sound/score.ts`, or bring a track: `npm run sound -- --music track.mp3 && npm run mux`.
5. Credit any recording you add in `audio/CREDITS.md`, with its licence. Do not add one you may not redistribute.
