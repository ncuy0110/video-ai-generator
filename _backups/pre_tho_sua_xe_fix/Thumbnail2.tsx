import React from 'react';
import {Soldier} from './components/characters/Soldier';
import {Mother} from './components/characters/Mother';

// YouTube Shorts thumbnail #2 — 1080x1920 still, same SVG rig/style as video 2.
// Climax moment: soldier hands the fallen comrade's heart ("MÃI YÊU EM") to the pregnant wife.
export const Thumbnail2: React.FC = () => {
  return (
    <div
      style={{
        width: 1080,
        height: 1920,
        position: 'relative',
        overflow: 'hidden',
        background: '#2a1e28',
        fontFamily: "'BeVietnamProLocal', 'Be Vietnam Pro', Montserrat, sans-serif",
      }}
    >
      {/* warm dusk interior */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(180deg, #1d1626 0%, #3a2a3a 40%, #6a4530 68%, #241a12 100%)',
        }}
      />
      {/* lamp glow top-right */}
      <div
        style={{
          position: 'absolute',
          left: 700,
          top: 420,
          width: 320,
          height: 320,
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(255,217,122,0.9) 0%, rgba(255,202,106,0.35) 45%, rgba(255,202,106,0) 70%)',
        }}
      />
      {/* floor */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 1220, bottom: 0, background: '#241a12'}} />
      <div
        style={{
          position: 'absolute',
          left: 120,
          right: 120,
          top: 1280,
          height: 130,
          borderRadius: '50%',
          background: '#3a2a1c',
        }}
      />
      {/* wooden door (knock scene cue) */}
      <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
        <g opacity={0.9}>
          <rect x={60} y={560} width={230} height={700} rx={14} fill="#111" />
          <rect x={76} y={576} width={198} height={668} rx={10} fill="#7a5230" />
          <rect x={96} y={596} width={158} height={280} rx={8} fill="#8a6138" stroke="#4a3020" strokeWidth={6} />
          <rect x={96} y={896} width={158} height={280} rx={8} fill="#8a6138" stroke="#4a3020" strokeWidth={6} />
          <circle cx={228} cy={900} r={14} fill="#c8c8c8" stroke="#2a2a2a" strokeWidth={5} />
        </g>
        {/* big glowing heart between soldier and wife */}
        <ellipse cx={550} cy={1060} rx={200} ry={200} fill="#ff5a5a" opacity={0.22} />
        <g transform="translate(550 1020)">
          <path
            d="M 0 90 C -140 10 -150 -90 -75 -115 C -30 -130 0 -100 0 -70 C 0 -100 30 -130 75 -115 C 150 -90 140 10 0 90 Z"
            fill="#e0393e"
            stroke="#111"
            strokeWidth={10}
            strokeLinejoin="round"
          />
          <path
            d="M -70 -80 Q -40 -95 0 -60"
            stroke="#ff9a9a"
            strokeWidth={10}
            fill="none"
            strokeLinecap="round"
            opacity={0.9}
          />
        </g>
      </svg>

      {/* soldier handing the heart */}
      <div
        style={{
          position: 'absolute',
          left: 360 - (300 * 1.9) / 2,
          top: 1500 - 340 * 1.9 + 20 * 1.9,
          width: 300 * 1.9,
          height: 340 * 1.9,
        }}
      >
        <svg viewBox="-150 -320 300 340" width="100%" height="100%" style={{overflow: 'visible'}}>
          <Soldier
            outfit="soldier"
            view="threeQuarterRight"
            pose="stand"
            expression="sad"
            arm="hold_hand"
            talking={false}
            walkPhase={0}
            breathe={0}
          />
        </svg>
      </div>

      {/* pregnant wife receiving */}
      <div
        style={{
          position: 'absolute',
          left: 770 - (300 * 1.6) / 2,
          top: 1500 - 340 * 1.6 + 20 * 1.6,
          width: 300 * 1.6,
          height: 340 * 1.6,
        }}
      >
        <svg viewBox="-150 -320 300 340" width="100%" height="100%" style={{overflow: 'visible'}}>
          <Mother
            outfit="ao_ba_ba"
            view="threeQuarterLeft"
            pose="stand"
            expression="cry"
            arm="idle"
            talking={false}
            walkPhase={0}
            breathe={0}
          />
        </svg>
      </div>

      {/* headline */}
      <div style={{position: 'absolute', top: 120, left: 0, right: 0, textAlign: 'center', padding: '0 50px'}}>
        <div
          style={{
            display: 'inline-block',
            fontSize: 60,
            fontWeight: 800,
            letterSpacing: 4,
            color: '#fff',
            background: '#c62828',
            padding: '10px 34px',
            borderRadius: 18,
            border: '5px solid #111',
          }}
        >
          GIỮ LỜI HỨA
        </div>
        <div
          style={{
            marginTop: 26,
            fontSize: 150,
            fontWeight: 800,
            lineHeight: 1.12,
            color: '#FFE14D',
            textShadow:
              '-4px -4px 0 #000, 4px -4px 0 #000, -4px 4px 0 #000, 4px 4px 0 #000, 0 8px 0 #000, 0 0 34px rgba(0,0,0,0.9)',
          }}
        >
          MÃI YÊU
          <br />
          EM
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
