Gemini Analysis Prompt - 2D Vietnamese Story Shorts Project

## Context for Gemini Review

Please analyze this video production system for:
1. Architecture robustness - data-driven design, type safety, fail-fast error handling
2. Production quality gates - typo detection, duration verification, asset safety
3. Code organization - separation of concerns, reusability, maintainability
4. Performance optimization - render speed, bundle size, caching strategies
5. Scaling potential - extend to 50+ stories without technical debt

---

## Project Overview

Narrative:
- Template: Vertical 9x16 short-form videos (YouTube Shorts, TikTok, Instagram Reels)
- Language: Vietnamese
- Style: Hand-drawn 2D stick-figure storytelling (SVG + React)
- Duration: 45-50 seconds per video
- Audio: Narration + background music mixed at -20dB

Technology Stack:
- Framework: Remotion 4.0.400 (data-driven video rendering)
- Language: TypeScript 5.5.3 + React 18.3.1
- Rendering: SVG (characters, props) + PNG (painted backgrounds)
- Audio: MP3 (narration + BGM)

Current Story Status:
- Story: "Nua O Banh Mi Trong Mua" (Half a Banh Mi in the Rain)
- Cast: 2 characters (protagonist + beneficiary_ceo)
- Rendered: out/video.mp4 (45.23s, 1080x1920, 30fps, 26.64 MB)
- QA Status: All checks pass

---

## Key Questions for Gemini

1. Architecture & Design

Q1A: The system is "data-driven" - ALL timing, actors, camera moves in storyboard.ts. 
     Pros/cons vs frame-by-frame imperative animation?

Q1B: Why pre-compute TOTAL_DURATION from constants instead of Math.max(scenes...)?
     What problem does this solve?

Q1C: TypeScript enforces closed unions (BgKind, Expression, Pose). 
     How does this prevent silent bugs? What's the cost?

2. Production Quality & Safety

Q2A: Three "hard-rule guardrails" exist:
     1. No silent asset fallbacks (backgrounds THROW if missing)
     2. Audio duration = source of truth (not guessed)
     3. BGM mixing reproducible via script (not ad-hoc ffmpeg)
     
     Are these the right fail-fast points? What other silent-failure modes could exist?

Q2B: Subtitles auto-generated from Whisper word-level JSON (verbatim, ±100ms sync).
     What can break this pipeline? How sensitive to TTS model changes?

Q2C: Be Vietnam Pro Bold 700-800 (full-Unicode TTF) is critical for Vietnamese diacritics.
     Why not subset fonts? What breaks with subsetting?

3. Character & Animation System

Q3A: Face.tsx locks base coordinates, swaps ONLY eyes/mouth/tears. 
     Why is this important for consistency?

Q3B: Each character has fixed scale (Soldier 1.5, Mother 1.25). 
     Why not scale characters dynamically per scene?

Q3C: Lip-sync is 3.5Hz sin() toggle of jaw (not phoneme-matched). 
     Sufficient for mobile-first audience?

4. Scaling to 50+ Stories

Q4A: How to scale without code duplication? Currently 1 story, 1 storyboard.ts. 
     Plan for 50 stories?

Q4B: Adding new character: must create .tsx + update CharacterRenderer + update types?

Q4C: Backgrounds are PNG (5 per story, painted). Scalable? 
     Procedural/AI-generated alternatives?

5. Performance

Q5A: Render time for 45-second video? Can batch-render multiple stories in parallel?

Q5B: React re-renders every frame. Any memoization (React.memo, useMemo)?

Q5C: SVG character rigs 100+ paths. How scales if characters become more detailed?

---

## Success Criteria (All Met)

Typecheck: npx tsc --noEmit → exit 0
Background verification: 5/5 assets present
8 diagnostic stills render without errors
Duration: 45.23s in [44.68s, 45.28s]
Subtitles: 100% verbatim, 1 line, 3-6 words
No black edge bars
Scale lock + final happy expressions
Zero cross-story asset leakage
BGM mixed -20dB

---

Status: Banh Mi story complete. Ready for YouTube upload.
