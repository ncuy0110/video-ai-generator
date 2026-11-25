import React from 'react';
import type {BgKind} from '../../types/storyboard';

// Clean layered 2D vector/procedural backgrounds — zero screenshots, zero leftover characters.
// Every layer has 20% overscan (scale 1.2, centered) so camera pans can NEVER reveal edges.
const Overscan: React.FC<{children: React.ReactNode}> = ({children}) => (
  <g transform="translate(540 960) scale(1.2) translate(-540 -960)">{children}</g>
);

export const Background: React.FC<{kind: BgKind; mood?: 'warm' | 'cool' | 'night'; frame?: number}> = ({
  kind,
  mood = 'cool',
  frame = 0,
}) => {
  const sky = mood === 'night' ? ['#1a2030', '#3a3a55'] : mood === 'warm' ? ['#f7d9a8', '#e8a86e'] : ['#a8c8e8', '#e8f0e0'];
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, background: '#000'}}>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={sky[0]} />
          <stop offset="100%" stopColor={sky[1]} />
        </linearGradient>
        <radialGradient id="lampGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffe9a8" stopOpacity={0.95} />
          <stop offset="45%" stopColor="#ffca6a" stopOpacity={0.55} />
          <stop offset="100%" stopColor="#ffca6a" stopOpacity={0} />
        </radialGradient>
      </defs>
      <Overscan>
        {/* sky INSIDE overscan + bleeds past viewBox so blur/clamp never exposes transparency */}
        <rect x={-200} y={-200} width={1480} height={2320} fill="url(#sky)" />
        {kind === 'village_gate' && <VillageGate />}
        {kind === 'village_road' && <VillageRoad />}
        {kind === 'courtyard' && <Courtyard />}
        {kind === 'bombing' && <Bombing frame={frame} />}
        {kind === 'cemetery' && <Cemetery />}
        {kind === 'rice_field' && <RiceField />}
        {kind === 'house_repair' && <HouseRepair />}
        {kind === 'dinner_interior' && <DinnerInterior />}
        {kind === 'night_bedroom' && <NightBedroom />}
        {kind === 'war_night' && <WarNight frame={frame} />}
        {kind === 'repair_shop_night' && <RepairShopNight frame={frame} />}
        {kind === 'mountain_pass_rain' && <MountainPassRain frame={frame} />}
        {kind === 'repair_shop_warm_ending' && <RepairShopWarmEnding frame={frame} />}
      </Overscan>
    </svg>
  );
};

const VillageGate = () => (
  <g style={{filter: 'blur(2px)'}}>
    <rect x={0} y={1100} width={1080} height={820} fill="#8a7a5e" />
    <rect x={340} y={700} width={400} height={500} rx={10} fill="#6a5a42" />
    <rect x={380} y={740} width={320} height={460} fill="#4a3d2c" />
    <rect x={300} y={640} width={480} height={80} rx={8} fill="#7a3a2a" />
    <text x={540} y={695} textAnchor="middle" fontSize={44} fill="#f5e8c8" fontWeight="bold">CỔNG LÀNG</text>
    {[120, 900].map((x) => (
      <g key={x}>
        <rect x={x} y={950} width={60} height={300} fill="#5a7a4a" />
        <ellipse cx={x + 30} cy={930} rx={80} ry={60} fill="#4a6a3a" />
      </g>
    ))}
  </g>
);

const VillageRoad = () => (
  <g>
    <g style={{filter: 'blur(3px)'}}>
      <rect x={0} y={850} width={1080} height={1070} fill="#a8906c" />
      <ellipse cx={200} cy={800} rx={180} ry={120} fill="#6a8a5a" />
      <ellipse cx={880} cy={780} rx={200} ry={130} fill="#6a8a5a" />
      <rect x={700} y={600} width={220} height={300} fill="#8a6a4a" />
      <polygon points="680,600 810,500 940,600" fill="#7a3a2a" />
    </g>
    {/* dirt road converging to gate */}
    <polygon points="380,1920 500,1100 580,1100 700,1920" fill="#c8b088" />
    <polygon points="440,1920 510,1150 560,1150 620,1920" fill="#b09872" />
    {[1150, 1350, 1550, 1750].map((y, i) => (
      <ellipse key={y} cx={540 + (i % 2 === 0 ? -14 : 14)} cy={y} rx={90 - i * 8} ry={14} fill="#a0805e" opacity={0.7} />
    ))}
  </g>
);

const Courtyard = () => (
  <g>
    <g style={{filter: 'blur(3px)'}}>
      <rect x={0} y={900} width={1080} height={1020} fill="#b09a78" />
      <polygon points="100,900 400,700 700,900" fill="#8a5a3a" />
      <polygon points="600,950 850,780 1100,950" fill="#7a4a30" />
      <rect x={150} y={900} width={200} height={180} fill="#c8b898" />
    </g>
    <g>
      <rect x={0} y={1250} width={1080} height={670} fill="#a8906c" />
      {Array.from({length: 12}).map((_, i) => (
        <line key={i} x1={0} y1={1300 + i * 50} x2={1080} y2={1300 + i * 50} stroke="#8a7452" strokeWidth={3} />
      ))}
      <rect x={80} y={1050} width={240} height={200} fill="#d8c8a8" stroke="#6a5a42" strokeWidth={6} />
      <line x1={80} y1={1150} x2={320} y2={1150} stroke="#6a5a42" strokeWidth={4} />
    </g>
  </g>
);

const Bombing: React.FC<{frame?: number}> = ({frame = 0}) => {
  const flick = Math.sin(frame * 0.4) * 8;
  return (
    <g>
      <rect x={0} y={1000} width={1080} height={920} fill="#2a2018" />
      {/* white impact flash */}
      <ellipse cx={540} cy={950} rx={220 + flick} ry={150 + flick} fill="#ffffff" opacity={0.35} />
      {[200, 540, 850].map((x, i) => (
        <g key={x}>
          {/* jagged blast core */}
          <polygon
            points={`${x - 130},${950 - i * 110} ${x - 50},${820 - i * 110} ${x + 20},${920 - i * 110} ${x + 90},${800 - i * 110} ${x + 140},${940 - i * 110} ${x + 60},${1050 - i * 110} ${x - 60},${1040 - i * 110}`}
            fill={i === 1 ? '#e8451a' : '#ff7a2a'}
            opacity={0.9}
          />
          <polygon
            points={`${x - 60},${930 - i * 110} ${x - 10},${860 - i * 110} ${x + 50},${920 - i * 110} ${x + 10},${990 - i * 110} ${x - 50},${980 - i * 110}`}
            fill="#ffd54a"
            opacity={0.95}
          />
          {/* billowing smoke: overlapping irregular dark-gray/charcoal circles */}
          {[
            [-90, -180, 95],
            [0, -230, 120],
            [95, -190, 100],
            [-40, -300, 85],
            [60, -310, 90],
          ].map(([dx, dy, r], k) => (
            <g key={k}>
              <ellipse cx={x + dx} cy={700 - i * 110 + dy * 0.4} rx={r} ry={r * 0.75} fill="#3a3a3e" opacity={0.85} style={{filter: 'blur(4px)'}} />
              <ellipse cx={x + dx + 18} cy={700 - i * 110 + dy * 0.4 - 18} rx={r * 0.55} ry={r * 0.42} fill="#5a5a60" opacity={0.8} style={{filter: 'blur(4px)'}} />
            </g>
          ))}
          {/* rising embers */}
          {Array.from({length: 8}).map((_, e) => {
            const ex = x + Math.sin(frame * 0.15 + e * 1.7 + i) * 90;
            const ey = 620 - i * 110 - ((frame * 3 + e * 90) % 420);
            return <circle key={e} cx={ex} cy={ey} r={5 - (e % 3)} fill={e % 2 ? '#ffd54a' : '#ff7a2a'} opacity={0.9} />;
          })}
        </g>
      ))}
      <polygon points="0,1200 300,1000 200,1400" fill="#1a1410" />
      <polygon points="700,1150 1000,950 950,1400" fill="#1a1410" />
    </g>
  );
};

const WarNight: React.FC<{frame?: number}> = ({frame = 0}) => (
  <g>
    <rect x={0} y={0} width={1080} height={1920} fill="#0e1420" />
    <ellipse cx={540} cy={420} rx={120} ry={120} fill="#f5e8c8" opacity={0.14} />
    {/* distant dim embers + smoke */}
    {Array.from({length: 14}).map((_, i) => {
      const ex = (i * 173) % 1080;
      const ey = 700 + ((frame * 2 + i * 130) % 500);
      return <circle key={i} cx={ex} cy={ey} r={4} fill={i % 2 ? '#ff9a3a' : '#ff5a2a'} opacity={0.55} />;
    })}
    {[150, 540, 920].map((x, i) => (
      <ellipse key={x} cx={x} cy={760 - i * 40} rx={130} ry={60} fill="#2c2c34" opacity={0.8} style={{filter: 'blur(6px)'}} />
    ))}
    {[250, 800].map((x) => (
      <ellipse key={x} cx={x} cy={950} rx={90} ry={40} fill="#e8451a" opacity={0.35} style={{filter: 'blur(6px)'}} />
    ))}
    <rect x={0} y={1250} width={1080} height={670} fill="#141a12" />
    <ellipse cx={540} cy={1400} rx={420} ry={90} fill="#1e2a1a" />
  </g>
);

const Cemetery = () => (
  <g>
    <g style={{filter: 'blur(2px)'}}>
      <rect x={0} y={1000} width={1080} height={920} fill="#7a8a6a" />
      <ellipse cx={540} cy={950} rx={400} ry={120} fill="#9aaa8a" />
    </g>
    {[200, 400, 600, 800].map((x, i) => (
      <g key={x}>
        <rect x={x - 40} y={1150 + (i % 2) * 60} width={80} height={140} rx={30} fill="#c8c0b0" stroke="#555" strokeWidth={4} />
        <rect x={x - 25} y={1250 + (i % 2) * 60} width={50} height={10} fill="#777" />
      </g>
    ))}
  </g>
);

const RiceField = () => (
  <g>
    <g style={{filter: 'blur(3px)'}}>
      <rect x={0} y={800} width={1080} height={1120} fill="#7aba5a" />
      <ellipse cx={850} cy={350} rx={90} ry={90} fill="#fff2a8" />
    </g>
    {/* rice rows */}
    {Array.from({length: 8}).map((_, r) => (
      <g key={r}>
        <line x1={60} y1={1180 + r * 80} x2={1020} y2={1180 + r * 80} stroke="#4a8a3a" strokeWidth={4} opacity={0.8} />
        {Array.from({length: 12}).map((__, c) => (
          <line
            key={c}
            x1={90 + c * 80}
            y1={1180 + r * 80}
            x2={100 + c * 80}
            y2={1150 + r * 80}
            stroke="#3a7a2e"
            strokeWidth={5}
            strokeLinecap="round"
          />
        ))}
      </g>
    ))}
    <rect x={0} y={1650} width={1080} height={270} fill="#5a9a4a" />
  </g>
);

const HouseRepair = () => (
  <g>
    <g style={{filter: 'blur(3px)'}}>
      <rect x={0} y={900} width={1080} height={1020} fill="#b09a78" />
      <polygon points="240,900 540,680 840,900" fill="#8a5a3a" />
      <rect x={300} y={900} width={480} height={260} fill="#c8b898" />
    </g>
    <rect x={0} y={1300} width={1080} height={620} fill="#a8906c" />
    {/* ladder */}
    <g transform="rotate(12 800 1100)">
      <line x1={760} y1={1000} x2={760} y2={1500} stroke="#6a4a2a" strokeWidth={14} strokeLinecap="round" />
      <line x1={860} y1={1000} x2={860} y2={1500} stroke="#6a4a2a" strokeWidth={14} strokeLinecap="round" />
      {[1080, 1180, 1280, 1380].map((y) => (
        <line key={y} x1={760} y1={y} x2={860} y2={y} stroke="#6a4a2a" strokeWidth={10} strokeLinecap="round" />
      ))}
    </g>
    {/* roof planks + hammer */}
    <rect x={180} y={1420} width={260} height={44} rx={8} fill="#c89a62" stroke="#111" strokeWidth={5} />
    <rect x={180} y={1476} width={260} height={44} rx={8} fill="#b0824e" stroke="#111" strokeWidth={5} />
    <g transform="translate(500 1400) rotate(-24)">
      <line x1={0} y1={0} x2={0} y2={110} stroke="#6a4a2a" strokeWidth={14} strokeLinecap="round" />
      <rect x={-44} y={-40} width={88} height={44} rx={10} fill="#5a5a5e" stroke="#111" strokeWidth={5} />
    </g>
  </g>
);

const DinnerInterior = () => (
  <g>
    <rect x={0} y={0} width={1080} height={1920} fill="#4a3421" />
    <rect x={0} y={900} width={1080} height={1020} fill="#6a4a30" />
    {/* hanging warm lamp with radial golden glow */}
    <line x1={540} y1={0} x2={540} y2={560} stroke="#111" strokeWidth={8} />
    <ellipse cx={540} cy={720} rx={330} ry={330} fill="url(#lampGlow)" />
    <ellipse cx={540} cy={600} rx={46} ry={60} fill="#111" />
    <ellipse cx={540} cy={612} rx={32} ry={44} fill="#ffd97a" />
    {/* lowered dining table at waist/chest height, in front of characters */}
    <ellipse cx={540} cy={1560} rx={330} ry={60} fill="#000" opacity={0.3} />
    <rect x={210} y={1400} width={660} height={110} rx={22} fill="#8a5a30" stroke="#2a1a0c" strokeWidth={6} />
    <rect x={210} y={1400} width={660} height={26} rx={13} fill="#a06a3e" />
    {[350, 540, 730].map((x) => (
      <g key={x}>
        <ellipse cx={x} cy={1390} rx={55} ry={26} fill="#f5f0e0" stroke="#333" strokeWidth={3} />
        <ellipse cx={x} cy={1384} rx={34} ry={13} fill="#fff" />
        {/* chopsticks */}
        <line x1={x + 60} y1={1360} x2={x + 110} y2={1420} stroke="#3a2410" strokeWidth={6} strokeLinecap="round" />
        {/* steam */}
        <path d={`M ${x - 12} 1340 q 10 -22 0 -44 q -10 -22 0 -44`} stroke="#fff" strokeWidth={4} fill="none" opacity={0.5} strokeLinecap="round" />
      </g>
    ))}
  </g>
);

const NightBedroom = () => (
  <g>
    <rect x={0} y={0} width={1080} height={1920} fill="#1e2433" />
    <rect x={90} y={500} width={220} height={300} rx={10} fill="#2a3550" />
    <rect x={120} y={530} width={160} height={200} fill="#f5d97a" opacity={0.9} />
    <line x1={200} y1={530} x2={200} y2={730} stroke="#555" strokeWidth={3} />
    {/* grounded wooden bed, lower-mid room perspective */}
    <ellipse cx={600} cy={1560} rx={420} ry={70} fill="#000" opacity={0.35} />
    <rect x={120} y={1330} width={90} height={190} fill="#4a3320" />
    <rect x={840} y={1330} width={90} height={190} fill="#4a3320" />
    <rect x={110} y={1250} width={830} height={110} rx={22} fill="#5a3d28" stroke="#111" strokeWidth={5} />
    <rect x={110} y={1210} width={830} height={70} rx={22} fill="#e8ddc4" stroke="#111" strokeWidth={5} />
    {/* blanket folded at foot (characters' own blanket drawn by Mother lie_in_bed rig) */}
    <rect x={620} y={1252} width={320} height={48} rx={16} fill="#a84a4a" stroke="#111" strokeWidth={4} />
  </g>
);

// Tho-sua-xe story-specific: roadside motorbike repair shack at night, dark navy sky.
// OLD STORY ONLY (thố sửa xe) — never reference from the banh-mi storyboard.
const RepairShopNight: React.FC<{frame?: number}> = ({frame = 0}) => {
  void frame;
  return (
    <g>
      <rect x={-200} y={-200} width={1480} height={2320} fill="#0b132b" />
      {/* misty mountain ridge */}
      <polygon points="-200,900 200,620 480,880 760,640 1280,900 1280,1100 -200,1100" fill="#182238" />
      <polygon points="-200,980 300,760 700,980 1100,780 1280,980 1280,1150 -200,1150" fill="#101a2e" style={{filter: 'blur(2px)'}} />
      {/* wet dark road */}
      <rect x={-200} y={1150} width={1480} height={970} fill="#1a2233" />
      <polygon points="380,2120 500,1150 580,1150 700,2120" fill="#2c3a52" />
      <polygon points="480,2120 520,1150 560,1150 600,2120" fill="#46586e" opacity={0.7} />
      {/* roadside shack */}
      <rect x={120} y={640} width={840} height={560} rx={10} fill="#4a3826" stroke="#111" strokeWidth={8} />
      <rect x={380} y={800} width={320} height={400} fill="#131a12" />
      <rect x={400} y={820} width={280} height={380} fill="#5a4630" />
      {/* corrugated tin roof overhang */}
      <polygon points="60,640 1020,640 960,560 120,560" fill="#5a6a7a" stroke="#111" strokeWidth={6} />
      {[140, 300, 460, 620, 780, 920].map((x) => (
        <line key={x} x1={x} y1={562} x2={x - 20} y2={638} stroke="#3d4a58" strokeWidth={4} />
      ))}
      {/* hanging wooden sign SUA XE */}
      <line x1={540} y1={640} x2={540} y2={700} stroke="#111" strokeWidth={6} />
      <rect x={400} y={700} width={280} height={80} rx={10} fill="#7a5a30" stroke="#111" strokeWidth={6} />
      <text x={540} y={756} textAnchor="middle" fontSize={52} fill="#ffe9a8" fontWeight={800}>SỬA XE</text>
      {/* stacked tires + toolbox */}
      <circle cx={180} cy={1240} r={70} fill="none" stroke="#0c0c0e" strokeWidth={22} />
      <circle cx={180} cy={1120} r={70} fill="none" stroke="#0c0c0e" strokeWidth={22} />
      <rect x={830} y={1180} width={130} height={90} rx={10} fill="#a83a3a" stroke="#111" strokeWidth={6} />
      {/* warm hanging bulb under roof */}
      <line x1={540} y1={640} x2={540} y2={860} stroke="#111" strokeWidth={6} />
      <ellipse cx={540} cy={900} rx={40} ry={52} fill="#111" />
      <ellipse cx={540} cy={912} rx={26} ry={36} fill="#ffb703" />
      <ellipse cx={540} cy={960} rx={330} ry={300} fill="url(#lampGlow)" opacity={0.85} />
      {/* wet ground reflection */}
      <ellipse cx={540} cy={1500} rx={380} ry={90} fill="#ffb703" opacity={0.14} />
    </g>
  );
};

const MountainPassRain: React.FC<{frame?: number}> = ({frame = 0}) => {
  void frame;
  return (
    <g>
      <rect x={-200} y={-200} width={1480} height={2320} fill="#0b132b" />
      {/* storm clouds */}
      {[180, 540, 900].map((x, i) => (
        <ellipse key={x} cx={x} cy={420 - i * 40} rx={260} ry={90} fill="#232e48" opacity={0.9} style={{filter: 'blur(8px)'}} />
      ))}
      {/* cliff wall left + guard posts right */}
      <polygon points="-200,700 320,860 280,1600 -200,1700" fill="#232b3a" stroke="#111" strokeWidth={6} />
      <polygon points="-200,800 260,920 240,1200 -200,1300" fill="#2e3a4e" opacity={0.8} />
      {[420, 560, 700, 840, 980].map((x) => (
        <g key={x}>
          <rect x={x} y={1180} width={26} height={120} fill="#d8d4c8" stroke="#111" strokeWidth={4} />
          <rect x={x} y={1180} width={26} height={26} fill="#c62828" />
        </g>
      ))}
      {/* winding asphalt */}
      <polygon points="200,2120 420,1150 660,1150 880,2120" fill="#232c3d" />
      <polygon points="480,2120 520,1500 540,1300 560,1500 600,2120" fill="#e8d86a" opacity={0.85} />
      {/* wet moonlight reflection */}
      <ellipse cx={540} cy={1650} rx={200} ry={50} fill="#9ab8d8" opacity={0.18} />
      {/* misty pines */}
      {[120, 900, 1020].map((x, i) => (
        <g key={x} opacity={0.7} style={{filter: 'blur(2px)'}}>
          <polygon points={`${x},${700 - i * 30} ${x - 60},${860 - i * 30} ${x + 60},${860 - i * 30}`} fill="#16202e" />
          <rect x={x - 10} y={860 - i * 30} width={20} height={60} fill="#0e141d" />
        </g>
      ))}
    </g>
  );
};

const RepairShopWarmEnding: React.FC<{frame?: number}> = ({frame = 0}) => (
  <g>
    <RepairShopNight frame={frame} />
    <ellipse cx={540} cy={960} rx={420} ry={380} fill="#ffb703" opacity={0.16} />
  </g>
);
