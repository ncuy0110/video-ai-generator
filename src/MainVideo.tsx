import React from 'react';
import {AbsoluteFill, Audio, Series, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {SceneRenderer} from './components/SceneRenderer';
import type {Scene, Storyboard} from './types/storyboard';
import {FPS} from './data/storyboard';

/**
 * MainVideo — Simple Story Renderer
 * 
 * Receives storyboard + audioPath via props (passed from Root.tsx defaultProps).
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
