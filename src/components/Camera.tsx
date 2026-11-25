import React from 'react';
import {interpolate} from 'remotion';
import type {CameraMove} from '../types/storyboard';

// Virtual camera: smooth push-in / pull-out / pan / damped shake. Never static.
//
// OVERSCAN: the backgrounds already ship with their own 20% overscan
// (see the `Overscan` wrapper in Backgrounds.tsx and paintedBackgrounds.tsx).
// Applying another 1.2x here pushed the characters' feet BELOW the frame
// edge, so the camera now works at 1.0x and lets the background own the
// overscan. This keeps groundY usable in the 78–82% band the channel uses.
export const Camera: React.FC<{
  move: CameraMove;
  progress: number; // 0..1 within scene
  frame: number;
  children: React.ReactNode;
}> = ({move, progress, frame, children}) => {
  const OVERSCAN = 1.0;
  // With the background owning the overscan, the camera may only nudge a
  // little before it could expose a frame edge.
  const MAX_X = 40;
  const MAX_Y = 60;
  const clamp = (v: number, m: number) => Math.max(-m, Math.min(m, v));
  let scale = 1;
  let x = 0;
  let y = 0;
  if (move.kind === 'push_in' || move.kind === 'pull_out') {
    scale = interpolate(progress, [0, 1], [move.from, move.to]);
  } else if (move.kind === 'pan') {
    x = interpolate(progress, [0, 1], [move.fromX, move.toX]);
  } else if (move.kind === 'shake') {
    const a = Math.min(move.amount, 40);
    x = Math.sin(frame * 1.7) * a + Math.sin(frame * 3.1) * (a * 0.4);
    y = Math.cos(frame * 2.3) * a * 0.7;
    scale = 1.05;
  }
  // damped handheld micro-motion on every scene
  if (move.kind !== 'shake') {
    x += Math.sin(frame * 0.35) * 3;
    y += Math.cos(frame * 0.28) * 3;
  }
  x = clamp(x, MAX_X);
  y = clamp(y, MAX_Y);
  const finalScale = Math.max(OVERSCAN, OVERSCAN * scale);
  return (
    <div
      style={{
        width: 1080,
        height: 1920,
        transform: `translate(${-x}px, ${-y}px) scale(${finalScale})`,
        transformOrigin: '50% 50%',
        overflow: 'hidden',
        background: '#000',
      }}
    >
      {children}
    </div>
  );
};
