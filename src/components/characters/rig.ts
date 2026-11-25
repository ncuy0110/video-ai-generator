/**
 * SHARED RIG GEOMETRY — single source of truth for the character rigs.
 *
 * WHY THIS FILE EXISTS (25/11/2026):
 * The `armAngle()` helper was copy-pasted into BOTH `Protagonist.tsx` and
 * `BeneficiaryCEO.tsx` and it had its L/R signs INVERTED:
 *
 *     if (arm === 'shake_hand') return side === 'L' ? -62 : 62;
 *
 * With the SVG rotation convention of these rigs (a limb drawn from
 * `translate(±48, -14)` down to `y = +88`), rotating the LEFT arm by a
 * NEGATIVE angle swings its hand to +X (screen right). So the old code made
 * the CEO's LEFT arm reach to the RIGHT — i.e. it poked off the right edge
 * of the frame instead of reaching toward the protagonist.
 *
 * The same duplication meant `SceneRenderer.tsx` had to GUESS where the hand
 * was (`actor.x + 52`, `actor.groundY - 85`), which is why the bánh mì and
 * the CV folder floated up next to the characters' ears.
 *
 * This module exposes:
 *   - the rig constants (so everyone agrees on where the head/hips/feet are)
 *   - `armAngleFor()`  — the ONE correct angle table
 *   - `handLocal()` / `handWorld()` — the exact hand position, so any
 *     hand-held prop can be anchored to it with zero guesswork.
 */

/** All measurements are in rig-local units (before `actor.scale`). */
export const RIG = {
  /** head outline circle radius */
  headR: 67,
  /** head centre Y */
  headCY: -95,
  /** top of the head (headCY - headR) */
  headTopY: -162,
  /** chin / bottom of the head outline */
  headBottomY: -28,
  /** shoulder pivot */
  shoulderX: 48,
  shoulderY: -14,
  /** upper-arm length */
  armLen: 88,
  /** hip pivot */
  hipX: 26,
  hipY: 95,
  /** shoe baseline */
  footY: 252,
} as const;

/** Angle (deg) at which a limb is stretched out horizontally. */
export const REACH_DEG = 62;

/** Angle (deg) at which a limb is raised nearly straight up. */
export const POINT_DEG = 85;

/**
 * How far the whole body drops, per pose. Mirrors the `kneelDrop` value used
 * by the rigs so that hand/foot world positions stay in sync.
 */
export const kneelDropFor = (pose?: string): number => {
  switch (pose) {
    case 'kneel':
      return 60;
    case 'sit':
      return 90;
    case 'crouch_shiver':
      return 78;
    default:
      return 0;
  }
};

export type ReachDir = 'left' | 'right';

/**
 * The ONE correct arm-angle table.
 *
 * `side` is which arm ('L' or 'R'), `reach` is the direction the character
 * is reaching toward.
 *
 * Rotation convention (SVG, y-axis points DOWN):
 *   a limb drawn from the pivot straight down to `y = +armLen`, rotated by θ,
 *   lands its tip at  x = pivot.x − armLen·sin(θ),  y = pivot.y + armLen·cos(θ).
 * Therefore:
 *   - to make the hand travel toward +X (screen right) we need θ NEGATIVE
 *   - to make the hand travel toward −X (screen left)  we need θ POSITIVE
 * and the SAME θ works for either arm — the mirrored pivot does the rest.
 */
export const armAngleFor = (
  arm: string,
  side: 'L' | 'R',
  swing: number,
  reach: ReachDir = 'right',
): number => {
  // Angle that moves the hand toward `reach`.
  const reachAngle = reach === 'left' ? REACH_DEG : -REACH_DEG;
  // The arm that should do the reaching.
  const reachSide: 'L' | 'R' = reach === 'left' ? 'L' : 'R';

  switch (arm) {
    case 'shake_hand':
    case 'offer':
    case 'point': {
      if (side === reachSide) {
        return arm === 'point'
          ? reach === 'left'
            ? POINT_DEG
            : -POINT_DEG
          : reachAngle;
      }
      // The other arm hangs naturally, straight down.
      return 0;
    }
    case 'hold_item':
      // Both hands forward at chest level, slightly inward.
      return side === 'L' ? 18 : -18;
    case 'hold_umbrella':
      // Left hand steadies the parcel (slightly forward-left),
      // right hand is raised up-and-out to grip the umbrella shaft:
      //   θ = -70° → hand at x = 48 + 88*sin(70°) = 48 + 82.7 = 130.7
      //             y = -14 - 88*cos(70°) = -14 - 30.1 = -44.1
      // The umbrella prop is drawn from that hand position.
      // The LEFT hand is brought forward/up a little so a loaf carried in it
      // sits at chest level, clearly BELOW the chin:
      //   θ = -35° → hand at x = -48 - 88*sin(35°) = -98.5
      //             y = -14 + 88*cos(35°) = 58.1
      return side === 'L' ? -35 : -70;
    case 'hold_hand':
      return 28;
    default:
      // idle: arms swing in opposition.
      return side === 'L' ? swing : -swing;
  }
};

/** Hand position in rig-local units. */
export const handLocal = (
  arm: string,
  side: 'L' | 'R',
  swing: number,
  reach: ReachDir = 'right',
): {x: number; y: number} => {
  const th = (armAngleFor(arm, side, swing, reach) * Math.PI) / 180;
  const px = side === 'R' ? RIG.shoulderX : -RIG.shoulderX;
  const py = RIG.shoulderY;
  return {
    x: px - RIG.armLen * Math.sin(th),
    y: py + RIG.armLen * Math.cos(th),
  };
};

export interface RigActor {
  x: number;
  groundY: number;
  scale: number;
  pose?: string;
  arm?: string;
  pointDir?: ReachDir;
}

/**
 * Hand position in ABSOLUTE frame coordinates (0..1080 / 0..1920).
 *
 * `groundY` is the SHOE BASELINE of a standing figure (see the GROUNDING
 * CONTRACT in CharacterRenderer.tsx): the rig's local y=0 sits at frame
 * `groundY - RIG.footY * scale`, and local y=+footY is the shoe.
 * So a local rig point `y` lands at frame `groundY + (y - footY) * scale`.
 */
export const handWorld = (
  actor: RigActor,
  side: 'L' | 'R',
  swing = 0,
  reach: ReachDir = actor.pointDir ?? 'right',
): {x: number; y: number} => {
  const l = handLocal(actor.arm ?? 'idle', side, swing, reach);
  const drop = kneelDropFor(actor.pose);
  return {
    x: actor.x + l.x * actor.scale,
    y: actor.groundY + (l.y + drop - RIG.footY) * actor.scale,
  };
};

/**
 * Head-top position in ABSOLUTE frame coordinates — used to verify that a
 * character's whole face stays ABOVE the desk surface.
 */
export const headTopWorld = (actor: RigActor): number => {
  const drop = kneelDropFor(actor.pose);
  return actor.groundY + (RIG.headTopY + drop - RIG.footY) * actor.scale;
};

/** Chin position in ABSOLUTE frame coordinates. */
export const chinWorld = (actor: RigActor): number => {
  const drop = kneelDropFor(actor.pose);
  return actor.groundY + (RIG.headBottomY + drop - RIG.footY) * actor.scale;
};

/** Shoulder position in ABSOLUTE frame coordinates. */
export const shoulderWorld = (actor: RigActor): {x: number; y: number} => {
  const drop = kneelDropFor(actor.pose);
  return {
    x: actor.x + RIG.shoulderX * actor.scale,
    y: actor.groundY + (RIG.shoulderY + drop - RIG.footY) * actor.scale,
  };
};

/** Shoe-baseline Y in ABSOLUTE frame coordinates (== actor.groundY). */
export const feetWorld = (actor: RigActor): number => actor.groundY;
