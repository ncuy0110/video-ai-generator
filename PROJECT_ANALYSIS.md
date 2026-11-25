# 2D Vietnamese Story Shorts — Project Analysis & Architecture

**Project Name:** template-2d-story-video  
**Purpose:** Data-driven Remotion + React + TypeScript framework for producing vertical 9:16 Vietnamese stick-figure storytelling shorts.  
**Current Story:** "Nửa Ổ Bánh Mì Trong Mưa" (Half a Bánh Mì in the Rain)  
**Render Output:** `out/video.mp4` (45.23 seconds, 1080×1920, 30fps, 26.64 MB)

---

## 1. PROJECT STRUCTURE & TECH STACK

### Technology Stack
- **Framework:** Remotion 4.0.400 (data-driven video rendering in React)
- **Language:** TypeScript 5.5.3 + React 18.3.1
- **Rendering:** SVG for characters/props, optional PNG overlays for painted backgrounds
- **Output:** MP4 via Chromium headless browser
- **Audio:** MP3 (narration + BGM mixed at -20dB)

### Directory Layout
```
template-2d-story-video/
├── src/
│   ├── types/
│   │   ├── storyboard.ts          # Strict TypeScript contracts
│   │   └── config.ts
│   ├── data/
│   │   ├── storyboard.ts          # DATA-DRIVEN timeline
│   │   ├── subtitles.ts           # Verbatim captions from Whisper
│   │   └── background-manifest.ts # Auto-generated PNG list
│   ├── components/
│   │   ├── characters/            # SVG puppet rigs
│   │   ├── props/                 # Hero props (bánh mì, motorbike, etc.)
│   │   ├── backgrounds/           # Layered SVG + raster wrappers
│   │   ├── Camera.tsx             # Virtual camera system
│   │   ├── CharacterRenderer.tsx  # Maps actor data → rig
│   │   ├── SceneRenderer.tsx      # 3-layer compositor
│   │   ├── Subtitles.tsx          # Bottom-safe captions
│   │   ├── SpeechBubble.tsx       # Speech bubbles
│   │   ├── RainOverlay.tsx        # Weather VFX
│   │   └── PostProcess.tsx        # Mood tint + vignette + grain
│   ├── loaders/
│   ├── MainVideo.tsx              # <Series> of scenes
│   ├── Root.tsx                   # Dual compositions
│   ├── CharacterSheet.tsx         # Diagnostic grid
│   └── index.ts
├── scripts/
│   ├── generate-voice.cjs         # TTS generation
│   ├── mix-bgm.cjs                # BGM mixing at -20dB
│   ├── verify-backgrounds.cjs     # Pre-render check
│   └── [build-subtitles, transcribe, etc.]
├── public/
│   ├── audio_banh_mi.mp3          # Narration
│   ├── audio_banh_mi_mixed.mp3    # Mixed audio
│   ├── bgm_banh_mi.mp3
│   └── backgrounds/               # 5 PNG assets
├── out/
│   ├── video.mp4                  # Final (45.23s, 26.64 MB)
│   └── checks/                    # 8 diagnostic stills
├── .cursor/skills/
│   └── 2d-story-video/SKILL.md    # 320-line production guide
└── package.json, tsconfig.json, .gitignore, etc.
```

---

## 2. CURRENT STORY: "Nửa Ổ Bánh Mì Trong Mưa"

### Narrative Arc
A poor student shares their only bánh mì with a shivering homeless man on a rainy night. Ten years later, the student has graduated and interviews for a corporate job. The homeless man is now the CEO—and remembers the student's kindness. Happy ending: job offer + second chance at life.

### Cast (2 characters)
- **Protagonist:** poor student → job seeker (happy expression both times)
- **Beneficiary_CEO:** homeless man → CEO (happy expression both times)

### Key Props
- **Bánh mì:** states = whole → breaking → half (symbolizes generosity)
- **Background music:** soft emotional piano/string mix, -20dB under narration, fade-out

### Audio Specs
- **Narration:** 43.68 seconds (ElevenLabs TTS, voice `UsgbMVmY3U59ijwK5mdh`, model `eleven_v3`, language `vi`)
- **Mixed audio:** 45.18 seconds (43.68 + 1.5s tail)
- **Video duration:** 1356 frames @ 30fps = 45.2 seconds ✅

### Output Video
- **Duration:** 45.23 seconds (expected: 44.68–45.28s) ✅
- **Dimensions:** 1080×1920 (9:16 vertical, YouTube Shorts)
- **Codec:** H.264 MP4
- **File size:** 26.64 MB

---

## 3. CORE ARCHITECTURE

### 3.1 Data-Driven Timeline (Hard Rule)
Every scene's timing, actors, expressions, poses, camera, subtitles, bubbles come from `src/data/storyboard.ts`. **ZERO hardcoded frame numbers inside rendering components.**

### 3.2 Audio-Driven Duration (Hard Rule #2)
Total video length = narration length + 1–1.5s tail (BGM fade).

```typescript
export const AUDIO_DURATION = 43.68;  // Measured, not guessed
export const TAIL = 1.5;
export const TOTAL_DURATION = Math.ceil((AUDIO_DURATION + TAIL) * FPS); // 1356
```

Root.tsx uses pre-computed `TOTAL_DURATION`, not `Math.max(scenes...)`.

### 3.3 No Silent Asset Fallbacks (Hard Rule #3)
Missing background → THROW, never silently substitute another story's set.

**Implementation:**
1. `scripts/verify-backgrounds.cjs` pre-render check
2. `src/data/background-manifest.ts` auto-generated asset list
3. `SceneBackground.tsx` throws if `bg` key not found

---

## 4. CHARACTER RIGGING

### Locked 6-Expression System
**Source:** `Face.tsx` (locked base coordinates, swap ONLY eyes/mouth/tears)

| Expression | Purpose |
|-----------|---------|
| neutral | Default, thinking |
| sad | Sadness (no tears) |
| cry | Grief, tears |
| happy | Joy, relief, ending |
| surprised | Shock |
| angry | Frustration |

### Character Rigs & Scales
| Character | Scale | Story | Outfits |
|-----------|-------|-------|---------|
| Soldier | 1.5 | War | soldier → civilian → elder_civilian |
| Mother | 1.25 | War | ao_ba_ba → ill |
| Protagonist | 1.5 | Bánh Mì | poor_student → job_seeker |
| BeneficiaryCEO | 1.5 | Bánh Mì | homeless_man → ceo_executive |

### Pose System (10 poses)
stand, walk, kneel, sit, lie, lie_in_bed, crouch_repair, push_bike, collapse_roadside, crouch_shiver

---

## 5. BACKGROUNDS & ENVIRONMENT

### 5 Bánh Mì Story Backgrounds
1. `rainy_alley_shelter.png` — Rainy alley under overhang
2. `city_struggle_rain.png` — Urban job-hunting montage
3. `corp_lobby_exterior.png` — Corporate building exterior
4. `ceo_office_interior.png` — CEO's office interior
5. `warm_sunrise_city.png` — City at dawn, happy ending

**Overscan:** Every background has ≥20% overscan (1.2× scale) so camera pans/shakes never expose black edges.

### Z-Index Layering
1. Background (SVG or PNG)
2. Characters (SVG)
3. Foreground props (SVG)

---

## 6. SUBTITLES & SPEECH BUBBLES

### Subtitles
- **Source:** Auto-generated from Whisper word-level JSON timestamps
- **Layout:** Top 86–88% (y ≈ 1650–1690 on 1920 canvas)
- **Font:** Be Vietnam Pro Bold 700–800 (full-Unicode TTF)
- **Constraint:** 1 line, 3–6 words, 100% verbatim, never overlap faces

### Speech Bubbles
- Optional cream-white rounded bubbles above speaker head
- Spring pop-in animation
- Must not duplicate subtitle

---

## 7. CAMERA & MOTION

### Camera Moves
| Move | Effect | Purpose |
|------|--------|---------|
| push_in | 1.0 → 1.08 zoom | Emotional beats |
| pull_out | 1.1 → 1.0 zoom | Revealing context |
| pan | Slide left/right | Walking scenes |
| shake | Handheld wobble | Impacts (amount: 2–14px) |
| static | Locked-off + subtle handheld micro-motion | Dialogue scenes |

### Pacing Rule
Every scene has motion. Never static >5–6 seconds.

---

## 8. AUDIO & MUSIC

### Narration
- **Source:** ElevenLabs TTS (voice `UsgbMVmY3U59ijwK5mdh`, model `eleven_v3`, language `vi`)
- **Length:** 43.68 seconds (measured with ffprobe)
- **Generation:** `node scripts/generate-voice.cjs banh-mi-trong-mua`

### BGM Mixing (Commit eab2a9a)
- **Rule:** BGM mixed ~-20dB UNDER narration, never dead silence at end
- **Script:** `scripts/mix-bgm.cjs` (reproducible, auditable)
- **Command:** `node scripts/mix-bgm.cjs audio.mp3 bgm.mp3 output.mp3 -20`
- **Output:** 45.18s (43.68 + 1.5s fade-out)

---

## 9. BUILD SYSTEM & TOOLING

### Commands
```bash
npm run lint                 # TypeScript check (exit 0)
npm run studio              # Live timeline preview
npm run render              # Render MainVideo
npm run render-sheet        # Render CharacterSheet

# Single stills
npx remotion still MainVideo out/checks/check_NNs.png --frame=N --browser-executable="C:\Program Files\Google\Chrome\Application\chrome.exe"
```

### TypeScript Contracts (Type Safety)
- **Expression:** Locked 6-value union
- **Pose:** 10-value union
- **BgKind:** 9-value union (story-specific, no generic names)
- **ArmAction:** 11-value union

---

## 10. VERSION CONTROL

### Last 2 Commits

| Commit | Message | Purpose |
|--------|---------|---------|
| b4af435 | Video: render final banh-mi-trong-mua story (45.23s, 26.64 MB) | Final video + 8 diagnostic stills |
| eab2a9a | Build: implement 3 hard-rule guardrails | Audio duration fix, background verification, BGM mixing |

---

## 11. PRODUCTION CHECKLIST (Pre-Render)

✅ Typecheck: `npx tsc --noEmit` → exit 0
✅ Background verification: `node scripts/verify-backgrounds.cjs --check`
✅ Cache clear: `rm -r node_modules/.cache node_modules/.remotion-cache`
✅ Diagnostic stills: 8 stills at key timestamps
✅ QA checklist:
  - Zero black edge bars
  - Subtitles 100% verbatim, 1 line, 3–6 words, synced
  - No cross-story asset leakage
  - Scale lock applied
  - Final expressions: happy/happy
  - Duration matches formula
  - BGM mixed -20dB

---

## 12. KEY DESIGN DECISIONS

1. **Audio is the clock.** Narration length = source of truth (measured, not guessed).
2. **Every story is isolated.** Dedicated backgrounds, props, outfits. No cross-story asset reuse.
3. **Data-driven rendering.** Zero hardcoded timing in components. Everything from storyboard.ts.
4. **Strict types.** TypeScript unions enforce compile-time safety (no missing BgKind, etc.).
5. **Fail loud.** Missing assets → THROW error, never silent fallback.

---

## 13. FINAL OUTPUT

**Video:** `out/video.mp4`
**Duration:** 45.23 seconds ✅
**Dimensions:** 1080×1920
**Frame rate:** 30fps
**Codec:** H.264 MP4
**File size:** 26.64 MB
**Status:** Ready for YouTube upload

---

**Last Updated:** November 25, 2026, 18:51 UTC+7
**Analyst:** Claude (Anthropic)
**Status:** ✅ Production Complete
