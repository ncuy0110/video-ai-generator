import React from 'react';
import {Face, OUTLINE, SKIN} from './Face';
import type {Expression, Pose, VillagerOutfit, View, ArmAction} from '../../types/storyboard';

export const Villager: React.FC<{
  outfit?: VillagerOutfit;
  view?: View;
  pose?: Pose;
  expression?: Expression;
  arm?: ArmAction;
  pointDir?: 'left' | 'right';
  talking?: boolean;
  walkPhase?: number;
  breathe?: number;
}> = ({
  outfit = 'non_la',
  view = 'front',
  pose = 'stand',
  expression = 'neutral',
  arm = 'idle',
  pointDir = 'right',
  talking = false,
  walkPhase = 0,
  breathe = 0,
}) => {
  const beard = outfit === 'elder_beard';
  const coat = beard ? '#8a7a68' : '#a9b39a';
  const kneelDrop = pose === 'kneel' ? 60 : pose === 'sit' ? 90 : 0;
  const isThreeQ = view === 'threeQuarterLeft' || view === 'threeQuarterRight';
  const faceShift = view === 'threeQuarterLeft' ? -12 : view === 'threeQuarterRight' ? 12 : 0;
  void isThreeQ;
  const armSwing = pose === 'walk' ? Math.sin(walkPhase) * 14 : 0;
  // point: BOTH arms swing horizontally toward pointDir so villagers visibly point inward
  const mirror = pointDir === 'left' ? -1 : 1;
  const pointAngle = pointDir === 'left' ? 85 : -85;
  const armL = arm === 'point' ? pointAngle : armSwing;
  const armR = arm === 'point' ? pointAngle : -armSwing;

  return (
    <g transform={`translate(0 ${kneelDrop + breathe})`}>
      {[-16, 16].map((lx) => (
        <g key={lx}>
          <line x1={lx} y1={90} x2={lx} y2={240} stroke={OUTLINE} strokeWidth={5} strokeLinecap="round" />
          <ellipse cx={lx} cy={242} rx={11} ry={6} fill="#191512" />
        </g>
      ))}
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
        {beard && view !== 'back' && (
          <path d="M -20 30 Q 0 62 20 30 Q 0 44 -20 30" fill="#e8e4da" stroke={OUTLINE} strokeWidth={2} />
        )}
        {outfit === 'non_la' ? (
          <g>
            <polygon points="0,-118 70,-58 -70,-58" fill={OUTLINE} />
            <polygon points="0,-112 62,-58 -62,-58" fill="#d9c07a" />
            <line x1={0} y1={-112} x2={0} y2={-58} stroke="#a98f4e" strokeWidth={2} />
          </g>
        ) : (
          <g>
            <ellipse cx={0} cy={-52} rx={34} ry={16} fill={OUTLINE} />
            <ellipse cx={0} cy={-52} rx={30} ry={12} fill="#d8d2c4" />
          </g>
        )}
      </g>
    </g>
  );
};
