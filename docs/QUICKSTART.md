# Quick Start Guide

## For Developers: Rendering Videos

### Prerequisites

```bash
npm install
# Remotion, TypeScript, React already set up
```

### Render Current Story

```bash
# Renders "tho-sua-xe-dem-mua" (default)
npx remotion render MainVideo out/video.mp4

# Or preview in studio first
npx remotion studio
```

### Render a Different Story

```bash
# Render "loi-nhan-gui-vo"
ACTIVE_STORY=loi-nhan-gui-vo npx remotion render MainVideo out/video.mp4

# Or preview first
ACTIVE_STORY=loi-nhan-gui-vo npx remotion studio
```

### List All Stories

```bash
grep "AVAILABLE_STORIES" src/loaders/loadStory.ts
# Shows: tho-sua-xe-dem-mua, loi-nhan-gui-vo, bat-chao
```

---

## For Creators: Adding a New Story

### 1. Create Story Directory

```bash
mkdir -p stories/my-story/voice
mkdir -p stories/my-story/renders
```

### 2. Create Storyboard Data

Copy template and fill in:

```bash
cp docs/STORY_TEMPLATE.ts stories/my-story/storyboard.ts
# Edit storyboard.ts with your scene data
```

### 3. Create Metadata

```bash
# Create stories/my-story/metadata.json
{
  "slug": "my-story",
  "title": "My New Story",
  "voiceId": "YOUR_ELEVENLABS_VOICE_ID",
  "voiceSettings": {
    "stability": 0.55,
    "similarity_boost": 0.75
  },
  "createdDate": "2026-11-25",
  "version": 1,
  "status": "draft",
  "characters": ["soldier", "mother"],
  "backgrounds": ["courtyard", "cemetery"],
  "duration": 45.0
}
```

### 4. Add Story to Registry

Edit `src/loaders/loadStory.ts`:

```typescript
export const AVAILABLE_STORIES = [
  'tho-sua-xe-dem-mua',
  'loi-nhan-gui-vo',
  'bat-chao',
  'my-story',  // ADD THIS LINE
] as const;
```

### 5. Add Audio File

```bash
# Copy your voice narration to:
# stories/my-story/voice/audio.mp3

# Make sure duration matches metadata.duration
```

### 6. Render Your Story

```bash
ACTIVE_STORY=my-story npx remotion render MainVideo stories/my-story/renders/video_latest.mp4
```

---

## Understanding Story Data Structure

### Storyboard File (`storyboard.ts`)

Each story has 1-20+ scenes. Each scene = 1 camera shot + 1-3 seconds of video.

**Example Scene:**

```typescript
{
  id: 's01-opening',
  start: 0,
  duration: 1.45,
  bg: 'repair_shop_night',  // background
  mood: 'night',
  camera: {kind: 'push_in', from: 1.0, to: 1.08},
  subtitle: 'Đêm nào trời mưa,',  // 3-6 words
  actors: [
    {
      who: 'ongba',
      x: 420,                // horizontal position (0-1080)
      groundY: 1070,         // vertical ground line
      scale: 1.5,            // character size
      view: 'front',         // which direction they face
      pose: 'stand',         // body position
      expression: 'sad',     // face emotion
      outfit: 'mechanic_shirt',  // clothing
      arm: 'idle',           // arm action
      talk: {from: 0.1, to: 1.3}  // when mouth is open
    }
  ],
  rain: 0.6,  // rain intensity (0-1)
  bike: 'upright',  // motorbike state
  bikeX: 680,
  bikeGroundY: 1070,
  bikeScale: 1.5
}
```

### Metadata File (`metadata.json`)

Tracks story info for versioning + YouTube integration.

```json
{
  "slug": "tho-sua-xe-dem-mua",
  "title": "Thợ Sửa Xe Đêm Mưa",
  "voiceId": "UsgbMVmY3U59ijwK5mdh",
  "createdDate": "2026-11-25",
  "lastRender": "2026-11-25T04:30:00Z",
  "version": 1,
  "status": "published",
  "youtubeUrl": "https://youtube.com/shorts/abc123",
  "viewCount": 1234,
  "duration": 29.47
}
```

---

## Customizing Characters

### Available Characters

- **Soldier** — adult male, 3 outfits (soldier, civilian, elder)
- **Mother** — adult female, 2 outfits (ao_ba_ba, ill)
- **OngBa** — elderly male mechanic
- **Son** — teenage boy
- **Student** — young person, 3 hoodie colors
- **Passerby** — villager/merchant
- **Villager** — generic villager
- **Comrade** — soldier ally

### Available Poses

- **stand** — standing neutral
- **walk** — mid-stride walking
- **kneel** — on knees
- **sit** — sitting
- **lie** — lying down
- **lie_in_bed** — lying in bed
- **crouch_repair** — crouching to fix things
- **push_bike** — pushing a motorbike

### Available Expressions

- **neutral** — calm face
- **sad** — sadness
- **cry** — crying tears
- **happy** — smiling
- **surprised** — shocked
- **angry** — rage

### Available Arm Actions

- **idle** — arms at rest
- **knock_door** — knocking motion
- **hug** — hugging position
- **hold_hand** — holding hands
- **point** — pointing gesture
- **carry_plow** — carrying plow
- **repair** — fixing things
- **grip_bike** — gripping bike handles

---

## Customizing Backgrounds

### Available Backgrounds

- **repair_shop_night** — repair shop at night (warm)
- **mountain_pass_rain** — mountain road in rain
- **repair_shop_warm_ending** — repair shop warm ending
- **courtyard** — village courtyard
- **village_gate** — village entrance
- **village_road** — dirt road
- **bombing** — war scene
- **cemetery** — graveyard
- **rice_field** — farm land
- **house_repair** — home repairs
- **dinner_interior** — family dinner
- **night_bedroom** — bedroom at night
- **war_night** — night battlefield

---

## Camera Types

Each scene has 1 camera move:

```typescript
camera: {
  kind: 'push_in',      // Zoom in toward subject
  from: 1.0,            // Start scale
  to: 1.08              // End scale
}

// OR
camera: {
  kind: 'pull_out',     // Zoom out away from subject
  from: 1.1,
  to: 1.0
}

// OR
camera: {
  kind: 'pan',          // Pan left/right
  fromX: 30,            // Start X offset
  toX: -30              // End X offset
}

// OR
camera: {
  kind: 'shake',        // Shake/vibrate
  amount: 2.0           // Shake intensity
}
```

---

## Mood Tints

Each scene can have a mood that tints the entire frame:

```typescript
mood: 'warm'    // Warm indoor light (amber tint)
mood: 'cool'    // Cool outdoor light (blue tint)
mood: 'night'   // Dark night (deep blue/purple)
```

---

## Tips for Best Results

### Safe Zones

Characters must stay above `groundY: 1380` to avoid YouTube Shorts overlays.

```typescript
// GOOD (safe)
{who: 'soldier', x: 540, groundY: 1450, ...}

// BAD (gets cut off)
{who: 'soldier', x: 540, groundY: 1600, ...}
```

### Subtitles

Keep to 3–6 words per subtitle. They appear at the bottom of the frame.

```typescript
subtitle: 'Đêm nào trời mưa,'  // 4 words ✓
subtitle: 'The evening when it rains and the old mechanic man who fixes motorcycles for free even though he is poor',  // Too long ✗
```

### Audio Timing

Your voice narration should match the storyboard duration exactly.

```typescript
// If storyboard total duration is 29.47 seconds,
// Your audio.mp3 must also be 29.47 seconds

// Calculate total duration:
const totalDuration = Math.max(...scenes.map(s => s.start + s.duration));
// If last scene ends at 29.47s, your audio must be 29.47s
```

### Character Positioning

Use `x: 540` (center) as default. Place characters left/right relative to center.

```typescript
x: 300    // Far left
x: 540    // Center
x: 780    // Far right
```

---

## Rendering Options

### Preview in Studio (Before Render)

```bash
ACTIVE_STORY=my-story npx remotion studio
# Opens web player at localhost:3000
# Adjust timing, positions, test before final render
```

### Fast Test Render (1 second)

```bash
ACTIVE_STORY=my-story npx remotion render MainVideo test.mp4 --end-frame=30
# Renders only first 1 second (30 frames @ 30fps)
```

### Full Render

```bash
ACTIVE_STORY=my-story npx remotion render MainVideo stories/my-story/renders/video_latest.mp4 --concurrency=2
# Renders entire video, up to 2 parallel threads
```

### Render with Custom Codec

```bash
ACTIVE_STORY=my-story npx remotion render MainVideo output.mp4 --codec=h264 --crf=20
# CRF 20 = high quality (smaller file, slower render)
# CRF 28 = medium quality (default)
```

---

## Troubleshooting

### "Story not found"

Check `src/loaders/loadStory.ts` has your slug in `AVAILABLE_STORIES`.

### "Cannot find audio file"

Make sure `stories/my-story/voice/audio.mp3` exists and is readable.

### Characters look wrong

Check character `outfit` matches available outfits for that character type. See `src/components/characters/`.

### Video playback issues

Make sure `metadata.duration` matches your actual storyboard duration.

```typescript
// In storyboard.ts, calculate:
const TOTAL_DURATION = Math.max(
  ...scenes.map(s => s.start + s.duration)
);
// Should match metadata.duration value
```

### Rendering is slow

Remotion renders at 30fps. A 30-second video = 900 frames. With effects + characters, expect:

- Studio preview: real-time
- Full render: ~30 seconds for a 30-second video (1:1 ratio)
- With --concurrency=2: ~20 seconds (depends on CPU cores)

---

## Next: See Full Architecture

For deeper understanding, read `docs/ARCHITECTURE.md`.

For automation scripts (Phase 4+), see `scripts/` directory.

---

**Happy storytelling! 🎬**
