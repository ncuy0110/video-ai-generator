import React from 'react';
import {Face, OUTLINE, SKIN} from './Face';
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
  const legSwing = walking ? Math.sin(walkPhase) * 12 : 0;

  // posture: crouch_shiver (hunched), slumped (exhaustion), kneel, sit
  const crouch = pose === 'crouch_shiver';
  const kneelDrop = pose === 'kneel' ? 60 : pose === 'sit' ? 90 : crouch ? 78 : 0;
  // slumped shoulders rotate the whole torso forward a touch
  const slumpTilt = slumped ? 9 : 0;
  // shivering tremor
  const tremorX = tremble > 0 ? Math.sin(walkPhase * 6.3) * tremble : 0;

  const armAngleL = armAngle(arm, 'L', armSwing);
  const armAngleR = armAngle(arm, 'R', armSwing);

  // hand item: CV folder for the job seeker
  const holdCV = false;
  const holdBanhMi = false;

  return (
    <g transform={`translate(${tremorX} ${kneelDrop + breathe})`}>
      {/* legs */}
      <g transform={`rotate(${legSwing} 0 95)`}>
        <line x1={-16} y1={95} x2={-16} y2={250} stroke={OUTLINE} strokeWidth={5} strokeLinecap="round" />
        <ellipse cx={-16} cy={252} rx={12} ry={6} fill="#191512" />
      </g>
      <g transform={`rotate(${-legSwing} 0 95)`}>
        <line x1={16} y1={95} x2={16} y2={250} stroke={OUTLINE} strokeWidth={5} strokeLinecap="round" />
        <ellipse cx={16} cy={252} rx={12} ry={6} fill="#191512" />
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

      {/* umbrella (held by right arm when arm='hold_umbrella') */}
      {arm === 'hold_umbrella' && (
        <g transform="translate(48 60)">
          {/* umbrella canopy */}
          <ellipse cx={0} cy={0} rx={56} ry={38} fill="#E63946" stroke={OUTLINE} strokeWidth={4} />
          {/* umbrella handle */}
          <line x1={0} y1={38} x2={0} y2={72} stroke={OUTLINE} strokeWidth={6} strokeLinecap="round" />
          <circle cx={0} cy={76} r={8} fill={OUTLINE} />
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
  if (arm === 'offer') return -70;
  // For shake_hand: left arm reaches left (-X), right arm reaches right (+X).
  if (arm === 'shake_hand') return side === 'L' ? -62 : 62;
  if (arm === 'hold_item') return side === 'L' ? 18 : -18;
  if (arm === 'hold_umbrella') return side === 'L' ? 18 : -65; // left rests, right up
  if (arm === 'point') return side === 'L' ? -85 : 85;
  if (arm === 'hold_hand') return 28;
  return side === 'L' ? swing : -swing;
}
