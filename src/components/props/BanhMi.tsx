import React from 'react';

/**
 * BanhMi — the hero prop of "Nửa ổ bánh mì".
 *
 * A Vietnamese crusty baguette: golden-brown crust #D49A4A with diagonal score
 * marks, #111111 outline to match the channel's flat-vector aesthetic.
 *
 * STATES:
 *  - 'whole'    : intact loaf
 *  - 'breaking' : split cleanly into two halves with tiny crumb marks
 *  - 'half'     : a single half, ready to be handed over
 *
 * The SVG is authored around the origin so callers can place it with a
 * simple translate + rotate.
 *
 * NOTE: the loaf a CHARACTER holds is drawn by `StickActor`'s `heldProp`
 * (welded to the hand). This component is only for the standalone flashback
 * vignette, where the halves float in a glowing memory circle.
 */

export type BanhMiState = 'whole' | 'breaking' | 'half';

const CRUST = '#D49A4A';
const CRUST_DARK = '#A9762F';
const CRUMB = '#F0DCB4';
const OUTLINE = '#111111';

export const BanhMi: React.FC<{
  state?: BanhMiState;
  /** 0..1 — how far the break has progressed (only for 'breaking') */
  breakProgress?: number;
  /** uniform scale */
  scale?: number;
  /** rotation in degrees — default 35° so the loaf lies DIAGONALLY, never vertical like a stick */
  rotate?: number;
}> = ({state = 'whole', breakProgress = 1, scale = 1, rotate = 35}) => {
  const s = scale;
  const gap = state === 'breaking' ? 6 + 14 * breakProgress : 0;

  if (state === 'half') {
    return (
      <g transform={`scale(${s}) rotate(${rotate})`}>
        <HalfLoaf offset={0} />
      </g>
    );
  }

  if (state === 'breaking') {
    return (
      <g transform={`scale(${s}) rotate(${rotate})`}>
        <HalfLoaf offset={-gap} />
        <HalfLoaf offset={gap} />
        {/* tiny crumb marks falling from the split */}
        {[
          [-8, 34, 2.4],
          [2, 44, 1.8],
          [10, 30, 2.0],
          [-2, 54, 1.4],
        ].map(([dx, dy, r], i) => (
          <circle key={i} cx={dx} cy={dy} r={r} fill={CRUMB} opacity={0.9} />
        ))}
      </g>
    );
  }

  return (
    <g transform={`scale(${s}) rotate(${rotate})`}>
      <HalfLoaf offset={0} />
      <HalfLoaf offset={0} mirror />
    </g>
  );
};

/**
 * One half of the loaf, drawn around the origin.
 * `mirror` flips it so two halves form a complete baguette.
 *
 * GEOMETRY: the baguette body is a 112-long × 26-tall capsule running along
 * the X axis (horizontal). The parent group applies `rotate(35)` so the loaf
 * reads as a loaf lying diagonally in the hand — NEVER a vertical stick.
 */
const HalfLoaf: React.FC<{offset: number; mirror?: boolean}> = ({offset, mirror}) => {
  const body = (
    <>
      {/* crust */}
      <rect x={-56} y={-13} width={112} height={26} rx={13} fill={CRUST} stroke={OUTLINE} strokeWidth={4} />
      {/* inner crumb face (the cut side) */}
      <path d="M 50 -13 Q 58 0 50 13 Q 43 0 50 -13 Z" fill={CRUMB} opacity={0.95} />
      {/* diagonal score marks */}
      {[-30, -8, 14].map((x) => (
        <line key={x} x1={x} y1={-10} x2={x + 14} y2={2} stroke={CRUST_DARK} strokeWidth={3.5} strokeLinecap="round" />
      ))}
      {/* bottom cut face */}
      <path d="M -56 13 Q 0 19 56 13 Q 0 7 -56 13 Z" fill={CRUMB} opacity={0.9} />
    </>
  );

  return (
    <g transform={`translate(${offset} 0) ${mirror ? 'scale(-1 1)' : ''}`}>{body}</g>
  );
};
