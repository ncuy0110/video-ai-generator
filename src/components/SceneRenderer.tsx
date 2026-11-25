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
import {handWorld} from './characters/rig';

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

          {/* hero bánh mì prop.
              The loaf is ALWAYS anchored to a real hand:
               - `handAnchor` true/undefined → the holder's own hand
                 (actors[0]'s LEFT hand for the "carrying the loaf" scenes)
               - `handAnchor === 'between'` → the MIDPOINT of the two
                 characters' outstretched hands (the "breaking / handing over"
                 scenes), so the loaf sits exactly where they meet and can
                 NEVER float above a head.
            The loaf is horizontal and tilted 35°, so it reads as a loaf lying
            in the hand — never as a vertical stick, and never near an ear. */}
          {scene.banhMi &&
            (() => {
              const sc = scene.banhMi.scale ?? 1;
              const rot = scene.banhMi.rotate ?? 35;
              const toRig = (a: (typeof scene.actors)[number]) => ({
                x: a.x,
                groundY: a.groundY,
                scale: a.scale,
                pose: a.pose,
                arm: a.arm,
              });

              let px = scene.banhMi.x;
              let py = scene.banhMi.y;

              if (scene.banhMi.handAnchor === 'between') {
                // Midpoint of the two reaching hands.
                const a = scene.actors[0];
                const b = scene.actors[1];
                if (a && b) {
                  const ha = handWorld(toRig(a), 'R', 0, 'right');
                  const hb = handWorld(toRig(b), 'L', 0, 'left');
                  px = (ha.x + hb.x) / 2;
                  py = (ha.y + hb.y) / 2;
                }
              } else {
                // Held in the holder's own left hand.
                const holder = scene.actors[0];
                if (holder) {
                  const hand = handWorld(toRig(holder), 'L', 0, 'left');
                  px = hand.x;
                  py = hand.y;
                }
              }

              return (
                <div
                  style={{
                    position: 'absolute',
                    left: px,
                    top: py,
                    transform: `translate(-50%, -50%) rotate(${rot}deg)`,
                    pointerEvents: 'none',
                  }}
                >
                  {/* The loaf is horizontal (112x26 in loaf units); the wrapper
                      box is sized to the rotated loaf so nothing is clipped. */}
                  <svg
                    width={190 * sc}
                    height={190 * sc}
                    viewBox="-95 -95 190 190"
                    style={{overflow: 'visible'}}
                  >
                    <BanhMi state={scene.banhMi.state} scale={sc} rotate={0} />
                  </svg>
                </div>
              );
            })()}

          {/* FLASHBACK VIGNETTE (00:25-00:28) — a glowing circular frame in
              the window area showing the memory of the broken loaf.
              HARD GEOMETRY: radius r = 120, centred in the window behind the
              protagonist (x=430, y=700 — clear of both characters and of the
              desk surface at y=1480), with TWO clearly separated diagonal
              bánh mì halves at 35° and visible score marks. */}
          {scene.flashback && (
            <div
              style={{
                position: 'absolute',
                left: 430,
                top: 700,
                transform: 'translate(-50%, -50%)',
                pointerEvents: 'none',
              }}
            >
              <svg width={280} height={280} viewBox="-140 -140 280 280" style={{overflow: 'visible'}}>
                <defs>
                  <radialGradient id="flashbackGlow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#FFF6DF" stopOpacity={0.97} />
                    <stop offset="62%" stopColor="#EBD9B4" stopOpacity={0.9} />
                    <stop offset="88%" stopColor="#D9BF95" stopOpacity={0.72} />
                    <stop offset="100%" stopColor="#C9A97A" stopOpacity={0.5} />
                  </radialGradient>
                  <filter id="flashbackSoft" x="-30%" y="-30%" width="160%" height="160%">
                    <feGaussianBlur stdDeviation="7" />
                  </filter>
                </defs>
                {/* soft outer halo */}
                <circle cx={0} cy={0} r={120} fill="url(#flashbackGlow)" opacity={0.85} filter="url(#flashbackSoft)" />
                {/* crisp glowing rim — r = 120 as specified */}
                <circle cx={0} cy={0} r={120} fill="url(#flashbackGlow)" stroke="#FFF8E6" strokeWidth={6} />
                <circle cx={0} cy={0} r={107} fill="none" stroke="#A87F45" strokeWidth={3} opacity={0.9} />
                {/* TWO diagonal bánh mì halves at 35° with visible score marks */}
                <g transform="rotate(35)">
                  <g transform="translate(-32 -3)">
                    <BanhMi state="half" scale={0.78} rotate={0} />
                  </g>
                  <g transform="translate(32 3)">
                    <BanhMi state="half" scale={0.78} rotate={0} />
                  </g>
                </g>
              </svg>
            </div>
          )}

          {/* floating "TỪ CHỐI" rejection stamps */}
          {scene.rejectionStamps && <RejectionStamps frame={globalFrame} count={5} />}

          {/* the candidate's stamped CV folder — anchored to the REAL hand
              position via the shared rig geometry (rig.ts). arm='hold_item'
              puts both hands at chest/waist height, well below the chin.
              HARD RULE: must sit BELOW the chin by 80-140px, never beside the ear. */}
          {scene.rejectionStamps &&
            (() => {
              const a = scene.actors[0];
              if (!a) return null;
              const hand = handWorld(
                {x: a.x, groundY: a.groundY, scale: a.scale, pose: a.pose, arm: a.arm},
                'R',
                0,
                'right',
              );
              const fs = 0.62;
              // `JobFolder` draws its 120x150 SVG with (x, y) as the TOP-LEFT
              // corner, so offset so the folder is GRIPPED by the hand: the
              // hand sits near the folder's upper-left, and the folder hangs
              // down from it.
              return (
                <JobFolder
                  x={hand.x - 120 * fs * 0.34}
                  y={hand.y - 150 * fs * 0.22}
                  scale={fs}
                  rotate={-10}
                  stamped={3}
                />
              );
            })()}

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

          {/* executive desk — FOREGROUND layer ABOVE the characters.
              The desk geometry is locked to absolute frame Y=1480 (surface) and
              extends to the frame bottom, so it occludes BOTH characters' hips
              and legs completely — no stick legs can poke under it. */}
          {scene.desk && <ExecutiveDesk x={540} scale={1} showCV />}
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
