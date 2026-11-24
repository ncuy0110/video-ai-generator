import type {Storyboard} from '../../src/types/storyboard';

// LOI NHAN GUI VO — Story 1 (voice TSQmL8GUTyX83rgaewuP, duration ~50.944s)
// PLACEHOLDER: This storyboard will be populated with full scene data.
// For now, it serves as a boilerplate template to maintain structure.
// TODO: Reconstruct from video analysis or archived project files.

export const FPS = 30;
export const W = 1080;
export const H = 1920;

const SOLDIER = 1.5;
const MOTHER = 1.25;

export const storyboard: Storyboard = {
  fps: FPS,
  width: W,
  height: H,
  audioSrc: '/stories/loi-nhan-gui-vo/voice/audio.mp3',
  scenes: [
    // PLACEHOLDER SCENE STRUCTURE
    // Story beats: soldier returns after war, mother doesn't recognize him at first,
    // village gossips that he's an impostor, hug scene, confession on deathbed, reveal.
    // 
    // Replace this with actual scene data from archived project files.
    {
      id: 's00-placeholder',
      start: 0,
      duration: 1.0,
      bg: 'courtyard',
      mood: 'warm',
      camera: {kind: 'push_in', from: 1.0, to: 1.1},
      subtitle: 'Placeholder scene',
      actors: [
        {who: 'soldier', x: 540, groundY: 1450, scale: SOLDIER, view: 'front', pose: 'stand', expression: 'sad'},
        {who: 'mother', x: 400, groundY: 1450, scale: MOTHER, view: 'front', pose: 'stand', expression: 'neutral'},
      ],
    },
  ],
};
