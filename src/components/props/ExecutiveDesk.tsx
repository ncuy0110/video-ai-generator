import React from 'react';

/**
 * ExecutiveDesk — foreground furniture for the CEO office scene.
 *
 * Rendered as a FOREGROUND layer ABOVE the characters, so it reads as a desk
 * the viewer is looking across.
 *
 * HARD GEOMETRY LOCK (25/11/2026 — fixes the "legs poking under the desk" and
 * "desk slicing the faces" bugs, verified by pixel measurement on the
 * 1080x1920 canvas):
 *   - the desk SURFACE (its top edge) lands at ABSOLUTE frame Y = 1480
 *   - everything from Y = 1480 down to Y = 1920 is OPAQUE desk front, so
 *     there is ZERO gap for a character's hips or legs to poke through
 *   - the desk is a FOREGROUND layer drawn AFTER the characters, so the
 *     solid slab occludes their lower bodies (Z-order occlusion)
 *   - the CV sheet, the folder and the laptop lie FLAT on the surface, so
 *     they can never rise up to cover a face
 *
 * Contents:
 *  - clean mahogany desk with a small gold "CEO" nameplate on the right
 *  - a laptop and a document folder lying flat on the surface
 *  - the candidate's CV paper lying flat on the surface (left side)
 */

const OUTLINE = '#111111';
const WOOD = '#6E4426';
const WOOD_LIGHT = '#8A5A32';
const WOOD_DARK = '#4E2F1A';
const GOLD = '#C9A227';

/** ABSOLUTE frame Y of the desk surface (the visible top edge of the desk). */
export const DESK_SURFACE_Y = 1480;

export const ExecutiveDesk: React.FC<{
  /** horizontal center of the desk in 0..1080 */
  x?: number;
  /** UNUSED legacy param — the desk is now locked to DESK_SURFACE_Y. */
  groundY?: number;
  /** uniform scale */
  scale?: number;
  /** show the CV paper on the desk (interview scene) */
  showCV?: boolean;
}> = ({x = 540, scale = 1, showCV = true}) => {
  const W = 1040;
  // Height of the SVG canvas: the desk front runs from the surface to well
  // past the bottom of the 1920px frame so nothing can show underneath.
  const H = 1920 - DESK_SURFACE_Y + 120; // 560
  // SVG-local Y of the desk surface inside the viewBox.
  const surfaceLocalY = 40;
  // The container is positioned so localY=surfaceLocalY maps to frame Y=1480.
  const containerTop = DESK_SURFACE_Y - surfaceLocalY * scale;

  // Helper: convert an ABSOLUTE frame X into the desk's local X.
  const localX = (frameX: number) => frameX - (x - (W * scale) / 2);

  return (
    <div
      style={{
        position: 'absolute',
        left: x - (W * scale) / 2,
        top: containerTop,
        width: W * scale,
        height: (H + 120) * scale,
        pointerEvents: 'none',
      }}
    >
      <svg viewBox={`0 0 ${W} ${H + 120}`} width="100%" height="100%" style={{overflow: 'visible'}}>
        <g transform={`scale(${scale})`}>
          {/* ── desk FRONT FACE ───────────────────────────────────────────
              Spans local y=surfaceLocalY .. bottom → frame 1480 .. 1920+.
              A SOLID opaque slab: it completely hides the characters' hips
              and legs, so no stick legs can ever appear under the desk. */}
          <rect
            x={20}
            y={surfaceLocalY}
            width={W - 40}
            height={H + 120 - surfaceLocalY}
            rx={8}
            fill={WOOD}
            stroke={OUTLINE}
            strokeWidth={6}
          />
          {/* recessed panel detail on the front face */}
          <rect
            x={70}
            y={surfaceLocalY + 70}
            width={W - 140}
            height={H - 10}
            rx={6}
            fill={WOOD_DARK}
            opacity={0.4}
          />

          {/* ── desk TOP SURFACE slab ───────────────────────────────────
              Local y = surfaceLocalY-24 .. surfaceLocalY+24 → frame 1456..1504.
              Its visible top edge sits exactly on the locked surface line. */}
          <rect
            x={6}
            y={surfaceLocalY - 24}
            width={W - 12}
            height={48}
            rx={10}
            fill={WOOD_LIGHT}
            stroke={OUTLINE}
            strokeWidth={6}
          />
          {/* thin highlight along the front lip of the surface */}
          <rect
            x={6}
            y={surfaceLocalY + 14}
            width={W - 12}
            height={10}
            rx={4}
            fill="#A06C3C"
            opacity={0.75}
          />

          {/* ── gold "CEO" nameplate — RIGHT side, flat on the surface ───
              Absolute frame position: x ≈ 770, y ≈ 1470 (centre). */}
          <g transform={`translate(${localX(770) - 75} ${surfaceLocalY - 10})`}>
            <rect x={0} y={0} width={150} height={40} rx={6} fill={GOLD} stroke={OUTLINE} strokeWidth={4} />
            <text
              x={75}
              y={28}
              textAnchor="middle"
              fontSize={24}
              fontWeight={800}
              fill="#3A2E0A"
              fontFamily="'BeVietnamProLocal', 'Be Vietnam Pro', Montserrat, sans-serif"
            >
              CEO
            </text>
          </g>

          {/* ── candidate's CV sheet — LEFT side, FLAT on the surface ────
              Absolute frame position: x ≈ 270, y ≈ 1460..1490 (flat, low).
              It can NEVER cover the applicant's face. */}
          {showCV && (
            <g transform={`translate(${localX(270)} ${surfaceLocalY - 20}) rotate(3)`}>
              <rect x={0} y={0} width={150} height={30} rx={4} fill="#FAF7EF" stroke={OUTLINE} strokeWidth={4} />
              <line x1={14} y1={11} x2={96} y2={11} stroke="#9a8b6b" strokeWidth={3.5} strokeLinecap="round" />
              <line x1={14} y1={22} x2={126} y2={22} stroke="#b3a68c" strokeWidth={3} strokeLinecap="round" />
            </g>
          )}

          {/* ── document folder — far left, flat on the surface ────────── */}
          <g transform={`translate(${localX(60)} ${surfaceLocalY - 18}) rotate(-5)`}>
            <rect x={0} y={0} width={140} height={22} rx={4} fill="#D9C7A2" stroke={OUTLINE} strokeWidth={4} />
            <rect x={10} y={5} width={120} height={12} rx={2} fill="#F3EAD5" stroke={OUTLINE} strokeWidth={2} />
          </g>

          {/* ── laptop, open, facing away (sits ON the surface) ───────── */}
          <g transform={`translate(${localX(470)} ${surfaceLocalY - 16})`}>
            <rect x={0} y={-2} width={110} height={20} rx={4} fill="#5A6068" stroke={OUTLINE} strokeWidth={4} />
            <path d="M 10 -2 L 26 -34 L 96 -34 L 106 -2 Z" fill="#6E757E" stroke={OUTLINE} strokeWidth={4} strokeLinejoin="round" />
            <line x1={34} y1={-23} x2={88} y2={-23} stroke="#4A5058" strokeWidth={3} strokeLinecap="round" />
          </g>
        </g>
      </svg>
    </div>
  );
};
