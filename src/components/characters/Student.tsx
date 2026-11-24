import React from 'react';
import {Face, OUTLINE, SKIN} from './Face';
import type {Expression, Pose, View, ArmAction} from '../../types/storyboard';

// Student — young college student. ZERO scar. Youth hair + hoodie + backpack strap.
// Called from CharacterRenderer.tsx (who==='student') — distinct from Soldier/OngBa.
export const Student: React.FC<{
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
  expression = 'sad',
  outfit = 'hoodie_blue',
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
  const kneelDrop = pose === 'kneel' ? 60 : pose === 'sit' ? 90 : 0;
  const coat = outfit === 'hoodie_rust' ? '#c85a32' : outfit === 'shirt_white' ? '#D8D6CE' : '#6D8EA0';
  const armSwing = pose === 'walk' || pose === 'push_bike' ? Math.sin(walkPhase) * 12 : 0;
  const armAngleL = arm === 'grip_bike' ? -38 : armAngleIdle(arm, 'L', armSwing);
  const armAngleR = arm === 'grip_bike' ? -38 : armAngleIdle(arm, 'R', armSwing);
  const legSwing = pose === 'walk' || pose === 'push_bike' ? Math.sin(walkPhase) * 12 : 0;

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
        {/* backpack straps */}
        <line x1={-24} y1={-28} x2={-22} y2={80} stroke="#2b2b2e" strokeWidth={9} strokeLinecap="round" />
        <line x1={24} y1={-28} x2={22} y2={80} stroke="#2b2b2e" strokeWidth={9} strokeLinecap="round" />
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
        {/* neat youth hair hugging top contour */}
        <path d="M -56 -24 Q -42 -60 0 -62 Q 42 -60 56 -24 L 47 -18 Q 28 -44 0 -46 Q -28 -44 -47 -18 Z" fill="#1F2428" stroke={OUTLINE} strokeWidth={3} strokeLinejoin="round" />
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

function armAngleIdle(arm: ArmAction, side: 'L' | 'R', swing: number): number {
  if (arm === 'point') return side === 'L' ? -85 : 85;
  if (arm === 'hold_hand') return 28;
  return side === 'L' ? swing : -swing;
}
