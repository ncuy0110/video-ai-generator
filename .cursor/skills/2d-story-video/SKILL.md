---
name: 2d-story-video
description: Production guide for 2D Vietnamese stick-figure storytelling Shorts (Remotion + React + TypeScript + SVG) — Freeze-Engine, data-only workflow, one-shot QA.
---

# 2D Story Shorts — Freeze Engine, Edit Only Data

1080x1920 (9:16), 30fps, Remotion 4 + React 18 + TypeScript + SVG.

## THE GOLDEN RULE

`src/components/` is FROZEN INFRASTRUCTURE. A new episode is produced by editing **DATA ONLY**:

| Allowed to edit | Forbidden to edit |
|---|---|
| `public/backgrounds/*.png` | `src/components/**` |
| `stories/<slug>/storyboard.ts` | new rigs, new layouts, new props |
| `src/data/storyboard.ts` | `src/types/storyboard.ts` |
| `src/data/subtitles.ts` | `src/Root.tsx`, `src/MainVideo.tsx` |
| `stories/<slug>/voice/audio.mp3`, `stories/<slug>/bgm/bgm.mp3` | |

Touching `src/components/` is allowed **only** when the user explicitly asks to upgrade the engine.

## THE FROZEN ENGINE

- **One rig:** `src/components/characters/StickActor.tsx`. Props (`heldProp`) render INSIDE the hand's own `<g>` — welded to the hand, never duplicated at scene level, never floating near a head.
- **Facing symmetry:** `facing` picks the active hand and reach direction, so two opposite-facing actors always meet in the centre.
- **Three layouts** (`src/components/layouts.ts`), named by the storyboard, never by pixel:
  - `solo_center` — one actor at x=540, groundY=1540.
  - `two_shot` — x=380 facing right, x=700 facing left, groundY=1540.
  - `desk_interview` — opaque desk from y=1480 to the frame bottom; both heads inside y=1080–1320.
- **Safe lines (never hardcode these in a storyboard):** shoe line 1540, desk surface 1480, subtitle line 1715.
- **Closed vocabulary:** hair `short|bun|messy|parted_gray` · outfit `casual|suit|workwear|ao_ba_ba` · pose `stand|walk|sit|crouch` · prop `none|banh_mi|banh_mi_half|cv_folder|wrench` · gesture `idle|offer|shake` · 6 expressions from `Face.tsx`.

## THE ONLY 4-STEP WORKFLOW

### 1. Audio & Subtitles
- TTS narration → mix BGM at **-20dB** under it with a fade-out.
- Every asset belongs to its story: `stories/<slug>/voice/audio.mp3` (narration)
  and `stories/<slug>/bgm/bgm.mp3` (bed). `npm run prep` mixes them into
  `public/audio/<slug>.mp3` — that mixed track is GENERATED, never committed.
- `TOTAL_DURATION = Math.ceil((AUDIO_DURATION + 1.5) * 30)` where `AUDIO_DURATION` is the **narration** length measured by `ffprobe` (NOT the mixed length — that double-counts the tail and leaves dead air).
- Subtitles come from **Whisper word-level JSON** → `src/data/subtitles.ts`. 100% verbatim, 3–6 words per beat, one line. Never summarise or hand-edit.

### 2. Assets & Storyboard
- Paint backgrounds into `public/backgrounds/{story-named}.png`. Never reuse another story's set. A missing background must THROW, never fall back.
- Write `src/data/storyboard.ts` using only `StickActor` + the 3 layout names. **Zero pixel coordinates in the storyboard.**

### 3. One-Shot QA
```bash
npm run prep && npm run check:grid && npm run check:geometry
```
- `prep` — measures the audio, syncs `AUDIO_DURATION`/`TOTAL_DURATION`, checks backgrounds, typechecks.
- `check:grid` — renders `out/preview_grid.png`, a 3x3 contact sheet of the middle frame of 9 scenes, on ONE canvas. **One image instead of 8 separate `remotion still` calls** (each of those boots its own Chromium).
- `check:geometry` — measures REAL pixels of the tinted sheet: no actor pixel below the desk surface, none in the subtitle band, feet on the ground line.
- Open `out/preview_grid.png` and check: props in the right hands, no head/leg clipping at the desk, the subtitle text changes per cell, background art correct per beat.

### 4. Render
```bash
npm run render
```
Only after step 3 passes.

## COMMANDS

```bash
npm run prep          # audio + durations + backgrounds + imports + fonts + tsc, one call
npm run check:grid    # -> out/preview_grid.png (+ tinted copy for the gate)
npm run check:geometry
npm run check:imports  # case-sensitivity gate (Linux)
npm run check:fonts    # Vietnamese glyph coverage gate
npm run render        # MainVideo -> out/video.mp4, --concurrency=50%
npm run clean:cache   # ONLY when the cache is actually stale
npm run studio        # live preview
```

## PLATFORM (Linux-first)

- **No hardcoded browser path.** Remotion resolves its own Chrome Headless Shell.
  To pin a binary, set `REMOTION_BROWSER_EXECUTABLE` (env or `.env`) — never
  edit the npm scripts.
- **Secrets live in `.env`** (git-ignored). Copy `.env.example` → `.env`. A real
  environment variable always wins over `.env`, so CI/Docker work unchanged.
- **All scripts are POSIX-safe**: `node scripts/*.cjs`, `path.join()` for every
  path, no PowerShell/CMD. `scripts/run-cli.cjs` is the ONLY place that spawns
  a child process: on Linux/macOS it spawns the binary directly (no shell);
  on Windows it uses `cmd.exe` solely for the `.cmd` shims (`npx`, `npm`,
  `yarn`, `pnpm`) that Node cannot spawn otherwise.
- **The storyboard is the source of truth**: `stories/<slug>/storyboard.ts` is
  edited by hand; `npm run prep` copies it into `src/data/storyboard.ts` and
  rewrites `AUDIO_DURATION` / `TOTAL_DURATION` / `audioSrc` in both.
- **Linux is case-sensitive.** `npm run check:imports` catches the imports
  that work on Windows but break on Linux.
- **Fonts are bundled**, never taken from the OS: `src/fonts/*.ttf` +
  `@font-face` in `src/fonts/fonts.css`. `npm run check:fonts` proves the
  Vietnamese alphabet is covered.

## HARD RULES

- **Audio is the clock.** Never hardcode `durationInFrames`. Re-measure after ANY TTS re-render.
- **Never delete the cache** during a normal run — use `clean:cache` only on a real cache bug.
- **No silent fallbacks.** A missing background, an unknown layout name, or an actor-count mismatch must THROW with an actionable message.
- **Subtitles at the root.** `<Subtitles />` mounts OUTSIDE `<Series>` so `useCurrentFrame()` is the global frame; inside `<Series>` it resets per scene and loops.
- **One line per subtitle, 3–6 words**, white with a thick black `textShadow` (never `WebkitTextStroke` — it breaks stacked Vietnamese diacritics).
- **The bottom 20% of the frame is reserved** for the channel UI overlay. Nothing — no actor, shoe, prop, bubble or subtitle — may enter y > 1536.
- **Weather is scoped per scene** via `scene.rain`. Never leak rain indoors.
- **Performance:** rain ≤ 45 drops, film grain as one tiled SVG `<pattern>`, no runtime `filter: blur()` on full-res backgrounds.
- **After every render:** `git add -A && git commit`, and append any new lesson to this file.

## QA CHECKLIST

- [ ] `npm run prep` exits 0 — durations synced, backgrounds present, imports case-exact, fonts cover Vietnamese, typecheck clean.
- [ ] `npm run check:geometry` exits 0 — 0 geometry violations.
- [ ] `npm run check:imports` exits 0 — no casing drift (Linux is case-sensitive).
- [ ] `npm run check:fonts` exits 0 — Vietnamese glyphs present in the bundled font.
- [ ] `out/preview_grid.png` reviewed: props in hands, no desk clipping, subtitles change per cell and sit below the feet.
- [ ] `out/video.mp4` duration = `AUDIO_DURATION + 1.0s … + 1.6s` (`ffprobe`).
- [ ] No reused background, prop or outfit from another story.
- [ ] Time skips visibly change wardrobe AND setting.
