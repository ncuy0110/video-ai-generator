import React from 'react';
import {AbsoluteFill, Audio, Series, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {storyboard, FPS} from './data/storyboard';
import {SceneRenderer} from './components/SceneRenderer';

export const MainVideo: React.FC = () => {
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Audio src={staticFile(storyboard.audioSrc)} />
      <Series>
        {storyboard.scenes.map((scene) => {
          const durationFrames = Math.round(scene.duration * FPS);
          return (
            <Series.Sequence key={scene.id} durationInFrames={durationFrames}>
              <SceneView sceneId={scene.id} />
            </Series.Sequence>
          );
        })}
      </Series>
    </AbsoluteFill>
  );
};

const SceneView: React.FC<{sceneId: string}> = ({sceneId}) => {
  const localFrame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const scene = storyboard.scenes.find((s) => s.id === sceneId)!;
  const durationFrames = Math.round(scene.duration * fps);
  return (
    <SceneRenderer
      scene={scene}
      localFrame={localFrame}
      localTime={localFrame / fps}
      globalFrame={localFrame}
      durationFrames={durationFrames}
    />
  );
};
