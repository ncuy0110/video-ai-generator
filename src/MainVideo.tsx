import React from 'react';
import {AbsoluteFill, Audio, Series, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {SceneRenderer} from './components/SceneRenderer';
import {Subtitles} from './components/Subtitles';
import type {Scene, Storyboard} from './types/storyboard';
import {FPS} from './data/storyboard';

/**
 * MainVideo — Story Renderer with GLOBAL Subtitles
 * 
 * Receives storyboard + audioPath via props (passed from Root.tsx defaultProps).
 * 
 * FIX (25/11/2026): <Subtitles /> now mounts at the ROOT <AbsoluteFill> OUTSIDE <Series>,
 * so useCurrentFrame() always returns the true global composition frame (0 to TOTAL_DURATION).
 * Previously, <Subtitles /> was rendered inside <Series.Sequence> / SceneRenderer.tsx,
 * causing useCurrentFrame() to reset to 0 at every scene cut, looping the first subtitle.
 */

interface MainVideoProps {
  storyboard?: Storyboard;
  audioPath?: string;
}

export const MainVideo: React.FC<MainVideoProps> = ({storyboard, audioPath}: MainVideoProps) => {
  if (!storyboard || !audioPath) {
    return <div style={{color: 'red'}}>Error: No storyboard or audioPath provided</div>;
  }

  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Audio src={staticFile(audioPath)} />
      <Series>
        {storyboard.scenes.map((scene) => {
          const durationFrames = Math.round(scene.duration * FPS);
          return (
            <Series.Sequence key={scene.id} durationInFrames={durationFrames}>
              <SceneView scene={scene} storyboard={storyboard} />
            </Series.Sequence>
          );
        })}
      </Series>

      {/* GLOBAL SUBTITLES — renders OUTSIDE <Series>, always using true global frame */}
      <Subtitles />
    </AbsoluteFill>
  );
};

interface SceneViewProps {
  scene: Scene;
  storyboard: Storyboard;
}

const SceneView: React.FC<SceneViewProps> = ({scene, storyboard}) => {
  const localFrame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const durationFrames = Math.round(scene.duration * fps);

  return (
    <SceneRenderer
      scene={scene}
      storyboard={storyboard}
      localFrame={localFrame}
      localTime={localFrame / fps}
      globalFrame={localFrame}
      durationFrames={durationFrames}
    />
  );
};
