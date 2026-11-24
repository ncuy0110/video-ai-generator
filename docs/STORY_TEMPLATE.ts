import type {Storyboard} from '../../src/types/storyboard';

/**
 * NEW_STORY_TEMPLATE
 * 
 * INSTRUCTIONS:
 * 1. Replace __STORY_SLUG__ with actual slug (lowercase, hyphens)
 * 2. Replace __VOICE_ID__ with ElevenLabs voice ID
 * 3. Update FPS, W, H, DURATION if needed (usually stay at 30fps, 1080x1920)
 * 4. Set character scales using SCALES registry from src/types/config.ts
 * 5. Build scenes array: each scene = one beat from the script
 *    - groundY must be ABOVE 1536 (YouTube Shorts 20% overlay)
 *    - Subtitles at bottom 22% (y > 1750)
 *    - 3-6 words max per subtitle
 * 6. Verify audio duration in public/stories/__STORY_SLUG__/voice/audio.mp3 matches TOTAL_DURATION
 */

export const FPS = 30;
export const W = 1080;
export const H = 1920;
export const DURATION = 0.0; // TODO: set to actual duration in seconds

// Character scales (copy from src/types/config.ts or define locally)
// const SCALE_NAME = 1.5; // 150% of base rig size

export const storyboard: Storyboard = {
  fps: FPS,
  width: W,
  height: H,
  audioSrc: '/stories/__STORY_SLUG__/voice/audio.mp3',
  scenes: [
    // SCENE TEMPLATE (copy-paste and customize):
    // {
    //   id: 's01-opening',
    //   start: 0.0,
    //   duration: 1.5,
    //   bg: 'village_road', // or other BgKind
    //   mood: 'warm', // 'warm' | 'cool' | 'night'
    //   camera: {kind: 'push_in', from: 1.0, to: 1.1},
    //   subtitle: '3–6 words verbatim',
    //   actors: [
    //     {who: 'soldier', x: 540, groundY: 1450, scale: 1.5, view: 'front', pose: 'stand', expression: 'sad'},
    //   ],
    // },
  ],
};
