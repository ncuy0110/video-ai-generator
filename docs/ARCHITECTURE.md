# Scalable Multi-Project Video Architecture

## Overview

This project has been refactored to support **100+ animated stories** without code duplication. Each story is data-driven and self-contained.

### Key Principles

1. **Data-Driven Stories**: Story timelines are pure data (TypeScript/JSON), not hardcoded
2. **Generic Renderer**: Core rendering engine (`MainVideo.tsx`, `SceneRenderer.tsx`) works for ANY story
3. **Shared Components**: All stories use the same character rigs, backgrounds, effects
4. **Independent Versioning**: Each story has its own version, metadata, render history
5. **Scalable**: Adding 100 new stories requires 0 changes to core rendering code

---

## Directory Structure

```
template-2d-story-video/
│
├── 📁 stories/                      # All video projects (1, 10, 100...)
│   ├── tho-sua-xe-dem-mua/          # Story 1 (Mechanic in Rain)
│   │   ├── storyboard.ts            # 304-line timeline data (16 scenes)
│   │   ├── metadata.json            # Title, voice ID, YouTube stats, version
│   │   ├── voice/                   # (empty — uploaded externally)
│   │   │   └── audio.mp3            # Voice narration (29.47s)
│   │   └── renders/                 # Output videos
│   │       ├── video_latest.mp4     # Current render
│   │       └── video_v1.mp4         # Version archive
│   │
│   ├── loi-nhan-gui-vo/             # Story 2 (Soldier's Letter)
│   │   ├── storyboard.ts            # Placeholder (to be populated)
│   │   ├── metadata.json
│   │   ├── voice/ (empty)
│   │   └── renders/ (empty)
│   │
│   └── [new-story]/                 # Template for new stories
│       ├── storyboard.ts
│       ├── metadata.json
│       ├── voice/
│       └── renders/
│
├── 📁 src/                          # Shared codebase (all stories use this)
│   ├── types/
│   │   ├── storyboard.ts            # Scene, Actor, Camera move types
│   │   └── config.ts                # Global constants (scales, colors, safe zones)
│   │
│   ├── components/
│   │   ├── characters/              # Reusable rigs: Soldier, Mother, OngBa, Son, etc.
│   │   ├── backgrounds/             # Reusable BGs: repair_shop_night, mountain_pass_rain
│   │   ├── props/                   # Reusable props: Motorbike, Door, etc.
│   │   ├── SceneRenderer.tsx        # Generic scene layout (story-agnostic)
│   │   ├── Camera.tsx               # Unified camera system
│   │   ├── PostProcess.tsx          # Mood effects (vignette, grain, tint)
│   │   ├── RainOverlay.tsx          # VFX: rain, lightning
│   │   └── Subtitles.tsx, SpeechBubble.tsx  # UI overlays
│   │
│   ├── loaders/
│   │   ├── loadStory.ts             # Dynamic story loader + metadata interface
│   │   └── utils.ts                 # Path resolution, frame conversion, slug validation
│   │
│   ├── Root.tsx                     # Multi-project entry point (loads story dynamically)
│   ├── MainVideo.tsx                # Generic renderer (works for any story)
│   ├── CharacterSheet.tsx           # Diagnostic tool
│   └── Thumbnail*.tsx               # Thumbnail components
│
├── 📁 public/
│   └── backgrounds/                 # Background PNGs (all stories use)
│
├── 📁 scripts/                      # Automation (Phase 4)
│   ├── create-story.ts              # Scaffold new story boilerplate
│   ├── render-story.sh              # Render one or all stories
│   └── list-stories.sh              # Show all stories + status
│
├── 📁 docs/
│   ├── ARCHITECTURE.md              # This file
│   ├── STORY_TEMPLATE.ts            # Boilerplate for new stories
│   └── RENDERING.md                 # Rendering workflow
│
├── .env                             # Story selection: ACTIVE_STORY=tho-sua-xe-dem-mua
├── .gitignore                       # Excludes: renders/, audio files
├── package.json                     # Updated scripts
└── tsconfig.json                    # TypeScript paths: @src/*, @stories/*
```

---

## How It Works: Story Rendering Pipeline

### 1. Active Story Selection

```bash
# Default (loads stories/tho-sua-xe-dem-mua/)
npx remotion studio

# Or specify a story
ACTIVE_STORY=loi-nhan-gui-vo npx remotion studio
```

### 2. Dynamic Loading (Root.tsx)

When Remotion starts, `RemotionRoot` runs:

```tsx
export const RemotionRoot = () => {
  return <StoryCompositions />;
};

// Inside StoryCompositions:
const slug = getActiveStory();  // e.g., 'tho-sua-xe-dem-mua'
const story = await loadStory(slug);  // Loads stories/tho-sua-xe-dem-mua/
```

### 3. Composition Registration

For each story, Remotion gets 2 main compositions:

- `MainVideo_tho-sua-xe-dem-mua` → renders the video
- `CharacterSheet_tho-sua-xe-dem-mua` → diagnostic rig sheet
- `Thumbnail1_tho-sua-xe-dem-mua`, `Thumbnail2_*`, etc.

Backward compat IDs also available: `MainVideo`, `CharacterSheet`, `Thumbnail`

### 4. Generic Rendering (MainVideo.tsx)

MainVideo accepts story context:

```tsx
interface MainVideoProps {
  story?: StoryContext;
}

export const MainVideo: React.FC<MainVideoProps> = ({story}) => {
  // story.storyboard contains 16 scenes
  // story.metadata contains title, voice ID, etc.
  // story.audioPath points to voice narration
  
  return (
    <Series>
      {story.storyboard.scenes.map(scene => (
        <SceneRenderer key={scene.id} scene={scene} />
      ))}
    </Series>
  );
};
```

**KEY**: MainVideo is completely story-agnostic. Same code renders any story.

### 5. Scene-by-Scene Rendering (SceneRenderer.tsx)

For each scene, `SceneRenderer` combines:

- Background (by `scene.bg` kind)
- Characters (by `scene.actors` list)
- Props (motorbike, door, etc.)
- Camera motion (pan, zoom, shake)
- Overlays (rain, speech bubble, subtitles)
- PostProcess (vignette, mood tint)

**KEY**: No hardcoded character placement. All positions, scales, poses come from scene data.

---

## Type System: `Storyboard` Interface

Every story's `storyboard.ts` exports a `Storyboard` object:

```typescript
interface Storyboard {
  fps: number;              // 30 (standard)
  width: number;            // 1080 (YouTube Shorts)
  height: number;           // 1920 (vertical)
  audioSrc: string;         // '/stories/[slug]/voice/audio.mp3'
  scenes: Scene[];          // Array of beats/scenes
}

interface Scene {
  id: string;               // 's01-opening', 's02-...', etc.
  start: number;            // seconds (0, 1.45, 2.9, etc.)
  duration: number;         // seconds (1.45, 1.44, etc.)
  bg: BgKind;               // 'repair_shop_night', 'mountain_pass_rain', etc.
  mood?: 'warm' | 'cool' | 'night';
  camera: CameraMove;       // {kind: 'push_in', from: 1.0, to: 1.08}
  subtitle: string;         // "3–6 words verbatim"
  actors: ActorPlacement[]; // Characters + their positions/poses/expressions
  bubble?: {text, who};     // Optional speech bubble
  rain?: number;            // 0–1 intensity override
  bike?: 'upright'|'fallen'|'push';  // Motorbike prop display
  bikeX?: number;
  bikeGroundY?: number;
  bikeScale?: number;
}

interface ActorPlacement {
  who: 'soldier'|'mother'|'ongba'|'son'|'student'|'passerby'|...;
  x: number;                // 0–1080 horizontal
  groundY: number;          // ~1380–1480 (above YouTube Shorts overlay)
  scale: number;            // from SCALES registry (1.25–1.5×)
  view?: 'front'|'side'|'back'|'threeQuarterLeft'|'threeQuarterRight';
  pose?: 'stand'|'walk'|'kneel'|'sit'|'crouch_repair'|'push_bike'|...;
  expression?: 'neutral'|'sad'|'cry'|'happy'|'surprised'|'angry';
  outfit?: string;          // 'mechanic_shirt', 'hoodie_blue', etc.
  arm?: 'idle'|'knock_door'|'point'|'grip_bike'|'repair'|...;
  talk?: {from: number; to: number};  // Lip-sync timing
}
```

**KEY**: This interface is SHARED by all stories. New stories use the exact same types.

---

## Configuration: `src/types/config.ts`

Global constants ensure consistency across all stories:

```typescript
export const SCALES = {
  SOLDIER: 1.5,
  MOTHER: 1.25,
  ONG_BA: 1.5,
  STUDENT: 1.3,
  // ... all 9+ characters
};

export const COLORS = {
  SKIN: '#F6F3EC',
  MECHANIC_SHIRT: '#36454F',
  HOODIE_BLUE: '#4a7c8c',
  // ... 40+ colors
};

export const SAFE_ZONES = {
  BOTTOM_RESERVED_Y: 1536,  // YouTube Shorts 20% overlay
  SUBTITLE_Y: 1750,
  GROUND_Y_MIN: 1380,
  GROUND_Y_MAX: 1480,
};

export const RIG_CONSTANTS = {
  HEAD_RADIUS: 62,
  LIPSYNC_FREQUENCY: 3.5,
  WALK_LEG_SWING: 14,
  // ... animation tweaks
};
```

**KEY**: All stories use these values. Changes here affect all 100+ videos instantly.

---

## Story Metadata: `metadata.json`

Each story has a metadata file (read-only after creation):

```json
{
  "slug": "tho-sua-xe-dem-mua",
  "title": "Thợ Sửa Xe Đêm Mưa",
  "voiceId": "UsgbMVmY3U59ijwK5mdh",
  "createdDate": "2026-11-25",
  "lastRender": "2026-11-25T04:30:00Z",
  "version": 1,
  "status": "published",
  "youtubeUrl": "https://youtube.com/shorts/...",
  "hashtags": ["#ĐiềuTốt", "#VănHóaViệt"],
  "viewCount": 1234,
  "characters": ["ongba", "son", "student", "passerby"],
  "backgrounds": ["repair_shop_night", "mountain_pass_rain", "repair_shop_warm_ending"],
  "duration": 29.47
}
```

**KEY**: This file enables tracking, versioning, and YouTube integration.

---

## Dynamic Story Loading: `src/loaders/loadStory.ts`

The loader abstracts away the complexity of importing any story:

```typescript
// ANY story, ANY time
const story = await loadStory('bat-chao');
story.storyboard.scenes[0].subtitle;      // "..."
story.metadata.title;                       // "Bắt Chào"
story.audioPath;                            // '/stories/bat-chao/voice/audio.mp3'
```

This enables:

1. **Remotion Studio** to load any story without code changes
2. **CLI scripts** to render any story by slug
3. **Batch rendering** of all 100+ stories
4. **Future web dashboard** that lists stories + renders them

---

## Adding a New Story (Phase 4+)

### Manual Method (copy-paste):

1. Create `stories/my-new-story/`
2. Copy `docs/STORY_TEMPLATE.ts` to `stories/my-new-story/storyboard.ts`
3. Fill in scene data
4. Create `metadata.json`
5. Add slug to `AVAILABLE_STORIES` in `src/loaders/loadStory.ts`
6. Render: `ACTIVE_STORY=my-new-story npx remotion render MainVideo`

### Automated Method (Phase 4+):

```bash
npx ts-node scripts/create-story.ts --slug="my-new-story" --title="My New Story"
# Generates entire structure automatically
```

---

## Rendering

### Render Current Story:

```bash
npx remotion render MainVideo out/video.mp4
```

### Render Specific Story:

```bash
ACTIVE_STORY=loi-nhan-gui-vo npx remotion render MainVideo out/video.mp4
```

### Render to Story Directory (Phase 4):

```bash
./scripts/render-story.sh tho-sua-xe-dem-mua
# Outputs: stories/tho-sua-xe-dem-mua/renders/video_latest.mp4
```

### Batch Render All Stories (Phase 4):

```bash
./scripts/render-story.sh --all
# Renders all 3+ stories, updates metadata with timestamps
```

---

## Git Workflow & Versioning

### Tag Stories:

```bash
git tag -a "story/tho-sua-xe-dem-mua@v1" -m "Thợ Sửa Xe Đêm Mưa v1"
git tag -a "story/loi-nhan-gui-vo@v1" -m "Lời Nhân Gửi Vợ v1"
```

### .gitignore:

```
# Don't commit render outputs or audio files
stories/*/renders/*.mp4
stories/*/renders/*.png
stories/*/voice/*.mp3
out/
.env
```

### Why?

- Renders are build artifacts (regenerate anytime)
- Audio files are large (upload to storage separately)
- Story data (`storyboard.ts`, `metadata.json`) ARE committed (version control)

---

## Reusable Component Libraries (Phase 7)

### Character Rigs:

All stored in `src/components/characters/`:
- `Soldier.tsx` — 3 outfits
- `Mother.tsx` — 2 outfits
- `OngBa.tsx` — mechanic rig
- `Son.tsx` — young man
- `Student.tsx` — 3 hoodie colors
- `Passerby.tsx` — villagers
- ... (9+ total)

**ANY story** can use **ANY character** without modification.

### Backgrounds:

All stored in `src/components/backgrounds/`:
- `repair_shop_night.ts` — repair shop at night (warm)
- `mountain_pass_rain.ts` — mountain road in rain
- `repair_shop_warm_ending.ts` — repair shop warm ending
- ... (9+ total)

**ANY story** can compose **ANY combination** of backgrounds.

### Props:

All stored in `src/components/props/`:
- `Motorbike.tsx` — 3 states: upright, fallen, push
- `Door.tsx` — wooden door for knocking
- ... (extensible)

---

## Example: "Thợ Sửa Xe Đêm Mưa" Story

### File Structure:

```
stories/tho-sua-xe-dem-mua/
├── storyboard.ts (304 lines, 16 scenes)
├── metadata.json
├── voice/
│   └── audio.mp3 (29.47s, voice ID: UsgbMVmY3U59ijwK5mdh)
└── renders/
    ├── video_latest.mp4 (latest render)
    └── video_v1.mp4 (archive)
```

### Key Data Points:

- **FPS**: 30
- **Width × Height**: 1080 × 1920 (YouTube Shorts)
- **Scenes**: 16 beats
- **Duration**: 29.47 seconds
- **Characters**: OngBa, Son, Student, Passerby
- **Backgrounds**: repair_shop_night, mountain_pass_rain, repair_shop_warm_ending
- **Mood Palette**: night (0.6 rain), warm indoor (ending)

### Rendering:

```bash
ACTIVE_STORY=tho-sua-xe-dem-mua npx remotion render MainVideo stories/tho-sua-xe-dem-mua/renders/video_latest.mp4 --overwrite
```

---

## Performance & Scalability

### Why This Scales to 100+ Stories:

1. **No Code Duplication**: Each story is pure data (~300 lines per story)
2. **Shared Rendering Engine**: Core code (~1000 lines) renders ANY story
3. **Reusable Components**: 9+ characters × 100 stories = 100 unique videos from 9 rigs
4. **Parallel Rendering**: Batch script renders N stories in parallel (Phase 4)
5. **Lazy Loading**: Stories load on-demand (don't all load at once)

### Memory Usage:

- **Per-Story Data**: ~100 KB (storyboard.ts + metadata.json)
- **Core Engine**: ~500 KB (src/ code)
- **Total for 100 stories**: ~10 MB code + 10 MB data = **~20 MB** (tiny)

### Render Time:

- **Per-Video**: ~30s to render 30s video at 30fps (Remotion can parallelize)
- **100 Videos**: ~50 min if rendering 2 at a time

---

## Next Steps (Future Phases)

- **Phase 4**: Create `scripts/create-story.ts` for boilerplate generation
- **Phase 5**: Setup Git tagging + version management
- **Phase 6**: Test rendering pipeline with existing stories
- **Phase 7**: Extract pose/animation libraries + reusable components
- **Phase 8**: Write automation + deployment scripts

---

## Questions?

- **How do I add a new character?** Create `src/components/characters/NewCharacter.tsx`, register it in `CHARACTER_REGISTRY`
- **How do I add a new background?** Create `src/components/backgrounds/NewBg.tsx`, add to `BgKind` union
- **How do I modify the UI (subtitles)?** Edit `src/components/Subtitles.tsx` — changes affect all stories
- **How do I change character scales globally?** Edit `src/types/config.ts` SCALES — regenerate all stories

**Everything is data-driven. Code changes are rare. Story changes are daily.**
