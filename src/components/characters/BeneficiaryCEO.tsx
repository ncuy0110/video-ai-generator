import React from 'react';
import {Face, OUTLINE, SKIN} from './Face';
import {armAngleFor} from './rig';
import type {Expression, Pose, View, ArmAction, BeneficiaryCEOOutfit} from '../../types/storyboard';

/**
 * BeneficiaryCEO — the shivering man in the dark corner who turns out to be
 * the CEO of the corporation that hires the protagonist ten years later.
 *
 * OUTFIT TRANSFORMATION (mandatory):
 *  - 'homeless_man'   (00:06–00:12): worn ragged beige/gray shirt #9B8F7E,
 *    messy hair strands, hunched `crouch_shiver` pose in the dark corner.
 *  - 'ceo_executive'  (00:25–end):   sharp tailored dark navy/charcoal business
 *    suit #1E2733, white shirt collar, burgundy/gold tie, neatly combed hair
 *    with subtle distinguished gray temples.
 *
 * Clean minimalist 2D stick-figure aesthetic:
 *  - perfect #F6F3EC round head (SKIN)
 *  - #111111 rounded strokes (OUTLINE)
 *  - ZERO scars, ZERO fake 'o'-mouth lip-sync
 */

export const BeneficiaryCEO: React.FC<{
  view?: View;
  pose?: Pose;
  expression?: Expression;
  outfit?: BeneficiaryCEOOutfit;
  arm?: ArmAction;
  pointDir?: 'left' | 'right';
  talking?: boolean;
  walkPhase?: number;
  breathe?: number;
  /** horizontal tremor px (shivering) */
  tremble?: number;
}> = ({
  view = 'front',
  pose = 'stand',
  expression = 'neutral',
  outfit = 'homeless_man',
  arm = 'idle',
  pointDir = 'right',
  talking = false,
  walkPhase = 0,
  breathe = 0,
  tremble = 0,
}) => {
  void pointDir;
  const faceShift = view === 'threeQuarterLeft' ? -12 : view === 'threeQuarterRight' ? 12 : 0;
  const headShift = view === 'threeQuarterLeft' ? -4 : view === 'threeQuarterRight' ? 4 : 0;

  const isHomeless = outfit === 'homeless_man';
  const shirt = isHomeless ? '#9B8F7E' : '#F7F8FA';
  const suit = '#1E2733';
  const tieColor = '#7A2233';

  const walking = pose === 'walk';
  const armSwing = walking ? Math.sin(walkPhase) * 12 : 0;
  // Wider stance (±26) + bigger swing (22°) so the two legs never merge into
  // a single line during the walk cycle.
  const legSwing = walking ? Math.sin(walkPhase) * 22 : 0;

  const crouch = pose === 'crouch_shiver';
  const kneelDrop = pose === 'kneel' ? 60 : pose === 'sit' ? 90 : crouch ? 74 : 0;
  const tremorX = tremble > 0 ? Math.sin(walkPhase * 6.7) * tremble : 0;
  // huddled shoulders
  const huddleTilt = crouch ? 12 : 0;

  const armAngleL = armAngle(arm, 'L', armSwing);
  const armAngleR = armAngle(arm, 'R', armSwing);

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
      <g transform={`rotate(${huddleTilt} 0 -20)`}>
        <rect x={-47} y={-38} width={94} height={146} rx={47} fill={OUTLINE} />
        <rect x={-42} y={-33} width={84} height={136} rx={42} fill={shirt} />

        {isHomeless ? (
          <>
            {/* worn ragged shirt: frayed hem + patched tear */}
            <path
              d="M -40 96 L -26 92 L -20 100 L -6 92 L 4 100 L 18 92 L 28 100 L 40 94"
              stroke="#6f6656"
              strokeWidth={4}
              fill="none"
              strokeLinejoin="round"
            />
            <path d="M -30 40 L -12 34 L -16 52 L -32 50 Z" fill="#7d7361" stroke={OUTLINE} strokeWidth={2.5} strokeLinejoin="round" />
            {/* slumped collar */}
            <path d="M -18 -30 Q 0 -14 18 -30" stroke="#6f6656" strokeWidth={4} fill="none" strokeLinecap="round" />
          </>
        ) : (
          <>
            {/* tailored dark navy/charcoal suit */}
            <path
              d="M -42 -30 L -29 -30 L -25 103 L -42 103 Z"
              fill={suit}
              stroke={OUTLINE}
              strokeWidth={3}
              strokeLinejoin="round"
            />
            <path
              d="M 42 -30 L 29 -30 L 25 103 L 42 103 Z"
              fill={suit}
              stroke={OUTLINE}
              strokeWidth={3}
              strokeLinejoin="round"
            />
            {/* crisp white shirt collar */}
            <path d="M -15 -32 L 0 8 L 15 -32" fill="#ffffff" stroke={OUTLINE} strokeWidth={3} strokeLinejoin="round" />
            {/* burgundy tie with a gold glint */}
            <path d="M -5 4 L 5 4 L 7 62 L 0 72 L -7 62 Z" fill={tieColor} stroke={OUTLINE} strokeWidth={2.5} strokeLinejoin="round" />
            <line x1={-2} y1={22} x2={3} y2={22} stroke="#C9A227" strokeWidth={3} strokeLinecap="round" />
            {/* lapel notch */}
            <path d="M -29 -28 L -22 22" stroke="#0f151c" strokeWidth={3} strokeLinecap="round" />
            <path d="M 29 -28 L 22 22" stroke="#0f151c" strokeWidth={3} strokeLinecap="round" />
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

      {/* head */}
      <g transform={`translate(${headShift} -95) rotate(${huddleTilt * 0.5})`}>
        <circle cx={0} cy={0} r={67} fill={OUTLINE} />
        <circle cx={0} cy={0} r={62} fill={SKIN} />

        {isHomeless ? (
          <>
            {/* messy hair strands */}
            <path
              d="M -56 -18 Q -50 -58 -14 -62 Q 20 -68 48 -46 L 56 -22 L 46 -26 Q 30 -46 4 -48 Q -26 -46 -46 -14 Z"
              fill="#2A2724"
              stroke={OUTLINE}
              strokeWidth={3}
              strokeLinejoin="round"
            />
            {/* stray strands sticking out */}
            <path d="M -40 -50 Q -56 -66 -44 -76" stroke="#2A2724" strokeWidth={4} fill="none" strokeLinecap="round" />
            <path d="M 22 -58 Q 40 -76 50 -66" stroke="#2A2724" strokeWidth={4} fill="none" strokeLinecap="round" />
            <path d="M -8 -62 Q -14 -78 -2 -80" stroke="#2A2724" strokeWidth={4} fill="none" strokeLinecap="round" />
            {/* unshaven shadow */}
            <path d="M -34 30 Q 0 44 34 30 L 30 44 Q 0 56 -30 44 Z" fill="#6b6257" opacity={0.35} />
          </>
        ) : (
          <>
            {/* neatly combed hair with distinguished gray temples */}
            <path
              d="M -56 -24 Q -44 -60 0 -62 Q 44 -60 56 -24 L 47 -18 Q 30 -44 0 -46 Q -30 -44 -47 -18 Z"
              fill="#232A31"
              stroke={OUTLINE}
              strokeWidth={3}
              strokeLinejoin="round"
            />
            {/* gray temples */}
            <path d="M -56 -24 Q -52 -42 -38 -52 L -33 -46 Q -45 -36 -48 -20 Z" fill="#B9BCC0" opacity={0.95} />
            <path d="M 56 -24 Q 52 -42 38 -52 L 33 -46 Q 45 -36 48 -20 Z" fill="#B9BCC0" opacity={0.95} />
            {/* side part line */}
            <path d="M -18 -58 Q 14 -56 44 -36" stroke="#39424B" strokeWidth={2.5} fill="none" strokeLinecap="round" />
          </>
        )}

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
  // The CEO sits on the RIGHT side of the frame, so he reaches with his LEFT
  // arm toward -X (screen left) to meet the protagonist's outstretched hand.
  return armAngleFor(arm, side, swing, 'left');
}
