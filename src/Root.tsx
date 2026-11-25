import React from 'react';
import {Composition} from 'remotion';
import {MainVideo} from './MainVideo';
import {CharacterSheet} from './CharacterSheet';
import {Thumbnail} from './Thumbnail';
import {Thumbnail2} from './Thumbnail2';
import {Thumbnail3} from './Thumbnail3';
import {BackgroundSheet, BACKGROUND_SHEETS} from './BackgroundSheet';
import {FRAME_RATE, CANVAS_W, CANVAS_H} from './types/config';
import {storyboard, TOTAL_DURATION} from './data/storyboard';

/**
 * Root.tsx — Dynamic Story Entry Point
 *
 * Pre-render step (scripts/prepare-story.cjs) copies selected story into
 * src/data/storyboard.ts based on ACTIVE_STORY env var.
 * This component then loads it normally.
 *
 * DURATION RULE: MainVideo's durationInFrames comes STRICTLY from the real
 * narration length — `TOTAL_DURATION = Math.ceil((AUDIO_DURATION + TAIL) * FPS)`
 * where AUDIO_DURATION is measured with ffprobe (see src/data/storyboard.ts).
 * The old hardcoded value left ~15 seconds of silent dead air at the end.
 * NEVER hardcode this number: re-measure the audio and recompute.
 */
export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="MainVideo"
        component={MainVideo}
        defaultProps={{storyboard, audioPath: 'audio_banh_mi_mixed.mp3'}}
        durationInFrames={TOTAL_DURATION}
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

      {/* BackgroundSheet — used by scripts/render-backgrounds.cjs to rasterize
          the five painted 9:16 backdrops into public/backgrounds/*.png */}
      {BACKGROUND_SHEETS.map((b, i) => (
        <Composition
          key={b.name}
          id={`Background-${b.name.replace(/_/g, '-')}`}
          component={BackgroundSheet}
          defaultProps={{index: i}}
          durationInFrames={1}
          fps={FRAME_RATE}
          width={CANVAS_W}
          height={CANVAS_H}
        />
      ))}
    </>
  );
};
