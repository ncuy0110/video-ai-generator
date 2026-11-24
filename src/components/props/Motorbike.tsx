import React from 'react';
import {OUTLINE} from '../characters/Face';

// Side-profile vector motorbike: wheels, handlebars, headlight, seat.
// Called from SceneRenderer.tsx when scene.bike is set (upright / push / fallen).
// No existing file serves this purpose (only hoe/plow prop existed in CharacterRenderer).
// Per user overhaul verbatim for video tho-sua-xe.
export const Motorbike: React.FC<{
  variant?: 'upright' | 'fallen' | 'push';
  scale?: number;
  frame?: number;
}> = ({variant = 'upright', scale = 1.0, frame = 0}) => {
  if (variant === 'fallen') {
    return (
      <g transform={`scale(${scale}) rotate(-18)`}>
        <circle cx={-90} cy={0} r={44} fill="none" stroke={OUTLINE} strokeWidth={10} />
        <circle cx={90} cy={6} r={44} fill="none" stroke={OUTLINE} strokeWidth={10} />
        <line x1={-90} y1={0} x2={0} y2={-50} stroke={OUTLINE} strokeWidth={7} strokeLinecap="round" />
        <line x1={90} y1={6} x2={0} y2={-50} stroke={OUTLINE} strokeWidth={7} strokeLinecap="round" />
        <line x1={0} y1={-50} x2={30} y2={-78} stroke={OUTLINE} strokeWidth={7} strokeLinecap="round" />
        <rect x={-30} y={-92} width={66} height={22} rx={10} fill="#36454F" stroke={OUTLINE} strokeWidth={5} />
        <circle cx={110} cy={-30} r={10} fill="#ffe9a8" stroke={OUTLINE} strokeWidth={4} opacity={0.6} />
      </g>
    );
  }
  const bob = variant === 'push' ? Math.sin(frame * 0.25) * 3 : 0;
  return (
    <g transform={`scale(${scale}) translate(0 ${bob})`}>
      <circle cx={-95} cy={0} r={46} fill="none" stroke={OUTLINE} strokeWidth={10} />
      <circle cx={-95} cy={0} r={10} fill={OUTLINE} />
      <circle cx={95} cy={0} r={46} fill="none" stroke={OUTLINE} strokeWidth={10} />
      <circle cx={95} cy={0} r={10} fill={OUTLINE} />
      <line x1={-95} y1={0} x2={-10} y2={-60} stroke={OUTLINE} strokeWidth={7} strokeLinecap="round" />
      <line x1={95} y1={0} x2={10} y2={-60} stroke={OUTLINE} strokeWidth={7} strokeLinecap="round" />
      <line x1={-10} y1={-60} x2={10} y2={-60} stroke={OUTLINE} strokeWidth={7} strokeLinecap="round" />
      {/* low handlebar: stays at torso height, NEVER rises to face level */}
      <line x1={10} y1={-60} x2={52} y2={-72} stroke={OUTLINE} strokeWidth={6} strokeLinecap="round" />
      <line x1={52} y1={-72} x2={84} y2={-72} stroke={OUTLINE} strokeWidth={6} strokeLinecap="round" />
      <rect x={-44} y={-92} width={70} height={24} rx={11} fill="#36454F" stroke={OUTLINE} strokeWidth={5} />
      <circle cx={100} cy={-38} r={12} fill="#ffe9a8" stroke={OUTLINE} strokeWidth={4} />
      <line x1={100} y1={-38} x2={142} y2={-38} stroke="#ffe9a8" strokeWidth={5} opacity={0.55} strokeLinecap="round" />
    </g>
  );
};
