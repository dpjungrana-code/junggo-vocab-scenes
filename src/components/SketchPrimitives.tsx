import React, { useMemo } from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { clamp } from '../engine/math';
import {
  handSpeed,
  sketchLine,
  sketchRect,
  sketchRoundedRect,
  type SketchStroke,
} from '../engine/sketch';
import type { ThemeSpec } from '../themes/types';

interface AnimatedSketchPathProps {
  stroke: SketchStroke;
  color: string;
  strokeWidth: number;
  startFrame: number;
  endFrame: number;
  opacity?: number;
  fill?: string;
  lineCap?: 'round' | 'square';
  doublePassChalk?: boolean;
}

export const AnimatedSketchPath: React.FC<AnimatedSketchPathProps> = ({
  stroke,
  color,
  strokeWidth,
  startFrame,
  endFrame,
  opacity = 1,
  fill = 'none',
  lineCap = 'round',
  doublePassChalk = false,
}) => {
  const frame = useCurrentFrame();
  const rawU =
    endFrame <= startFrame
      ? frame >= startFrame
        ? 1
        : 0
      : clamp((frame - startFrame) / (endFrame - startFrame), 0, 1);
  const eased = handSpeed(rawU);
  const offset = stroke.length * (1 - eased);

  if (rawU <= 0) return null;

  return (
    <g opacity={opacity}>
      {doublePassChalk ? (
        <path
          d={stroke.d}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth * 1.45}
          strokeLinecap={lineCap}
          strokeLinejoin="round"
          strokeDasharray={stroke.length}
          strokeDashoffset={offset}
          opacity={0.22}
          transform="translate(1.2, 1.2)"
        />
      ) : null}
      <path
        d={stroke.d}
        fill={fill}
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap={lineCap}
        strokeLinejoin="round"
        strokeDasharray={stroke.length}
        strokeDashoffset={offset}
      />
    </g>
  );
};

interface SketchCardProps {
  width: number;
  height: number;
  theme: ThemeSpec;
  startFrame: number;
  drawDurationFrames?: number;
  seed?: number;
  accentTop?: boolean;
  children: React.ReactNode;
}

export const SketchCard: React.FC<SketchCardProps> = ({
  width,
  height,
  theme,
  startFrame,
  drawDurationFrames = 18,
  seed = 100,
  accentTop = false,
  children,
}) => {
  const frame = useCurrentFrame();
  const boilPhase = theme.stroke.boilOnTwos ? Math.floor(frame / 2) % 3 : 0;

  const borderStrokes = useMemo(() => {
    const pad = 6;
    if (theme.id === 'ukiyoe') {
      return {
        outer: sketchRect(pad, pad, width - pad * 2, height - pad * 2, {
          seed,
          jitter: 0.45,
          overshoot: 0,
        }),
        inner: sketchRect(
          pad + 7,
          pad + 7,
          width - (pad + 7) * 2,
          height - (pad + 7) * 2,
          {
            seed: seed + 10,
            jitter: 0.35,
            overshoot: 0,
          },
        ),
        rounded: null,
      };
    }

    if (theme.id === 'whiteboard') {
      return {
        outer: null,
        inner: null,
        rounded: sketchRoundedRect(pad, pad, width - pad * 2, height - pad * 2, 22, {
          seed,
          jitter: theme.stroke.jitter,
        }),
      };
    }

    return {
      outer: sketchRect(pad, pad, width - pad * 2, height - pad * 2, {
        seed,
        jitter: theme.stroke.jitter,
        overshoot: theme.stroke.overshoot,
        boilPhase,
      }),
      inner: null,
      rounded: null,
    };
  }, [
    width,
    height,
    theme.id,
    theme.stroke.jitter,
    theme.stroke.overshoot,
    seed,
    boilPhase,
  ]);

  const cardOpacity = interpolate(frame, [startFrame, startFrame + 8], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const slideY = interpolate(frame, [startFrame, startFrame + 10], [12, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const strokeColor = accentTop ? theme.palette.accent : theme.palette.ink;

  return (
    <div
      style={{
        position: 'relative',
        width,
        height,
        opacity: cardOpacity,
        transform: `translateY(${slideY}px)`,
      }}
    >
      {theme.id === 'sketchnote' ? (
        <div
          style={{
            position: 'absolute',
            left: 15,
            top: 15,
            width: width - 12,
            height: height - 12,
            backgroundColor: theme.palette.cardShadow,
            borderRadius: 4,
          }}
        />
      ) : null}

      {theme.id === 'ukiyoe' ? (
        <div
          style={{
            position: 'absolute',
            left: 6 + theme.stroke.misregisterOffset.dx,
            top: 6 + theme.stroke.misregisterOffset.dy,
            width: width - 12,
            height: height - 12,
            backgroundColor: accentTop
              ? theme.palette.accentSoft
              : theme.palette.bgSecondary,
          }}
        />
      ) : null}

      <div
        style={{
          position: 'absolute',
          left: 6,
          top: 6,
          width: width - 12,
          height: height - 12,
          backgroundColor: theme.palette.cardBg,
          borderRadius:
            theme.id === 'whiteboard' ? 22 : theme.id === 'chalkboard' ? 8 : 2,
          boxShadow:
            theme.id === 'whiteboard'
              ? `0 10px 26px ${theme.palette.cardShadow}`
              : 'none',
          overflow: 'hidden',
        }}
      >
        <div style={{ position: 'relative', width: '100%', height: '100%' }}>
          {children}
        </div>
      </div>

      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          overflow: 'visible',
        }}
      >
        {borderStrokes.rounded ? (
          <AnimatedSketchPath
            stroke={borderStrokes.rounded}
            color={strokeColor}
            strokeWidth={theme.stroke.thinWidth}
            startFrame={startFrame}
            endFrame={startFrame + drawDurationFrames}
            lineCap={theme.stroke.lineCap}
          />
        ) : null}

        {borderStrokes.outer?.map((st, idx) => {
          const slice = drawDurationFrames / 4;
          const s0 = startFrame + idx * (slice * 0.7);
          return (
            <AnimatedSketchPath
              key={`outer-${idx}`}
              stroke={st}
              color={strokeColor}
              strokeWidth={theme.id === 'ukiyoe' ? 4 : theme.stroke.thinWidth}
              startFrame={s0}
              endFrame={s0 + slice}
              lineCap={theme.stroke.lineCap}
              doublePassChalk={theme.stroke.doublePassChalk}
            />
          );
        })}

        {borderStrokes.inner?.map((st, idx) => {
          const slice = drawDurationFrames / 4;
          const s0 = startFrame + 3 + idx * (slice * 0.7);
          return (
            <AnimatedSketchPath
              key={`inner-${idx}`}
              stroke={st}
              color={theme.palette.ink}
              strokeWidth={1.8}
              startFrame={s0}
              endFrame={s0 + slice}
              lineCap="square"
            />
          );
        })}
      </svg>
    </div>
  );
};

interface UnderlineFlourishProps {
  width: number;
  theme: ThemeSpec;
  startFrame: number;
  color?: string;
  seed?: number;
}

export const UnderlineFlourish: React.FC<UnderlineFlourishProps> = ({
  width,
  theme,
  startFrame,
  color,
  seed = 77,
}) => {
  const stroke = useMemo(
    () =>
      sketchLine(4, 10, width - 4, 8, {
        seed,
        jitter: theme.stroke.jitter * 1.1,
        overshoot: 4,
      }),
    [width, seed, theme.stroke.jitter],
  );

  return (
    <svg
      width={width}
      height={20}
      viewBox={`0 0 ${width} 20`}
      style={{ display: 'block', overflow: 'visible' }}
    >
      <AnimatedSketchPath
        stroke={stroke}
        color={color ?? theme.palette.accent}
        strokeWidth={theme.stroke.width}
        startFrame={startFrame}
        endFrame={startFrame + 14}
        lineCap={theme.stroke.lineCap}
        doublePassChalk={theme.stroke.doublePassChalk}
      />
    </svg>
  );
};

interface ThemeBadgeProps {
  jpLabel: string;
  enLabel: string;
  level: string;
  theme: ThemeSpec;
  fontFamily: string;
}

export const ThemeBadge: React.FC<ThemeBadgeProps> = ({
  jpLabel,
  enLabel,
  level,
  theme,
  fontFamily,
}) => {
  const frame = useCurrentFrame();
  const enter = interpolate(frame, [0, 10], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  if (theme.id === 'ukiyoe') {
    return (
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 14,
          opacity: enter,
          fontFamily,
        }}
      >
        <div
          style={{
            width: 52,
            height: 52,
            backgroundColor: theme.palette.sealRed,
            color: theme.palette.cardBg,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 20,
            fontWeight: 700,
            borderRadius: 4,
            border: `2px solid ${theme.palette.sealRed}`,
            letterSpacing: '0.02em',
          }}
        >
          N5
        </div>
        <div
          style={{
            padding: '8px 20px',
            backgroundColor: theme.palette.cardBg,
            border: `2.5px solid ${theme.palette.ink}`,
            boxShadow: `0 0 0 2px ${theme.palette.cardBg}, 0 0 0 4px ${theme.palette.ink}`,
            display: 'flex',
            alignItems: 'center',
            gap: 12,
          }}
        >
          <span style={{ fontSize: 24, fontWeight: 700, color: theme.palette.ink }}>
            {jpLabel}
          </span>
          <span
            style={{
              fontSize: 20,
              color: theme.palette.secondary,
              fontWeight: 700,
            }}
          >
            · {enLabel}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 14,
        opacity: enter,
        fontFamily,
      }}
    >
      <div
        style={{
          padding: '8px 20px',
          borderRadius: theme.id === 'whiteboard' ? 999 : 6,
          backgroundColor: theme.palette.badgeBg,
          color: theme.palette.badgeText,
          fontSize: 21,
          fontWeight: 700,
          border:
            theme.id === 'sketchnote'
              ? `2.5px solid ${theme.palette.ink}`
              : theme.id === 'chalkboard'
                ? `1.5px solid ${theme.palette.secondary}`
                : 'none',
          boxShadow:
            theme.id === 'sketchnote'
              ? `4px 4px 0 ${theme.palette.cardShadow}`
              : 'none',
        }}
      >
        {level}
      </div>
      <div
        style={{
          padding: '8px 20px',
          borderRadius: theme.id === 'whiteboard' ? 999 : 6,
          backgroundColor: theme.palette.cardBg,
          border: `2px solid ${theme.palette.frameBorder}`,
          display: 'flex',
          alignItems: 'center',
          gap: 10,
        }}
      >
        <span style={{ fontSize: 23, fontWeight: 700, color: theme.palette.ink }}>
          {jpLabel}
        </span>
        <span
          style={{
            fontSize: 20,
            color: theme.palette.inkMuted,
            fontWeight: 600,
          }}
        >
          / {enLabel}
        </span>
      </div>
    </div>
  );
};
