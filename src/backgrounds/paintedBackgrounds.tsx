/**
 * src/backgrounds/paintedBackgrounds.ts
 *
 * Painted 2D-animation backdrops for the "Nửa ổ bánh mì" story.
 *
 * These are authored as SVG "matte painting" compositions: warm nostalgic
 * palette, soft depth-of-field blur on the far layers, a clear ground plane
 * in the lower third, and >=20% overscan so camera pans never expose edges.
 *
 * They are rendered to `public/backgrounds/*.png` by
 * `scripts/render-backgrounds.cjs` (Remotion still render), and then loaded
 * by `SceneBackground.tsx` as raster images.
 *
 * HARD RULE: no text, no signage, no characters, no vehicles from any other
 * story (in particular: NO "SỬA XE" signboard, no tires, no red toolbox).
 */

import React from 'react';

export const PAINTED_W = 1080;
export const PAINTED_H = 1920;

const O: React.FC<{children: React.ReactNode}> = ({children}) => (
  <g transform="translate(540 960) scale(1.22) translate(-540 -960)">{children}</g>
);

/** soft blur helper for depth-of-field */
const Blur: React.FC<{px?: number; children: React.ReactNode}> = ({px = 8, children}) => (
  <g style={{filter: `blur(${px}px)`}}>{children}</g>
);

const Grad: React.FC<{
  id: string;
  stops: [string, string][];
  x1?: string;
  y1?: string;
  x2?: string;
  y2?: string;
}> = ({id, stops, x1 = '0', y1 = '0', x2 = '0', y2 = '1'}) => (
  <linearGradient id={id} x1={x1} y1={y1} x2={x2} y2={y2}>
    {stops.map(([offset, color]) => (
      <stop key={offset} offset={offset} stopColor={color} />
    ))}
  </linearGradient>
);

/* ------------------------------------------------------------------ */
/* 1. rainy_alley_shelter                                             */
/* ------------------------------------------------------------------ */
export const RainyAlleyShelter: React.FC = () => (
  <svg width={PAINTED_W} height={PAINTED_H} viewBox={`0 0 ${PAINTED_W} ${PAINTED_H}`}>
    <defs>
      <Grad id="ral-sky" stops={[["0%", "#0a1020"], ["45%", "#16233c"], ["100%", "#1d2c46"]]} />
      <Grad id="ral-ground" stops={[["0%", "#1b2436"], ["100%", "#0d1524"]]} />
      <radialGradient id="ral-lamp" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#ffe6a8" stopOpacity="0.85" />
        <stop offset="40%" stopColor="#ffca6a" stopOpacity="0.32" />
        <stop offset="100%" stopColor="#ffca6a" stopOpacity="0" />
      </radialGradient>
    </defs>
    <O>
      <rect x={-200} y={-200} width={1480} height={2320} fill="url(#ral-sky)" />
      {/* distant city haze */}
      <Blur px={16}>
        <rect x={-200} y={420} width={1480} height={820} fill="#101a2e" opacity={0.7} />
        {[80, 300, 520, 760, 980, 1180].map((x, i) => (
          <rect key={x} x={x} y={520 + (i % 3) * 60} width={150} height={520 - (i % 3) * 40} fill="#16233c" />
        ))}
      </Blur>
      {/* wet asphalt ground plane (lower third) */}
      <rect x={-200} y={1180} width={1480} height={940} fill="url(#ral-ground)" />
      <Blur px={4}>
        <ellipse cx={420} cy={1560} rx={520} ry={90} fill="#2c4460" opacity={0.55} />
        <ellipse cx={760} cy={1380} rx={340} ry={60} fill="#33506e" opacity={0.45} />
      </Blur>
      {/* puddle reflections */}
      <ellipse cx={300} cy={1660} rx={180} ry={26} fill="#6f9ec4" opacity={0.22} />
      <ellipse cx={820} cy={1500} rx={140} ry={20} fill="#6f9ec4" opacity={0.18} />
      {/* closed shop awning on the LEFT (no sign, no text) */}
      <g>
        <rect x={-180} y={700} width={620} height={560} rx={8} fill="#3a3428" />
        <rect x={-180} y={960} width={620} height={300} fill="#241f18" />
        <polygon points="-200,700 440,700 380,600 -200,600" fill="#4a5262" />
        {[-140, -20, 100, 220, 340].map((x) => (
          <line key={x} x1={x} y1={602} x2={x - 24} y2={698} stroke="#333b48" strokeWidth={5} />
        ))}
        {/* rolled shutter, closed */}
        <rect x={-60} y={860} width={340} height={400} rx={6} fill="#4d4740" />
        {Array.from({length: 14}).map((_, i) => (
          <line key={i} x1={-60} y1={880 + i * 28} x2={280} y2={880 + i * 28} stroke="#3c3833" strokeWidth={6} />
        ))}
      </g>
      {/* streetlight */}
      <g>
        <rect x={700} y={560} width={16} height={620} fill="#20293a" />
        <path d="M 708 560 Q 780 520 840 566" stroke="#20293a" strokeWidth={14} fill="none" />
        <ellipse cx={838} cy={586} rx={26} ry={16} fill="#ffd88a" />
        <ellipse cx={838} cy={700} rx={300} ry={320} fill="url(#ral-lamp)" />
      </g>
      {/* DARK SHELTERED CORNER on the RIGHT (where the man crouches) */}
      <g>
        <rect x={740} y={880} width={560} height={380} fill="#080d16" />
        <rect x={740} y={860} width={560} height={44} fill="#131c2c" />
        <Blur px={6}>
          <ellipse cx={920} cy={1230} rx={300} ry={140} fill="#05080f" opacity={0.9} />
        </Blur>
      </g>
      <ellipse cx={838} cy={1500} rx={250} ry={70} fill="#ffca6a" opacity={0.14} />
      <Blur px={10}>
        <ellipse cx={300} cy={1700} rx={300} ry={60} fill="#8fb6d8" opacity={0.12} />
      </Blur>
    </O>
  </svg>
);

/* ------------------------------------------------------------------ */
/* 2. city_struggle_rain                                               */
/* ------------------------------------------------------------------ */
export const CityStruggleRain: React.FC = () => (
  <svg width={PAINTED_W} height={PAINTED_H} viewBox={`0 0 ${PAINTED_W} ${PAINTED_H}`}>
    <defs>
      <Grad id="csr-sky" stops={[["0%", "#4a5566"], ["40%", "#6b7280"], ["100%", "#8b8f93"]]} />
      <Grad id="csr-ground" stops={[["0%", "#5a5f66"], ["100%", "#3e4349"]]} />
    </defs>
    <O>
      <rect x={-200} y={-200} width={1480} height={2320} fill="url(#csr-sky)" />
      <Blur px={22}>
        <ellipse cx={300} cy={300} rx={420} ry={150} fill="#9aa1a8" opacity={0.75} />
        <ellipse cx={860} cy={220} rx={380} ry={130} fill="#868d94" opacity={0.7} />
        <ellipse cx={600} cy={480} rx={520} ry={140} fill="#a7adb2" opacity={0.55} />
      </Blur>
      {/* office buildings, moody and blurred */}
      <Blur px={9}>
        <rect x={-200} y={420} width={330} height={760} fill="#4f5a68" />
        <rect x={150} y={520} width={260} height={660} fill="#5a6472" />
        <rect x={430} y={340} width={310} height={840} fill="#46525f" />
        <rect x={760} y={480} width={300} height={700} fill="#54606d" />
        <rect x={1080} y={560} width={320} height={620} fill="#4b5663" />
        {[80, 200, 320, 480, 620, 800, 920].map((x, c) => (
          <g key={x}>
            {Array.from({length: 9}).map((_, r) => (
              <rect
                key={r}
                x={x}
                y={620 + r * 62}
                width={48}
                height={30}
                fill={(c + r) % 3 === 0 ? '#ffe0a0' : '#8fa2b6'}
                opacity={(c + r) % 3 === 0 ? 0.85 : 0.35}
              />
            ))}
          </g>
        ))}
      </Blur>
      {/* street level: sidewalk + curb */}
      <rect x={-200} y={1180} width={1480} height={180} fill="#6a7078" />
      <rect x={-200} y={1360} width={1480} height={760} fill="url(#csr-ground)" />
      <Blur px={10}>
        <ellipse cx={540} cy={1560} rx={560} ry={80} fill="#8d99a6" opacity={0.3} />
      </Blur>
      <Blur px={3}>
        {[120, 380, 640, 900].map((x) => (
          <rect key={x} x={x} y={1420} width={150} height={230} fill="#c9ced3" opacity={0.22} />
        ))}
      </Blur>
      <Blur px={12}>
        <ellipse cx={980} cy={1080} rx={90} ry={90} fill="#e8b45a" opacity={0.4} />
        <ellipse cx={120} cy={1120} rx={70} ry={70} fill="#d05a4a" opacity={0.32} />
      </Blur>
    </O>
  </svg>
);

/* ------------------------------------------------------------------ */
/* 3. corp_lobby_exterior                                              */
/* ------------------------------------------------------------------ */
export const CorpLobbyExterior: React.FC = () => (
  <svg width={PAINTED_W} height={PAINTED_H} viewBox={`0 0 ${PAINTED_W} ${PAINTED_H}`}>
    <defs>
      <Grad id="cle-sky" stops={[["0%", "#bcd4e6"], ["55%", "#dfe9f0"], ["100%", "#eef3f5"]]} />
      <Grad id="cle-floor" stops={[["0%", "#e2e6e8"], ["60%", "#cfd6d9"], ["100%", "#b9c1c5"]]} />
      <Grad id="cle-glass" stops={[["0%", "#cfe0ea"], ["55%", "#e8f1f5"], ["100%", "#b9cdd8"]]} x1="0" y1="0" x2="1" y2="1" />
    </defs>
    <O>
      <rect x={-200} y={-200} width={1480} height={2320} fill="url(#cle-sky)" />
      <g>
        <rect x={-160} y={220} width={1400} height={1000} fill="url(#cle-glass)" />
        {[-60, 140, 340, 540, 740, 940, 1140].map((x) => (
          <rect key={x} x={x} y={220} width={18} height={1000} fill="#9aa8b2" opacity={0.75} />
        ))}
        <rect x={-160} y={560} width={1400} height={14} fill="#9aa8b2" opacity={0.6} />
        <rect x={-160} y={900} width={1400} height={14} fill="#9aa8b2" opacity={0.6} />
        <Blur px={14}>
          <polygon points="-60,1220 260,220 420,220 100,1220" fill="#ffffff" opacity={0.45} />
          <polygon points="620,1220 940,220 1080,220 760,1220" fill="#ffffff" opacity={0.32} />
        </Blur>
      </g>
      {/* canopy over the entrance */}
      <rect x={120} y={1120} width={840} height={64} rx={6} fill="#7e8b95" />
      <rect x={120} y={1184} width={840} height={18} fill="#66727c" />
      {/* entrance doors, clean and bright */}
      <g>
        <rect x={330} y={700} width={420} height={470} rx={4} fill="#cdd9e0" />
        <rect x={330} y={700} width={420} height={470} rx={4} fill="none" stroke="#8c9aa4" strokeWidth={6} />
        <line x1={540} y1={700} x2={540} y2={1170} stroke="#8c9aa4" strokeWidth={6} />
        <line x1={500} y1={980} x2={500} y2={1080} stroke="#7d8b95" strokeWidth={8} strokeLinecap="round" />
        <line x1={580} y1={980} x2={580} y2={1080} stroke="#7d8b95" strokeWidth={8} strokeLinecap="round" />
      </g>
      {/* polished marble floor with reflections */}
      <rect x={-200} y={1170} width={1480} height={950} fill="url(#cle-floor)" />
      <g>
        <rect x={330} y={1170} width={420} height={520} fill="#b6c8d2" opacity={0.42} />
        <rect x={120} y={1160} width={840} height={40} fill="#ffffff" opacity={0.3} />
        <Blur px={2}>
          {Array.from({length: 7}).map((_, i) => (
            <path
              key={i}
              d={`M ${-120 + i * 190} 1200 Q ${60 + i * 190} 1500 ${-40 + i * 190} 1920`}
              stroke="#a9b3b8"
              strokeWidth={3}
              fill="none"
              opacity={0.4}
            />
          ))}
        </Blur>
        {[1260, 1420, 1640].map((y) => (
          <line key={y} x1={-200} y1={y} x2={1280} y2={y} stroke="#a6b0b5" strokeWidth={2} opacity={0.5} />
        ))}
      </g>
      <Blur px={26}>
        <ellipse cx={540} cy={900} rx={420} ry={320} fill="#fff4dc" opacity={0.3} />
      </Blur>
    </O>
  </svg>
);

/* ------------------------------------------------------------------ */
/* 4. ceo_office_interior                                             */
/* ------------------------------------------------------------------ */
export const CEOOfficeInterior: React.FC = () => (
  <svg width={PAINTED_W} height={PAINTED_H} viewBox={`0 0 ${PAINTED_W} ${PAINTED_H}`}>
    <defs>
      <Grad id="ceoi-wall" stops={[["0%", "#8a6446"], ["60%", "#6f4e35"], ["100%", "#5b3f2b"]]} />
      <Grad id="ceoi-window" stops={[["0%", "#cfe2ee"], ["60%", "#eaf2f6"], ["100%", "#f6f0e2"]]} />
      <Grad id="ceoi-floor" stops={[["0%", "#9a7048"], ["100%", "#6f4d30"]]} />
      <radialGradient id="ceoi-sun" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#fff3d0" stopOpacity="0.75" />
        <stop offset="55%" stopColor="#ffe0a0" stopOpacity="0.28" />
        <stop offset="100%" stopColor="#ffe0a0" stopOpacity="0" />
      </radialGradient>
    </defs>
    <O>
      <rect x={-200} y={-200} width={1480} height={2320} fill="url(#ceoi-wall)" />
      <Blur px={2}>
        {Array.from({length: 22}).map((_, i) => (
          <rect key={i} x={-200 + i * 78} y={-200} width={6} height={1420} fill="#4d3526" opacity={0.35} />
        ))}
      </Blur>
      {/* floor-to-ceiling window, right side, showing soft city daylight */}
      <g>
        <rect x={420} y={60} width={840} height={1080} rx={6} fill="url(#ceoi-window)" />
        <Blur px={10}>
          <rect x={420} y={760} width={840} height={380} fill="#c3d3de" opacity={0.85} />
          {[480, 600, 720, 860, 1000, 1140].map((x, i) => (
            <rect key={x} x={x} y={820 - (i % 3) * 90} width={90} height={320 + (i % 3) * 70} fill="#aebfcd" />
          ))}
          <ellipse cx={900} cy={900} rx={300} ry={180} fill="#ffe9c0" opacity={0.4} />
        </Blur>
        <rect x={420} y={60} width={840} height={1140} rx={6} fill="none" stroke="#6b5138" strokeWidth={10} />
        {[700, 980].map((x) => (
          <rect key={x} x={x} y={60} width={12} height={1140} fill="#6b5138" />
        ))}
        <rect x={420} y={560} width={840} height={12} fill="#6b5138" />
        <ellipse cx={940} cy={520} rx={330} ry={330} fill="url(#ceoi-sun)" />
      </g>
      {/* warm floor lamp on the left */}
      <g>
        <rect x={120} y={1180} width={14} height={180} fill="#3d2c1e" />
        <ellipse cx={127} cy={1370} rx={70} ry={18} fill="#3d2c1e" />
        <ellipse cx={127} cy={980} rx={70} ry={90} fill="#f2dcae" />
        <Blur px={24}>
          <ellipse cx={127} cy={1000} rx={240} ry={260} fill="#ffe0a8" opacity={0.45} />
        </Blur>
      </g>
      {/* bookcase detail, left */}
      <g>
        <rect x={-180} y={520} width={380} height={700} rx={6} fill="#4e3826" />
        {[620, 780, 940].map((y) => (
          <rect key={y} x={-160} y={y} width={340} height={12} fill="#6b4f36" />
        ))}
        {Array.from({length: 16}).map((_, i) => (
          <rect
            key={i}
            x={-150 + (i % 8) * 42}
            y={560 + Math.floor(i / 8) * 160}
            width={30}
            height={86}
            fill={['#8a4a3a', '#3f5a6b', '#6b5a3a', '#4a5a45'][i % 4]}
            opacity={0.9}
          />
        ))}
      </g>
      {/* polished wood floor (clear lower-center for the desk + characters) */}
      <rect x={-200} y={1220} width={1480} height={900} fill="url(#ceoi-floor)" />
      <Blur px={4}>
        {Array.from({length: 9}).map((_, i) => (
          <line
            key={i}
            x1={-100 + i * 150}
            y1={1220}
            x2={-260 + i * 190}
            y2={2120}
            stroke="#7d5736"
            strokeWidth={4}
            opacity={0.4}
          />
        ))}
        <ellipse cx={780} cy={1420} rx={520} ry={130} fill="#ffe6b4" opacity={0.3} />
      </Blur>
    </O>
  </svg>
);

/* ------------------------------------------------------------------ */
/* 5. warm_sunrise_city                                                */
/* ------------------------------------------------------------------ */
export const WarmSunriseCity: React.FC = () => (
  <svg width={PAINTED_W} height={PAINTED_H} viewBox={`0 0 ${PAINTED_W} ${PAINTED_H}`}>
    <defs>
      <Grad id="wsc-sky" stops={[["0%", "#f4b96a"], ["32%", "#f8d08a"], ["62%", "#fbe3b4"], ["100%", "#fff0d2"]]} />
      <Grad id="wsc-city" stops={[["0%", "#b98a63"], ["100%", "#6d4b3a"]]} />
    </defs>
    <O>
      <rect x={-200} y={-200} width={1480} height={2320} fill="url(#wsc-sky)" />
      <g>
        <ellipse cx={700} cy={980} rx={250} ry={250} fill="#fff6d8" opacity={0.95} />
        <ellipse cx={700} cy={980} rx={420} ry={420} fill="#ffd98c" opacity={0.35} />
        <ellipse cx={700} cy={980} rx={700} ry={700} fill="#ffc46a" opacity={0.16} />
      </g>
      <Blur px={18}>
        <ellipse cx={260} cy={420} rx={320} ry={70} fill="#ffd79a" opacity={0.8} />
        <ellipse cx={900} cy={560} rx={360} ry={62} fill="#ffcf8c" opacity={0.7} />
        <ellipse cx={520} cy={700} rx={300} ry={54} fill="#ffe4b4" opacity={0.6} />
        <ellipse cx={1020} cy={880} rx={280} ry={48} fill="#ffe9c8" opacity={0.5} />
      </Blur>
      <Blur px={7}>
        {[40, 200, 340, 500, 640, 800, 940, 1080].map((x, i) => (
          <rect key={x} x={x} y={1020 + (i % 3) * 70} width={130} height={380 - (i % 3) * 50} fill="#c9a077" opacity={0.75} />
        ))}
      </Blur>
      <g>
        {[120, 320, 500, 700, 880, 1060].map((x, i) => (
          <rect key={x} x={x} y={1120 + (i % 2) * 50} width={170} height={330 - (i % 2) * 40} fill="url(#wsc-city)" />
        ))}
        {Array.from({length: 30}).map((_, i) => (
          <rect
            key={i}
            x={140 + (i % 6) * 190}
            y={1180 + Math.floor(i / 6) * 70}
            width={26}
            height={16}
            fill="#ffe0a0"
            opacity={0.7}
          />
        ))}
      </g>
      <Blur px={26}>
        <rect x={-200} y={1180} width={1480} height={200} fill="#ffe3b4" opacity={0.6} />
      </Blur>
      {/* rooftop / terrace foreground plane (clear, for the two characters) */}
      <rect x={-200} y={1420} width={1480} height={700} fill="#8a6144" />
      <Blur px={5}>
        <ellipse cx={620} cy={1520} rx={560} ry={110} fill="#ffd28a" opacity={0.4} />
        <rect x={-200} y={1420} width={1480} height={16} fill="#6d4a33" opacity={0.5} />
      </Blur>
      {/* NOTE: no railing silhouette here on purpose — it would cut across the
          characters' torsos in the closing shot. The terrace edge is enough. */}
    </O>
  </svg>
);
