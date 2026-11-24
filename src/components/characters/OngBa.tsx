import React from 'react';
import {Face, OUTLINE, SKIN} from './Face';
import type {Expression, Pose, View, ArmAction} from '../../types/storyboard';

// OngBa — elderly roadside mechanic. ZERO scar. Gray hair + work shirt.
// Called from CharacterRenderer.tsx (who==='ongba' branch) — no existing rig serves this
// (Soldier.tsx carries scar/pith-helmet/soldier uniform). Per user overhaul verbatim.
export const OngBa: React.FC<{
  view?: View;
  pose?: Pose;
  expression?: Expression;
  arm?: ArmAction;
  pointDir?: 'left' | 'right';
  talking?: boolean;
  walkPhase?: number;
  breathe?: number;
  repairPhase?: number;
}> = ({
  view = 'front',
  pose = 'stand',
  expression = 'sad',
  arm = 'idle',
  pointDir = 'right',
  talking = false,
  walkPhase = 0,
  breathe = 0,
  repairPhase = 0,
}) => {
  void pointDir;
  const isThreeQ = view === 'threeQuarterLeft' || view === 'threeQuarterRight';
  const faceShift = view === 'threeQuarterLeft' ? -12 : view === 'threeQuarterRight' ? 12 : 0;
  const headShift = view === 'threeQuarterLeft' ? -4 : view === 'threeQuarterRight' ? 4 : 0;
  const kneelDrop = pose === 'kneel' || pose === 'crouch_repair' ? 70 : pose === 'sit' ? 90 : 0;
  const armSwing = pose === 'walk' || pose === 'push_bike' ? Math.sin(walkPhase) * 12 : 0;
  const repairSwing = arm === 'repair' ? Math.sin(repairPhase) * 14 : 0;
  const armAngleL = arm === 'repair' ? -42 + repairSwing : arm === 'grip_bike' ? -38 : armSwing;
  const armAngleR = arm === 'repair' ? -30 + repairSwing : arm === 'grip_bike' ? -38 : -armSwing;
  const legSwing = pose === 'walk' || pose === 'push_bike' ? Math.sin(walkPhase) * 12 : 0;
  const legL = (sw: number) => (
    <g transform={`rotate(${sw} 0 95)`}>
      <line x1={-16} y1={95} x2={-16} y2={250} stroke={OUTLINE} strokeWidth={5} strokeLinecap="round" />
      <ellipse cx={-16} cy={252} rx={12} ry={6} fill="#191512" />
    </g>
  );
  const legR = (sw: number) => (
    <g transform={`rotate(${-sw} 0 95)`}>
      <line x1={16} y1={95} x2={16} y2={250} stroke={OUTLINE} strokeWidth={5} strokeLinecap="round" />
      <ellipse cx={16} cy={252} rx={12} ry={6} fill="#191512" />
    </g>
  );
  const torsoCoat = '#36454F';
  return (
    <g transform={`translate(0 ${kneelDrop + breathe})`}>
      {pose === 'crouch_repair' ? (
        <g>
          <line x1={-14} y1={90} x2={-20} y2={180} stroke={OUTLINE} strokeWidth={5} strokeLinecap="round" />
          <line x1={14} y1={90} x2={34} y2={170} stroke={OUTLINE} strokeWidth={5} strokeLinecap="round" />
          <ellipse cx={-20} cy={182} rx={11} ry={6} fill="#191512" />
          <ellipse cx={36} cy={172} rx={11} ry={6} fill="#191512" />
        </g>
      ) : (
        <g>{legL(legSwing)}{legR(legSwing)}</g>
      )}
      <g>
        <rect x={-47} y={-38} width={94} height={146} rx={47} fill={OUTLINE} />
        <rect x={-42} y={-33} width={84} height={136} rx={42} fill={torsoCoat} />
        <line x1={-18} y1={-30} x2={0} y2={-6} stroke="#0d1319" strokeWidth={3} strokeLinecap="round" />
        <line x1={18} y1={-30} x2={0} y2={-6} stroke="#0d1319" strokeWidth={3} strokeLinecap="round" />
        <rect x={10} y={18} width={22} height={18} rx={3} fill="none" stroke="#0d1319" strokeWidth={2} />
        <ellipse cx={-20} cy={60} rx={7} ry={5} fill="#22282e" opacity={0.9} />
      </g>
      <g transform={`translate(-48 -14) rotate(${armAngleL} 0 0)`}>
        <line x1={0} y1={0} x2={0} y2={88} stroke={OUTLINE} strokeWidth={5} strokeLinecap="round" />
        <circle cx={0} cy={88} r={9} fill="#191512" />
        {arm === 'repair' && (
          <g transform="translate(0 88)">
            <line x1={0} y1={0} x2={14} y2={22} stroke="#8a959e" strokeWidth={6} strokeLinecap="round" />
            <path d="M 10 22 L 20 22 L 20 30 L 10 30 Z" fill="#8a959e" stroke="#111" strokeWidth={2} />
          </g>
        )}
      </g>
      <g transform={`translate(48 -14) rotate(${armAngleR} 0 0)`}>
        <line x1={0} y1={0} x2={0} y2={88} stroke={OUTLINE} strokeWidth={5} strokeLinecap="round" />
        <circle cx={0} cy={88} r={9} fill="#191512" />
      </g>
      <g transform={`translate(${headShift} -95)`}>
        <circle cx={0} cy={0} r={67} fill={OUTLINE} />
        <circle cx={0} cy={0} r={62} fill={SKIN} />
        <path d="M -55 -28 Q -40 -62 0 -64 Q 42 -62 55 -28 L 48 -22 Q 30 -48 0 -50 Q -30 -48 -48 -22 Z" fill="#7A828A" stroke={OUTLINE} strokeWidth={3} strokeLinejoin="round" />
        <path d="M -30 34 Q -18 40 -6 38" stroke="#9aa2ab" strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.8} />
        {view !== 'back' && (
          <g transform={`translate(${faceShift} 0)`}>
            <Face expression={expression} talking={talking} />
            <path d="M -32 -14 Q -19 -18 -6 -14" stroke="#b9b2a4" strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.9} />
          </g>
        )}
      </g>
      {isThreeQ && null}
    </g>
  );
};
