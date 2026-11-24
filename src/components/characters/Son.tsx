import React from 'react';
import {Face, OUTLINE, SKIN} from './Face';
import type {Expression, Pose, View, ArmAction} from '../../types/storyboard';

// Son — Ong Ba's young son (flashback). ZERO scar. Dark hair + grey jacket.
// Called from CharacterRenderer.tsx (who==='son'). collapse_roadside handled in CharacterRenderer
// via dedicated roadside group; this rig covers stand/walk/push_bike.
export const Son: React.FC<{
  view?: View;
  pose?: Pose;
  expression?: Expression;
  arm?: ArmAction;
  pointDir?: 'left' | 'right';
  talking?: boolean;
  walkPhase?: number;
  breathe?: number;
}> = ({
  view = 'front',
  pose = 'stand',
  expression = 'sad',
  arm = 'idle',
  pointDir = 'right',
  talking = false,
  walkPhase = 0,
  breathe = 0,
}) => {
  void pointDir;
  const isThreeQ = view === 'threeQuarterLeft' || view === 'threeQuarterRight';
  const faceShift = view === 'threeQuarterLeft' ? -12 : view === 'threeQuarterRight' ? 12 : 0;
  const headShift = view === 'threeQuarterLeft' ? -4 : view === 'threeQuarterRight' ? 4 : 0;
  const kneelDrop = pose === 'kneel' ? 60 : 0;
  const armSwing = pose === 'walk' || pose === 'push_bike' ? Math.sin(walkPhase) * 12 : 0;
  const armAngleL = arm === 'grip_bike' ? -40 : armSwing;
  const armAngleR = arm === 'grip_bike' ? -40 : -armSwing;
  const legSwing = pose === 'walk' || pose === 'push_bike' ? Math.sin(walkPhase) * 12 : 0;
  const coat = '#5C6B73';
  return (
    <g transform={`translate(0 ${kneelDrop + breathe})`}>
      <g transform={`rotate(${legSwing} 0 95)`}>
        <line x1={-16} y1={95} x2={-16} y2={250} stroke={OUTLINE} strokeWidth={5} strokeLinecap="round" />
        <ellipse cx={-16} cy={252} rx={12} ry={6} fill="#191512" />
      </g>
      <g transform={`rotate(${-legSwing} 0 95)`}>
        <line x1={16} y1={95} x2={16} y2={250} stroke={OUTLINE} strokeWidth={5} strokeLinecap="round" />
        <ellipse cx={16} cy={252} rx={12} ry={6} fill="#191512" />
      </g>
      <g>
        <rect x={-47} y={-38} width={94} height={146} rx={47} fill={OUTLINE} />
        <rect x={-42} y={-33} width={84} height={136} rx={42} fill={coat} />
        <line x1={-20} y1={-28} x2={-20} y2={90} stroke="#39454c" strokeWidth={8} strokeLinecap="round" />
        <line x1={20} y1={-28} x2={20} y2={90} stroke="#39454c" strokeWidth={8} strokeLinecap="round" />
      </g>
      <g transform={`translate(-48 -14) rotate(${armAngleL} 0 0)`}>
        <line x1={0} y1={0} x2={0} y2={88} stroke={OUTLINE} strokeWidth={5} strokeLinecap="round" />
        <circle cx={0} cy={88} r={9} fill="#191512" />
      </g>
      <g transform={`translate(48 -14) rotate(${armAngleR} 0 0)`}>
        <line x1={0} y1={0} x2={0} y2={88} stroke={OUTLINE} strokeWidth={5} strokeLinecap="round" />
        <circle cx={0} cy={88} r={9} fill="#191512" />
      </g>
      <g transform={`translate(${headShift} -95)`}>
        <circle cx={0} cy={0} r={67} fill={OUTLINE} />
        <circle cx={0} cy={0} r={62} fill={SKIN} />
        <path d="M -56 -22 Q -38 -62 4 -62 Q 42 -60 56 -22 L 46 -16 Q 26 -42 0 -44 Q -28 -42 -46 -16 Z" fill="#232a30" stroke={OUTLINE} strokeWidth={3} strokeLinejoin="round" />
        {view !== 'back' && (
          <g transform={`translate(${faceShift} 0)`}>
            <Face expression={expression} talking={talking} />
          </g>
        )}
      </g>
      {isThreeQ && null}
    </g>
  );
};
