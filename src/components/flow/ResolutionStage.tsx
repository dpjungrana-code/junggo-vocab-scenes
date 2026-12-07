import React from 'react';
import { AbsoluteFill, useVideoConfig } from 'remotion';

/** Every flow scene is authored on this logical stage. */
export const STAGE_W = 1920;
export const STAGE_H = 1080;

/**
 * Scales the 1920×1080 logical stage to the composition size (1080p / 2K / 4K).
 * Text and SVG are vector, so they are rasterized crisply at the output resolution,
 * and the layout (margins, wrapping, spacing) is identical at every resolution.
 */
export const ResolutionStage: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { width } = useVideoConfig();
  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: STAGE_W,
          height: STAGE_H,
          overflow: 'hidden',
          transformOrigin: '0 0',
          scale: String(width / STAGE_W),
        }}
      >
        {children}
      </div>
    </AbsoluteFill>
  );
};
