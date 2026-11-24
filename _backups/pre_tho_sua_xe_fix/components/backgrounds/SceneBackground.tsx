import React from 'react';
import {Img, staticFile} from 'remotion';
import type {BgKind} from '../../types/storyboard';
import {Background} from './Backgrounds';

// Hybrid: raster PNG override if user drops public/backgrounds/{name}.png,
// otherwise upgraded layered SVG vector fallback. Raster gets blur(2px) + 20% overscan.
export const SceneBackground: React.FC<{
  name: BgKind;
  mood?: 'warm' | 'cool' | 'night';
  frame: number;
  useRaster?: boolean;
}> = ({name, mood, frame, useRaster = false}) => {
  if (useRaster) {
    return (
      <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
        <Img
          src={staticFile(`backgrounds/${name}.png`)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            filter: 'blur(2px)',
            transform: 'scale(1.2)',
            transformOrigin: '50% 50%',
          }}
        />
      </div>
    );
  }
  return <Background kind={name} mood={mood} frame={frame} />;
};
