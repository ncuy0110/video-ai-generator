import React from 'react';
import {AbsoluteFill} from 'remotion';
import type {Scene, Storyboard} from '../types/storyboard';
import {SceneBackground} from './backgrounds/SceneBackground';
import {Camera} from './Camera';
import {CharacterRenderer} from './CharacterRenderer';
import {PostProcess} from './PostProcess';
import {Subtitles} from './Subtitles';
import {SpeechBubble} from './SpeechBubble';
import {RainOverlay} from './RainOverlay';
import {Motorbike} from './props/Motorbike';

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
          {scene.actors.map((a, i) => (
            <CharacterRenderer key={i} actor={a} localTime={localTime} globalFrame={globalFrame} />
          ))}
          {scene.bike && (() => {
            // Bike stays IN FRONT, dropped low at shins/feet:
            // wheels ~feet level, handlebar ~knee level — NEVER at face/chest.
            // Size is PER-SCENE (`scene.bikeScale`, default 1). Do NOT hardcode a
            // global bike size here — only ONE shot may deviate (s08 needs 1.5×).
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
        </div>
      </Camera>
      <PostProcess mood={scene.mood} />
      <RainOverlay frame={globalFrame} intensity={scene.rain ?? 0.6} lightning={(scene.rain ?? 0) >= 0.9} />
      {scene.bubble && speaker && <SpeechBubble text={scene.bubble.text} speaker={speaker} localFrame={localFrame} />}
      <Subtitles text={scene.subtitle} />
    </AbsoluteFill>
  );
};
