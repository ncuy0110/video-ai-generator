import type {Storyboard} from '../../src/types/storyboard';

// LOI NHAN GUI VO — Story 1 (voice TSQmL8GUTyX83rgaewuP, duration ~50.944s)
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

const MOTHER_LOOK = {
  hairStyle: 'bun' as const,
  hairColor: '#B8BDC2',
  shirtColor: '#b9a68e',
  outfit: 'ao_ba_ba' as const,
  ageLines: true,
};

export const storyboard: Storyboard = {
  fps: FPS,
  width: W,
  height: H,
  audioSrc: '/stories/loi-nhan-gui-vo/voice/audio.mp3',
  scenes: [
    // PLACEHOLDER SCENE STRUCTURE
    // Story beats: soldier returns after war, mother doesn't recognize him at first,
    // village gossips that he's an impostor, hug scene, confession on deathbed, reveal.
    {
      id: 's00-placeholder',
      start: 0,
      duration: 1.0,
      bg: 'courtyard',
      mood: 'warm',
      camera: {kind: 'push_in', from: 1.0, to: 1.1},
      layout: 'two_shot',
      actors: [
        {look: SOLDIER_LOOK, expression: 'sad', pose: 'stand'},
        {look: MOTHER_LOOK, expression: 'neutral', pose: 'stand'},
      ],
    },
  ],
};
