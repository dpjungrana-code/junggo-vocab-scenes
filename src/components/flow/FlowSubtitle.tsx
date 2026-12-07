import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { activeLine } from '../../engine/flowPlan';
import type { ThemeSpec } from '../../themes/types';
import type { FlowTimelineSegment } from '../../types/flow';
import { FuriganaText } from '../FuriganaText';

type FlowSubtitleProps = {
  lines: FlowTimelineSegment[];
  theme: ThemeSpec;
  fontFamily: string;
  /** Absolute frame of the parent Sequence start. */
  from: number;
};

/** Bottom subtitle plate with furigana; wraps to at most two centered lines. */
export const FlowSubtitle: React.FC<FlowSubtitleProps> = ({ lines, theme, fontFamily, from }) => {
  const frame = useCurrentFrame();
  const abs = frame + from;
  const line = activeLine(lines, abs);
  if (!line) return null;

  const opacity = Math.min(
    interpolate(abs, [line.startFrame, line.startFrame + 6], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }),
    interpolate(abs, [line.endFrame, line.endFrame + 6], [1, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }),
  );

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 42,
        display: 'flex',
        justifyContent: 'center',
        zIndex: 30,
        opacity,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 18,
          maxWidth: 1560,
          padding: '12px 36px 14px',
          backgroundColor: theme.palette.subtitleBg,
          border: `2px solid ${theme.palette.subtitleBorder}`,
          borderRadius: 18,
          boxShadow: `0 10px 26px ${theme.palette.cardShadow}`,
        }}
      >
        <div
          style={{
            width: 7,
            alignSelf: 'stretch',
            minHeight: 36,
            borderRadius: 4,
            backgroundColor: theme.palette.subtitleAccent,
            flexShrink: 0,
          }}
        />
        <FuriganaText
          text={line.text}
          theme={theme}
          fontSize={34}
          rubySize={14}
          fontFamily={fontFamily}
          color={theme.palette.subtitleText}
          justify="center"
        />
      </div>
    </div>
  );
};
