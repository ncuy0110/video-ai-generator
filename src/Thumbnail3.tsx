import React from 'react';
import {Soldier} from './components/characters/Soldier';

// YouTube Shorts thumbnail #3 — 1080x1920 still, same SVG rig/style as video 3.
// Night rain repair shop: old Ba mending a tire for free, warm lamp against cold rain.
export const Thumbnail3: React.FC = () => {
  return (
    <div
      style={{
        width: 1080,
        height: 1920,
        position: 'relative',
        overflow: 'hidden',
        background: '#101722',
        fontFamily: "'BeVietnamProLocal', 'Be Vietnam Pro', Montserrat, sans-serif",
      }}
    >
      {/* night rainy sky */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(180deg, #0d1322 0%, #1a2740 40%, #2c3a52 62%, #141a12 100%)',
        }}
      />
      {/* rain streaks */}
      <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
        {Array.from({length: 40}).map((_, i) => {
          const x = (i * 137) % 1080;
          const y = (i * 211) % 1200;
          return <line key={i} x1={x} y1={y} x2={x - 30} y2={y + 110} stroke="#9ab8d8" strokeWidth={5} opacity={0.35} strokeLinecap="round" />;
        })}
        {/* shop awning */}
        <rect x={180} y={640} width={720} height={60} rx={12} fill="#111" />
        <rect x={190} y={648} width={700} height={44} rx={8} fill="#c62828" />
        {Array.from({length: 7}).map((_, i) => (
          <rect key={i} x={200 + i * 100} y={648} width={50} height={44} fill="#f5f5f5" opacity={0.85} />
        ))}
        {/* warm shop glow */}
        <ellipse cx={540} cy={1150} rx={360} ry={260} fill="#ffca6a" opacity={0.18} />
        {/* tire silhouette */}
        <circle cx={540} cy={1180} r={110} fill="#111" />
        <circle cx={540} cy={1180} r={78} fill="#2a2a2e" />
        <circle cx={540} cy={1180} r={30} fill="#55555c" />
      </svg>
      {/* ground */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 1220, bottom: 0, background: '#141a12'}} />

      {/* old Ba repairing */}
      <div
        style={{
          position: 'absolute',
          left: 540 - (300 * 1.9) / 2 - 160,
          top: 1450 - 340 * 1.9 + 20 * 1.9,
          width: 300 * 1.9,
          height: 340 * 1.9,
        }}
      >
        <svg viewBox="-150 -320 300 340" width="100%" height="100%" style={{overflow: 'visible'}}>
          <Soldier outfit="elder_civilian" view="threeQuarterRight" pose="kneel" expression="sad" arm="idle" talking={false} walkPhase={0} breathe={0} />
        </svg>
      </div>
      {/* student waiting */}
      <div
        style={{
          position: 'absolute',
          left: 540 - (300 * 1.6) / 2 + 220,
          top: 1500 - 340 * 1.6 + 20 * 1.6,
          width: 300 * 1.6,
          height: 340 * 1.6,
        }}
      >
        <svg viewBox="-150 -320 300 340" width="100%" height="100%" style={{overflow: 'visible'}}>
          <Soldier outfit="civilian" view="threeQuarterLeft" pose="stand" expression="sad" arm="idle" talking={false} walkPhase={0} breathe={0} />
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
            background: '#1565c0',
            padding: '10px 34px',
            borderRadius: 18,
            border: '5px solid #111',
          }}
        >
          ĐÊM MƯA VẪN MỞ
        </div>
        <div
          style={{
            marginTop: 26,
            fontSize: 142,
            fontWeight: 800,
            lineHeight: 1.12,
            color: '#FFE14D',
            textShadow:
              '-4px -4px 0 #000, 4px -4px 0 #000, -4px 4px 0 #000, 4px 4px 0 #000, 0 8px 0 #000, 0 0 34px rgba(0,0,0,0.9)',
          }}
        >
          VÁ MIỄN
          <br />
          PHÍ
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
