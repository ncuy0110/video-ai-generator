// Strict data contracts for the data-driven Remotion storyboard.
// No timing is hardcoded in rendering components — everything comes from src/data/storyboard.ts.

export type Expression =
  | 'neutral'
  | 'sad'
  | 'cry'
  | 'happy'
  | 'surprised'
  | 'angry';

export type Pose =
  | 'stand'
  | 'walk'
  | 'kneel'
  | 'sit'
  | 'lie'
  | 'lie_in_bed'
  | 'crouch_repair'
  | 'push_bike'
  | 'collapse_roadside';

export type SoldierOutfit = 'soldier' | 'civilian' | 'elder_civilian';
export type MotherOutfit = 'ao_ba_ba' | 'ill';
export type VillagerOutfit = 'non_la' | 'elder_beard';
export type ComradeOutfit = 'soldier';
// Tho-sua-xe story-specific outfits (plain strings, resolved in CharacterRenderer)
export type OngBaOutfit = 'mechanic_shirt';
export type StudentOutfit = 'hoodie_blue' | 'hoodie_rust' | 'shirt_white';
export type SonOutfit = 'jacket_grey';
export type PasserbyOutfit = 'non_la' | 'raincoat' | 'tunic_olive' | 'tunic_brown';

export type View = 'front' | 'side' | 'back' | 'threeQuarterLeft' | 'threeQuarterRight';

export type ArmAction =
  | 'idle'
  | 'knock_door'
  | 'hug'
  | 'hold_hand'
  | 'point'
  | 'carry_plow'
  | 'repair'
  | 'grip_bike';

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
  | 'repair_shop_warm_ending';

export interface ActorPlacement {
  who: 'soldier' | 'mother' | 'villager' | 'comrade' | 'ongba' | 'son' | 'student' | 'passerby';
  /** horizontal anchor in 0..1080 */
  x: number;
  /** strict ground baseline in 0..1920 — every standing/walk/kneel rig locks to this */
  groundY: number;
  /** consistent per-scene scale, never jump mid-scene */
  scale: number;
  view?: View;
  pose?: Pose;
  expression?: Expression;
  outfit?: string;
  arm?: ArmAction;
  /** for point action: which way to point (villagers mirror inward) */
  pointDir?: 'left' | 'right';
  /** per-scene speech window in seconds (lip-sync open/close) */
  talk?: {from: number; to: number};
  /** rain intensity override 0..1 */
  rain?: number;
}

export type CameraMove =
  | {kind: 'push_in'; from: number; to: number}
  | {kind: 'pull_out'; from: number; to: number}
  | {kind: 'pan'; fromX: number; toX: number}
  | {kind: 'shake'; amount: number};

export interface Scene {
  id: string;
  /** seconds, relative to composition start */
  start: number;
  duration: number;
  bg: BgKind;
  /** warm indoor vs cool outdoor grade */
  mood?: 'warm' | 'cool' | 'night';
  actors: ActorPlacement[];
  camera: CameraMove;
  /** sanitized 1-line subtitle, 3–6 words */
  subtitle: string;
  /** optional direct speech bubble above speaker */
  bubble?: {text: string; who: ActorPlacement['who']};
  /** rain intensity 0..1 (default 0.5 night rain, 1.0 storm) */
  rain?: number;
  /** show motorbike prop: upright | fallen | push */
  bike?: 'upright' | 'fallen' | 'push';
  bikeX?: number;
  bikeGroundY?: number;
  /** per-scene bike scale multiplier (default 1.0) */
  bikeScale?: number;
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
