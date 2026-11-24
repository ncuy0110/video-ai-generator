import React from 'react';
import {Face, OUTLINE, SKIN} from './Face';
import type {Expression, Pose, SoldierOutfit, View, ArmAction} from '../../types/storyboard';

const OLIVE = '#6B7745';
const OLIVE_DK = '#46543A';
const SCAR = '#9E342A';

export const Soldier: React.FC<{
  outfit?: SoldierOutfit;
  view?: View;
  pose?: Pose;
  expression?: Expression;
  arm?: ArmAction;
  /** hug/point direction: both arms swing toward this side (no X-cross over own chest) */
  pointDir?: 'left' | 'right';
  talking?: boolean;
  walkPhase?: number;
  breathe?: number;
}> = ({
  outfit = 'soldier',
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
  const hairCol = outfit === 'elder_civilian' ? '#B8BDC2' : '#1c1410';
  const coat = outfit === 'soldier' ? OLIVE : '#d9cdb8';
  const showHelmet = outfit === 'soldier';
  const isThreeQEarly = view === 'threeQuarterLeft' || view === 'threeQuarterRight';
  const faceShiftEarly = view === 'threeQuarterLeft' ? -12 : view === 'threeQuarterRight' ? 12 : 0;
  const kneelDrop = pose === 'kneel' ? 60 : pose === 'sit' ? 90 : 0;

  // fallen comrade: horizontal body on ground (flashback)
  if (pose === 'lie' || pose === 'lie_in_bed') {
    return (
      <g transform={`translate(0 ${120 + breathe})`}>
        <ellipse cx={-70} cy={90} rx={46} ry={22} fill="#efe8d8" stroke={OUTLINE} strokeWidth={5} />
        <g transform="translate(-70 30)">
          <circle cx={0} cy={0} r={62 + 5} fill={OUTLINE} />
          <circle cx={0} cy={0} r={62} fill={SKIN} />
          <g transform={`translate(${faceShiftEarly} 0)`}>
            <Face expression={expression} talking={talking} />
          </g>
        </g>
        <rect x={-20} y={-2} width={170} height={76} rx={30} fill={coat} stroke={OUTLINE} strokeWidth={5} />
        <line x1={-8} y1={60} x2={-60} y2={96} stroke={OUTLINE} strokeWidth={5} strokeLinecap="round" />
        <line x1={140} y1={60} x2={170} y2={96} stroke={OUTLINE} strokeWidth={5} strokeLinecap="round" />
      </g>
    );
  }
  void isThreeQEarly;

  // threeQuarter: keep BOTH eyes + scar, shift face group ±12px
  const isThreeQ = view === 'threeQuarterLeft' || view === 'threeQuarterRight';
  const faceShift = view === 'threeQuarterLeft' ? -12 : view === 'threeQuarterRight' ? 12 : 0;
  const headShift = view === 'threeQuarterLeft' ? -4 : view === 'threeQuarterRight' ? 4 : 0;

  // arms: hierarchical shoulder joints — clean hang, no elbow-in fold.
  // hug: BOTH arms reach together toward partner (open embrace across partner's back).
  const hugAngle = pointDir === 'left' ? 72 : -72;
  const armSwing = pose === 'walk' ? Math.sin(walkPhase) * 14 : 0;
  const armAngleL =
    arm === 'knock_door' ? -75 : arm === 'hug' ? hugAngle : arm === 'point' ? -85 : arm === 'carry_plow' ? -18 : armSwing;
  const armAngleR =
    arm === 'hug' ? hugAngle : arm === 'hold_hand' ? 28 : arm === 'carry_plow' ? -18 : arm === 'point' ? 85 : -armSwing;
  const hugTipL = 0;
  const hugTipR = 0;

  const legSwing = pose === 'walk' ? Math.sin(walkPhase) * 14 : 0;

  const legL = () => {
    if (pose === 'kneel') {
      return (
        <g>
          <line x1={-12} y1={90} x2={-15} y2={184} stroke={OUTLINE} strokeWidth={5} strokeLinecap="round" />
          <line x1={-15} y1={184} x2={-26} y2={188} stroke={OUTLINE} strokeWidth={5} strokeLinecap="round" />
          <ellipse cx={-26} cy={190} rx={11} ry={6} fill="#191512" />
        </g>
      );
    }
    if (pose === 'sit') {
      return (
        <g>
          <line x1={-12} y1={90} x2={-12} y2={150} stroke={OUTLINE} strokeWidth={5} strokeLinecap="round" />
          <line x1={-12} y1={150} x2={30} y2={150} stroke={OUTLINE} strokeWidth={5} strokeLinecap="round" />
          <ellipse cx={32} cy={152} rx={11} ry={6} fill="#191512" />
        </g>
      );
    }
    return (
      <g transform={`rotate(${legSwing} 0 95)`}>
        <line x1={-16} y1={95} x2={-16} y2={250} stroke={OUTLINE} strokeWidth={5} strokeLinecap="round" />
        <ellipse cx={-16} cy={252} rx={12} ry={6} fill="#191512" />
      </g>
    );
  };
  const legR = () => {
    if (pose === 'kneel') {
      return (
        <g>
          <line x1={12} y1={90} x2={15} y2={184} stroke={OUTLINE} strokeWidth={5} strokeLinecap="round" />
          <line x1={15} y1={184} x2={26} y2={188} stroke={OUTLINE} strokeWidth={5} strokeLinecap="round" />
          <ellipse cx={26} cy={190} rx={11} ry={6} fill="#191512" />
        </g>
      );
    }
    if (pose === 'sit') {
      return (
        <g>
          <line x1={12} y1={90} x2={12} y2={150} stroke={OUTLINE} strokeWidth={5} strokeLinecap="round" />
          <line x1={12} y1={150} x2={40} y2={150} stroke={OUTLINE} strokeWidth={5} strokeLinecap="round" />
          <ellipse cx={42} cy={152} rx={11} ry={6} fill="#191512" />
        </g>
      );
    }
    return (
      <g transform={`rotate(${-legSwing} 0 95)`}>
        <line x1={16} y1={95} x2={16} y2={250} stroke={OUTLINE} strokeWidth={5} strokeLinecap="round" />
        <ellipse cx={16} cy={252} rx={12} ry={6} fill="#191512" />
      </g>
    );
  };

  return (
    <g transform={`translate(0 ${kneelDrop + breathe})`}>
      {legL()}
      {legR()}
      {/* torso capsule */}
      <g>
        <rect x={-42 - 5} y={-33 - 5} width={94} height={146} rx={47} fill={OUTLINE} />
        <rect x={-42} y={-33} width={84} height={136} rx={42} fill={coat} />
        {outfit === 'soldier' && view !== 'back' && (
          <g>
            <line x1={-30} y1={-30} x2={-2} y2={6} stroke={OUTLINE} strokeWidth={3} strokeLinecap="round" />
            <line x1={30} y1={-30} x2={1} y2={6} stroke={OUTLINE} strokeWidth={3} strokeLinecap="round" />
            {[16, 38, 60, 82].map((ky) => (
              <circle key={ky} cx={10} cy={ky - 30} r={3} fill="#12100e" />
            ))}
            <rect x={12} y={-14} width={24} height={20} rx={3} fill="none" stroke={OUTLINE} strokeWidth={2} />
            <line x1={-24} y1={-28} x2={-22} y2={96} stroke={OLIVE_DK} strokeWidth={10} strokeLinecap="round" />
            <line x1={24} y1={-28} x2={22} y2={96} stroke={OLIVE_DK} strokeWidth={10} strokeLinecap="round" />
          </g>
        )}
        {outfit === 'soldier' && view === 'back' && (
          <g>
            <line x1={-22} y1={-28} x2={-22} y2={96} stroke={OLIVE_DK} strokeWidth={9} strokeLinecap="round" />
            <line x1={22} y1={-28} x2={22} y2={96} stroke={OLIVE_DK} strokeWidth={9} strokeLinecap="round" />
          </g>
        )}
      </g>
      {/* arms from shoulders — open embrace, never X over chest */}
      <g transform={`translate(${-42} -18) rotate(${armAngleL} 0 0)`}>
        <line x1={0} y1={0} x2={arm === 'hug' ? hugTipL : 0} y2={85 + (pose === 'kneel' ? -38 : 0)} stroke={OUTLINE} strokeWidth={5} strokeLinecap="round" />
        <circle cx={arm === 'hug' ? hugTipL : 0} cy={85 + (pose === 'kneel' ? -38 : 0)} r={9} fill="#191512" />
      </g>
      <g transform={`translate(${42} -18) rotate(${armAngleR} 0 0)`}>
        <line x1={0} y1={0} x2={arm === 'hug' ? hugTipR : 0} y2={85 + (pose === 'kneel' ? -38 : 0)} stroke={OUTLINE} strokeWidth={5} strokeLinecap="round" />
        <circle cx={arm === 'hug' ? hugTipR : 0} cy={85 + (pose === 'kneel' ? -38 : 0)} r={9} fill="#191512" />
      </g>
      {/* head — kneel drops 10px to guarantee chin-torso overlap (no floating gap) */}
      <g transform={`translate(${headShift} ${pose === 'kneel' ? -85 : -95})`}>
        <circle cx={0} cy={0} r={62 + 5} fill={OUTLINE} />
        <circle cx={0} cy={0} r={62} fill={SKIN} />
        {/* hair lock — silver-gray in elder_civilian */}
        <path d="M -52 -18 Q -44 -34 -28 -38" stroke={hairCol} strokeWidth={6} fill="none" strokeLinecap="round" />
        {view !== 'back' && (
          <g transform={`translate(${faceShift} 0)`}>
            <Face expression={expression} talking={talking} />
            {/* scar left cheek — always intact */}
            <g stroke={SCAR} strokeWidth={2} strokeLinecap="round">
              <line x1={-42} y1={-6} x2={-20} y2={20} />
              {[0.2, 0.4, 0.6, 0.8].map((t) => {
                const px = -42 + (-20 + 42) * t;
                const py = -6 + (20 + 6) * t;
                return <line key={t} x1={px - 5} y1={py + 4} x2={px + 5} y2={py - 4} strokeWidth={1} />;
              })}
            </g>
          </g>
        )}
        {showHelmet && (
          <g>
            <ellipse cx={0} cy={-65} rx={58} ry={38} fill={OUTLINE} />
            <ellipse cx={0} cy={-65} rx={53} ry={33} fill={OLIVE} />
            <ellipse cx={0} cy={-103} rx={6} ry={5} fill="#c8cdc3" stroke={OUTLINE} strokeWidth={2} />
            <ellipse cx={0} cy={-30} rx={86} ry={10} fill={OUTLINE} />
            <ellipse cx={0} cy={-30} rx={81} ry={7} fill={OLIVE} />
            {view !== 'back' && (
              <g>
                <circle cx={faceShift * 0.5} cy={-46} r={13} fill={OUTLINE} />
                <circle cx={faceShift * 0.5} cy={-46} r={10} fill="#c62828" />
                <polygon points={star(faceShift * 0.5, -46, 6)} fill="#ffd750" />
              </g>
            )}
          </g>
        )}
      </g>
      {isThreeQ && null}
    </g>
  );
};

function star(cx: number, cy: number, r: number): string {
  const pts: string[] = [];
  for (let k = 0; k < 10; k++) {
    const rr = k % 2 === 0 ? r : r * 0.42;
    const a = -Math.PI / 2 + (k * Math.PI) / 5;
    pts.push(`${cx + rr * Math.cos(a)},${cy + rr * Math.sin(a)}`);
  }
  return pts.join(' ');
}
