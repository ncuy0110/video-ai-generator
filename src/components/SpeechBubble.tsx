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
  const pop = spring({frame: f, fps, from: 0, to: 1, durationInFrames: 12});
  const isLying = speaker.pose === 'lie_in_bed' || speaker.pose === 'lie';
  // head center: standing rig head at (x, groundY - 320*s - 95*s);
  // lie_in_bed organic rig head at local (70, 18) -> world (x + 70*s, groundY - 50*s + 18*s)
  const headX = isLying ? speaker.x + 70 * speaker.scale : speaker.x;
  const headY = isLying
    ? speaker.groundY - 32 * speaker.scale
    : speaker.groundY - 320 * speaker.scale - 95 * speaker.scale;
  // bubble sits just above head: ~170px above center keeps tail close to speaker
  const top = Math.max(headY - 170, 140);
  const left = Math.min(Math.max(headX - 220, 30), 600);
  const long = text.length > 28;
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
          width: 34,
          height: 34,
          background: '#FFFDF4',
          borderRight: '5px solid #111',
          borderBottom: '5px solid #111',
          transform: 'rotate(45deg)',
          marginLeft: Math.min(Math.max(headX - left - 17, 40), 320),
          marginTop: -14,
        }}
      />
      <span style={{display: 'none'}}>{localFrame}</span>
    </div>
  );
};
