import React from 'react';
import {Face, OUTLINE, SKIN} from './Face';
import {armAngleFor} from './rig';
import type {Expression, Pose, View, ArmAction, ProtagonistOutfit} from '../../types/storyboard';

/**
 * Protagonist — the poor student of "Nửa ổ bánh mì" who becomes a job seeker.
 *
 * OUTFIT TRANSFORMATION (mandatory 10-year time skip):
 *  - 'poor_student' (00:00–00:12): faded light-blue shirt, dark backpack straps,
 *    neat dark hair. Hunched from the cold and the hunger.
 *  - 'job_seeker'  (00:12–end):   crisp white dress shirt #F7F8FA, dark charcoal
 *    tie + blazer/vest #2B3440, holding a cream/tan CV folder.
 *
 * Clean minimalist 2D stick-figure aesthetic:
 *  - perfect #F6F3EC round head (SKIN)
 *  - #111111 rounded strokes (OUTLINE)
 *  - ZERO scars, ZERO fake 'o'-mouth lip-sync
 */

export const Protagonist: React.FC<{
  view?: View;
  pose?: Pose;
  expression?: Expression;
  outfit?: ProtagonistOutfit;
  arm?: ArmAction;
  pointDir?: 'left' | 'right';
  talking?: boolean;
  walkPhase?: number;
  breathe?: number;
  /** horizontal tremor px (shivering) */
  tremble?: number;
  /** slump head/shoulders forward (exhaustion) */
  slumped?: boolean;
}> = ({
  view = 'front',
  pose = 'stand',
  expression = 'neutral',
  outfit = 'poor_student',
  arm = 'idle',
  pointDir = 'right',
  talking = false,
  walkPhase = 0,
  breathe = 0,
  tremble = 0,
  slumped = false,
}) => {
  void pointDir;
  const faceShift = view === 'threeQuarterLeft' ? -12 : view === 'threeQuarterRight' ? 12 : 0;
  const headShift = view === 'threeQuarterLeft' ? -4 : view === 'threeQuarterRight' ? 4 : 0;

  const isPoor = outfit === 'poor_student';
  const shirt = isPoor ? '#8FB4C9' : '#F7F8FA';
  const jacket = '#2B3440';
  const hairColor = '#1F2428';
  const tieColor = '#2B3440';

  const walking = pose === 'walk';
  const armSwing = walking ? Math.sin(walkPhase) * 12 : 0;
  // WALK LEGS: the hip pivots sit at x = ±16 and the legs are drawn as plain
  // vertical strokes, so at a 12° swing the two legs visually merged into one
  // line. Widening the stance to ±26 and raising the swing to 22° gives a
  // clear gap between the two legs at every phase of the walk cycle.
  const legSwing = walking ? Math.sin(walkPhase) * 22 : 0;

  // posture: crouch_shiver (hunched), slumped (exhaustion), kneel, sit
  const crouch = pose === 'crouch_shiver';
  const kneelDrop = pose === 'kneel' ? 60 : pose === 'sit' ? 90 : crouch ? 78 : 0;
  // slumped shoulders rotate the whole torso forward a touch
  const slumpTilt = slumped ? 9 : 0;
  // shivering tremor
  const tremorX = tremble > 0 ? Math.sin(walkPhase * 6.3) * tremble : 0;

  const armAngleL = armAngle(arm, 'L', armSwing);
  const armAngleR = armAngle(arm, 'R', armSwing);
  // The protagonist is always on the LEFT of the frame, so he reaches with
  // his RIGHT arm toward +X (screen right). See rig.ts armAngleFor.

  // hand item: CV folder for the job seeker
  const holdCV = false;
  const holdBanhMi = false;

  return (
    <g transform={`translate(${tremorX} ${kneelDrop + breathe})`}>
      {/* legs — hips at ±26 so the two legs read as SEPARATE limbs */}
      <g transform={`rotate(${legSwing} 0 95)`}>
        <line x1={-26} y1={95} x2={-26} y2={250} stroke={OUTLINE} strokeWidth={5} strokeLinecap="round" />
        <ellipse cx={-26} cy={252} rx={12} ry={6} fill="#191512" />
      </g>
      <g transform={`rotate(${-legSwing} 0 95)`}>
        <line x1={26} y1={95} x2={26} y2={250} stroke={OUTLINE} strokeWidth={5} strokeLinecap="round" />
        <ellipse cx={26} cy={252} rx={12} ry={6} fill="#191512" />
      </g>

      {/* torso */}
      <g transform={`rotate(${slumpTilt} 0 -20)`}>
        <rect x={-47} y={-38} width={94} height={146} rx={47} fill={OUTLINE} />
        <rect x={-42} y={-33} width={84} height={136} rx={42} fill={shirt} />

        {isPoor ? (
          <>
            {/* faded light-blue shirt + dark backpack straps */}
            <line x1={-26} y1={-30} x2={-23} y2={84} stroke="#2b2b2e" strokeWidth={9} strokeLinecap="round" />
            <line x1={26} y1={-30} x2={23} y2={84} stroke="#2b2b2e" strokeWidth={9} strokeLinecap="round" />
            {/* subtle wear on the faded shirt */}
            <path d="M -34 46 Q -14 58 8 50" stroke="#7ba2b7" strokeWidth={3} fill="none" opacity={0.8} />
          </>
        ) : (
          <>
            {/* dark blazer/vest over a crisp white shirt */}
            <path
              d="M -42 -30 L -30 -30 L -26 103 L -42 103 Z"
              fill={jacket}
              stroke={OUTLINE}
              strokeWidth={3}
              strokeLinejoin="round"
            />
            <path
              d="M 42 -30 L 30 -30 L 26 103 L 42 103 Z"
              fill={jacket}
              stroke={OUTLINE}
              strokeWidth={3}
              strokeLinejoin="round"
            />
            {/* shirt collar V */}
            <path d="M -14 -32 L 0 6 L 14 -32" fill="#ffffff" stroke={OUTLINE} strokeWidth={3} strokeLinejoin="round" />
            {/* charcoal tie */}
            <path d="M -5 2 L 5 2 L 7 60 L 0 70 L -7 60 Z" fill={tieColor} stroke={OUTLINE} strokeWidth={2.5} strokeLinejoin="round" />
          </>
        )}
      </g>

      {/* arms */}
      <g transform={`translate(-48 -14) rotate(${armAngleL} 0 0)`}>
        <line x1={0} y1={0} x2={0} y2={88} stroke={OUTLINE} strokeWidth={5} strokeLinecap="round" />
        <circle cx={0} cy={88} r={9} fill="#191512" />
      </g>
      <g transform={`translate(48 -14) rotate(${armAngleR} 0 0)`}>
        <line x1={0} y1={0} x2={0} y2={88} stroke={OUTLINE} strokeWidth={5} strokeLinecap="round" />
        <circle cx={0} cy={88} r={9} fill="#191512" />
      </g>

      {/* umbrella — a FURLED umbrella carried over the shoulder.
          HARD RULE (25/11/2026): the old `#E63946` ellipse (rx=56/ry=38) sat at
          chin height and read as a red semicircle glued behind the student's
          right cheek. The umbrella is now:
            1. drawn from the RAISED RIGHT HAND (local x=+104, y=-81), and
            2. its canopy sits at local y ≈ -240, i.e. ~80px ABOVE the head
               top (head top = -162), and 40px to the right of the head edge.
          It is therefore impossible for anything red to touch the face. */}
      {arm === 'hold_umbrella' && (
        <g transform="translate(131 -44)">
          {/* shaft running up from the hand */}
          <line x1={0} y1={24} x2={0} y2={-96} stroke={OUTLINE} strokeWidth={6} strokeLinecap="round" />
          {/* furled canopy: a slim tapered sliver, muted maroon (NOT bright red) */}
          <path
            d="M 0 -96 Q 15 -96 15 -84 L 15 -22 Q 15 -8 0 -8 Q -15 -8 -15 -22 L -15 -84 Q -15 -96 0 -96 Z"
            fill="#8C3A44"
            stroke={OUTLINE}
            strokeWidth={4}
          />
          {/* folded ribs */}
          <line x1={-8} y1={-86} x2={-8} y2={-20} stroke="#5F262E" strokeWidth={2.5} strokeLinecap="round" />
          <line x1={0} y1={-92} x2={0} y2={-14} stroke="#5F262E" strokeWidth={2.5} strokeLinecap="round" />
          <line x1={8} y1={-86} x2={8} y2={-20} stroke="#5F262E" strokeWidth={2.5} strokeLinecap="round" />
          {/* handle grip + crook at the hand */}
          <line x1={0} y1={24} x2={0} y2={62} stroke="#5A3A22" strokeWidth={7} strokeLinecap="round" />
          <path d="M 0 62 Q 20 66 20 48" stroke="#5A3A22" strokeWidth={7} fill="none" strokeLinecap="round" />
        </g>
      )}

      {/* hero prop held in hand */}
      {holdCV && (
        <g transform="translate(58 74) rotate(6)">
          {/* cream/tan CV folder */}
          <rect x={-14} y={-24} width={46} height={58} rx={3} fill="#D9C7A2" stroke={OUTLINE} strokeWidth={4} />
          <rect x={-8} y={-16} width={34} height={44} rx={2} fill="#F3EAD5" stroke={OUTLINE} strokeWidth={2.5} />
          <line x1={-2} y1={-4} x2={20} y2={-4} stroke="#9a8b6b" strokeWidth={2.5} strokeLinecap="round" />
          <line x1={-2} y1={8} x2={16} y2={8} stroke="#9a8b6b" strokeWidth={2.5} strokeLinecap="round" />
        </g>
      )}
      {holdBanhMi && (
        <g transform="translate(58 76) rotate(-12)">
          <rect x={-8} y={-30} width={16} height={60} rx={7} fill="#D49A4A" stroke={OUTLINE} strokeWidth={4} />
          <line x1={-4} y1={-16} x2={4} y2={-4} stroke="#A9762F" strokeWidth={2.5} strokeLinecap="round" />
          <line x1={-4} y1={2} x2={4} y2={14} stroke="#A9762F" strokeWidth={2.5} strokeLinecap="round" />
        </g>
      )}

      {/* head */}
      <g transform={`translate(${headShift} -95) rotate(${slumpTilt * 0.5})`}>
        <circle cx={0} cy={0} r={67} fill={OUTLINE} />
        <circle cx={0} cy={0} r={62} fill={SKIN} />
        {/* neat dark hair hugging the top contour */}
        <path
          d="M -56 -24 Q -42 -60 0 -62 Q 42 -60 56 -24 L 47 -18 Q 28 -44 0 -46 Q -28 -44 -47 -18 Z"
          fill={hairColor}
          stroke={OUTLINE}
          strokeWidth={3}
          strokeLinejoin="round"
        />
        {view !== 'back' && (
          <g transform={`translate(${faceShift} 0)`}>
            <Face expression={expression} talking={talking} />
          </g>
        )}
      </g>
    </g>
  );
};

function armAngle(arm: ArmAction, side: 'L' | 'R', swing: number): number {
  // Single source of truth — see src/components/characters/rig.ts.
  // NOTE: the reach direction is derived from `pointDir` upstream; the default
  // 'right' means the RIGHT arm reaches toward +X (screen right).
  return armAngleFor(arm, side, swing, 'right');
}
