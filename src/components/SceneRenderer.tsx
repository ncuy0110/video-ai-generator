import React from 'react';
import {AbsoluteFill} from 'remotion';
import type {Scene, Storyboard} from '../types/storyboard';
import {SceneBackground} from './backgrounds/SceneBackground';
import {Camera} from './Camera';
import {CharacterRenderer} from './CharacterRenderer';
import {PostProcess} from './PostProcess';
import {SpeechBubble} from './SpeechBubble';
import {RainOverlay} from './RainOverlay';
import {Motorbike} from './props/Motorbike';
import {BanhMi} from './props/BanhMi';
import {ExecutiveDesk} from './props/ExecutiveDesk';
import {RejectionStamps, JobFolder} from './props/RejectionStamps';

export const SceneRenderer: React.FC<{
  scene: Scene;
  storyboard: Storyboard;
  localFrame: number;
  localTime: number;
  globalFrame: number;
  durationFrames: number;
}> = ({scene, storyboard, localFrame, localTime, globalFrame, durationFrames}) => {
  const progress = durationFrames <= 1 ? 0 : Math.min(1, Math.max(0, localFrame / (durationFrames - 1)));
  const speaker = scene.bubble ? scene.actors.find((a) => a.who === scene.bubble!.who) ?? scene.actors[0] : undefined;
  const showDoor = scene.actors.some((a) => a.arm === 'knock_door');
  const rainIntensity = scene.rain ?? 0;

  return (
    <AbsoluteFill>
      <Camera move={scene.camera} progress={progress} frame={globalFrame}>
        <div style={{position: 'relative', width: 1080, height: 1920}}>
          <SceneBackground name={scene.bg} mood={scene.mood} frame={globalFrame} />

          {/* wooden door/doorframe next to knocking soldier */}
          {showDoor && (
            <svg
              width={1080}
              height={1920}
              viewBox="0 0 1080 1920"
              style={{position: 'absolute', inset: 0, overflow: 'visible'}}
            >
              <g transform="translate(560 830)">
                <rect x={-30} y={-40} width={300} height={660} rx={14} fill="#111" />
                <rect x={-14} y={-24} width={268} height={628} rx={10} fill="#7a5230" />
                <rect x={6} y={-4} width={228} height={280} rx={8} fill="#8a6138" stroke="#4a3020" strokeWidth={6} />
                <rect x={6} y={304} width={228} height={280} rx={8} fill="#8a6138" stroke="#4a3020" strokeWidth={6} />
                <circle cx={200} cy={320} r={16} fill="#2a2a2a" />
                <circle cx={200} cy={320} r={8} fill="#c8c8c8" />
              </g>
            </svg>
          )}

          {/* characters */}
          {scene.actors.map((a, i) => (
            <CharacterRenderer key={i} actor={a} localTime={localTime} globalFrame={globalFrame} />
          ))}

          {/* hero bánh mì prop */}
          {scene.banhMi && (
            <div
              style={{
                position: 'absolute',
                left: scene.banhMi.x,
                top: scene.banhMi.y,
                transform: `translate(-50%, -50%) rotate(${scene.banhMi.rotate ?? 0}deg)`,
                pointerEvents: 'none',
              }}
            >
              <svg width={160 * (scene.banhMi.scale ?? 1)} height={220 * (scene.banhMi.scale ?? 1)} viewBox="-80 -110 160 220" style={{overflow: 'visible'}}>
                <BanhMi state={scene.banhMi.state} scale={scene.banhMi.scale ?? 1} />
              </svg>
            </div>
          )}

          {/* translucent flashback vignette of the half bánh mì */}
          {scene.flashback && (
            <div
              style={{
                position: 'absolute',
                left: 540,
                top: 850,
                transform: 'translate(-50%, -50%)',
                opacity: 0.42,
                pointerEvents: 'none',
              }}
            >
              <svg width={260} height={260} viewBox="0 0 260 260" style={{overflow: 'visible'}}>
                {/* warm glowing circle vignette (cream/khaki with soft glow) */}
                <defs>
                  <radialGradient id="flashbackGlow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#FAF0D9" stopOpacity={0.9} />
                    <stop offset="70%" stopColor="#E8D7B8" stopOpacity={0.6} />
                    <stop offset="100%" stopColor="#D4BFA3" stopOpacity={0.1} />
                  </radialGradient>
                </defs>
                <circle cx={130} cy={130} r={125} fill="url(#flashbackGlow)" stroke="#C9B9A3" strokeWidth={2} opacity={0.8} />
                {/* bánh mì half inside, rotated 30° */}
                <g transform="translate(130 130) rotate(30)">
                  <BanhMi state="half" scale={1.3} />
                </g>
              </svg>
            </div>
          )}

          {/* floating "TỪ CHỐI" rejection stamps */}
          {scene.rejectionStamps && <RejectionStamps frame={globalFrame} count={5} />}

          {/* the candidate's stamped CV folder, dragged along */}
          {scene.rejectionStamps && (
            <JobFolder
              x={scene.actors[0] ? scene.actors[0].x + 52 : 600}
              y={scene.actors[0] ? scene.actors[0].groundY - 85 : 1200}
              scale={0.72}
              rotate={-8}
              stamped={3}
            />
          )}

          {/* motorbike prop (old story) */}
          {scene.bike && (() => {
            const bs = scene.bikeScale ?? 1;
            const BASE_W = 300;
            const BASE_H = 175;
            const w = BASE_W * bs;
            const h = BASE_H * bs;
            return (
              <div
                style={{
                  position: 'absolute',
                  left: (scene.bikeX ?? 640) - w / 2,
                  top: (scene.bikeGroundY ?? 1620) + 190,
                  width: w,
                  height: h,
                }}
              >
                <svg viewBox="-160 -140 320 200" width="100%" height="100%" style={{overflow: 'visible'}}>
                  <Motorbike variant={scene.bike} frame={globalFrame} scale={bs} />
                </svg>
              </div>
            );
          })()}

          {/* executive desk — FOREGROUND layer ABOVE the characters */}
          {scene.desk && <ExecutiveDesk x={540} groundY={1660} scale={1} showCV />}
        </div>
      </Camera>

      <PostProcess mood={scene.mood} />

      {/* rain: OUTDOOR scenes only — driven by scene.rain (0 = off) */}
      <RainOverlay frame={globalFrame} intensity={rainIntensity} lightning={rainIntensity >= 0.9} />

      {scene.bubble && speaker && <SpeechBubble text={scene.bubble.text} speaker={speaker} localFrame={localFrame} />}

      {/* big centered title card, e.g. "10 năm sau..." */}
      {scene.titleCard && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              fontFamily: "'BeVietnamProLocal', 'Be Vietnam Pro', Montserrat, sans-serif",
              fontWeight: 900,
              fontSize: 92,
              color: '#FFFFFF',
              textShadow:
                '-4px -4px 0 #000, 4px -4px 0 #000, -4px 4px 0 #000, 4px 4px 0 #000, 0 6px 0 #000, 0 0 26px rgba(0,0,0,0.9)',
              letterSpacing: 2,
              transform: 'translateY(-12%)',
            }}
          >
            {scene.titleCard}
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
