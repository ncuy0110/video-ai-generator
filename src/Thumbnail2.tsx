import React from 'react';
import type {Storyboard} from './types/storyboard';

interface ThumbnailProps {
  storyboard?: Storyboard;
}

export const Thumbnail2: React.FC<ThumbnailProps> = ({storyboard}) => {
  return (
    <div
      style={{
        width: 1080,
        height: 1920,
        background: 'linear-gradient(135deg, #1a1a2e, #0f3460)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        color: '#fff',
        fontSize: 48,
        fontWeight: 'bold',
        fontFamily: "'BeVietnamProLocal', 'Be Vietnam Pro', Montserrat, sans-serif",
      }}
    >
      Thumbnail2 — Thợ Sửa Xe
    </div>
  );
};
