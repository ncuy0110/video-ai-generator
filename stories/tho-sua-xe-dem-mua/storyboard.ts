import type {Storyboard} from '../../src/types/storyboard';

// THO SUA XE DEM MUA v2 — OVERHAUL (voice UsgbMVmY3U59ijwK5mdh, 1.4x = 29.47s).
// Verbatim narration, 16 beats. New bgs: repair_shop_night / mountain_pass_rain /
// repair_shop_warm_ending (dark navy #0b132b, warm bulb #ffb703).
//
// ── MIGRATED TO THE FROZEN ENGINE (refactor/lean-pipeline) ───────────────────
// The old storyboard used per-character rigs (ongba / son / student / passerby),
// hardcoded `x` + `groundY` pixels, a `bike` scene prop, 3-actor scenes and
// poses (`crouch_repair`, `push_bike`, `collapse_roadside`, `kneel`) that the
// single `StickActor` engine does not implement.
//
// Every scene below now names one of the 3 LAYOUT PRESETS and describes each
// actor only by its LOOK / POSE / FACING / PROP.
//
// KNOWN LIMITATION: the frozen engine has exactly 3 layouts, so scenes that
// used to have 3 actors are now 2. The bike prop and the roadside-collapse
// rig are gone. If this story is ever re-shot, re-stage those beats around
// `two_shot` + the `wrench` prop, or ask for an engine upgrade.

export const FPS = 30;
export const W = 1080;
export const H = 1920;

const BA_LOOK = {
  hairStyle: 'parted_gray' as const,
  hairColor: '#7A828A',
  shirtColor: '#36454F',
  outfit: 'workwear' as const,
  ageLines: true,
};

const STUDENT_BLUE = {
  hairStyle: 'messy' as const,
  hairColor: '#23282C',
  shirtColor: '#4a7c8c',
  outfit: 'casual' as const,
  backpack: true,
};

const STUDENT_RUST = {
  hairStyle: 'short' as const,
  hairColor: '#23282C',
  shirtColor: '#c26c48',
  outfit: 'casual' as const,
  backpack: true,
};

const SON_LOOK = {
  hairStyle: 'short' as const,
  hairColor: '#23282C',
  shirtColor: '#5C6B73',
  outfit: 'workwear' as const,
};

const PASSERBY_LOOK = {
  hairStyle: 'short' as const,
  hairColor: '#3A2A20',
  shirtColor: '#4A4A4A',
  outfit: 'casual' as const,
};

export const storyboard: Storyboard = {
  fps: FPS,
  width: W,
  height: H,
  audioSrc: 'audio.mp3',
  scenes: [
    {
      id: 's01-rain-shop',
      start: 0,
      duration: 1.45,
      bg: 'repair_shop_night',
      mood: 'night',
      camera: {kind: 'push_in', from: 1.0, to: 1.08},
      layout: 'solo_center',
      rain: 0.6,
      actors: [
        {look: BA_LOOK, expression: 'sad', pose: 'stand', heldProp: 'wrench', talk: {from: 0.1, to: 1.3}},
      ],
    },
    {
      id: 's02-ba-shop',
      start: 1.45,
      duration: 1.45,
      bg: 'repair_shop_night',
      mood: 'night',
      camera: {kind: 'push_in', from: 1.02, to: 1.1},
      layout: 'solo_center',
      rain: 0.6,
      actors: [
        {look: BA_LOOK, expression: 'sad', pose: 'stand', heldProp: 'wrench', talk: {from: 0.1, to: 1.3}},
      ],
    },
    {
      id: 's03-open-free',
      start: 2.9,
      duration: 1.44,
      bg: 'repair_shop_night',
      mood: 'night',
      camera: {kind: 'push_in', from: 1.0, to: 1.08},
      layout: 'two_shot',
      rain: 0.6,
      actors: [
        {look: BA_LOOK, expression: 'sad', pose: 'crouch', heldProp: 'wrench', talk: {from: 0.1, to: 1.3}},
        {look: STUDENT_BLUE, expression: 'sad', pose: 'stand'},
      ],
    },
    {
      id: 's04-push-pass',
      start: 4.34,
      duration: 1.77,
      bg: 'repair_shop_night',
      mood: 'night',
      camera: {kind: 'pan', fromX: 30, toX: -30},
      layout: 'two_shot',
      rain: 0.6,
      actors: [
        {look: STUDENT_BLUE, expression: 'sad', pose: 'walk', talk: {from: 0.1, to: 1.6}},
        {look: BA_LOOK, expression: 'sad', pose: 'stand'},
      ],
    },
    {
      id: 's05-khor',
      start: 6.11,
      duration: 1.77,
      bg: 'repair_shop_night',
      mood: 'night',
      camera: {kind: 'pan', fromX: -20, toX: 20},
      layout: 'two_shot',
      rain: 0.6,
      bubble: {text: 'Sửa không lấy tiền lấy gì nuôi tiệm?', actorIndex: 0},
      actors: [
        {look: PASSERBY_LOOK, expression: 'neutral', pose: 'stand', talk: {from: 0.1, to: 1.6}},
        {look: BA_LOOK, expression: 'sad', pose: 'stand'},
      ],
    },
    {
      id: 's06-no-money',
      start: 7.88,
      duration: 1.55,
      bg: 'repair_shop_night',
      mood: 'night',
      camera: {kind: 'push_in', from: 1.0, to: 1.1},
      layout: 'two_shot',
      rain: 0.6,
      bubble: {text: 'Sửa không lấy tiền lấy gì nuôi tiệm?', actorIndex: 0},
      actors: [
        {look: PASSERBY_LOOK, expression: 'neutral', pose: 'stand', talk: {from: 0.1, to: 1.4}},
        {look: BA_LOOK, expression: 'sad', pose: 'stand'},
      ],
    },
    {
      id: 's07-feed-shop',
      start: 9.43,
      duration: 1.54,
      bg: 'repair_shop_night',
      mood: 'night',
      camera: {kind: 'push_in', from: 1.0, to: 1.08},
      layout: 'two_shot',
      rain: 0.6,
      actors: [
        {look: PASSERBY_LOOK, expression: 'neutral', pose: 'stand', talk: {from: 0.1, to: 1.4}},
        {look: BA_LOOK, expression: 'sad', pose: 'stand'},
      ],
    },
    {
      id: 's08-smile-repair',
      start: 10.97,
      duration: 1.54,
      bg: 'repair_shop_night',
      mood: 'night',
      camera: {kind: 'push_in', from: 1.05, to: 1.15},
      layout: 'solo_center',
      rain: 0.6,
      bubble: {text: 'Tụi nhỏ đi học xa nhà, giúp được thì giúp.', actorIndex: 0},
      actors: [
        {look: BA_LOOK, expression: 'happy', pose: 'crouch', heldProp: 'wrench', talk: {from: 0.1, to: 1.4}},
      ],
    },
    {
      id: 's09-help-kids',
      start: 12.51,
      duration: 1.73,
      bg: 'repair_shop_night',
      mood: 'night',
      camera: {kind: 'push_in', from: 1.0, to: 1.1},
      layout: 'two_shot',
      rain: 0.6,
      bubble: {text: 'Tụi nhỏ đi học xa nhà, giúp được thì giúp.', actorIndex: 0},
      actors: [
        {look: BA_LOOK, expression: 'happy', pose: 'crouch', heldProp: 'wrench', talk: {from: 0.1, to: 1.6}},
        {look: STUDENT_BLUE, expression: 'happy', pose: 'stand'},
      ],
    },
    {
      id: 's10-son-push',
      start: 14.24,
      duration: 1.74,
      bg: 'mountain_pass_rain',
      mood: 'night',
      camera: {kind: 'pan', fromX: 40, toX: -40},
      layout: 'solo_center',
      rain: 1.0,
      actors: [
        {look: SON_LOOK, expression: 'sad', pose: 'walk', talk: {from: 0.1, to: 1.6}},
      ],
    },
    {
      id: 's11-out-of-gas',
      start: 15.98,
      duration: 1.73,
      bg: 'mountain_pass_rain',
      mood: 'night',
      camera: {kind: 'pan', fromX: 40, toX: -40},
      layout: 'two_shot',
      rain: 1.0,
      actors: [
        {look: SON_LOOK, expression: 'sad', pose: 'walk', talk: {from: 0.1, to: 1.6}},
        {look: PASSERBY_LOOK, expression: 'neutral', pose: 'walk'},
      ],
    },
    {
      id: 's12-no-help',
      start: 17.71,
      duration: 2.27,
      bg: 'mountain_pass_rain',
      mood: 'night',
      camera: {kind: 'shake', amount: 2},
      layout: 'two_shot',
      rain: 1.0,
      actors: [
        {look: SON_LOOK, expression: 'sad', pose: 'walk', talk: {from: 0.1, to: 2.1}},
        {look: PASSERBY_LOOK, expression: 'neutral', pose: 'walk'},
      ],
    },
    {
      id: 's13-heavy-rain',
      start: 19.98,
      duration: 2.27,
      bg: 'mountain_pass_rain',
      mood: 'night',
      camera: {kind: 'shake', amount: 4},
      layout: 'solo_center',
      rain: 1.0,
      actors: [
        {look: SON_LOOK, expression: 'cry', pose: 'walk', talk: {from: 0.1, to: 2.1}},
      ],
    },
    {
      id: 's14-collapse',
      start: 22.25,
      duration: 2.26,
      bg: 'mountain_pass_rain',
      mood: 'night',
      camera: {kind: 'shake', amount: 8},
      layout: 'two_shot',
      rain: 1.0,
      actors: [
        {look: SON_LOOK, expression: 'sad', pose: 'crouch'},
        {look: BA_LOOK, expression: 'cry', pose: 'crouch'},
      ],
    },
    {
      id: 's15-oath',
      start: 24.51,
      duration: 2.48,
      bg: 'repair_shop_warm_ending',
      mood: 'night',
      camera: {kind: 'pull_out', from: 1.12, to: 1.0},
      layout: 'two_shot',
      rain: 0.6,
      actors: [
        {look: BA_LOOK, expression: 'sad', pose: 'stand', talk: {from: 0.1, to: 2.3}},
        {look: STUDENT_RUST, expression: 'sad', pose: 'stand'},
      ],
    },
    {
      id: 's16-never-alone',
      start: 26.99,
      duration: 2.48,
      bg: 'repair_shop_warm_ending',
      mood: 'night',
      camera: {kind: 'pull_out', from: 1.1, to: 1.0},
      layout: 'two_shot',
      rain: 0.6,
      actors: [
        {look: BA_LOOK, expression: 'happy', pose: 'stand', talk: {from: 0, to: 2.3}},
        {look: STUDENT_BLUE, expression: 'happy', pose: 'stand'},
      ],
    },
  ],
};
