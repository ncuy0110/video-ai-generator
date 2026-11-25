// Strict data contracts for the data-driven Remotion storyboard.
//
// ── FREEZE-ENGINE ARCHITECTURE (refactor/lean-pipeline) ─────────────────────
// `src/components/` is FROZEN INFRASTRUCTURE. A new story is produced by
// editing DATA ONLY: `src/data/storyboard.ts`, `src/data/subtitles.ts`,
// `public/backgrounds/*.png` and the audio files.
//
// The storyboard NEVER contains pixel coordinates. It names one of the 3
// canonical LAYOUTS and describes each actor with a small, closed set of
// look/pose/prop options. All geometry lives in `src/components/layouts.ts`
// and `src/components/characters/StickActor.tsx`.
//
// No timing is hardcoded in rendering components — everything comes from
// src/data/storyboard.ts.

export type Expression =
  | 'neutral'
  | 'sad'
  | 'cry'
  | 'happy'
  | 'surprised'
  | 'angry';

/* ── the 3 canonical stagings ─────────────────────────────────────────────── */

export type LayoutName = 'solo_center' | 'two_shot' | 'desk_interview';

/* ── the closed vocabulary of a character ─────────────────────────────────── */

export type StickHairStyle = 'short' | 'bun' | 'messy' | 'parted_gray';
export type StickOutfit = 'casual' | 'suit' | 'workwear' | 'ao_ba_ba';
export type StickPose = 'stand' | 'walk' | 'sit' | 'crouch';
export type StickFacing = 'left' | 'right';
export type StickProp = 'none' | 'banh_mi' | 'banh_mi_half' | 'cv_folder' | 'wrench';
export type StickGesture = 'idle' | 'offer' | 'shake';

export type BgKind =
  | 'courtyard'
  | 'village_gate'
  | 'village_road'
  | 'bombing'
  | 'cemetery'
  | 'rice_field'
  | 'house_repair'
  | 'dinner_interior'
  | 'night_bedroom'
  | 'war_night'
  | 'repair_shop_night'
  | 'mountain_pass_rain'
  | 'repair_shop_warm_ending'
  // ---- "Nửa ổ bánh mì" dedicated backgrounds ----
  | 'rainy_alley_shelter'
  | 'city_struggle_rain'
  | 'corp_lobby_exterior'
  | 'ceo_office_interior'
  | 'warm_sunrise_city';

export type CameraMove =
  | {kind: 'push_in'; from: number; to: number}
  | {kind: 'pull_out'; from: number; to: number}
  | {kind: 'pan'; fromX: number; toX: number}
  | {kind: 'shake'; amount: number}
  /** locked-off shot — still gets the subtle handheld micro-motion */
  | {kind: 'static'; from: number; to: number};

/**
 * How a character LOOKS. Purely cosmetic — never affects geometry.
 * These are the only wardrobe options the frozen engine understands.
 */
export interface ActorLook {
  hairStyle: StickHairStyle;
  hairColor: string;
  shirtColor: string;
  outfit: StickOutfit;
  /** necktie colour — only used when `outfit` is 'suit' */
  tieColor?: string;
  /** visible backpack straps */
  backpack?: boolean;
  /** forehead / cheek wrinkle lines (older character) */
  ageLines?: boolean;
}

/**
 * One actor in a scene.
 *
 * POSITION IS NEVER WRITTEN HERE — it comes from the scene's `layout`.
 * The actor may only override the *pose/facing/scale* slots of the preset
 * (e.g. the CEO stands up for the handshake beat).
 */
export interface SceneActor {
  look: ActorLook;
  expression?: Expression;
  pose?: StickPose;
  /** override the preset's facing (which hand reaches out) */
  facing?: StickFacing;
  /** a prop welded to the active hand — never a separate scene prop */
  heldProp?: StickProp;
  /** 'offer' = arm extended toward the partner, 'shake' = handshake */
  gesture?: StickGesture;
  /** uniform scale override */
  scale?: number;
  /** per-scene speech window in seconds (lip-sync open/close) */
  talk?: {from: number; to: number};
}

export interface Scene {
  id: string;
  /** seconds, relative to composition start */
  start: number;
  duration: number;
  bg: BgKind;
  /** warm indoor vs cool outdoor grade */
  mood?: 'warm' | 'cool' | 'night';
  /** THE 3 canonical stagings — pick one, never hand-place pixels */
  layout: LayoutName;
  /** the actors in this scene, matched 1:1 with the layout's actor slots */
  actors: SceneActor[];
  camera: CameraMove;
  /** optional direct speech bubble above the actor at `actorIndex` */
  bubble?: {text: string; actorIndex: number};
  /** rain intensity 0..1 (default 0.5 night rain, 1.0 storm) */
  rain?: number;
  /** override the layout's desk foreground (default: the layout decides) */
  desk?: boolean;
  /** render floating red "TỪ CHỐI" rejection stamps (struggle montage) */
  rejectionStamps?: boolean;
  /** render a translucent flashback vignette (half bánh mì memory) */
  flashback?: boolean;
  /** big centered overlay title card text, e.g. "10 năm sau..." */
  titleCard?: string;
}

export interface Storyboard {
  fps: number;
  width: number;
  height: number;
  audioSrc: string;
  scenes: Scene[];
}

export const TOTAL_DURATION = (s: Storyboard): number =>
  s.scenes.reduce((m, sc) => Math.max(m, sc.start + sc.duration), 0);
