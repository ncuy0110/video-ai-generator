import React from 'react';

// Clean 1-line bottom subtitle: strictly 1 line, white + thick black outline.
// YouTube Shorts safe zone: bottom 20% (y > 1536/1920) is reserved for title/desc overlay —
// subtitles sit ABOVE it at bottom 22% so text never hides under the overlay.
// Dynamic font size guarantees long beats never wrap to 2 lines.
export const Subtitles: React.FC<{text: string}> = ({text}) => {
  if (!text) return null;
  const size = text.length > 20 ? 42 : text.length > 14 ? 48 : 56;
  return (
    <div
      style={{
        position: 'absolute',
        bottom: '22%',
        width: '100%',
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          display: 'inline-block',
          fontFamily: "'BeVietnamProLocal', 'Be Vietnam Pro', Montserrat, sans-serif",
          fontWeight: 800,
          fontSize: size,
          color: '#FFFFFF',
          textShadow: '-2px -2px 0 #000, 2px -2px 0 #000, -2px 2px 0 #000, 2px 2px 0 #000, 0 4px 0 #000, 0 0 18px rgba(0,0,0,0.8)',
          padding: '0 24px',
          textAlign: 'center',
          lineHeight: 1.25,
          whiteSpace: 'nowrap',
          wordBreak: 'keep-all',
          maxWidth: 980,
          overflow: 'hidden',
        }}
      >
        {text}
      </div>
    </div>
  );
};
