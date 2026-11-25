import React from 'react';
import {Face, OUTLINE, SKIN} from './Face';
import type {Expression} from '../../types/storyboard';

/**
 * StickActor — THE single character engine for every story.
 *
 * WHY THIS FILE EXISTS (refactor/lean-pipeline):
 * The project used to carry one bespoke SVG rig per character per story
 * (Soldier, Mother, Villager, OngBa, Son, Student, Passerby, Protagonist,
 * BeneficiaryCEO…). Every new story meant another rig file, another round of
 * coordinate debugging, and a new class of "prop floats next to the ear" bugs.
 *
 * This component replaces all of that with ONE configurable rig.
 *
 * ── GEOMETRY CONTRACT ────────────────────────────────────────────────────────
 * All numbers below are RIG-LOCAL units (before `scale`).
 *
 *   The SVG viewBox is "-150 -320 300 600": it spans local Y from -320 (above
 *   the head) down to +280 (below the shoes at +252).
 *
 *   The character's SHOES are drawn at local Y = footY (252).
 *
 *   Given an EFFECTIVE groundY (the floor line for a STANDING figure), the
 *   frame position of any rig-local point `u` is:
 *
 *       frame(u) = groundY + (u - footY) * scale
 *
 *   and the host div must be placed at:
 *
 *       top = groundY - (footY + viewBoxTop) * scale
 *            = groundY - 572 * scale
 *
 *   This makes `groundY` mean exactly ONE thing: "where the shoes land".
 *
 * ── POSE CONTRACT ───────────────────────────────────────────────────────────
 * `sit` and `crouch` lower the TORSO but keep the FEET on the ground line,
 * so the legs are drawn OUTSIDE the body-drop group and the drop is applied
 * to the hips only. A seated figure's shoes therefore stay exactly on
 * `groundY`, which is what the desk layout relies on.
 *
 * ── PROP CONTRACT ───────────────────────────────────────────────────────────
 * `heldProp` is rendered INSIDE the hand's own `<g>`, so the prop is welded
 * to the hand joint by construction. It can never drift, never be duplicated
 * at the scene level, and never float near the head.
 *
 * ── FACING CONTRACT ─────────────────────────────────────────────────────────
 * `facing` picks the ACTIVE hand and the reach direction:
 *   facing 'right' → the RIGHT arm reaches toward +X (screen right)
 *   facing 'left'  → the LEFT  arm reaches toward −X (screen left)
 * Two actors with opposite `facing` therefore always reach toward each
 * other, and their hands meet at the centre of the frame.
 */

export type HairStyle = 'short' | 'bun' | 'messy' | 'parted_gray';
export type StickOutfit = 'casual' | 'suit' | 'workwear' | 'ao_ba_ba';
export type HeldPropKind = 'none' | 'banh_mi' | 'banh_mi_half' | 'cv_folder' | 'wrench';
export type StickPose = 'stand' | 'walk' | 'sit' | 'crouch';
export type Facing = 'left' | 'right';
export type Gesture = 'idle' | 'offer' | 'shake';

/** Rig-local geometry constants. */
export const STICK = {
  headR: 67,
  headCY: -95,
  headTopY: -162,
  headBottomY: -28,
  shoulderX: 48,
  shoulderY: -14,
  armLen: 88,
  hipX: 26,
  hipY: 95,
  footY: 252,
  viewBoxTop: 320,
  viewBoxW: 300,
  viewBoxH: 600,
  /** host-div offset so that `groundY` is the shoe line */
  divOffset: 572,
} as const;

/** How far the whole body drops for each pose (rig-local px). */
export const STICK_DROP: Record<StickPose, number> = {
  stand: 0,
  walk: 0,
  sit: 90,
  crouch: 78,
};

/**
 * Angle at which an arm is stretched out toward the partner.
 * `shake` reaches further so two hands actually overlap on screen.
 */
export const REACH_DEG = 62;
export const SHAKE_DEG = 70;
/** Angle at which a carried prop hangs naturally from the hand. */
export const CARRY_DEG = 30;
/** World-space tilt of each prop, in degrees. */
export const PROP_TILT: Record<Exclude<HeldPropKind, 'none'>, number> = {
  banh_mi: 35,
  banh_mi_half: 35,
  cv_folder: -18,
  wrench: -18,
};

const HAIR_DEFAULT = '#1F2428';
const CRUST = '#D49A4A';
const CRUST_DARK = '#A9762F';
const CRUMB = '#F0DCB4';

export interface StickActorProps {
  /** horizontal centre of the actor, in frame pixels */
  x: number;
  /** EFFECTIVE ground line — where a standing figure's shoes land */
  groundY: number;
  /** uniform scale (default 1.2) */
  scale?: number;
  /** which way the actor faces; drives the active hand + reach direction */
  facing?: Facing;
  pose?: StickPose;
  expression?: Expression;
  hairStyle?: HairStyle;
  hairColor?: string;
  shirtColor?: string;
  outfit?: StickOutfit;
  tieColor?: string;
  backpack?: boolean;
  ageLines?: boolean;
  heldProp?: HeldPropKind;
  gesture?: Gesture;
  talking?: boolean;
  walkPhase?: number;
  breathe?: number;
  /** horizontal shiver amplitude in px */
  tremble?: number;
  /**
   * DEBUG ONLY — paint the entire actor bright magenta.
   * The geometry gate (`scripts/verify-geometry.cjs`) renders a tinted
   * composition and then checks, on the real pixels, that no magenta pixel
   * ever appears below the desk surface or inside the subtitle band.
   * Never enabled in a production render.
   */
  debugTint?: boolean;
}

export const StickActor: React.FC<StickActorProps> = ({
  x,
  groundY,
  scale = 1.2,
  facing = 'right',
  pose = 'stand',
  expression = 'neutral',
  hairStyle = 'short',
  hairColor = HAIR_DEFAULT,
  shirtColor = '#8FB4C9',
  outfit = 'casual',
  tieColor = '#2B3440',
  backpack = false,
  ageLines = false,
  heldProp = 'none',
  gesture = 'idle',
  talking = false,
  walkPhase = 0,
  breathe = 0,
  tremble = 0,
  debugTint = false,
}) => {
  const drop = STICK_DROP[pose];
  const walking = pose === 'walk';
  const armSwing = walking ? Math.sin(walkPhase) * 12 : 0;
  const legSwing = walking ? Math.sin(walkPhase) * 22 : 0;
  const shiverX = tremble > 0 ? Math.sin(walkPhase * 3.7) * tremble : 0;

  // Which hand is the "active" one, and which way it reaches.
  const activeSide: 'L' | 'R' = facing === 'right' ? 'R' : 'L';

  // Arm angles. NOTE the SVG convention: a limb drawn straight DOWN from its
  // pivot, rotated by θ, lands its tip at x = pivot.x − armLen·sin(θ).
  // So a NEGATIVE θ pushes the hand toward +X and a POSITIVE θ toward −X.
  const reachTheta = facing === 'right' ? -REACH_DEG : REACH_DEG;
  const shakeTheta = facing === 'right' ? -SHAKE_DEG : SHAKE_DEG;
  const carryTheta = facing === 'right' ? -CARRY_DEG : CARRY_DEG;

  const armTheta = (side: 'L' | 'R'): number => {
    const isActive = side === activeSide;
    const holding = heldProp !== 'none';
    if (isActive && gesture === 'shake') return shakeTheta;
    if (isActive && gesture === 'offer') return reachTheta;
    if (isActive && holding) return carryTheta;
    if (isActive && pose === 'sit') return carryTheta;
    // Non-active arm hangs naturally / swings with the walk cycle.
    if (walking) return side === 'L' ? armSwing : -armSwing;
    return 0;
  };

  const thetaL = armTheta('L');
  const thetaR = armTheta('R');
  const activeTheta = armTheta(activeSide);

  const boxW = STICK.viewBoxW * scale;
  const boxH = STICK.viewBoxH * scale;
  // The div offset puts local userY=0 at the rig's chest line; the shoes are
  // drawn at userY = footY, so the shoes land exactly on `groundY`.
  const divTop = groundY - STICK.divOffset * scale;

  const hair = renderHair(hairStyle, hairColor);
  const outfitArt = renderOutfit(outfit, shirtColor, tieColor, backpack);

  // The legs are drawn OUTSIDE the body-drop group so the feet stay on the
  // ground line for every pose.
  const legs = renderLegs(pose, legSwing, drop);
  const propArt = renderProp(heldProp, activeSide, activeTheta);

  return (
    <div
      style={{
        position: 'absolute',
        left: x - boxW / 2,
        top: divTop,
        width: boxW,
        height: boxH,
      }}
    >
      <svg
        viewBox={`-150 -320 300 600`}
        width="100%"
        height="100%"
        style={{overflow: 'visible'}}
      >
        {/* DEBUG ONLY — flood every drawn pixel of this actor to magenta, so
            the geometry gate can find actor pixels with certainty. The
            `flood-color` + `flood-opacity` composite keeps the alpha
            channel, so the contact shadow stays translucent. */}
        {debugTint && (
          <defs>
            <filter id={`tint-${x}-${groundY}`} x="-50%" y="-50%" width="200%" height="200%">
              <feFlood floodColor="#FF00FF" floodOpacity="1" result="f" />
              <feComposite in="f" in2="SourceGraphic" operator="in" result="t" />
              <feMerge>
                <feMergeNode in="t" />
              </feMerge>
            </filter>
          </defs>
        )}
        <g filter={debugTint ? `url(#tint-${x}-${groundY})` : undefined}>
        {/* contact shadow on the ground line */}
        <ellipse
          cx={0}
          cy={STICK.footY + 4}
          rx={62 * scale}
          ry={11 * scale}
          fill="#000"
          opacity={0.26}
        />

        {legs}

        {/* body — drops for sit / crouch */}
        <g transform={`translate(${shiverX} ${drop + breathe})`}>
          {/* torso */}
          <g>
            <rect x={-47} y={-38} width={94} height={146} rx={47} fill={OUTLINE} />
            <rect x={-42} y={-33} width={84} height={136} rx={42} fill={shirtColor} />
            {outfitArt}
          </g>

          {/* LEFT arm */}
          <g transform={`translate(-${STICK.shoulderX} ${STICK.shoulderY}) rotate(${thetaL} 0 0)`}>
            <line x1={0} y1={0} x2={0} y2={STICK.armLen} stroke={OUTLINE} strokeWidth={5} strokeLinecap="round" />
            <circle cx={0} cy={STICK.armLen} r={9} fill="#191512" />
            {activeSide === 'L' && propArt}
          </g>

          {/* RIGHT arm */}
          <g transform={`translate(${STICK.shoulderX} ${STICK.shoulderY}) rotate(${thetaR} 0 0)`}>
            <line x1={0} y1={0} x2={0} y2={STICK.armLen} stroke={OUTLINE} strokeWidth={5} strokeLinecap="round" />
            <circle cx={0} cy={STICK.armLen} r={9} fill="#191512" />
            {activeSide === 'R' && propArt}
          </g>

          {/* head */}
          <g transform={`translate(${facing === 'left' ? -4 : 4} ${STICK.headCY})`}>
            <circle cx={0} cy={0} r={STICK.headR} fill={OUTLINE} />
            <circle cx={0} cy={0} r={62} fill={SKIN} />
            {hair}
            <g transform={`translate(${facing === 'left' ? -12 : 12} 0)`}>
              <Face expression={expression} talking={talking} />
            </g>
            {ageLines && (
              <g stroke="#9a8f7d" strokeWidth={2.5} strokeLinecap="round" opacity={0.9}>
                <line x1={-34} y1={-22} x2={-16} y2={-25} />
                <line x1={16} y1={-25} x2={34} y2={-22} />
                <line x1={-30} y1={34} x2={-14} y2={32} />
                <line x1={14} y1={32} x2={30} y2={34} />
              </g>
            )}
          </g>
        </g>
        </g>
      </svg>
    </div>
  );
};

/* ── hair ─────────────────────────────────────────────────────────────────── */

const renderHair = (style: HairStyle, color: string): React.ReactNode => {
  switch (style) {
    case 'bun':
      return (
        <g>
          <path
            d="M -56 -24 Q -42 -60 0 -62 Q 42 -60 56 -24 L 47 -18 Q 28 -44 0 -46 Q -28 -44 -47 -18 Z"
            fill={color}
            stroke={OUTLINE}
            strokeWidth={3}
            strokeLinejoin="round"
          />
          <ellipse cx={-6} cy={-64} rx={22} ry={15} fill={color} stroke={OUTLINE} strokeWidth={3} />
        </g>
      );
    case 'messy':
      return (
        <g>
          <path
            d="M -56 -24 Q -42 -60 0 -62 Q 42 -60 56 -24 L 47 -18 Q 28 -44 0 -46 Q -28 -44 -47 -18 Z"
            fill={color}
            stroke={OUTLINE}
            strokeWidth={3}
            strokeLinejoin="round"
          />
          <path d="M -34 -52 L -26 -70" stroke={color} strokeWidth={6} strokeLinecap="round" />
          <path d="M -8 -60 L -4 -78" stroke={color} strokeWidth={6} strokeLinecap="round" />
          <path d="M 22 -56 L 30 -74" stroke={color} strokeWidth={6} strokeLinecap="round" />
        </g>
      );
    case 'parted_gray':
      return (
        <g>
          <path
            d="M -56 -24 Q -42 -60 0 -62 Q 42 -60 56 -24 L 47 -18 Q 28 -44 0 -46 Q -28 -44 -47 -18 Z"
            fill={color}
            stroke={OUTLINE}
            strokeWidth={3}
            strokeLinejoin="round"
          />
          <path d="M -8 -58 Q 2 -40 6 -18" stroke={OUTLINE} strokeWidth={2.5} fill="none" opacity={0.55} />
          {/* grey temples */}
          <path d="M -52 -30 Q -46 -46 -34 -54 L -30 -44 Q -42 -36 -46 -22 Z" fill="#B8BDC2" stroke={OUTLINE} strokeWidth={2} />
          <path d="M 52 -30 Q 46 -46 34 -54 L 30 -44 Q 42 -36 46 -22 Z" fill="#B8BDC2" stroke={OUTLINE} strokeWidth={2} />
        </g>
      );
    default:
      return (
        <path
          d="M -56 -24 Q -42 -60 0 -62 Q 42 -60 56 -24 L 47 -18 Q 28 -44 0 -46 Q -28 -44 -47 -18 Z"
          fill={color}
          stroke={OUTLINE}
          strokeWidth={3}
          strokeLinejoin="round"
        />
      );
  }
};

/* ── outfits ──────────────────────────────────────────────────────────────── */

const renderOutfit = (
  outfit: StickOutfit,
  shirtColor: string,
  tieColor: string,
  backpack: boolean,
): React.ReactNode => {
  switch (outfit) {
    case 'suit':
      return (
        <g>
          <path d="M -42 -30 L -30 -30 L -26 103 L -42 103 Z" fill="#2B3440" stroke={OUTLINE} strokeWidth={3} strokeLinejoin="round" />
          <path d="M 42 -30 L 30 -30 L 26 103 L 42 103 Z" fill="#2B3440" stroke={OUTLINE} strokeWidth={3} strokeLinejoin="round" />
          <path d="M -14 -32 L 0 6 L 14 -32" fill="#ffffff" stroke={OUTLINE} strokeWidth={3} strokeLinejoin="round" />
          <path d="M -5 2 L 5 2 L 7 60 L 0 70 L -7 60 Z" fill={tieColor} stroke={OUTLINE} strokeWidth={2.5} strokeLinejoin="round" />
        </g>
      );
    case 'workwear':
      return (
        <g>
          <line x1={-28} y1={-30} x2={-22} y2={96} stroke="#5A6A72" strokeWidth={9} strokeLinecap="round" />
          <line x1={28} y1={-30} x2={22} y2={96} stroke="#5A6A72" strokeWidth={9} strokeLinecap="round" />
        </g>
      );
    case 'ao_ba_ba':
      return (
        <g>
          <path d="M -20 -32 L 0 10 L 20 -32" fill="none" stroke={OUTLINE} strokeWidth={3} strokeLinejoin="round" />
          <path d="M -34 -30 Q 0 -14 34 -30" stroke={OUTLINE} strokeWidth={3} fill="none" strokeLinecap="round" />
        </g>
      );
    default:
      return (
        <g>
          {backpack && (
            <>
              <line x1={-26} y1={-30} x2={-23} y2={84} stroke="#2b2b2e" strokeWidth={9} strokeLinecap="round" />
              <line x1={26} y1={-30} x2={23} y2={84} stroke="#2b2b2e" strokeWidth={9} strokeLinecap="round" />
            </>
          )}
        </g>
      );
  }
};

/* ── legs ─────────────────────────────────────────────────────────────────── */

/**
 * Legs are drawn in ABSOLUTE local space (not inside the body-drop group), so
 * the shoes always land exactly on local Y = footY for EVERY pose. Only the
 * hips move (down for sit / crouch), producing the bent-knee silhouette.
 */
const renderLegs = (pose: StickPose, legSwing: number, drop: number): React.ReactNode => {
  const hipX = STICK.hipX;
  const hipY = STICK.hipY;
  const footY = STICK.footY;

  if (pose === 'sit') {
    // Thigh forward and horizontal from the lowered hip, shin straight down
    // to the floor. Shoes land exactly on `footY`.
    const uHip = hipY + drop;
    return (
      <g>
        <path
          d={`M ${-hipX} ${uHip} L ${-hipX + 48} ${uHip + 6} L ${-hipX + 48} ${footY}`}
          stroke={OUTLINE}
          strokeWidth={5}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <ellipse cx={-hipX + 48} cy={footY} rx={12} ry={6} fill="#191512" />
        <path
          d={`M ${hipX} ${uHip} L ${hipX + 48} ${uHip + 6} L ${hipX + 48} ${footY}`}
          stroke={OUTLINE}
          strokeWidth={5}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <ellipse cx={hipX + 48} cy={footY} rx={12} ry={6} fill="#191512" />
      </g>
    );
  }

  if (pose === 'crouch') {
    // Knees pushed forward and up, ankles tucked back under the hips.
    const uHip = hipY + drop;
    const uKnee = uHip - 30;
    return (
      <g>
        <path
          d={`M ${-hipX} ${uHip} L ${-hipX + 42} ${uKnee} L ${-hipX + 4} ${footY}`}
          stroke={OUTLINE}
          strokeWidth={5}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <ellipse cx={-hipX + 4} cy={footY} rx={12} ry={6} fill="#191512" />
        <path
          d={`M ${hipX} ${uHip} L ${hipX + 42} ${uKnee} L ${hipX + 4} ${footY}`}
          stroke={OUTLINE}
          strokeWidth={5}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <ellipse cx={hipX + 4} cy={footY} rx={12} ry={6} fill="#191512" />
      </g>
    );
  }

  return (
    <g>
      <g transform={`rotate(${legSwing} 0 ${hipY})`}>
        <line x1={-hipX} y1={hipY} x2={-hipX} y2={footY} stroke={OUTLINE} strokeWidth={5} strokeLinecap="round" />
        <ellipse cx={-hipX} cy={footY} rx={12} ry={6} fill="#191512" />
      </g>
      <g transform={`rotate(${-legSwing} 0 ${hipY})`}>
        <line x1={hipX} y1={hipY} x2={hipX} y2={footY} stroke={OUTLINE} strokeWidth={5} strokeLinecap="round" />
        <ellipse cx={hipX} cy={footY} rx={12} ry={6} fill="#191512" />
      </g>
    </g>
  );
};

/* ── held props (welded to the hand) ──────────────────────────────────────── */

const renderProp = (
  kind: HeldPropKind,
  side: 'L' | 'R',
  theta: number,
): React.ReactNode => {
  if (kind === 'none') return null;
  const s = side === 'R' ? 1 : -1;
  // Counter-rotate so the prop keeps its WORLD angle regardless of how far
  // the arm is rotated.
  const worldRot = PROP_TILT[kind];
  const localRot = worldRot - theta;

  switch (kind) {
    case 'banh_mi':
    case 'banh_mi_half': {
      // The loaf lies DIAGONALLY in the hand — never a vertical stick.
      const halves = kind === 'banh_mi' ? [-14, 14] : [0];
      return (
        <g transform={`translate(0 ${STICK.armLen})`}>
          <g transform={`rotate(${localRot}) scale(${s} 1)`}>
            {halves.map((off) => (
              <g key={off} transform={`translate(${off} 0)`}>
                <rect x={-40} y={-11} width={80} height={22} rx={11} fill={CRUST} stroke={OUTLINE} strokeWidth={4} />
                <path d="M 34 -11 Q 42 0 34 11 Q 28 0 34 -11 Z" fill={CRUMB} opacity={0.95} />
                <line x1={-22} y1={-8} x2={-10} y2={1} stroke={CRUST_DARK} strokeWidth={3} strokeLinecap="round" />
                <line x1={-2} y1={-8} x2={10} y2={1} stroke={CRUST_DARK} strokeWidth={3} strokeLinecap="round" />
                <line x1={16} y1={-8} x2={28} y2={1} stroke={CRUST_DARK} strokeWidth={3} strokeLinecap="round" />
              </g>
            ))}
          </g>
        </g>
      );
    }
    case 'cv_folder':
      return (
        <g transform={`translate(0 ${STICK.armLen})`}>
          <g transform={`rotate(${localRot}) scale(${s} 1)`}>
            <rect x={-16} y={-26} width={44} height={58} rx={3} fill="#D9C7A2" stroke={OUTLINE} strokeWidth={4} />
            <rect x={-9} y={-17} width={30} height={40} rx={2} fill="#F3EAD5" stroke={OUTLINE} strokeWidth={2.5} />
            <line x1={-3} y1={-6} x2={16} y2={-6} stroke="#9a8b6b" strokeWidth={2.5} strokeLinecap="round" />
            <line x1={-3} y1={4} x2={12} y2={4} stroke="#9a8b6b" strokeWidth={2.5} strokeLinecap="round" />
            {/* a red "TỪ CHỐI" rejection stamp across the folder */}
            <g transform="translate(-16 2) rotate(-16)">
              <rect x={0} y={0} width={42} height={15} rx={2} fill="none" stroke="#C0392B" strokeWidth={2.6} opacity={0.9} />
              <text
                x={21}
                y={12}
                textAnchor="middle"
                fontSize={9}
                fontWeight={900}
                fill="#C0392B"
                fontFamily="'BeVietnamProLocal', 'Be Vietnam Pro', Montserrat, sans-serif"
              >
                TỪ CHỐI
              </text>
            </g>
          </g>
        </g>
      );
    case 'wrench':
      return (
        <g transform={`translate(0 ${STICK.armLen})`}>
          <g transform={`rotate(${localRot}) scale(${s} 1)`}>
            <rect x={-4} y={-4} width={8} height={54} rx={3} fill="#8a5a30" stroke={OUTLINE} strokeWidth={3} />
            <path
              d="M -13 -4 L 13 -4 L 13 -22 Q 4 -14 -4 -22 L -4 -4 Z"
              fill="#B9C0C6"
              stroke={OUTLINE}
              strokeWidth={3}
              strokeLinejoin="round"
            />
          </g>
        </g>
      );
    default:
      return null;
  }
};
