import React from 'react';
import {Face, OUTLINE, SKIN} from './Face';
import type {Expression, Pose, View, ArmAction} from '../../types/storyboard';

// Passerby — townspeople. Non-la anchored snugly on head contour (zero floating gap).
// Called from CharacterRenderer.tsx (who==='passerby'); no existing file serves this role
// (Villager.tsx has different coat/hat proportions and no raincoat variant).
// Per user overhaul verbatim for video tho-sua-xe.
export const Passerby: React.FC<{
  view?: View;
  pose?: Pose;
  expression?: Expression;
  outfit?: string;
  arm?: ArmAction;
  pointDir?: 'left' | 'right';
  talking?: boolean;
  walkPhase?: number;
  breathe?: number;
}> = ({
  view = 'front',
  pose = 'stand',
  expression = 'neutral',
  outfit = 'non_la',
  arm = 'idle',
  pointDir = 'right',
  talking = false,
  walkPhase = 0,
  breathe = 0,
}) => {
  const coat = outfit === 'tunic_olive' ? '#5c6b53' : outfit === 'tunic_brown' ? '#7a6248' : outfit === 'raincoat' ? '#4a5a6a' : '#8a8474';
  const isThreeQ = view === 'threeQuarterLeft' || view === 'threeQuarterRight';
  const faceShift = view === 'threeQuarterLeft' ? -12 : view === 'threeQuarterRight' ? 12 : 0;
  const kneelDrop = pose === 'kneel' ? 60 : pose === 'sit' ? 90 : 0;
  const armSwing = pose === 'walk' ? Math.sin(walkPhase) * 12 : 0;
  const mirror = pointDir === 'left' ? -1 : 1;
  const pointAngle = pointDir === 'left' ? 85 : -85;
  const armL = arm === 'point' ? pointAngle : armSwing;
  const armR = arm === 'point' ? pointAngle : -armSwing;
  return (
    <g transform={`translate(0 ${kneelDrop + breathe})`}>
      <g transform={`rotate(${pose === 'walk' ? armSwing : 0} 0 95)`}>
        <line x1={-16} y1={95} x2={-16} y2={240} stroke={OUTLINE} strokeWidth={5} strokeLinecap="round" />
        <ellipse cx={-16} cy={242} rx={11} ry={6} fill="#191512" />
      </g>
      <g transform={`rotate(${pose === 'walk' ? -armSwing : 0} 0 95)`}>
        <line x1={16} y1={95} x2={16} y2={240} stroke={OUTLINE} strokeWidth={5} strokeLinecap="round" />
        <ellipse cx={16} cy={242} rx={11} ry={6} fill="#191512" />
      </g>
      <rect x={-43} y={-35} width={86} height={132} rx={43} fill={OUTLINE} />
      <rect x={-38} y={-30} width={76} height={122} rx={38} fill={coat} />
      <g transform={`translate(-38 -14) rotate(${armL} 0 0)`}>
        <line x1={0} y1={0} x2={arm === 'point' ? mirror * 26 : 0} y2={78} stroke={OUTLINE} strokeWidth={5} strokeLinecap="round" />
        <circle cx={arm === 'point' ? mirror * 26 : 0} cy={78} r={8} fill="#191512" />
      </g>
      <g transform={`translate(38 -14) rotate(${armR} 0 0)`}>
        <line x1={0} y1={0} x2={arm === 'point' ? mirror * 26 : 0} y2={78} stroke={OUTLINE} strokeWidth={5} strokeLinecap="round" />
        <circle cx={arm === 'point' ? mirror * 26 : 0} cy={78} r={8} fill="#191512" />
      </g>
      <g transform="translate(0 -92)">
        <circle cx={0} cy={0} r={61} fill={OUTLINE} />
        <circle cx={0} cy={0} r={56} fill={SKIN} />
        {view !== 'back' && (
          <g transform={`translate(${faceShift} 0)`}>
            <Face expression={expression} talking={talking} />
          </g>
        )}
        {outfit === 'non_la' ? (
          <g>
            <polygon points="0,-118 70,-58 -70,-58" fill={OUTLINE} />
            <polygon points="0,-112 62,-58 -62,-58" fill="#d9c07a" />
            <line x1={0} y1={-112} x2={0} y2={-58} stroke="#a98f4e" strokeWidth={2} />
            <path d="M -40 -52 Q -20 30 0 34 Q 20 30 40 -52" fill="none" stroke="#6a5a42" strokeWidth={3} />
          </g>
        ) : outfit === 'raincoat' ? (
          <g>
            <path d="M -58 -30 Q 0 -84 58 -30 L 50 -24 Q 0 -70 -50 -24 Z" fill="#d9a62e" stroke={OUTLINE} strokeWidth={3} strokeLinejoin="round" />
          </g>
        ) : null}
      </g>
      {isThreeQ && null}
    </g>
  );
};
