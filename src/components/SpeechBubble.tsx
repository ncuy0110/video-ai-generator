import React from 'react';
import {spring, useCurrentFrame, useVideoConfig} from 'remotion';

/**
 * SpeechBubble — rounded off-white bubble with a dark outline + tail.
 *
 * GEOMETRY: the bubble is positioned from the speaker's HEAD-TOP frame
 * coordinates, which the SceneRenderer computes from the layout preset via
 * `stagedHeadTopY()`. The bubble therefore always sits above the head of
 * whoever is speaking, at any scale, in any layout — it can never drift to
 * the ceiling or overlap a face.
 *
 * The bubble top = headTop − headRadius − gap, where headRadius = 67 * scale
 * (the rig's head outline radius).
 */
export const SpeechBubble: React.FC<{
  text: string;
  /** frame X of the speaker's head centre */
  headX: number;
  /** frame Y of the speaker's head TOP edge */
  headY: number;
  /** the speaker's uniform scale */
  scale: number;
}> = ({text, headX, headY, scale}) => {
  const {fps} = useVideoConfig();
  const f = useCurrentFrame();

  // Snappier pop-in: stiff/damped spring, starting at 75% scale so it never
  // grows out of nothing — it snaps into place.
  const START_SCALE = 0.75;
  const pop =
    START_SCALE +
    (1 - START_SCALE) *
      spring({
        frame: f,
        fps,
        from: 0,
        to: 1,
        durationInFrames: 12,
        config: {damping: 14, stiffness: 260},
      });

  const long = text.length > 28;

  // The rig's head outline radius is 67 local units → 67 * scale in frame px.
  const headRadius = 67 * scale;
  // Gap above the head top so the bubble never covers the face.
  const GAP = 150;
  const top = Math.max(headY - headRadius - GAP, 110);

  const BUBBLE_W = 480;
  const left = Math.min(Math.max(headX - BUBBLE_W / 2, 30), 1080 - BUBBLE_W - 30);
  const tailX = Math.min(Math.max(headX - left, 60), BUBBLE_W - 60);

  return (
    <div
      style={{
        position: 'absolute',
        left,
        top,
        transform: `scale(${pop})`,
        transformOrigin: '50% 100%',
        width: BUBBLE_W,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          background: '#FFFDF4',
          border: '5px solid #111',
          borderRadius: 36,
          padding: '18px 30px',
          fontFamily: "'BeVietnamProLocal', 'Be Vietnam Pro', Montserrat, sans-serif",
          fontWeight: 800,
          fontSize: long ? 32 : 42,
          lineHeight: 1.25,
          color: '#111',
          whiteSpace: 'normal',
          wordBreak: 'keep-all',
          boxShadow: '0 6px 0 rgba(0,0,0,0.35)',
        }}
      >
        {text}
      </div>
      {/* short diamond tail — no long black connector line */}
      <div
        style={{
          width: 26,
          height: 26,
          background: '#FFFDF4',
          borderRight: '5px solid #111',
          borderBottom: '5px solid #111',
          transform: 'rotate(45deg)',
          marginLeft: tailX - 13,
          marginTop: -14,
        }}
      />
    </div>
  );
};
