import React from 'react';
import {Face, OUTLINE, SKIN} from './Face';
import type {Expression, Pose, MotherOutfit, View, ArmAction} from '../../types/storyboard';

const COAT = '#c9b69a';
const COAT_DK = '#96795a';

export const Mother: React.FC<{
  outfit?: MotherOutfit;
  view?: View;
  pose?: Pose;
  expression?: Expression;
  arm?: ArmAction;
  /** hug direction: both arms reach toward this side (no X-cross over own chest) */
  pointDir?: 'left' | 'right';
  talking?: boolean;
  walkPhase?: number;
  breathe?: number;
}> = ({
  outfit = 'ao_ba_ba',
  view = 'front',
  pose = 'stand',
  expression = 'neutral',
  arm = 'idle',
  pointDir = 'right',
  talking = false,
  walkPhase = 0,
  breathe = 0,
}) => {
  void pointDir;
  const ill = outfit === 'ill';
  // lie_in_bed and standing hug share the same unified embrace below
  const isThreeQ = view === 'threeQuarterLeft' || view === 'threeQuarterRight';
  const faceShift = view === 'threeQuarterLeft' ? -12 : view === 'threeQuarterRight' ? 12 : 0;
  const headShift = view === 'threeQuarterLeft' ? -4 : view === 'threeQuarterRight' ? 4 : 0;

  // lie_in_bed ORGANIC BLUEPRINT (v2): body horizontal -> head is a PERFECT CIRCLE rotated 32°.
  // Pillow on RIGHT of mattress, blanket drapes LEFT; face looks left toward kneeling Soldier.
  // Strict 8-step Z-index: 1 mattress/frame -> 2 pillow -> 3 back bun -> 4 neck -> 5 blanket+quilt
  // -> 6 curved arms ON blanket -> 7 rotated head group -> 8 Soldier (separate actor, rendered after).
  if (pose === 'lie_in_bed') {
    const headX = 70;
    const headY = 18;
    const headR = 58;
    const reachX = arm === 'hold_hand' ? -140 : -80;
    const reachY = arm === 'hold_hand' ? 88 : 78;
    return (
      <g transform={`translate(0 ${breathe})`}>
        {/* 1. bed wooden frame & mattress surface */}
        <rect x={-185} y={80} width={370} height={40} rx={12} fill="#e8ddc4" stroke={OUTLINE} strokeWidth={5} />
        <rect x={-185} y={108} width={370} height={22} rx={9} fill="#5a3d28" stroke={OUTLINE} strokeWidth={5} />
        {/* 2. plump soft pillow on RIGHT, directly beneath back/bottom of rotated head */}
        <path
          d="M 0 65 C 0 42 35 32 85 32 C 135 32 170 42 170 65 C 170 88 135 98 85 98 C 35 98 0 88 0 65 Z"
          fill="#D8D6D0"
          stroke={OUTLINE}
          strokeWidth={5}
          strokeLinejoin="round"
        />
        <path d="M 22 80 C 60 90 110 90 148 80" stroke="#B8B4AC" strokeWidth={4} fill="none" opacity={0.7} strokeLinecap="round" />
        {/* 3. back hair bun tucked between head and pillow (head overlaps it later) */}
        <ellipse cx={122} cy={32} rx={16} ry={13} fill="#e8e8ec" stroke={OUTLINE} strokeWidth={5} />
        <circle cx={132} cy={28} r={6} fill="#f5f5f8" stroke={OUTLINE} strokeWidth={3} />
        {/* 4. neck/shoulder bridge from lower-left edge of head into blanket opening */}
        <path d="M 12 44 Q 30 38 46 50 L 40 72 Q 22 72 8 62 Z" fill={SKIN} stroke={OUTLINE} strokeWidth={4} strokeLinejoin="round" />
        {/* 5. organic draped maroon blanket: chest/neck (right) -> torso mound -> flows LEFT */}
        <defs>
          <clipPath id="lieBlanketClip">
            <path d="M 50 55 C 30 30 -10 18 -50 24 C -95 30 -130 42 -168 58 L -168 112 C -100 124 -20 124 52 114 C 58 94 58 74 50 55 Z" />
          </clipPath>
        </defs>
        <path
          d="M 50 55 C 30 30 -10 18 -50 24 C -95 30 -130 42 -168 58 L -168 112 C -100 124 -20 124 52 114 C 58 94 58 74 50 55 Z"
          fill="#8A3338"
          stroke={OUTLINE}
          strokeWidth={5}
          strokeLinejoin="round"
        />
        <g clipPath="url(#lieBlanketClip)" stroke="#662226" strokeWidth={4} strokeLinecap="round" fill="none">
          <path d="M -150 60 Q -100 38 -40 42" />
          <path d="M -154 74 Q -100 52 -28 56" />
          <path d="M -152 88 Q -95 68 -18 72" />
          <path d="M -146 102 Q -90 84 -8 88" />
          <path d="M -128 112 Q -75 100 5 102" />
          <path d="M -60 28 Q -25 22 15 34" />
        </g>
        {/* 6. curved stick arms resting ON TOP of blanket, reaching LEFT (further on hold_hand) */}
        <path d={`M 30 64 Q -55 68 ${reachX} ${reachY}`} stroke={OUTLINE} strokeWidth={6} fill="none" strokeLinecap="round" />
        <path d="M 34 74 Q -5 80 -52 90" stroke={OUTLINE} strokeWidth={6} fill="none" strokeLinecap="round" />
        {/* 7. rotated head group: PERFECT circles only, face + hair rotate together (32 deg) */}
        <g transform={`translate(${headX} ${headY}) rotate(32)`}>
          <circle cx={0} cy={0} r={headR + 5} fill={OUTLINE} />
          <circle cx={0} cy={0} r={headR} fill={SKIN} />
          {/* silver-gray hair band hugging upper-right arc (outline + fill strokes) */}
          <path d="M 5 -49 A 50 50 0 0 1 49 -5" stroke={OUTLINE} strokeWidth={18} fill="none" strokeLinecap="round" />
          <path d="M 5 -49 A 50 50 0 0 1 49 -5" stroke="#C8CDD2" strokeWidth={11} fill="none" strokeLinecap="round" />
          {/* face shifted slightly toward body side (local left-down = world left) */}
          <g transform={`translate(${-10 + faceShift} 6)`}>
            <Face expression={expression} talking={talking} />
          </g>
          {expression === 'happy' && (
            <g stroke="#C9BFB2" strokeWidth={1.6} fill="none" strokeLinecap="round" opacity={0.9}>
              <path d="M -36 -2 Q -39 2 -36 6" />
              <path d="M 14 -2 Q 17 2 14 6" />
            </g>
          )}
        </g>
      </g>
    );
  }

  const kneelDrop = pose === 'kneel' ? 60 : pose === 'sit' ? 90 : pose === 'lie' ? 130 : 0;
  const armSwing = pose === 'walk' ? Math.sin(walkPhase) * 14 : 0;
  // hug: BOTH arms reach together toward partner (open embrace across partner's back).
  const hugAngle = pointDir === 'left' ? 72 : -72;
  const armL = arm === 'hug' ? hugAngle : arm === 'hold_hand' ? 25 : armSwing;
  const armR = arm === 'hug' ? hugAngle : arm === 'hold_hand' ? 30 : -armSwing;
  const hugTipL = 0;
  const hugTipR = 0;

  const legs = () => {
    if (pose === 'lie') return null;
    if (pose === 'kneel' || pose === 'sit') {
      return (
        <g>
          {[-1, 1].map((s) => (
            <g key={s}>
              <line x1={s * 11} y1={86} x2={s * 14} y2={170} stroke={OUTLINE} strokeWidth={5} strokeLinecap="round" />
              <ellipse cx={s * 24} cy={174} rx={10} ry={6} fill="#191512" />
            </g>
          ))}
        </g>
      );
    }
    const sw = pose === 'walk' ? Math.sin(walkPhase) * 14 : 0;
    return (
      <g>
        <g transform={`rotate(${sw} 0 90)`}>
          <line x1={-14} y1={90} x2={-14} y2={232} stroke={OUTLINE} strokeWidth={5} strokeLinecap="round" />
          <ellipse cx={-14} cy={234} rx={11} ry={6} fill="#191512" />
        </g>
        <g transform={`rotate(${-sw} 0 90)`}>
          <line x1={14} y1={90} x2={14} y2={232} stroke={OUTLINE} strokeWidth={5} strokeLinecap="round" />
          <ellipse cx={14} cy={234} rx={11} ry={6} fill="#191512" />
        </g>
      </g>
    );
  };

  return (
    <g transform={`translate(0 ${kneelDrop + breathe})`}>
      {legs()}
      <rect x={-38 - 5} y={-30 - 5} width={86} height={132} rx={43} fill={OUTLINE} />
      <rect x={-38} y={-30} width={76} height={122} rx={38} fill={ill ? '#b9a68e' : COAT} />
      {view !== 'back' && pose !== 'lie' && (
        <g>
          <line x1={-14} y1={-28} x2={0} y2={0} stroke={OUTLINE} strokeWidth={2.5} strokeLinecap="round" />
          <line x1={14} y1={-28} x2={0} y2={0} stroke={OUTLINE} strokeWidth={2.5} strokeLinecap="round" />
          {[10, 30, 50].map((y) => (
            <circle key={y} cx={4} cy={y - 20} r={2.5} fill="#4a3a2c" />
          ))}
          <path d={`M ${-50} ${10} Q 0 ${44} 50 10`} stroke={COAT_DK} strokeWidth={8} fill="none" strokeLinecap="round" />
        </g>
      )}
      <g transform={`translate(-38 -14) rotate(${armL} 0 0)`}>
        <line x1={0} y1={0} x2={arm === 'hug' ? hugTipL : 0} y2={78} stroke={OUTLINE} strokeWidth={5} strokeLinecap="round" />
        <circle cx={arm === 'hug' ? hugTipL : 0} cy={78} r={8} fill="#191512" />
      </g>
      <g transform={`translate(38 -14) rotate(${armR} 0 0)`}>
        <line x1={0} y1={0} x2={arm === 'hug' ? hugTipR : 0} y2={78} stroke={OUTLINE} strokeWidth={5} strokeLinecap="round" />
        <circle cx={arm === 'hug' ? hugTipR : 0} cy={78} r={8} fill="#191512" />
      </g>
      <g transform={`translate(${headShift} -92)`}>
        <circle cx={0} cy={0} r={63} fill={OUTLINE} />
        <circle cx={0} cy={0} r={58} fill={SKIN} />
        {view !== 'back' ? (
          <g transform={`translate(${faceShift} 0)`}>
            <Face expression={expression} talking={talking} />
          </g>
        ) : null}
        {view === 'back' ? (
          <g>
            <ellipse cx={0} cy={-34} rx={30} ry={24} fill={OUTLINE} />
            <ellipse cx={0} cy={-34} rx={26} ry={20} fill="#e8e8ec" />
            <ellipse cx={0} cy={-52} rx={12} ry={12} fill={OUTLINE} />
            <ellipse cx={0} cy={-52} rx={9} ry={9} fill="#f2f2f5" />
          </g>
        ) : (
          <g>
            <ellipse cx={0} cy={-58} rx={36} ry={20} fill={OUTLINE} />
            <ellipse cx={0} cy={-58} rx={32} ry={16} fill="#e8e8ec" />
            <ellipse cx={0} cy={-72} rx={11} ry={11} fill={OUTLINE} />
            <ellipse cx={0} cy={-72} rx={8} ry={8} fill="#f5f5f8" />
          </g>
        )}
      </g>
    </g>
  );
};
