import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import type { ThemeSpec } from '../themes/types';
import type { TimelineSegment } from '../types/episode';

interface SubtitlePlateProps {
  activeSegment: TimelineSegment | null;
  theme: ThemeSpec;
  fontFamily: string;
}

export const SubtitlePlate: React.FC<SubtitlePlateProps> = ({
  activeSegment,
  theme,
  fontFamily,
}) => {
  const frame = useCurrentFrame();

  if (!activeSegment) return null;

  const enterOpacity = interpolate(
    frame,
    [activeSegment.startFrame, activeSegment.startFrame + 6],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  const exitOpacity = interpolate(
    frame,
    [activeSegment.endFrame - 4, activeSegment.endFrame + 4],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  const opacity = Math.min(enterOpacity, exitOpacity);
  const rise = interpolate(
    frame,
    [activeSegment.startFrame, activeSegment.startFrame + 8],
    [8, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 44,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        opacity,
        transform: `translateY(${rise}px)`,
        zIndex: 30,
      }}
    >
      <div
        style={{
          position: 'relative',
          display: 'inline-flex',
          alignItems: 'center',
          gap: 18,
          padding: '16px 36px',
          maxWidth: 1600,
          backgroundColor: theme.palette.subtitleBg,
          border:
            theme.id === 'ukiyoe'
              ? `3px solid ${theme.palette.subtitleBorder}`
              : `2.5px solid ${theme.palette.subtitleBorder}`,
          borderRadius: theme.id === 'whiteboard' ? 18 : theme.id === 'chalkboard' ? 10 : 4,
          boxShadow:
            theme.id === 'ukiyoe'
              ? `0 0 0 3px ${theme.palette.subtitleBg}, 0 0 0 5px ${theme.palette.subtitleBorder}`
              : theme.id === 'sketchnote'
                ? `6px 6px 0 ${theme.palette.cardShadow}`
                : `0 10px 28px ${theme.palette.cardShadow}`,
        }}
      >
        {/* Sketchnote washi-tape corners */}
        {theme.id === 'sketchnote' ? (
          <>
            <div
              style={{
                position: 'absolute',
                left: -14,
                top: -8,
                width: 44,
                height: 16,
                backgroundColor: 'rgba(130, 134, 146, 0.38)',
                transform: 'rotate(-14deg)',
              }}
            />
            <div
              style={{
                position: 'absolute',
                right: -14,
                bottom: -8,
                width: 44,
                height: 16,
                backgroundColor: 'rgba(130, 134, 146, 0.38)',
                transform: 'rotate(-12deg)',
              }}
            />
          </>
        ) : null}

        {/* Left theme accent marker / hanko */}
        {theme.id === 'ukiyoe' ? (
          <div
            style={{
              width: 30,
              height: 30,
              backgroundColor: theme.palette.sealRed,
              color: theme.palette.cardBg,
              fontSize: 16,
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: 3,
              flexShrink: 0,
            }}
          >
            語
          </div>
        ) : (
          <div
            style={{
              width: 8,
              height: 36,
              borderRadius: 4,
              backgroundColor: theme.palette.subtitleAccent,
              flexShrink: 0,
            }}
          />
        )}

        <span
          style={{
            fontFamily,
            fontSize: 36,
            fontWeight: 700,
            color: theme.palette.subtitleText,
            lineHeight: 1.3,
            letterSpacing: '0.03em',
            whiteSpace: 'nowrap',
          }}
        >
          {activeSegment.text}
        </span>
      </div>
    </div>
  );
};
