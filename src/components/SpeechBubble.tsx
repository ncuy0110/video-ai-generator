import React from 'react';
import {spring, useCurrentFrame, useVideoConfig} from 'remotion';
import type {ActorPlacement} from '../types/storyboard';

// Rounded off-white speech bubble with dark outline + tail, pop-in above speaker head.
// Anchored directly to speaker's (headX, headY - offset) — never near window/ceiling.
export const SpeechBubble: React.FC<{
  text: string;
  speaker: ActorPlacement;
  localFrame: number;
}> = ({text, speaker, localFrame}) => {
  const {fps} = useVideoConfig();
  const f = useCurrentFrame();
  // Snappier pop-in: stiffer/damped spring, and the bubble starts at 75% scale
  // (instead of 0) so it never grows "out of nothing" — it snaps into place.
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
  const isLying = speaker.pose === 'lie_in_bed' || speaker.pose === 'lie';
  const long = text.length > 28;
  // head center (matches CharacterRenderer top = groundY - boxH + 20*s):
  // top = groundY - 320*s; head svg y = -95 + drop -> abs = groundY - 95*s + drop.
  const dropExtra =
    speaker.pose === 'kneel' || speaker.pose === 'crouch_repair'
      ? 70 * speaker.scale
      : speaker.pose === 'sit'
        ? 90 * speaker.scale
        : 0;
  const headX = isLying ? speaker.x + 70 * speaker.scale : speaker.x;
  const headYAdj = isLying
    ? speaker.groundY - 32 * speaker.scale
    : speaker.groundY - 95 * speaker.scale + dropExtra;
  // FIX 25/11d: bubble sits ABOVE the top of head, cách đầu ~180px để không đè mặt.
  // THÔNG SỐ: headYAdj - 62*scale = top of head; offset -180 = safe distance (empirically tested).
  // Head center = headYAdj, top of head ≈ headYAdj - 62*scale.
  // Bubble top = headYAdj - 62*scale - 180 để cách đầu đủ xa, không che mặt.
  const top = headYAdj - 62 * speaker.scale - 180;
  const left = Math.min(Math.max(headX - 240, 30), 570);
  const tailX = Math.min(Math.max(headX - left, 60), 420);
  return (
    <div
      style={{
        position: 'absolute',
        left,
        top,
        transform: `scale(${pop})`,
        transformOrigin: '50% 100%',
        maxWidth: 480,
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
          fontSize: long ? 34 : 44,
          lineHeight: 1.25,
          color: '#111',
          whiteSpace: 'normal',
          wordBreak: 'keep-all',
          boxShadow: '0 6px 0 rgba(0,0,0,0.35)',
        }}
      >
        {text}
      </div>
      <div
        style={{
          width: 28,
          height: 28,
          background: '#FFFDF4',
          borderRight: '5px solid #111',
          borderBottom: '5px solid #111',
          transform: 'rotate(45deg)',
          marginLeft: tailX - 14,
          marginTop: -14,
        }}
      />
      <span style={{display: 'none'}}>{localFrame}</span>
    </div>
  );
};
