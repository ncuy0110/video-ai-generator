import React from 'react';
import type {Storyboard} from './types/storyboard';
import {StickActor} from './components/characters/StickActor';

interface ThumbnailProps {
  storyboard?: Storyboard;
}

// YouTube Shorts thumbnail — 1080x1920 still
export const Thumbnail: React.FC<ThumbnailProps> = ({storyboard}) => {
  return (
    <div
      style={{
        width: 1080,
        height: 1920,
        position: 'relative',
        overflow: 'hidden',
        background: '#0e1420',
        fontFamily: "'BeVietnamProLocal', 'Be Vietnam Pro', Montserrat, sans-serif",
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      {/* Background gradient */}
      <svg
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
        }}
        viewBox="0 0 1080 1920"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <radialGradient id="bgGradient" cx="50%" cy="50%" r="80%">
            <stop offset="0%" stopColor="#2a3f5f" />
            <stop offset="100%" stopColor="#0b132b" />
          </radialGradient>
        </defs>
        <rect width="1080" height="1920" fill="url(#bgGradient)" />
      </svg>

      {/* Character — the frozen StickActor engine */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          transform: 'scale(1.8)',
        }}
      >
        <StickActor
          x={0}
          groundY={340}
          scale={1}
          expression="happy"
          hairStyle="short"
          hairColor="#23282C"
          shirtColor="#8FB4C9"
          outfit="workwear"
        />
      </div>

      {/* Title */}
      <div
        style={{
          position: 'absolute',
          bottom: 120,
          left: 0,
          right: 0,
          textAlign: 'center',
          color: '#fff',
          fontSize: 72,
          fontWeight: 800,
          textShadow:
            '-3px -3px 0 #000, 3px -3px 0 #000, -3px 3px 0 #000, 3px 3px 0 #000, 0 6px 0 #000',
          zIndex: 3,
        }}
      >
        Nửa Ổ Bánh Mì
      </div>
    </div>
  );
};
