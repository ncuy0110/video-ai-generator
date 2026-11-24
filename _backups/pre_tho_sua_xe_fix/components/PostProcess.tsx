import React from 'react';

// Cinematic overlay: warm tint for indoor/nostalgic, vignette, light grain.
export const PostProcess: React.FC<{mood?: 'warm' | 'cool' | 'night'}> = ({mood = 'cool'}) => {
  return (
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
      {mood === 'warm' && <div style={{position: 'absolute', inset: 0, background: 'rgba(255,170,80,0.10)'}} />}
      {mood === 'night' && <div style={{position: 'absolute', inset: 0, background: 'rgba(10,15,40,0.25)'}} />}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.42) 100%)',
        }}
      />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: 0.05}}>
        {Array.from({length: 300}).map((_, i) => (
          <circle
            key={i}
            cx={(i * 373) % 1080}
            cy={(i * 719) % 1920}
            r={1.5}
            fill={i % 2 === 0 ? '#fff' : '#000'}
          />
        ))}
      </svg>
    </div>
  );
};
