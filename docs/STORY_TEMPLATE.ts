import type {Storyboard, SceneActor} from '../../src/types/storyboard';

/**
 * NEW_STORY_TEMPLATE — the frozen-engine schema.
 *
 * INSTRUCTIONS:
 * 1. Replace __STORY_SLUG__ with the actual slug (lowercase, hyphens).
 * 2. Create the folder: stories/__STORY_SLUG__/
 * 3. Generate the narration into stories/__STORY_SLUG__/voice/audio.mp3:
 *      node scripts/generate-voice.cjs __STORY_SLUG__
 * 4. Add a BGM bed (optional) into stories/__STORY_SLUG__/bgm/bgm.mp3.
 * 5. Write the scenes array below — each scene is one beat from the script.
 *    - every scene picks one of the 3 LAYOUT PRESETS
 *      (solo_center | two_shot | desk_interview),
 *    - every actor declares only its LOOK / POSE / FACING / PROP,
 *    - ZERO pixel coordinates in a storyboard.
 * 6. Run `npm run prep` — it measures the narration, writes AUDIO_DURATION /
 *    TOTAL_DURATION and builds public/audio/__STORY_SLUG__.mp3.
 * 7. Run `npm run check:grid && npm run check:geometry` before rendering.
 *
 * The bottom 20% of the frame is reserved for the channel UI overlay:
 * nothing (actor, shoe, prop, bubble, subtitle) may enter y > 1536.
 */

export const FPS = 30;
export const W = 1080;
export const H = 1920;

/** Exact narration length in seconds, measured with ffprobe. */
export const AUDIO_DURATION = 0.0; // TODO: set to the measured narration length
/** Grace tail after the last spoken word. */
export const TAIL = 1.5;
/** Total duration in frames — never hardcode this. */
export const TOTAL_DURATION = Math.ceil((AUDIO_DURATION + TAIL) * FPS);

/** One recurring look — copy the pattern for each character in the story. */
const LEAD_LOOK = {
  hairStyle: 'short' as const,
  hairColor: '#23282C',
  shirtColor: '#B9BFC4',
  outfit: 'casual' as const,
};

export const storyboard: Storyboard = {
  fps: FPS,
  width: W,
  height: H,
  /** The mixed track `npm run prep` builds into public/audio/. */
  audioSrc: 'audio/__STORY_SLUG__.mp3',
  scenes: [
    // SCENE TEMPLATE (copy-paste and customize):
    // {
    //   id: 's01-opening',
    //   start: 0.0,
    //   duration: 1.5,
    //   bg: 'village_road',
    //   mood: 'warm',
    //   camera: {kind: 'push_in', from: 1.0, to: 1.1},
    //   layout: 'solo_center',
    //   actors: [
    //     {look: LEAD_LOOK, expression: 'sad', pose: 'stand'},
    //   ] as SceneActor[],
    // },
  ],
};
