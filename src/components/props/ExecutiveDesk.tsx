import React from 'react';

/**
 * ExecutiveDesk — foreground furniture for the CEO office scene.
 *
 * Rendered as a FOREGROUND layer ABOVE the seated/standing characters, so it
 * reads as a desk the viewer is looking across.
 *
 * Contents:
 *  - clean mahogany desk with a small gold "CEO" nameplate
 *  - a laptop / document folder on top
 *  - the candidate's CV paper lying on the desk
 */

const OUTLINE = '#111111';
const WOOD = '#6E4426';
const WOOD_LIGHT = '#8A5A32';
const WOOD_DARK = '#4E2F1A';
const GOLD = '#C9A227';

export const ExecutiveDesk: React.FC<{
  /** horizontal center of the desk in 0..1080 */
  x?: number;
  /** baseline (floor contact) in 0..1920 */
  groundY?: number;
  /** uniform scale */
  scale?: number;
  /** show the CV paper on the desk (interview scene) */
  showCV?: boolean;
}> = ({x = 540, groundY = 1620, scale = 1, showCV = true}) => {
  const W = 980;
  const H = 210;
  // The desk is a FOREGROUND layer: its top edge must sit around the
  // characters' waist/rib area, NOT across chests or faces.
  // For CEO seated (groundY 1550, pose sit + kneelDrop 90 → render y≈1460):
  // - Head sits at ~1460 - 95 ≈ 1365 (must be fully ABOVE the desk surface)
  // - Desk surface should be at ~y=1420 (waist/rib level)
  // - Calculation: top - 60 + 18 (desk-top rect y in viewBox) = 1420 → top = 1462
  // - Formula: top = groundY + (1462 - 1550) = groundY - 88
  const top = groundY - 88;

  return (
    <div
      style={{
        position: 'absolute',
        left: x - (W * scale) / 2,
        top: top - 60 * scale,
        width: W * scale,
        height: (H + 120) * scale,
        pointerEvents: 'none',
      }}
    >
      <svg viewBox={`0 0 ${W} ${H + 120}`} width="100%" height="100%" style={{overflow: 'visible'}}>
        <g transform={`scale(${scale})`}>
          {/* desk body */}
          <rect x={30} y={40} width={W - 60} height={H - 40} rx={10} fill={WOOD} stroke={OUTLINE} strokeWidth={6} />
          {/* desk top surface (lighter, catches the window light) */}
          <rect x={14} y={18} width={W - 28} height={48} rx={12} fill={WOOD_LIGHT} stroke={OUTLINE} strokeWidth={6} />
          {/* panel detail */}
          <rect x={70} y={90} width={W - 140} height={H - 110} rx={6} fill={WOOD_DARK} opacity={0.55} />

          {/* gold "CEO" nameplate — RIGHT side of the desk, in front of the CEO */}
          <g transform="translate(692 6)">
            <rect x={0} y={0} width={168} height={48} rx={6} fill={GOLD} stroke={OUTLINE} strokeWidth={4} />
            <text
              x={84}
              y={34}
              textAnchor="middle"
              fontSize={28}
              fontWeight={800}
              fill="#3A2E0A"
              fontFamily="'BeVietnamProLocal', 'Be Vietnam Pro', Montserrat, sans-serif"
            >
              CEO
            </text>
          </g>

          {/* document folder — LEFT side of the desk */}
          <g transform="translate(150 0) rotate(-6)">
            <rect x={0} y={6} width={150} height={54} rx={5} fill="#D9C7A2" stroke={OUTLINE} strokeWidth={4} />
            <rect x={10} y={14} width={130} height={38} rx={3} fill="#F3EAD5" stroke={OUTLINE} strokeWidth={2.5} />
          </g>

          {/* laptop, open, facing away */}
          <g transform="translate(430 0)">
            <rect x={0} y={4} width={120} height={26} rx={4} fill="#5A6068" stroke={OUTLINE} strokeWidth={4} />
            <path d="M 12 4 L 30 -34 L 108 -34 L 118 4 Z" fill="#6E757E" stroke={OUTLINE} strokeWidth={4} strokeLinejoin="round" />
            <line x1={38} y1={-22} x2={98} y2={-22} stroke="#4A5058" strokeWidth={3} strokeLinecap="round" />
          </g>

          {/* the candidate's CV paper — LEFT side, in front of the job applicant, on the desk surface */}
          {showCV && (
            <g transform="translate(300 32) rotate(4)">
              <rect x={0} y={0} width={132} height={74} rx={4} fill="#FAF7EF" stroke={OUTLINE} strokeWidth={4} />
              <line x1={14} y1={20} x2={92} y2={20} stroke="#9a8b6b" strokeWidth={4} strokeLinecap="round" />
              <line x1={14} y1={36} x2={112} y2={36} stroke="#b3a68c" strokeWidth={3} strokeLinecap="round" />
              <line x1={14} y1={50} x2={78} y2={50} stroke="#b3a68c" strokeWidth={3} strokeLinecap="round" />
            </g>
          )}

          {/* soft contact shadow */}
          <ellipse cx={W / 2} cy={H + 34} rx={W / 2 - 40} ry={22} fill="#000" opacity={0.28} />
        </g>
      </svg>
    </div>
  );
};
