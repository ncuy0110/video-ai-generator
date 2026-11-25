import type {Storyboard} from '../../src/types/storyboard';

// BAT CHAO — Story 2 (voice TSQmL8GUTyX83rgaewuP, duration ~45s)
// PLACEHOLDER: This storyboard is a boilerplate template to maintain structure.
// TODO: Reconstruct from video analysis or archived project files.
//
// ── FROZEN-ENGINE SCHEMA ────────────────────────────────────────────────────
// Every scene names one of the 3 LAYOUT PRESETS. No pixel coordinates.
// To fill this story in, replace each scene with real beats, keeping the
// `layout` field and the `look` blocks.

export const FPS = 30;
export const W = 1080;
export const H = 1920;

const SOLDIER_LOOK = {
  hairStyle: 'short' as const,
  hairColor: '#23282C',
  shirtColor: '#6B7745',
  outfit: 'workwear' as const,
};

const VILLAGER_LOOK = {
  hairStyle: 'short' as const,
  hairColor: '#3A2A20',
  shirtColor: '#d9cdb8',
  outfit: 'casual' as const,
};

export const storyboard: Storyboard = {
  fps: FPS,
  width: W,
  height: H,
  audioSrc: '/stories/bat-chao/voice/audio.mp3',
  scenes: [
    // PLACEHOLDER SCENE STRUCTURE
    // Story beats: soldier evacuation, bombing, comrade sacrifice, battlefield loss.
    {
      id: 's00-placeholder',
      start: 0,
      duration: 1.0,
      bg: 'village_road',
      mood: 'warm',
      camera: {kind: 'push_in', from: 1.0, to: 1.1},
      layout: 'two_shot',
      actors: [
        {look: SOLDIER_LOOK, expression: 'sad', pose: 'stand'},
        {look: VILLAGER_LOOK, expression: 'neutral', pose: 'stand'},
      ],
    },
  ],
};
