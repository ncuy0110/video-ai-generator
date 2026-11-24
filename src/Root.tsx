import React from 'react';
import {Composition} from 'remotion';
import {MainVideo} from './MainVideo';
import {CharacterSheet} from './CharacterSheet';
import {Thumbnail} from './Thumbnail';
import {Thumbnail2} from './Thumbnail2';
import {Thumbnail3} from './Thumbnail3';
import {FRAME_RATE, CANVAS_W, CANVAS_H} from './types/config';
import {storyboard, FPS} from './data/storyboard';

/**
 * Root.tsx — Simple Single Story Entry Point
 * 
 * Uses storyboard from src/data/storyboard.ts directly.
 * Renders MainVideo composition.
 */

export const RemotionRoot: React.FC = () => {
  // Calculate total frames from storyboard
  const totalFrames = Math.round(
    Math.max(...storyboard.scenes.map(s => s.start + s.duration)) * FPS
  );

  return (
    <>
      <Composition
        id="MainVideo"
        component={MainVideo}
        defaultProps={{storyboard, audioPath: 'audio.mp3'}}
        durationInFrames={totalFrames}
        fps={FRAME_RATE}
        width={CANVAS_W}
        height={CANVAS_H}
      />
      <Composition
        id="CharacterSheet"
        component={CharacterSheet}
        defaultProps={{storyboard}}
        durationInFrames={150}
        fps={FRAME_RATE}
        width={CANVAS_W}
        height={CANVAS_H}
      />

      {/* Thumbnails */}
      <Composition
        id="Thumbnail"
        component={Thumbnail}
        defaultProps={{storyboard}}
        durationInFrames={1}
        fps={FRAME_RATE}
        width={CANVAS_W}
        height={CANVAS_H}
      />
      <Composition
        id="Thumbnail2"
        component={Thumbnail2}
        defaultProps={{storyboard}}
        durationInFrames={1}
        fps={FRAME_RATE}
        width={CANVAS_W}
        height={CANVAS_H}
      />
      <Composition
        id="Thumbnail3"
        component={Thumbnail3}
        defaultProps={{storyboard}}
        durationInFrames={1}
        fps={FRAME_RATE}
        width={CANVAS_W}
        height={CANVAS_H}
      />
    </>
  );
};
