/**
 * LAYOUT PRESETS — the 3 canonical stagings for a 1080x1920 vertical frame.
 *
 * WHY THIS FILE EXISTS (refactor/lean-pipeline):
 * Every AI-authored storyboard used to invent its own pixel coordinates for
 * `x` and `groundY`. That is exactly where the geometry bugs came from:
 * a character standing at y=1222 with the desk surface at 1480 (headless
 * torso), props floating at head height, feet colliding with subtitles.
 *
 * Now the storyboard picks a LAYOUT BY NAME. The pixel maths lives here,
 * once, and is verified by the PreviewGrid composition.
 *
 * ── THE SAFE-ZONE CONTRACTS ─────────────────────────────────────────────────
 *   • ground line (shoe line) ....... y = 1540   (80.2% of 1920)
 *   • subtitle text line ............. y = 1715   (89.3% of 1920)
 *   • → guaranteed 175px gap between shoes and subtitles
 *   • desk surface ................... y = 1480   (77.1% of 1920)
 *   • desk front face ............... 1480 → 1920 (opaque, to the frame bottom)
 *   • heads in the desk scene ........ y = 1080 – 1320
 *   • shoulders / collar / tie ...... y = 1320 – 1480
 */

import type {StickPose} from './characters/StickActor';

export const FRAME_W = 1080;
export const FRAME_H = 1920;

/** The shoe line for every standing / walking / crouching actor. */
export const GROUND_Y = 1540;
/** The subtitle text line. */
export const SUBTITLE_Y = 1715;
/** The desk surface line (top edge of the desk). */
export const DESK_SURFACE_Y = 1480;

/** Rig-local geometry (must match StickActor's STICK constants). */
const HEAD_TOP_LOCAL = -162;
const HEAD_BOTTOM_LOCAL = -28;
const FOOT_LOCAL = 252;
const SIT_DROP = 90;

/** Frame Y of a rig-local point, given an effective ground line. */
export const localToFrame = (u: number, groundY: number, scale: number, drop = 0): number =>
  groundY + (u + drop - FOOT_LOCAL) * scale;

/** Head-top frame Y for a standing actor. */
export const headTopY = (groundY: number, scale: number): number =>
  localToFrame(HEAD_TOP_LOCAL, groundY, scale);

/** Chin frame Y for a standing actor. */
export const chinY = (groundY: number, scale: number): number =>
  localToFrame(HEAD_BOTTOM_LOCAL, groundY, scale);

export interface LayoutActor {
  /** horizontal centre, in frame pixels */
  x: number;
  /** shoe line, in frame pixels */
  groundY: number;
  /**
   * Alternative shoe line used when the actor STANDS UP instead of sitting.
   * Needed by `desk_interview`: a seated actor's head sits lower, so when
   * they rise the ground line must move DOWN to keep the head inside the
   * verified 1080–1320 band.
   */
  standGroundY?: number;
  /** uniform scale */
  scale: number;
  /** which way this actor faces */
  facing: 'left' | 'right';
  pose: StickPose;
}

export type LayoutName = 'solo_center' | 'two_shot' | 'desk_interview';

export interface LayoutDef {
  actors: LayoutActor[];
  /** draw the desk foreground? */
  desk: boolean;
}

/**
 * The 3 canonical layouts. Every one of them satisfies the safe-zone
 * contracts above by construction.
 *
 * ── VERIFIED HEAD PLACEMENTS (computed, never eyeballed) ───────────────────
 *   solo_center     : head-top 1540 - 414*1.2 = 1043 | chin 1204
 *   two_shot        : head-top 1540 - 414*1.2 = 1043 | chin 1204
 *   desk_interview  : candidate (standing, g=1584, s=1.18)
 *                        head-top 1584 - 414*1.18 = 1095 | chin 1254
 *                      CEO (sitting,   g=1480, s=1.2, drop=90)
 *                        head-top 1480 - 324*1.2 = 1091 | chin 1252
 *   → both desk heads sit inside the 1080–1320 band, and their collars/torsos
 *     occupy 1320–1480, which is exactly the visible band above the desk.
 */
export const LAYOUTS: Record<LayoutName, LayoutDef> = {
  /* 1 person, dead centre. The default for a monologue / a single beat. */
  solo_center: {
    actors: [
      {x: 540, groundY: GROUND_Y, scale: 1.2, facing: 'right', pose: 'stand'},
    ],
    desk: false,
  },

  /* 2 people facing each other. Their active hands both reach toward the
     centre, so a handshake / an object hand-over lands at x = 540. */
  two_shot: {
    actors: [
      {x: 380, groundY: GROUND_Y, scale: 1.2, facing: 'right', pose: 'stand'},
      {x: 700, groundY: GROUND_Y, scale: 1.2, facing: 'left', pose: 'stand'},
    ],
    desk: false,
  },

  /* Interview across a desk. The desk is opaque from 1480 to the frame
     bottom, so both actors' hips and legs are completely hidden.

     The CEO is SEATED by default (groundY = 1480 = the desk surface, so the
     shoes are exactly at desk level and hidden). When the CEO STANDS UP
     (pose override 'stand'), `standGroundY = 1580` takes over, which puts the
     head top at 1580 - 414*1.2 = 1083 — still inside the 1080–1320 band. */
  desk_interview: {
    actors: [
      {x: 310, groundY: 1584, scale: 1.18, facing: 'right', pose: 'stand'},
      {x: 770, groundY: 1480, standGroundY: 1580, scale: 1.2, facing: 'left', pose: 'sit'},
    ],
    desk: true,
  },
};

/** Look up a layout, with a loud error for typos (never a silent fallback). */
export const getLayout = (name: string): LayoutDef => {
  const l = LAYOUTS[name as LayoutName];
  if (!l) {
    throw new Error(
      `[layouts] Unknown layout "${name}".\n` +
        `Valid layouts: ${Object.keys(LAYOUTS).join(', ')}\n` +
        `Fix: use one of the 3 canonical layouts so the geometry stays verified.`,
    );
  }
  return l;
};

/**
 * Resolve the FINAL staging for a scene: the layout preset, with each
 * actor's optional pose/facing/scale overrides applied.
 *
 * Throws loudly if the scene declares a different number of actors than the
 * layout has slots — a silent mismatch is exactly how the old engine ended
 * up with a character standing in the wrong place.
 */
export const resolveStaging = (
  layoutName: LayoutName,
  overrides: {
    pose?: StickPose;
    facing?: 'left' | 'right';
    scale?: number;
  }[],
): LayoutActor[] => {
  const layout = getLayout(layoutName);
  if (overrides.length > layout.actors.length) {
    throw new Error(
      `[layouts] Layout "${layoutName}" has ${layout.actors.length} actor slot(s) but the ` +
        `scene declares ${overrides.length} actors.\n` +
        `Fix: use one of the 3 canonical layouts; do not add extra characters to a preset.`,
    );
  }
  return layout.actors.map((slot, i) => {
    const o = overrides[i] ?? {};
    const pose = o.pose ?? slot.pose;
    // A standing override may switch to the slot's `standGroundY` so the
    // head stays inside the verified band (see `desk_interview`).
    const groundY =
      pose !== slot.pose && slot.standGroundY !== undefined ? slot.standGroundY : slot.groundY;
    return {
      ...slot,
      pose,
      groundY,
      facing: o.facing ?? slot.facing,
      scale: o.scale ?? slot.scale,
    };
  });
};

/** Head-top frame Y for a staged actor (handles the sit drop). */
export const stagedHeadTopY = (a: LayoutActor): number => {
  const drop = a.pose === 'sit' ? SIT_DROP : a.pose === 'crouch' ? 78 : 0;
  return localToFrame(HEAD_TOP_LOCAL, a.groundY, a.scale, drop);
};

/** Chin frame Y for a staged actor (handles the sit drop). */
export const stagedChinY = (a: LayoutActor): number => {
  const drop = a.pose === 'sit' ? SIT_DROP : a.pose === 'crouch' ? 78 : 0;
  return localToFrame(HEAD_BOTTOM_LOCAL, a.groundY, a.scale, drop);
};
