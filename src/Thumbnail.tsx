import React from 'react';
import {Soldier} from './components/characters/Soldier';

// YouTube Shorts thumbnail — 1080x1920 still, same SVG rig/style as the video.
// Twist moment: old Tu kneeling before the upturned stone carved with his own name.
export const Thumbnail: React.FC = () => {
  return (
    <div
      style={{
        width: 1080,
        height: 1920,
        position: 'relative',
        overflow: 'hidden',
        background: '#0e1420',
        fontFamily: "'BeVietnamProLocal', 'Be Vietnam Pro', Montserrat, sans-serif",
      }}
    >
      {/* night sky */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(180deg, #131a2b 0%, #1d2740 42%, #2c3350 62%, #141a12 100%)',
        }}
      />
      {/* moon glow */}
      <div
        style={{
          position: 'absolute',
          left: 740,
          top: 180,
          width: 260,
          height: 260,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(245,232,200,0.95) 0%, rgba(245,232,200,0.35) 45%, rgba(245,232,200,0) 70%)',
        }}
      />
      {/* ground */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 1180, bottom: 0, background: '#141a12'}} />
      <div
        style={{
          position: 'absolute',
          left: 120,
          right: 120,
          top: 1240,
          height: 130,
          borderRadius: '50%',
          background: '#1e2a1a',
        }}
      />
      {/* side tombstones (depth) */}
      <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
        <g opacity={0.55}>
          <rect x={90} y={1080} width={130} height={200} rx={55} fill="#8f887a" stroke="#111" strokeWidth={8} />
          <rect x={860} y={1060} width={130} height={210} rx={55} fill="#8f887a" stroke="#111" strokeWidth={8} />
        </g>
        {/* main stone — big, lit, centered */}
        <ellipse cx={540} cy={1300} rx={330} ry={46} fill="#000" opacity={0.45} />
        <rect x={330} y={700} width={420} height={580} rx={200} fill="#111" />
        <rect x={342} y={712} width={396} height={556} rx={188} fill="#d8d0bd" />
        {/* carved name */}
        <text
          x={540}
          y={980}
          textAnchor="middle"
          fontSize={96}
          fontWeight={800}
          fill="#2c2c30"
          fontFamily="'BeVietnamProLocal', 'Be Vietnam Pro', sans-serif"
        >
          ÔNG TƯ
        </text>
        <rect x={440} y={1020} width={200} height={12} rx={6} fill="#77776f" />
        {/* cracks */}
        <path d="M 420 760 L 470 850 L 450 920" stroke="#6a655a" strokeWidth={6} fill="none" strokeLinecap="round" />
        {/* rim light from moon */}
        <path
          d="M 700 780 A 188 188 0 0 1 730 1000"
          stroke="#ffe9a8"
          strokeWidth={10}
          fill="none"
          strokeLinecap="round"
          opacity={0.8}
        />
      </svg>

      {/* old Tu kneeling before the stone */}
      <div
        style={{
          position: 'absolute',
          left: 540 - (300 * 1.9) / 2,
          top: 1450 - 340 * 1.9 + 20 * 1.9,
          width: 300 * 1.9,
          height: 340 * 1.9,
        }}
      >
        <svg viewBox="-150 -320 300 340" width="100%" height="100%" style={{overflow: 'visible'}}>
          <Soldier outfit="elder_civilian" view="front" pose="kneel" expression="surprised" arm="idle" talking={false} walkPhase={0} breathe={0} />
        </svg>
      </div>

      {/* headline */}
      <div style={{position: 'absolute', top: 120, left: 0, right: 0, textAlign: 'center', padding: '0 50px'}}>
        <div
          style={{
            display: 'inline-block',
            fontSize: 64,
            fontWeight: 800,
            letterSpacing: 4,
            color: '#fff',
            background: '#c62828',
            padding: '10px 34px',
            borderRadius: 18,
            border: '5px solid #111',
          }}
        >
          30 NĂM GIỮ MỘ
        </div>
        <div
          style={{
            marginTop: 26,
            fontSize: 128,
            fontWeight: 800,
            lineHeight: 1.12,
            color: '#FFE14D',
            textShadow:
              '-4px -4px 0 #000, 4px -4px 0 #000, -4px 4px 0 #000, 4px 4px 0 #000, 0 8px 0 #000, 0 0 34px rgba(0,0,0,0.9)',
          }}
        >
          BIA CÓ TÊN
          <br />
          ÔNG ẤY
        </div>
      </div>

      {/* vignette */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(ellipse at 50% 45%, transparent 52%, rgba(0,0,0,0.55) 100%)',
        }}
      />
    </div>
  );
};
