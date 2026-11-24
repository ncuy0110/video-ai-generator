import React from 'react';
import type {Expression} from '../../types/storyboard';

export const OUTLINE = '#111111';
export const SKIN = '#F6F3EC';
export const TEAR = '#8ecae6';

// Shared locked 6-expression face layer. Head circle itself is drawn by callers;
// this only draws eyes / brows / mouth / tears, centered at (0,0) = face center.
// Eye line at y=+2, mouth at y=+24 (matches PIL rig: cy+2, cy+24 with r=62).
export const Face: React.FC<{
  expression?: Expression;
  talking?: boolean;
}> = ({expression = 'neutral', talking = false}) => {
  const ex = 19;
  const eyeY = 2;

  const eyes =
    expression === 'happy' ? (
      <g stroke={OUTLINE} strokeWidth={3} strokeLinecap="round" fill="none">
        <path d={`M ${-ex - 9} ${eyeY + 4} Q ${-ex} ${eyeY - 8} ${-ex + 9} ${eyeY + 4}`} />
        <path d={`M ${ex - 9} ${eyeY + 4} Q ${ex} ${eyeY - 8} ${ex + 9} ${eyeY + 4}`} />
      </g>
    ) : expression === 'surprised' ? (
      <g fill={OUTLINE}>
        <ellipse cx={-ex} cy={eyeY} rx={6} ry={10} />
        <ellipse cx={ex} cy={eyeY} rx={6} ry={10} />
      </g>
    ) : (
      <g fill={OUTLINE}>
        <ellipse cx={-ex} cy={eyeY} rx={5} ry={8} />
        <ellipse cx={ex} cy={eyeY} rx={5} ry={8} />
      </g>
    );

  const brows =
    expression === 'angry' ? (
      <g stroke={OUTLINE} strokeWidth={4} strokeLinecap="round">
        <line x1={-ex - 11} y1={eyeY - 20} x2={-ex + 9} y2={eyeY - 11} />
        <line x1={ex + 11} y1={eyeY - 20} x2={ex - 9} y2={eyeY - 11} />
      </g>
    ) : null;

  const tears =
    expression === 'cry' ? (
      <g fill={TEAR}>
        <ellipse cx={-ex} cy={eyeY + 12} rx={4} ry={6} />
        <ellipse cx={ex} cy={eyeY + 12} rx={4} ry={6} />
      </g>
    ) : null;

  const mouthX = expression === 'neutral' || expression === 'angry' || expression === 'happy' || expression === 'surprised' ? 0 : 7;
  const my = 24;
  let mouth: React.ReactNode;
  // Anti-regression 25/11/2026 (tho-sua-xe overhaul): BAN fake lip-sync `o` mouth on happy.
  // Happy NEVER shows an open mouth while talking — always the warm smile.
  if (talking && expression !== 'happy') {
    mouth = (
      <g>
        <ellipse cx={mouthX} cy={my} rx={7} ry={9} fill="#3c1414" />
        <ellipse cx={mouthX} cy={my + 1} rx={4} ry={5} fill="#783232" />
      </g>
    );
  } else if (expression === 'happy') {
    mouth = (
      <path
        d={`M ${mouthX - 10} ${my - 2} Q ${mouthX} ${my + 10} ${mouthX + 10} ${my - 2}`}
        stroke={OUTLINE}
        strokeWidth={2}
        fill="none"
        strokeLinecap="round"
      />
    );
  } else if (expression === 'surprised') {
    mouth = <ellipse cx={mouthX} cy={my} rx={5} ry={6} fill={OUTLINE} />;
  } else if (expression === 'neutral' || expression === 'angry') {
    mouth = (
      <line x1={mouthX - 10} y1={my} x2={mouthX + 10} y2={my} stroke={OUTLINE} strokeWidth={2} strokeLinecap="round" />
    );
  } else {
    mouth = (
      <path
        d={`M ${mouthX - 9} ${my + 4} Q ${mouthX} ${my - 4} ${mouthX + 9} ${my + 4}`}
        stroke={OUTLINE}
        strokeWidth={2}
        fill="none"
        strokeLinecap="round"
      />
    );
  }

  return (
    <g>
      {eyes}
      {brows}
      {tears}
      {mouth}
    </g>
  );
};
