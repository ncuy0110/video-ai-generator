---
name: 2d-story-video
description: Production guide for 2D Vietnamese stick-figure storytelling Shorts (9x16 vertical, Remotion + React + TypeScript + SVG) — architecture, rigs, expressions, staging, subtitles, and QA checklist.
---

# 2D Vietnamese Story Shorts — Production Skill (Remotion + React + TS + SVG)

Target: **1080x1920 (9:16 vertical Short), 30fps**, clean 2D hand-drawn vector stick-figure storytelling in Vietnamese. Stack is **Remotion + React + TypeScript + SVG puppet rigs**. This skill encodes the workspace conventions and every past mistake to avoid.

    Workspace layout (exact paths in this repo):

- `src/types/storyboard.ts` — strict types (Scene, ActorPlacement, outfits, poses, expressions, camera, props, bubbles).
- `src/data/storyboard.ts` — data-driven timeline (`FPS=30`, `W=1080`, `H=1920`, `audioSrc`, `storyboard.scenes`). Never hardcode timing in render components.
- `src/components/characters/` — `Soldier.tsx`, `Mother.tsx`, `Villager.tsx`, `Comrade.tsx`, shared `Face.tsx` (locked 6-expression layer).
- `src/components/backgrounds/Backgrounds.tsx` — upgraded layered SVG fallbacks.
- `src/components/backgrounds/SceneBackground.tsx` — hybrid wrapper: raster override `public/backgrounds/{name}.png` else SVG fallback.
- `src/components/Camera.tsx` — virtual camera (`interpolate`/`spring`), push-in / pull-out / pan / shake.
- `src/components/CharacterRenderer.tsx` — maps actor data to rigs, lip-sync jaw cycle, breathing, props.
- `src/components/SceneRenderer.tsx` — background + door props + actors + PostProcess + bubble + subtitles.
    - `src/components/PostProcess.tsx` — mood tint + vignette + grain.
- `src/components/Subtitles.tsx`, `src/components/SpeechBubble.tsx`.
- `src/Root.tsx` — dual compositions `MainVideo` + `CharacterSheet`. `src/MainVideo.tsx` — `Series` of scenes synced to `public/audio.mp3`. `src/CharacterSheet.tsx` — diagnostic rig grid.
- Assets: `public/audio.mp3`. Optional painted BGs: `public/backgrounds/{name}.png`.
- Output: `out/checks/*.png` stills, `out/video.mp4` / `out/video_v2.mp4`.

Commands (this workspace, `package.json` + Remotion CLI 4.0.400):

```bash
npm run lint          # tsc --noEmit
    npm run studio        # remotion studio (live timeline preview)
npm run render        # remotion render MainVideo out/video.mp4 --overwrite
npm run render-sheet  # remotion render CharacterSheet out/sheet.mp4 --overwrite
npx remotion still CharacterSheet out/checks/character_sheet.png --frame=1 --browser-executable="C:\Program Files\Google\Chrome\Application\chrome.exe"
npx remotion still MainVideo out/checks/check_<sec>s.png --frame=<sec*30> --browser-executable="C:\Program Files\Google\Chrome\Application\chrome.exe"
npx remotion render MainVideo out/video.mp4 --browser-executable="C:\Program Files\Google\Chrome\Application\chrome.exe" --overwrite
```

> Rendering rule: if Remotion reports `No browser found for rendering frames`, always pass `--browser-executable="<path to system Chrome>"`. Never switch to headless screenshots or PIL raster rendering to work around it.

    ---

## SECTION 1: CORE ARCHITECTURE & WORKFLOW

1. **Never use raw pixel drawing (Python Pillow/PIL, NumPy polygons) for character animation.** It lacks hierarchical joints, produces aliased edges, and has no live timeline preview. Use Remotion + React + SVG only. PIL is allowed only for offline analysis thumbnails, never for final frames.
2. **Strict separation of concerns — no exceptions:**
   - `src/types/storyboard.ts`: all contracts — `Expression` (6 values), `Pose` (`stand | walk | kneel | sit | lie | lie_in_bed`), `View` (`front | threeQuarterLeft | threeQuarterRight | back`), outfits (`soldier | civilian | elder_civilian`, `ao_ba_ba | ill`, `non_la | elder_beard`), `ArmAction` (`idle | knock_door | hug | hold_hand | point | carry_plow`), `pointDir` (`left | right`), `BgKind`, `CameraMove`, `ActorPlacement` (`who, x, groundY, scale, view, pose, expression, outfit, arm, pointDir, talk {from,to}`), `Scene` (`id, start, duration, bg, mood, actors, camera, subtitle, bubble?`), `Storyboard`, `TOTAL_DURATION`.
   - `src/data/storyboard.ts`: the ONLY place with `start/duration/subtitle/bubble/camera/actors`. Rendering components must read everything from props; zero hardcoded frame numbers or `if (scene.id === ...)` inside rigs.
   - `src/components/characters/`: modular SVG puppets built from nested `<g transform="translate(...) rotate(...)">` joints rotating at shoulders/hips. Never compute limb endpoints with trigonometry in JS — let SVG transforms do it.
   - `src/components/backgrounds/SceneBackground.tsx`: hybrid wrapper. Default = upgraded layered SVG. If `public/backgrounds/{name}.png` exists and `useRaster` is set, render `<Img src={staticFile(...)}>` with `filter: blur(2px)` + `scale(1.2)` + `transformOrigin 50% 50%`. Never change scene code to swap backgrounds — just drop in the PNG.
   - **NO SILENT FALLBACK (hard rule):** the wrapper MUST NOT silently substitute another background when the requested `bg` key is missing/unmapped. Throw a loud, actionable error (missing key name + expected asset path). A missing background is a build bug to fix, never a rendering shortcut.
       - `src/components/Camera.tsx`: virtual camera with `interpolate()` for push-in/pull-out/pan and damped sine shake. Every scene gets a camera move. Never leave a scene static.
   - `src/components/PostProcess.tsx`: subtle `warm`/`cool`/`night` tint + radial vignette (`transparent 55% → rgba(0,0,0,0.42)`) + ~300-dot film grain at `opacity 0.05`.
   - `src/components/Subtitles.tsx` + `src/components/SpeechBubble.tsx`: see Section 6.
3. **Mandatory dual compositions in `src/Root.tsx`:**
   - `CharacterSheet` (150 frames, 1080x1920): diagnostic grid rendering EVERY rig — all outfits × poses (`stand, walk, kneel, sit, lie, lie_in_bed`) × all 6 expressions — with 1.2s per card minimum. Must visually verify before any full render.
   - `MainVideo` (`durationInFrames = Math.ceil((audioDuration + 1.5) * fps)`, where `audioDuration` is MEASURED via `ffprobe`/`getAudioDurationInSeconds` — see rule 5; `round(TOTAL_DURATION(storyboard) * 30)` is only a rough cross-check, never the source of truth): full audio-synced video driven by `<Series>` + `<Audio src={staticFile(audioSrc)}>`.
4. **Workflow order (do not skip):** transcript/SRT audit → types update → storyboard data → rig/background edits → `tsc` → CharacterSheet still → diagnostic stills → full render.
5. **Audio is the clock — and the clock is MEASURED, never assumed.** Total duration must equal the narration audio duration exactly. Sum of scene durations must match. Never stretch/compress audio to fit visuals — cut visuals to fit audio.
   - **NEVER hardcode `durationInFrames` arbitrarily.** A guessed value (e.g. 59s for a 44s voiceover) leaves a silent, frozen tail of black frames at the end of the video — this is a hard fail.
   - **Always measure the exact narration audio duration** before writing the timeline:
     - `ffprobe -v error -show_entries format=duration -of csv=p=0 public/audio.mp3` (or `ffprobe ... public/audio.mp3 | findstr duration`), or
     - `getAudioDurationInSeconds()` from `remotion/media-utils` (preferred inside the Remotion runtime), or
     - `ffprobe` on the per-scene voice clips when the story is stitched from sentence-level TTS files.
   - **Compute the final duration as:** `durationInFrames = Math.ceil((audioDuration + 1.5) * fps)` — the video must end cleanly **1–1.5 seconds after the final spoken word**, so the last breath lands on a finished frame instead of being cut mid-syllable. Use `Math.ceil` (never `floor`/`round`) so the tail is never short.
   - Re-measure after ANY re-render of the TTS audio (ElevenLabs voice settings change length). A stale hardcoded duration is the #1 cause of desync.
   - Sanity check: rendered `out/video.mp4` duration MUST land within `audioDuration + 1.0s … audioDuration + 1.6s`. Any gap outside that band = wrong duration constant.
6. **ZERO CROSS-STORY ASSET CONTAMINATION — NO SILENT ASSET FALLBACKS (HARD RULE):**
   - `src/components/backgrounds/SceneBackground.tsx` MUST NEVER silently fall back to a background from a previous story when a requested `bg` key is missing or unmapped. Concretely forbidden: a bánh mì / student story rendering the repair-shop `"SỬA XE"` signboard, a cemetery, or a village courtyard because the key was misspelled or the PNG was never produced.
   - **Fail loud instead:** if a scene references a background that has no registered mapping and no asset on disk, THROW an actionable error (e.g. `throw new Error('Missing background asset for bg key "xyz" — expected public/backgrounds/xyz.png')`). A loud render failure is always preferable to a video that silently ships another story's set.
   - Background keys must be typed as a closed union (`BgKind`) so an unmapped key is a **compile-time** error, not a runtime surprise. Adding a new background = adding the key to the union + registering the asset + shipping the PNG, all in the same change.
   - **Every new script MUST generate its own story-specific assets:**
     - backgrounds in `public/backgrounds/` (named for the story, never generic/reused names like `village_road`),
     - dedicated **hero props** — the central symbolic object of the story (bread/banh mì, motorbike, gravestones, desk, tools, CV, vehicle) — visibly rendered and interacted with on screen,
     - distinct **character outfits** per story, and especially across time skips (student → job seeker, homeless → CEO, soldier → civilian): a time jump MUST visibly change wardrobe and setting, not just a caption.
   - Cross-check before render: list every `bg` key, every hero prop, and every outfit in the storyboard and confirm none belongs to an unrelated story.

---
    
## SECTION 2: VISUAL STYLE & SVG CHARACTER DESIGN RULES

1. **Aesthetic lock:** clean 2D hand-drawn vector stick-figure. All strokes: `stroke="#111111"`, `strokeLinecap="round"`, `strokeLinejoin="round"`, medium-thick (4–6px at rig scale). No photorealism, no gradients on bodies, no drop shadows on characters.
2. **Proportions (strict):**
   - Head: perfect circle, warm-white fill `#F6F3EC`, radius ~56–62 (Soldier 62, Mother 58, Villager 56). Generous negative space; features compact, centered slightly lower-mid face (eyes at `y=+2`, mouth at `y=+24` relative to head center).
   - Torso: slender vertical capsule/ovoid (`rect` with full `rx`), NARROWER than head diameter (width ~76–84 vs head ~112–124).
   - Head-torso joint: chin MUST touch or slightly overlap torso top. NEVER leave a floating neck gap.
   - Arms: thin solid black stick lines from shoulder joints (`translate(±38..42, -14..-18)`), ending in small black circular hands (`r=8–9`) resting at torso-bottom height. NO bulky sleeves, NO white gloves, NO mitt shapes.
   - Legs: long thin parallel black sticks (~half total height chin→ground), ending in small dark oval shoes (`rx=11–12, ry=6`). Feet side by side, never merged into one dot.
       - Outline discipline: draw a slightly larger dark shape behind every fill (head `r+5`, torso `+5px`) so no fill edge ever shows without outline.
3. **Facial details & clothing discipline:**
   - Hair lock: ONE small neat curved sliver (`strokeWidth 5–6`) tucked INSIDE the upper-left head contour just below the hat/top edge (e.g. `M -52 -18 Q -44 -34 -28 -38`). NEVER a floating pill/blob crossing the hat brim or head outline. `elder_civilian` aging lock MUST be high-contrast gray `#7A828A` fill with subtle dark edge (legible on mobile); all others near-black `#1c1410`.
   - Hats (pith helmet / mũ cối): flat horizontal brim ellipse directly across head top + small top button + crisp centered badge (red circle + yellow star). NEVER draw an extra dark curved crescent/bowl hanging over the forehead. Rear rim band appears ONLY in `back` view.
   - Scars: stitch scar sits on OPEN cheek space between face edge and eye, angling toward the mouth, with 3–4 perpendicular stitch ticks. NEVER overlap the eye, NEVER attach random black dots. Scar color `#9E342A`.
   - Uniform details: V-collar = clean ink outline strokes (two lines meeting at chest). NEVER a dark filled triangle (reads as scarf). Pockets = hollow rounded rectangles with outline only. Buttons slightly off-center line. Straps = clean vertical lines (`OLIVE_DK #46543A`, width 9–10).
   - Khăn/mấn (Mother bun): concentric ellipses on top-back of head, light fill `#e8e8ec` with dark outline. No loose strands on serious scenes.
   - No blush: NEVER add pink blush circles or horizontal shadow bars across eyes on sad/solemn characters.
   - Side-character style lock: ALL characters (villagers, antagonists, newcomers) MUST use the same minimalist dot-eye + single-stroke mouth system from Section 3. Strictly forbid off-model cartoon expressions (white-toothed smirks, grinning mouths, oversized pupils).
4. **View angles (strict):**
       - Allowed: `front`, `threeQuarterLeft`, `threeQuarterRight`. threeQuarter = keep BOTH oval eyes + full mouth + scar, shift ONLY the facial feature `<g>` by `±12px` toward facing side (`-12` left, `+12` right) plus `±4px` head shift. Helmet badge shifts `±6px` (half).
   - FORBIDDEN: 90-degree `side` profiles with a single eye line (loses an eye, misaligns scar/collar). Legacy `side`/`back` code must be migrated: `side` → nearest threeQuarter; `back` reserved ONLY for walking-away shots (no face drawn).
   - Talking: jaw cycle handled in `CharacterRenderer` (3.5Hz `sin` toggle of `Face talking`), never by swapping views.

---

## SECTION 3: LOCKED 6-EXPRESSION SYSTEM

`src/components/characters/Face.tsx` is the single source of truth. When switching expressions, LOCK base coordinates of head, hair, hat, scar, torso, limbs — swap ONLY eyes / eyebrows / mouth / tears. Eye line `y=+2`, mouth `y=+24`, eye offset `ex=19`.

    - `neutral`: two small vertical black ovals (`rx=5, ry=8`), short straight flat horizontal mouth `—` (`line`, width 2). NO eyebrows. NO downturn. ⚠️ Past mistake: curved-down mouth on neutral reads as sad — forbidden.
- `sad`: same vertical oval eyes, small downturned curve `︵` (path `M -9 +4 Q 0 -4 +9 +4`). NO eyebrows, NO tears.
- `cry`: same oval eyes + bright light-blue teardrops (`#8ecae6`, `rx=4, ry=6`) starting DIRECTLY from bottom edge of each eye (`cy = eyeY+12`) + downturned mouth. ⚠️ Past mistake: teardrops floating detached mid-cheek — tears must touch eye bottoms.
- `happy`: upward-curved happy eyes `^ ^` (two stroked arcs) + small upward smile `︶` (`M -10 -2 Q 0 +10 +10 -2`). Used for reunion, dinner, forgiveness, closing. Final scene MUST be `happy` on both leads, never stuck `sad`.
- `surprised`: slightly enlarged ovals (`rx=6, ry=10`) + small open circle mouth `o` (`ellipse rx=5, ry=6`).
- `angry`: inward-slanted eyebrows `\ /` (`strokeWidth 4`, from outer-top to inner-bottom) directly above vertical oval eyes + tight flat `—` mouth. ⚠️ Past mistake: angry without eyebrows reads as neutral — eyebrows mandatory.
- Talking overlay (any expression): open dark mouth (`ellipse rx=7, ry=9, #3c1414` + inner `#783232`), toggled at 3.5Hz while `localTime` is inside actor `talk {from,to}` window.

---

   ## SECTION 4: RIGGING, POSES, CONTINUITY & STAGING RULES

1. **Grounding & scale lock:**
   - Every standing/walking/kneeling rig anchors feet to `actor.groundY` via `CharacterRenderer` box math (`top = groundY - boxH + 20*scale`). Keep `groundY` high (~1420–1480 on the 1920 canvas) so subtitles in the `top: 86%–88%` band (Section 6) sit over legs/floor, never chests/faces.
   - Lock relative scales in ONE shared config (e.g. `CHARACTER_SCALES`: Soldier `1.5`, Mother `1.25` = 0.83×) and reuse it across every scene. NEVER randomly shrink/grow a character between adjacent scenes (past bug: Mother shrinking at ~00:21). Verify in stills.
   - Kneel: apply `kneelDrop=60` so bent knees rest ON `groundY` (same floor plane as standing feet), two distinct feet tucked behind, torso leaning slightly forward for hand-holding. Never float kneeling body at standing height.
   - Full-body framing: set `groundY` to ~84%–88% of frame height (~1610–1690 on the 1920 canvas for wide shots; 1420–1480 for medium shots) so signature long thin stick legs stay fully visible. NEVER push legs off the bottom edge — that forces the bottom subtitle band (`top: 86%–88%`, Section 6) to slice across stomachs/chests.
2. **Explicit continuity & aging:**
   - Drive clothing/age ONLY via `outfit` states: `soldier` (olive `#6B7745` + helmet) → `civilian` (beige `#d9cdb8`, no helmet) → `elder_civilian` (beige + silver-gray `#B8BDC2` hair lock, applied after ~20-year jump ~00:24 onward). Mother `ao_ba_ba` → `ill` (muted `#b9a68e`) on deathbed. Never toggle hats/outfits inside one scene.
3. **Pose & action anti-bug checklist (enforce every still):**
      - `idle`: subtle breathing bob only (`sin(globalFrame*0.12)*1.5`), arms hang at sides with swing `0`. No elbow bend.
   - `walk`: pendulum `Math.sin(walkPhase)*14` on legs/arms (opposite phase L/R) + gentle bounce. Arms stay alongside torso. NEVER fold elbows inward into triangles or clump black hands on belly.
   - `kneel`: hips/torso/head lowered (`kneelDrop`), two feet visible tucked behind. Used for confession/forgiveness beside bed and war flashback cradling.
   - `sit`: `kneelDrop=90`, thighs horizontal forward, feet forward. Used for dinner/repair scenes.
   - `hug`: characters placed directly adjacent/overlapping in X (gap ≤ ~140px at scale 1.5, e.g. `x=470` + `x=610`), BOTH arms angled together toward partner (`±72°` same sign via `pointDir`, tips at `0`) reaching horizontally *around* the partner's torso/back (render back-arm behind partner, front-arm layered over partner). NEVER mirror arms into an `X` over own chest while standing apart — that was the recurring hug bug (fixed by unifying both arm angles to one `hugAngle` sign). Always verify *which* character cries per narration (e.g. Mother cries in reunion hug → tears on Mother, not only on Soldier).
   - `point`: BOTH arms swing horizontally toward `pointDir` (`angle ±85°`, tip offset `±18–26px`). Villagers on the left use `pointDir: 'right'`, on the right use `pointDir: 'left'` — BOTH point inward at center Soldier. Never point off-screen.
   - `knock_door`: arm raised (`-75°`). ALWAYS render a wooden door/doorframe SVG with its edge DIRECTLY at the knocking fist's coordinates (`SceneRenderer` draws door at `translate(560 830)` when any actor has `arm: 'knock_door'`). Never knock on empty air, never put the door on the opposite side of the frame behind another character.
   - `hold_hand`: arm extended `25–30°` toward partner (deathbed, closing). Position the kneeling/seated character close enough in X AND Y so both characters' hands physically meet/overlap on screen — never leave a visible gap between reaching hands. Pair with `kneel` or adjacent standing.
   - `idle` / `happy` / standing: arms hang naturally at torso sides. NEVER fold inner arms backward onto the stomach (creates an awkward black clump on the belly).
   - `carry_plow`: both arms `-18°` + `CharacterRenderer` draws hand hoe/plow prop (wood shaft + steel blade) at hand position. Farming scenes must show it.
      - `lie` (Comrade flashback) / `cradle_fallen`: horizontal body on ground — head ROTATED 45°–60° onto pillow or resting against the kneeling cradler's shoulder/arm (NEVER an upright 90° head detached from a horizontal body), neck/chin seamlessly connected into collar or blanket edge (zero floating gap), arms placed horizontally along the blanket or reaching naturally toward the interacting character (NEVER a vertical antenna arm). Never reuse standing rig lying down.
   - `lie_in_bed` ORGANIC BLUEPRINT v2 (Mother deathbed — `Mother.tsx`): body horizontal → head is a PERFECT `<circle r={58}>` (`#F6F3EC`, `#111` outline) inside ONE `<g transform="translate(headX,headY) rotate(32)">` (tilt 30–35°, face looks left toward kneeling Soldier). NEVER `<ellipse rx≠ry>`, NEVER non-uniform `scale()` on head. Silver-gray hair band `#C8CDD2` hugs upper-right head arc; rounded bun tucked between head-back and pillow (zero gap). Face features rotate with head; `happy` = curved closed eyes + soft smile + thin elderly creases. Pillow on RIGHT of mattress: plump Bezier `<path>` (`#D8D6D0` + lower shadow fold) directly under head-back. Neck/shoulder bridge from head lower-left edge into blanket opening (no box line across chin). Maroon blanket `#8A3338` = ONE continuous Bezier `<path>` (chest/neck right → torso mound → flows LEFT) + 5–7 curved quilt lines `#662226` clipped via `<clipPath>`, NEVER stiff flat rects. Arms = thin `#111` quadratic-Bezier `<path>` curves resting ON blanket, reaching left (further on `hold_hand`). STRICT 8-step Z-index: 1 mattress/frame → 2 pillow → 3 back bun → 4 neck → 5 blanket+quilt → 6 arms → 7 rotated head → 8 Soldier foreground. Bed grounded furniture (Section 5); wide viewBox (`-210 -180 420 340`) + `+110*scale`. Mother stays visible ENTIRE deathbed sequence (past vanish bug at "Sao mẹ vẫn nhận con?").
4. **Staging positions:** speaker/listeners separated in X with clear facing (threeQuarter toward each other). Bubbles anchored to speaker head (Section 6). Never stack two heads at same X.

---

## SECTION 5: BACKGROUNDS, PROPS, CAMERA & PACING

1. **Clean backgrounds only — prefer painted, reserve SVG for actors/props/VFX.** NEVER use blurred screenshots cropped from reference videos — they leave ghostly silhouette artifacts behind new characters. Default production recommendation: clean, character-free 2D painted/illustrated backgrounds (`public/backgrounds/{name}.png` via Remotion `<Img>`, `filter: blur(2px–3px)`, ≥20% overscan) over crude geometric SVG primitives (which produce cylinder-like hills, paper-cutout explosions, flat geometric villages). Keep the layered SVG in `Backgrounds.tsx` as fallback. Reserve SVG primarily for animated characters, interactive foreground props (doors, tables, blankets, tools), VFX particles, and UI overlays. Every `BgKind` (`courtyard, village_gate, village_road, bombing, cemetery, rice_field, house_repair, dinner_interior, night_bedroom, war_night`) keeps a procedural layered-SVG fallback: far layer `filter: blur(2–3px)` for depth, crisp mid/near layers. `war_night` = dark navy + moon glow + drifting embers + smoke (separate kind from `bombing` daylight blast).
   - **Story-specific assets are MANDATORY (zero cross-story reuse).** Every new script ships its OWN backgrounds, hero props, and outfits:
     - Backgrounds: story-named files in `public/backgrounds/` (e.g. `rainy_alley_shelter`, `corp_lobby_exterior`, `ceo_office_interior`). NEVER reuse another story's set (repair-shop `"SỬA XE"`, cemetery, village courtyard) just because the key happens to resolve.
     - Hero props: the central symbolic object of THIS story (bread/banh mì, motorbike, gravestones, desk, CV, tools, vehicle) must exist as a dedicated component and be visibly held / interacted with on screen.
     - Outfits: distinct wardrobe per story and per time skip (student → job seeker, homeless → CEO). A time skip MUST visibly transform the character's clothing and the setting — not just a caption.
   - **Missing/unmapped background = LOUD FAILURE.** `SceneBackground.tsx` MUST throw an actionable error (missing key + expected asset path) instead of rendering another story's background. Keys live in the closed `BgKind` union so an unmapped key fails at compile time.
2. **Mandatory overscan — zero black edge bars:**
      - `Camera.tsx`: permanent `OVERSCAN=1.2` (`finalScale = max(1.2, 1.2*moveScale)`), `transformOrigin: 50% 50%`, clamp `x` to `±108` and `y` to `±192` (the 10%/20% margins). Pan/shake offsets are clamped BEFORE transform. `MainVideo` root has black `#000` letterbox behind.
   - `Backgrounds.tsx`: wrap ALL kinds in `<Overscan>` (`translate(540 960) scale(1.2) translate(-540 -960)`), sky rect bleeds `-200px` past viewBox (`rect x=-200 y=-200 w=1480 h=2320`) so blur edges never expose transparency. Base `<svg>` gets `background: #000`.
   - Verification: sample edge pixels of every pan/shake still (left `x=3`, right `x=w-4`, top `y=3`) — all must be scene colors, never `(0,0,0)`. Past failures at 00:01, 00:18–00:21, 00:26, 00:43–00:50 were fixed by this.
3. **Props obey gravity & scale + 3-layer Z-index:**
   - Render every scene in 3 explicit layers: `background` → `characters` → `foregroundProps`. Foreground furniture characters sit behind or lie under (dining tables, rice bowls, bed rails, blankets, low fences) MUST render in `foregroundProps` ABOVE characters — never behind them where bodies overlap and hide bowls/tables.
   - Every hand-held prop needs an immediately readable silhouette: T-shaped hammer head + wooden handle, curved hoe blade + long handle. NEVER ambiguous plain gray rectangles.
   - Dining: table rect at waist/chest height IN FRONT of seated characters (`y≈1400`, height 110), bowls ON the table (`y≈1390`), chopsticks + steam wisps. Tabletop below characters' chests. NEVER float table/bowls above heads (past bug). Hanging lamp: cord from top + bulb + soft `radialGradient` glow (`#ffe9a8 → #ffca6a → transparent`, radius ~330). NEVER flat solid yellow circle.
   - Farming (`rice_field`): 8 tilled rows with seedling ticks + hand hoe in `CharacterRenderer` when `arm: 'carry_plow'`.
   - Repair (`house_repair` kind): ladder (two rails + 4 rungs, rotated 12°), stacked roof planks, hammer (handle + head) — all resting on ground plane.
   - Bombing: layered — white impact flash ellipse + jagged polygonal blast core (orange `#e8451a`/`#ff7a2a` + yellow `#ffd54a` inner) + 5 overlapping billowing smoke ellipses per column (dark `#3a3a3e` + lighter `#5a5a60`, `blur(4px)`) + 8 rising ember circles animated by `frame`. NEVER simple floating orange/yellow ovals.
      - Deathbed (`night_bedroom`): wooden bed GROUNDED in lower-mid perspective — shadow ellipse, 4 legs to floor, headboard/body/mattress rects, folded blanket at foot. Window with moonlight on wall. Bed top ~1250, floor ~1520 on 1920 canvas.
4. **Character-count discipline:** match narration exactly. Evacuation flashback ("mẹ tản cư… một mình") renders Mother ALONE at gate — zero extra walkers. Gossip renders exactly 2 villagers + Soldier. Newcomers beat renders 2–3 pole-carrying villagers on `village_road`.
5. **Pacing & camera:** break ~50s story into 15–23 beats matching EVERY narrative clause (2–3.8s each), inserting flashbacks/transitions so no static room holds >5–6s. Every scene has motion: emotional beats `push_in 1.0→1.06–1.10`, walking `pan ±30–40`, impacts `shake amount 8–14`. Add damped handheld micro-motion (`sin(frame*0.35)*3`) on non-shake scenes. Never cut 2–3s early — scene boundaries = SRT clause boundaries (e.g. gossip holds through "chiếm đất" until 15.24s "Nhưng bà ôm…" then cut to hug).
6. **Weather & VFX scoping + realism (HARD RULE):**
   - **Scope weather overlays per scene**, driven by `scene.weather` (e.g. `weather: 'rain' | 'snow' | 'embers' | 'none'`). NEVER leak outdoor rain/snow into indoor, office, shop, or shelter scenes. A rainy-street scene and the indoor office scene that follows it must not share the same rain overlay.
   - **Rain/snow particles MUST use seeded pseudo-random placement** (a deterministic `mulberry32`/hash seeded from the scene id) so re-renders are identical but particles are never in a lockstep pattern.
   - **Varied lengths, opacities, and speeds per particle**, and **continuous motion** (each particle offset by `frame * velocity`) so the overlay never looks frozen. NEVER uniform repeating parallel stripes or barcode-like clusters — that reads as a rendering bug, not weather.
   - **Realism details:** rain = varied slant + a few brighter near-camera streaks; snow = varied drift + slow fall; embers = warm glow + upward drift + fade-out. Keep the count moderate so the underlying scene stays readable.
   - **Background music is REQUIRED** alongside the narration: mix a soft, mood-matched track ~**`-20dB` under the narration** with a fade-out over the final 1.5–2s, so the video never ends on dead silence. The Vietnamese neural TTS narration must stay clear and dominant.

---

## SECTION 6: SUBTITLES, SPEECH BUBBLES & AUDIO SYNC

1. **Verbatim & sanitized script — audio-first timing, no guessing:**
   - **AUTOMATED WHISPER SUBTITLE PIPELINE (HARD RULE):** NEVER let the LLM manually summarize, paraphrase, shorten, or invent shorthand captions. Examples of FORBIDDEN captions: `"Mưa đêm vắng vẻ"`, `"CEO từng là..."` — these are inventions, not speech. Generate `subtitles.ts` **directly from Whisper word-level JSON timestamps** so that every caption is:
     - **100% verbatim** — the exact words spoken (no paraphrase, no summarizing, no ellipsis-truncation),
     - **typo-free** — Vietnamese diacritics and names double-checked against the ASR JSON and the audio,
     - **within ±100ms** of the spoken audio — each beat's start/end comes from the word timestamps, not from a human guess.
   - Pipeline: run Whisper with word-level timestamps on the final narration audio (`scripts/transcribe.cjs` → `out/stt_<slug>.json`) → group consecutive words into 1-line beats of 3–6 words, never splitting a Vietnamese multi-syllable word (`scripts/build-subtitles.cjs`) → emit `src/data/subtitles.ts` as a typed array of `{start, end, text}` → the storyboard consumes those exact beats. The subtitle file is a BUILD ARTIFACT, not hand-typed prose. **NEVER hand-edit `subtitles.ts`; regenerate it.**
   - Scene transitions and `SpeechBubble` start frames MUST be anchored to the exact audio timestamp of their triggering phrase (zero 1–2s lag, zero premature cuts). Past gaps/desyncs (gossip 00:11–00:13, confession 00:28–00:32, hug cutting in during "kẻ mạo danh") were fixed exactly this way.
      - Transcribe from `public/audio.mp3` + `dataset_vinnobrain/metadata/*.srt`; strip ALL ASR artifacts (`>>`, `[âm nhạc]`, broken symbols, duplicated lines). Double-check numbers/names/diacritics against audio: `10 năm` (never `1 năm`), `Con không phải` (never `Còn`), `Tư`, `tản cư`, `mạo danh`. Display the COMPLETE narration — never summarize into shorthand, never leave empty subtitle gaps while voice speaks (fixed by splitting into `s06-gossip/s06b-gossip2` and `s13-confess/s13b-flashback` beats with continuous coverage).
   - Reference verbatim script (this project): "10 năm sau chiến tranh, một người lính gõ cửa và gọi bà là mẹ. Ngôi làng đã bị bom san phẳng, người cũ chết gần hết, người mới từ khắp nơi đổ về. Gương mặt anh đầy sẹo, giọng khàn đặc. Cả làng xì xào: thằng Tư nhà bà mất tích từ lâu rồi, người này chắc là kẻ mạo danh đến để chiếm đất. Nhưng bà ôm chầm lấy anh khóc nức nở: Con tôi về rồi! Họ sống với nhau 20 năm. Anh cày ruộng, sửa nhà, chăm bà từng bữa cơm. Đêm bà hấp hối, anh quỳ bên giường run run thú nhận: Mẹ ơi, con không phải anh Tư. Con với anh ấy cùng đơn vị, anh ấy chết trong vòng tay con. Con mồ côi, không có nơi nào để về. Bà mỉm cười nắm lấy tay anh: Mẹ biết. Vậy sao mẹ vẫn nhận con? Bà thì thầm câu cuối cùng: Vì mẹ của thằng Tư đã chết trong trận bom năm ấy. Mẹ chỉ là người tản cư đi ngang qua, thấy căn nhà trống thì ở lại. Hai kẻ mạo danh nhận nhau là mẹ con suốt 20 năm."
2. **Subtitle layout & styling (`Subtitles.tsx`):**
   - STRICTLY 1 line per beat, 3–6 words max. Dynamic font size (`>20 chars → 42px, >14 → 48px, else 56px`) with `whiteSpace: nowrap`, `overflow: hidden` so long beats never wrap to 2 lines. NEVER multi-line yellow blocks mid-screen.
   - Font: LOCAL Vietnamese font via `src/fonts/fonts.css` (`@font-face 'BeVietnamProLocal'` — full-Unicode Be Vietnam Pro Bold/ExtraBold TTFs, imported once in `src/index.ts`). `fontFamily: 'BeVietnamProLocal', 'Be Vietnam Pro', Montserrat, sans-serif`, weight 700/800, fill `#FFFFFF`. Outline = layered `textShadow` (`-2px -2px 0 #000, 2px -2px 0 #000, -2px 2px 0 #000, 2px 2px 0 #000, 0 4px 0 #000, 0 0 18px rgba(0,0,0,0.8)`) — NEVER `WebkitTextStroke`, it distorts stacked Vietnamese diacritics (`ộ`, `ố` render as broken boxes). Rule applies to BOTH `Subtitles.tsx` and `SpeechBubble.tsx`. Past failure 24/11/2026: fontsource vietnamese-700/800 subset TTFs missed stacked-diacritic glyphs → switched to full-Unicode TTFs from google/fonts.
   - Position: YouTube Shorts safe zone — bottom 20% (y > 1536/1920) is RESERVED for title/desc overlay. NEVER place characters, shoes, subtitles, bubbles, or hero props there. Lock `groundY` so feet stay above the overlay; the bottom subtitle band itself is defined by the face-safe contract below.
   - **FACE-SAFE SUBTITLE ZONE (strict non-overlap layout contract):**
     - Bottom subtitles are LOCKED at **`top: 86%–88%`** of the 1920 canvas (≈1650–1690), i.e. `bottom: 11–13%` in `Subtitles.tsx` (the older `bottom: 22%` placement sat too high and is superseded). Keep the band consistent across every scene and every story.
     - **Characters MUST be framed so heads and torsos NEVER drop into the bottom 20% subtitle band.** When a character stands near the bottom of frame, raise `groundY` (or tighten the camera) so the chin, neck, and torso stay ABOVE `y ≈ 1536`.
     - **Subtitles must NEVER cover a mouth, chin, or face.** If a character's head would land in the subtitle band, the fix is staging/camera (raise `groundY`, change `scale`, push the actor up), NOT moving the subtitles.
     - Verify on every diagnostic still: subtitle pixels must overlap floor, legs, or empty background only.
   - Sync: `Series.Sequence durationInFrames = round(duration*30)`; scene `start/duration` mirrors SRT clause times; `talk {from,to}` windows drive lip-sync inside scenes. Verify no subtitle at wrong clause (past desync: hug scene cutting in during "kẻ mạo danh" — fixed by holding gossip until 15.24s).
3. **Speech bubbles (`SpeechBubble.tsx`):**
   - Cream-white (`#FFFDF4`) rounded rect (`radius 36`, `border 5px #111`, `padding 18px 34px`, font 44 weight 800) + directional tail (rotated square) + FAST snappy `spring()` pop-in settled within ~6–8 frames (short dialogue bubbles must never stay tiny/unreadable during their first second).
   - If bubble text duplicates the subtitle (same spoken clause), DELETE the bubble — subtitle only. Past failure 24/11/2026 (s09-debt 0:25): bubble "Người nợ tôi một mạng sống." duplicated subtitle "Người nợ một mạng sống" → bubble removed from storyboard.
      - Anchor: standing `headX = x`, `headY = groundY - 320*s - 95*s`; `lie_in_bed` organic rig `headX = x + 70*s`, `headY = groundY - 32*s` (rotated circle head local (70,18)); bubble `top = headY - 170` (clamped ≥140), `left` clamped 40–640, tail centered under head. NEVER float near ceiling/window — always recompute from speaker `ActorPlacement` each scene.

---

## SECTION 7: MANDATORY QA & VERIFICATION CHECKLIST

Execute in order. Do NOT declare any video task done until all pass.

1. **Typecheck:** `npx tsc --noEmit` → zero errors. (Common failures: `faceShift` used before declaration in early-return `lie` branch — declare `faceShiftEarly` first; unused `pointDir`/`isThreeQ` — add `void` guards; `to::` typos in storyboard data.)
2. **CharacterSheet:** `npx remotion still CharacterSheet out/checks/character_sheet.png --frame=1` (add `--browser-executable` if needed). Confirm: head/torso join (no neck gap), hair lock inside contour, helmet brim flat + badge centered, scar on cheek (not eye), V-collar outline only, arms hang at sides, all 6 expressions correct per Section 3, `lie_in_bed` shows pillow + blanket + hand, `elder_civilian` hair `#B8BDC2`.
   3. **Diagnostic stills:** `npx remotion still MainVideo out/checks/check_<sec>s.png --frame=<sec*30>` at EVERY key timestamp — at minimum: door knock + no black bar (00:01), bomb VFX (00:05), gossip both-point-inward + subs present (00:11), hug + synced sub (00:14), newcomers (00:08), lowered dinner table + lamp (00:23), grounded bed + Mother under blanket + kneeling Soldier (00:27), war flashback cradle (00:30), Mother still visible + anchored bubble (00:35), Mother alone at gate (00:40), both happy + no black bar (00:46). Save under `out/checks/`.
4. **Inspect every still against the anti-bug checklist:**
   - [ ] Zero black edge bars (sample edge pixels ≠ black).
   - [ ] Subtitles: 1 line, 3–6 words, typo-free Vietnamese, synced to the audio clause it belongs to.
   - [ ] No subtitle gaps during narration; no scene cut 2–3s early.
   - [ ] Bubbles anchored to correct speaker's head with tail pointing at them.
   - [ ] Lying/cradling heads tilted 45°–60° and connected cleanly to necks/blankets (no 90° detached upright heads, no vertical antenna arms).
   - [ ] Hug = open embrace around partner's back, no X-cross; correct character shows tears per narration; `hold_hand` hands physically meet/overlap; `knock_door` door edge at the fist (not across the frame); `idle`/`happy` arms never folded into a belly clump.
   - [ ] Foreground props (tables, bowls, blankets, bed rails) render ABOVE characters (correct 3-layer Z-index); hand props have readable silhouettes (T-hammer, curved hoe).
   - [ ] Stick legs fully visible in frame; bottom subtitles sit over lower legs/floor — never slicing stomachs/chests.
      - [ ] Zero off-model expressions (no white-toothed smirks); consistent height ratios via shared scale config; aging hair high-contrast (`#7A828A` fill + dark edge).
   - [ ] Subtitles 100% verbatim from Whisper word-level JSON timestamps — zero skipped clauses, zero early/late cuts, ±100ms sync, zero paraphrased/invented shorthand captions; scene transitions anchored to triggering phrase timestamps.
   - [ ] Props grounded & scaled (table at waist, lamp glow radial, hoe/hammer present, bomb = layered smoke + embers).
   - [ ] Scale lock (Mother 0.83× Soldier), aging applied (`elder_civilian` silver hair post-jump), final expressions `happy/happy`.
   - [ ] Character count matches narration (alone = alone).
   - [ ] **Total video duration equals `audioDuration + 1–1.5s`** (zero silent frozen tail). Re-measure with `ffprobe` on the rendered file and compare against `Math.ceil((audioDuration + 1.5) * fps)`.
   - [ ] **Zero recycled backgrounds/signboards/props from previous unrelated stories** — no repair-shop `"SỬA XE"`, cemetery, or village courtyard art in an unrelated story; every `bg` key resolves to this story's own asset, and a missing background throws instead of silently substituting another.
   - [ ] **Time-skip scenes visually transform character outfits and settings** clearly (student → job seeker, homeless → CEO) — wardrobe and background change, not just the caption.
   - [ ] **Hero story props (bread, CV, tools, vehicles, gravestones, desk) are visibly held/interacted with on screen**, not merely implied by the narration.
   - [ ] **Subtitles never overlap any character's face, chin, or neck** and match the exact spoken audio word-for-word; bottom subtitle band stays within `top: 86%–88%` and characters stay above it.
   - [ ] **Weather effects only appear in outdoor scenes where logically appropriate** — no rain/snow leaking into indoor, office, or shelter scenes; particles are seeded-random with varied lengths/opacities and continuous motion (no parallel barcode stripes).
   - [ ] Background music mixed ~`-20dB` under the narration with a fade-out; narration stays clear and dominant.
5. **Final render only after all checks pass:** `npx remotion render MainVideo out/video.mp4 --overwrite` (add `--browser-executable` if needed). Verify the rendered duration with `ffprobe -v error -show_entries format=duration -of csv=p=0 out/video.mp4` — it MUST be `audioDuration + 1.0s … + 1.6s` (never a hardcoded guess, never a silent frozen tail) and file size sane (tens of MB). Summarize all modified files.
6. **Git + skill update after EVERY render (mandatory since 24/11/2026):** repo initialized with `git init` (`.env` stays untracked via `.gitignore`). After each render: `git add -A` + commit. Then append any new lesson learned to this SKILL.md (font, rig, timing, voice) so the next video inherits it.

## CRITICAL ARCHITECTURE FIXES 25/11/2026 (banh-mi-trong-mua v2 — GUI Subtitle Loop + Prop Duplication)

### GLOBAL SUBTITLES ARCHITECTURE FIX (banh-mi v2 — 25/11/2026)
- **HARDENED RULE (Section 6 enforcement):** `<Subtitles />` component MUST mount at the **root `<AbsoluteFill>` OUTSIDE `<Series>`** in `MainVideo.tsx`, never inside `<Series.Sequence>` / `SceneRenderer.tsx`.
  - **ROOT CAUSE:** When `<Subtitles />` lived inside `SceneRenderer` (called once per scene within a `<Series.Sequence>`), the `useCurrentFrame()` hook returned a **per-scene local frame** that reset to `0` at every scene cut. This caused subtitle loops: first subtitle (`"Đêm mưa bão năm ấy,`) would repeat at every scene boundary (00:03, 00:07, 00:10, 00:12, 00:14, 00:19, 00:22, 00:26, 00:29, 00:33, 00:38, 00:44) because `frame < subtitle.startFrame + subtitle.durationFrames` was always true on the reset frame.
  - **FIX:** Move `<Subtitles />` to the top-level `<AbsoluteFill>` OUTSIDE `<Series>`. Now `useCurrentFrame()` returns the **true global composition frame** (0 to `TOTAL_DURATION`), so each subtitle plays once at its correct global timestamp.
  - **Implementation:** `MainVideo.tsx` lines 24–50: removed Subtitles import from `SceneRenderer.tsx`, added import + render at root level (after `</Series>`). Updated comment to document the fix.
  - **Verification:** Render diagnostic stills at scene boundaries (00:03, 00:07, 00:10, etc.) and confirm subtitle text changes smoothly per audio clause (NOT looping).

### SINGLE-SOURCE HAND-PROP ANCHORING (banh-mi v2 — 25/11/2026)
- **HARDENED RULE (Section 4 enforcement):** Hand-held props (`BanhMi`, `CVFolder`, tools) must render in **ONLY ONE layer** anchored strictly to the character's `(handX, handY)` joint coordinates — never duplicated across **character rig layer + scene layer**.
  - **ROOT CAUSE:** `Protagonist.tsx` had `holdBanhMi` / `holdCV` flags that rendered a prop inside the character rig (`translate(58 74)`), AND `SceneRenderer.tsx` had a separate `scene.banhMi` prop positioned at a floating `{x, y}`. This caused duplication bugs:
    - 00:00–00:09: vertical bánh mì over right eye/forehead (rig layer) + separate smaller bánh mì in hand (scene layer) → two loaves on-screen.
    - 00:10–00:11: two vertical bánh mì halves like rabbit ears (rig) + empty hand (scene) → misaligned prop positions.
    - 00:14–00:18: two CV folders (one floating beside cheek with red stamp, one in hand) → visual clutter + staging confusion.
  - **FIX:** Disable character-rig prop rendering (`holdBanhMi=false`, `holdCV=false` in `Protagonist.tsx` lines 72–73). ALL hand props now render ONLY in `SceneRenderer` via `scene.banhMi` / `scene.JobFolder` (scene-layer only). Character hand coordinates are computed inside `CharacterRenderer` and fed to scene-layer positioning.
  - **Verification:** Inspect diagnostic stills 00:02, 00:10, 00:15 — confirm single bánh mì prop in hand, no duplicates, props anchored to wrist/palm.
  - **Future rule:** When adding new hand props, enforce a Single-Source checklist: (1) Define prop in `src/components/props/`, (2) Reference ONLY via `scene.{propName}` in storyboard, (3) Disable any character-rig internal render of that prop, (4) Test duplicate-free on 2–3 stills before commit.

## Anti-regression 25/11/2026 (tho-sua-xe v2 overhaul)
- Voice `UsgbMVmY3U59ijwK5mdh` (eleven_v3 + `language_code: vi`) works for Vietnamese narration, same settings as `TSQmL8GUTyX83rgaewuP` (stability 0.55, similarity 0.75). 6 sentences → 41.04s at 1.0x → 29.47s after `atempo=1.4`.
   - Multi-project layout: `projects/<slug>/` holds `storyboard.ts`, `tts-sentences.cjs`, `Thumbnail.tsx`, `audio_1.0x.mp3`, `audio_1.4x.mp3`, `youtube-package.md`, `out/video.mp4` + `out/thumbnail.png`. Root `src/` + `public/audio.mp3` + `out/` = current render workspace.
- Naming: `out/video_<slug>.mp4` + `out/thumbnail_<slug>.png` + `out/youtube-package-<slug>.md` at root; copied into `projects/<slug>/out/` as canonical `video.mp4` / `thumbnail.png`.
- Non-soldier civilian stories reuse `soldier` rig + `civilian`/`elder_civilian` outfits for all adult men (repairman Ba, students, son). `house_repair` bg doubles as night repair shop; `village_road` + `shake` camera covers rainy mountain-pass flashback.

## Anti-regression 25/11/2026 (tho-sua-xe v2 overhaul)
- NEVER reuse character scars, uniforms, or story-specific props/backgrounds (Soldier scar, pith helmet, hammer, planks/ladder, cemetery) across unrelated stories; every new script defines dedicated appearances, backgrounds, hero props (vehicles, tools, weather VFX). Tho-sua-xe uses `OngBa.tsx` (gray `#7A828A` hair, `#36454F` mechanic shirt, collar + pocket), `Student.tsx` (youth hair, hoodie + backpack straps), `Son.tsx` (dark hair, `#5C6B73` jacket), `Passerby.tsx` (non_la/raincoat), `Motorbike.tsx` (upright/push/fallen), `RainOverlay.tsx` (slant rain + ripples + lightning), `repair_shop_night` / `mountain_pass_rain` / `repair_shop_warm_ending` bgs (discard `house_repair` + flat `village_road` for this story).
- Strictly forbid fake `o`-mouth lip-sync: `Face.tsx` renders open mouth ONLY when `talking && expression !== 'happy'`; `happy` always keeps the warm smile arc (no `^ ^` + `o` combos).
- Anchor all hats/headgear snugly onto head contour with zero floating gap (non_la base `y=-58` touches head top; raincoat hood path hugs contour) + chin strap for stability.
- Walk rig discipline: clamp leg swing to `±12°` from hip pivot so legs alternate naturally, never cross into an X.
- `collapse_roadside`: dedicated roadside group in `CharacterRenderer.tsx` — perfect-circle head rotated ~60° resting on ground/arm, curved horizontal torso, bent legs, closed eyes (`— —`), ZERO tears on unconscious body; rescuer kneels on same `groundY` with `cry`.
   - `crouch_repair`: OngBa crouches by rear wheel with T-wrench/tire-lever prop, wrist bob via `repairPhase`; `push_bike`: Son leans forward, both hands on handlebars (`grip_bike`), weary walk through heavy rain.
- Story staging: YouTube Shorts reserves bottom 20% (y > 1536/1920) for title/desc overlay — NEVER place characters, shoes, subtitles, bubbles, or hero props there. Lock `groundY` to 71–73% (1380–1400/1920) so feet stay ABOVE the overlay even under 1.15x push-in zoom; (this story used subtitles at `bottom: 22%` — superseded by the face-safe `top: 86%–88%` contract in Section 6); verbatim 1-line beats (3–6 words); speech bubbles max-width 480px, long text wraps to 2 lines at 34px (never `nowrap` overflow); FINAL 25/11: bubbles live in fixed top safe band (`top 130 long / 170 short`), short diamond tail only — NO long black connector line; bike stays IN FRONT but dropped low (`top = bikeGroundY + 190`, wheels at shins/feet, handlebar at knee — NEVER face/chest).
- Render rule: pass `--browser-executable="C:\Program Files\Google\Chrome\Application\chrome.exe"` when Remotion reports no browser; stills into `out/checks/tho_sua_xe/` at 00:01/03/06/09/13/16/21/27.

## Speech Bubble Positioning Fix 25/11/2026 (bubble placement — final)
- **THÔNG SỐ BUBBLE OFFSET (FINAL):** `SpeechBubble.tsx` formula: `const top = headYAdj - 62 * speaker.scale - 40;`
  - `headYAdj` = speaker head Y position (adjusted for pose: standing kneel, sit, lie_in_bed, collapse_roadside).
  - `62 * speaker.scale` = head radius (perfect circle `r=62` on base rig, scaled per actor: Soldier 1.5, Mother 1.25, etc.).
  - `-40` = fixed gap above head top-edge, places bubble ~1/3 cái đầu phía trên (40px from head-top-edge ≈ 1/3 of 62 head-radius).
  - Scale-aware: works on all actors/poses because `62*scale` adjusts for rig size + zoom; no per-character hardcoding.
  - Tested frame 353 (s08 — OngBa crouching): bubble sits cleanly above head without overlapping face/neck/chest.
- **Background:** Bubble was fixed-positioned at `top 130/170` (too high, far from head), then moved to `headYAdj - 110` (still too low on crouch), then to current scale-safe formula (25/11 final pass). Store this formula to prevent regression.

## Bike Scaling & Camera Shake v2 Fix 25/11/2026
- **Bike prop scaling system:** Added `bikeScale?: number` to `Scene` type. Per-scene multiplier (default 1.0). Container width/height scale linearly (`300*scale × 175*scale`). Use `bikeScale: 1.5` to make bike ~half character height (matches user expectation for visibility). **Critical:** apply consistently across ALL scenes with bike (`s01, s02, s03, s04, s08, s09, s10, s13, s14, s15, s16`) — do NOT hardcode in one render path only. Use scene data to control prop sizes.
- **Camera shake reduction:** damped `shake` amounts prevent viewer fatigue on sustained 2–3s intense scenes. Recommended ranges: low-tension dialogue/walk → `amount: 2–4`; medium stress (rain, struggle) → `amount: 4–8`; avoid `amount: 10+` on long sequences (causes eye strain + subtitle/bubble jitter). Frame range 17–22s (mountain pass + storm + collapse) is visually dense + text-heavy — reduce shake to let subtitles breathe.

## BUILD DISCIPLINE & TTS UNIFICATION 25/11/2026 (banh-mi-trong-mua)
- **NEVER maintain parallel TTS scripts (`tts-banh-mi.cjs`, `tts-sentences.cjs`, etc.).** Deleted both; created unified `scripts/generate-voice.cjs` as SINGLE source of truth. Hardcoded story texts + `.env` voiceID read once per invocation. Usage: `node scripts/generate-voice.cjs <story-slug>`. Benefits: (1) sync desync fixed (audio/story text in same file), (2) easy model/speed tuning (change once, apply everywhere), (3) prevents caching bugs (old storyboard rendering with new audio).
- **Model selection critical — test param support in ElevenLabs docs FIRST:**
  - `eleven_v3` + `language_code: 'vi'` = ✅ works, but does NOT support `speed` param. Attempting speed tuning silently fails (audio unchanged).
  - `eleven_multilingual_v2` = ✅ supports `speed` (0.25–4.0), auto-detects language, NO `language_code` param allowed. If requesting "faster speech" → use this model.
  - `eleven_v4` = ✅ best Vietnamese prosody, but does NOT support `speed`. If requesting "less emotion/neutral delivery" → use `eleven_v4` with HIGH `stability: 0.85` (lower emotion = higher stability). Never pair with speed param.
  - **Rule:** If user wants faster voice → `eleven_multilingual_v2 + speed: 1.1–1.2` (not v3/v4). If user wants neutral tone → `eleven_v4 + stability: 0.85`. Document model capability in script comments.
- **Cache-clear workflow MANDATORY after `prepare-story.cjs`:** Webpack caches bytecode of old `src/data/storyboard.ts` → old storyboard renders with new audio (desync). Fix: `rm -r node_modules/.cache && rm -r node_modules/.remotion-cache` BEFORE every render. Add as pre-render step in automated render script.
- **Verbatim story texts in unified TTS script = single source of truth.** No separate `.txt` file, no copy/paste. All story texts hardcoded in `scripts/generate-voice.cjs`, same keys as `storySlug` CLI arg. Zero risk of audio/subtitle mismatch. Update skill notes if adding new story.
- **Cleanup after feature completion:** Delete obsolete one-off scripts (`tts-banh-mi.cjs`, `tts-sentences.cjs`) from root. Git history preserves commits; version control prevents "accidental deletion" panic. Future: if another story needs custom TTS logic, modify unified script, NOT create new parallel file.
- **Lessons learned (time cost):** Spent 40+ minutes trying different voiceIDs + models without reading ElevenLabs docs. Five turns of token waste on cache bugs (old storyboard rendering with new audio). Next project: docs lookup FIRST, avoid trial-and-error on external APIs.

## BUILD GUARDRAILS & ASSET SAFETY 25/11/2026 (HARDENED)

### New Scripts (HARD RULES enforcement):

1. **`scripts/verify-backgrounds.cjs`** — MANDATORY pre-render check. Verifies:
   - Every `BgKind` union member that is a **raster background** has a rendered PNG in `public/backgrounds/`.
   - Every scene's `bg` key has an asset (never silent fallback to another story's set).
   - No orphan PNGs from previous stories left in the folder.
   - Generates `src/data/background-manifest.ts` (auto-import by `SceneBackground.tsx`), which throws at render-time if a scene asks for an unmapped background key.
   - Usage: `node scripts/verify-backgrounds.cjs` (verify + regenerate manifest), or `node scripts/verify-backgrounds.cjs --check` (verify only).
   - **Why:** a missing background asset would otherwise silently surface as a 404 + blank frame, shipping the bug undetected. The throw forces a loud, actionable error at render time.

2. **`scripts/mix-bgm.cjs`** — Mix the narration with a background music track at the story's audio level.
   - **HARD RULE (Section 5 / rule 4):** a story MUST ship BGM mixed ~-20dB UNDER the narration with fade-out, so the video never ends on dead silence. The narration must stay clear and dominant.
   - **DURATION RULE (Section 1 / rule 5):** the narration length is the source of truth for the video length — `durationInFrames = Math.ceil((AUDIO_DURATION + 1.5) * FPS)` where `AUDIO_DURATION` is NARRATION length (measured with ffprobe). The tail (1–1.5s) is BGM fade.
   - Verifies audio input durations with ffprobe before mixing (no silent failures).
   - Usage: `node scripts/mix-bgm.cjs <narration.mp3> <bgm.mp3> <out.mp3> [bgmGainDb]`.
   - Example: `node scripts/mix-bgm.cjs public/audio_banh_mi.mp3 public/bgm_banh_mi.mp3 public/audio_banh_mi_mixed.mp3 -20`
   - Output: mixed MP3 + console log showing durations (narration, BGM gain, total output) and the resulting `durationInFrames`.
   - **Why:** reproducible, auditable, automated. No manual ffmpeg, no ad-hoc shell commands that break in future projects.

### Code Hardening (all 3 live in production):

1. **`src/components/backgrounds/SceneBackground.tsx`** — imports `RENDERED_BACKGROUNDS` manifest, throws immediately if a scene references a raster bg that has no PNG.
   - Error message is actionable: `[SceneBackground] Missing background asset for bg key "xyz". Expected: public/backgrounds/xyz.png. Fix: render it (node scripts/render-backgrounds.cjs) or remove "xyz" from the storyboard. Never let this scene fall back to another story's set.`
   - Fail-fast prevents the "wrong story's set" bug.

2. **`src/Root.tsx`** — uses `TOTAL_DURATION` constant (pre-computed from AUDIO_DURATION + TAIL) instead of recomputing from scene timeline.
   - Removes the race condition where `Math.max(scenes.map(...))` drifts from the true audio length if a scene duration is manually tweaked.
   - Comment updated to emphasize: measure the audio, never guess the duration.

3. **`src/data/storyboard.ts`** — `AUDIO_DURATION` comment clarifies the narration length is the source of truth, NOT the mixed audio duration.
   - `TAIL = 1.5` is the grace period after the final spoken word (BGM fades, no dead silence).
   - `TOTAL_DURATION = Math.ceil((AUDIO_DURATION + TAIL) * FPS)` — exact computation, never hardcoded.
   - **Re-measure after ANY re-render of the TTS audio.** A stale hardcoded duration is the #1 cause of desync.

**Verification workflow (pre-render checklist):**
1. Regenerate audio + BGM mix: `node scripts/generate-voice.cjs <story-slug> && node scripts/mix-bgm.cjs public/audio_<slug>.mp3 public/bgm_<slug>.mp3 public/audio_<slug>_mixed.mp3 -20`
2. Measure the narration with ffprobe, update `AUDIO_DURATION` in `src/data/storyboard.ts`.
3. Update `Root.tsx` `defaultProps={{..., audioPath: 'audio_<slug>_mixed.mp3'}}` to point to the new mixed file.
4. Verify backgrounds: `node scripts/verify-backgrounds.cjs` (must exit 0, all 5 backgrounds present).
5. Clear cache: `rm -r node_modules/.cache node_modules/.remotion-cache`
6. Render diagnostic stills at key timestamps, verify no rain indoors, no asset fallbacks, subtitles sync'd.
7. Render full video: `npx remotion render MainVideo out/video.mp4 --overwrite`
8. Final check: `ffprobe -v error -show_entries format=duration -of csv=p=0 out/video.mp4` — must be within `AUDIO_DURATION + 1.0s … + 1.6s` band.

---

## SECTION 7: ANTI-REGRESSION RULES (25 NOV 2026 FIX)

Three hardened safeguards added to prevent recurring lỗi từ cảnh phòng CEO, lỗi đạo cụ bay lơ lửng, và bắt tay không khớp:

### Rule 7.1: Backgrounds MUST BE hand-drawn 2D art, never code geometry

**Past bug:** `public/backgrounds/` contained placeholder PNGs generated by SVG Canvas code (hình hộp 3D + tròn vẽ bằng hình học phẳng + blur mờ). Result: low-quality placeholder look unfit for final video.

**Fix (MANDATORY):**
- When creating `public/backgrounds/*.png`, use **AI image tools or hand-drawn digital art**, NOT code geometry (SVG `<rect>`, `<circle>`, `<path>` exported as PNG).
- Each scene background must be a cohesive hand-painted or AI-generated 2D illustration with consistent lighting, depth (blurred hậu cảnh), and character-free foreground so actors layer naturally.
- No grid lines, no geometric primitives, no computer-generated gridded fallback patterns.
- Examples: "rainy_alley_shelter.png" = wet street corner ở Việt Nam, one-point perspective alley, warm street light, puddle reflections, no people visible. "ceo_office_interior.png" = warm modern office, wooden panel, floor-to-ceiling window with city outside, daylight glow, reserved empty workspace for desk SVG placement.

### Rule 7.2: Prop hand-holding & Z-index desk management

**Past bug:** bánh mì / CV folder / other hand-held props were anchored to static frame coordinates (scene.banhMi.x/y) instead of character hand positions. Result: props floated mid-air unconnected to hands; desk rendered at wrong Z-index, cutting off CEO's face/neck.

**Fix (MANDATORY):**
- **Props anchored to hand coordinates:** when an actor holds a prop (e.g. `arm: 'hold_item'` or `arm: 'offer'`), compute the actual hand world position from character rig math: `hand_x = actor.x + (shoulderX + handLength*sin(armAngle)) * scale`, `hand_y = actor.groundY - (shoulderY + handLength*cos(armAngle)) * scale`. Props MUST render at or immediately adjacent to that world (hand_x, hand_y), not at hardcoded scene coordinates.
- **Desk Z-index lock:** when a character sits BEHIND a desk (`pose: 'sit'` or `pose: 'stand'` with `desk: true` in scene), the desk SVG foreground layer (`ExecutiveDesk`) renders ABOVE actor feet/lower torso but BELOW actor head/shoulders. Physics: desk top surface sits at ~waist height (`desk.top = groundY - 190`), so seated CEO's torso hips sit AT desk surface, shoulders/head FAR ABOVE. No body part may protrude below the desk surface; use `clipPath` if needed to mask lower torso/leg artifacts behind the desk front face.
- **Hand coordinates must NEVER reach hardcoded Y values near the head.** Props crutched to `headY` or hardcoded `y=1000` read as floating mid-air.

### Rule 7.3: Two-character symmetric interactions (hand-shake, hand-hold, hug)

**Past bug:** when two characters interact at distance (e.g. handshake at 00:40), both characters' arms extended toward the SAME side (+X) instead of toward each other. Result: one character's arm waved off-screen; hands never touched.

**Fix (MANDATORY):**
- **Protagonist (left) always uses RIGHT hand (+X):** `arm: 'shake_hand'` → `armAngleR = +62°` (right arm reaches right), `armAngleL = idle`.
- **BeneficiaryCEO (right) always uses LEFT hand (-X):** `arm: 'shake_hand'` → `armAngleL = -62°` (left arm reaches left), `armAngleR = idle`.
- **Hand meeting point:** compute the midpoint X between the two characters' hand tips; verify both hands' render positions visually overlap or touch at that midpoint before deeming the interaction complete.
- **Same rule for `arm: 'hold_hand'` and `arm: 'hug'`:** left-character left hand stays low/resting, right hand reaches right; right-character right hand stays low, left hand reaches left. If a character wears `arm: 'hold_item'` while another holds `arm: 'hold_hand'`, ensure the holding character's gesture reaches across the gap to the item holder's opposite-side hand.
- **Test in stills:** export frames at interaction moments (00:10 hand-off bánh mì, 00:40 handshake, any hug) and verify hand positions on screen, not just armAngle math.

---

(END SKILL.md)
