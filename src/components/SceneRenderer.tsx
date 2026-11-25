import React from 'react';
import {AbsoluteFill} from 'remotion';
import type {Scene, Storyboard} from '../types/storyboard';
import {SceneBackground} from './backgrounds/SceneBackground';
import {Camera} from './Camera';
import {CharacterRenderer} from './CharacterRenderer';
import {PostProcess} from './PostProcess';
import {SpeechBubble} from './SpeechBubble';
import {RainOverlay} from './RainOverlay';
import {ExecutiveDesk} from './props/ExecutiveDesk';
import {RejectionStamps} from './props/RejectionStamps';
import {BanhMi} from './props/BanhMi';
import {resolveStaging, stagedHeadTopY, type LayoutActor} from './layouts';

/**
 * SceneRenderer — renders ONE scene: background → characters → foreground.
 *
 * GEOMETRY CONTRACT: this component NEVER reads a pixel coordinate from the
 * storyboard. It resolves the scene's `layout` preset into concrete staging
 * slots (x / groundY / scale / facing / pose) and hands them to
 * `<CharacterRenderer />`. The storyboard can only describe a character by
 * its LOOK and by which preset slot it occupies.
 */
export const SceneRenderer: React.FC<{
  scene: Scene;
  storyboard: Storyboard;
  localFrame: number;
  localTime: number;
  globalFrame: number;
  durationFrames: number;
  /**
   * DEBUG ONLY — paint every actor pixel bright magenta.
   * Used by the `DebugGeometry` composition so the automated geometry gate
   * can tell an ACTOR pixel apart from any background / desk colour with
   * 100% certainty. Never enabled in MainVideo.
   */
  debugTint?: boolean;
}> = ({scene, storyboard, localFrame, localTime, globalFrame, durationFrames, debugTint}) => {
  const progress = durationFrames <= 1 ? 0 : Math.min(1, Math.max(0, localFrame / (durationFrames - 1)));
  const rainIntensity = scene.rain ?? 0;

  // Resolve the layout preset into concrete staging slots.
  const staging: LayoutActor[] = resolveStaging(
    scene.layout,
    scene.actors.map((a) => ({pose: a.pose, facing: a.facing, scale: a.scale})),
  );

  const speakerIndex = scene.bubble ? scene.bubble.actorIndex : -1;
  const speakerSlot = speakerIndex >= 0 ? staging[speakerIndex] : undefined;

  const showDesk = scene.desk ?? false;

  return (
    <AbsoluteFill>
      <Camera move={scene.camera} progress={progress} frame={globalFrame}>
        <div style={{position: 'relative', width: 1080, height: 1920}}>
          <SceneBackground name={scene.bg} mood={scene.mood} frame={globalFrame} />

          {/* characters — positioned ONLY by the layout preset */}
          {scene.actors.map((a, i) => (
            <CharacterRenderer
              key={i}
              actor={a}
              slot={staging[i]}
              localTime={localTime}
              globalFrame={globalFrame}
              debugTint={debugTint}
            />
          ))}

          {/* FLASHBACK VIGNETTE (00:25-00:28) — a glowing circular frame in
              the window area showing the memory of the broken loaf.
              HARD GEOMETRY: radius r = 120, centred in the window behind the
              CEO (x=430, y=700 — clear of both characters and of the desk
              surface at y=1480), with TWO clearly separated diagonal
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

          {/* executive desk — FOREGROUND layer ABOVE the characters.
              The desk geometry is locked to absolute frame Y=1480 (surface) and
              extends to the frame bottom, so it occludes BOTH characters' hips
              and legs completely — no stick legs can poke under it. */}
          {showDesk && <ExecutiveDesk x={540} scale={1} showCV />}
        </div>
      </Camera>

      <PostProcess mood={scene.mood} />

      {/* rain: OUTDOOR scenes only — driven by scene.rain (0 = off) */}
      <RainOverlay frame={globalFrame} intensity={rainIntensity} lightning={rainIntensity >= 0.9} />

      {scene.bubble && speakerSlot && (
        <SpeechBubble
          text={scene.bubble.text}
          headX={speakerSlot.x}
          headY={stagedHeadTopY(speakerSlot)}
          scale={speakerSlot.scale}
        />
      )}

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
