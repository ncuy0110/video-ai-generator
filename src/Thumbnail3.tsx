import React from 'react';
import type {Storyboard} from './types/storyboard';

interface ThumbnailProps {
  storyboard?: Storyboard;
}

export const Thumbnail3: React.FC<ThumbnailProps> = ({storyboard}) => {
  return (
    <div
      style={{
        width: 1080,
        height: 1920,
        background: 'linear-gradient(135deg, #2a1a3a, #1a2a3a)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        color: '#fff',
        fontSize: 48,
        fontWeight: 'bold',
        fontFamily: "'BeVietnamProLocal', 'Be Vietnam Pro', Montserrat, sans-serif",
      }}
    >
      Thumbnail3 — Thợ Sửa Xe
    </div>
  );
};
