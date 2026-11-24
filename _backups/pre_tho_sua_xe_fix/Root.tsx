import React from 'react';
import {Composition} from 'remotion';
import {MainVideo} from './MainVideo';
import {CharacterSheet} from './CharacterSheet';
import {Thumbnail} from './Thumbnail';
import {Thumbnail2} from './Thumbnail2';
import {Thumbnail3} from './Thumbnail3';
import {storyboard} from './data/storyboard';
import {TOTAL_DURATION} from './types/storyboard';

const FPS = 30;
const TOTAL_FRAMES = Math.round(TOTAL_DURATION(storyboard) * FPS); // ~1528

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="MainVideo"
        component={MainVideo}
        durationInFrames={TOTAL_FRAMES}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="CharacterSheet"
        component={CharacterSheet}
        durationInFrames={150}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition id="Thumbnail" component={Thumbnail} durationInFrames={1} fps={FPS} width={1080} height={1920} />
      <Composition id="Thumbnail2" component={Thumbnail2} durationInFrames={1} fps={FPS} width={1080} height={1920} />
      <Composition id="Thumbnail3" component={Thumbnail3} durationInFrames={1} fps={FPS} width={1080} height={1920} />
    </>
  );
};
