import React, { useMemo } from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  sketchCircle,
  sketchLine,
  sketchRoundedRect,
  sketchWave,
} from '../../engine/sketch';
import type { ThemeSpec } from '../../themes/types';
import { AnimatedSketchPath } from '../SketchPrimitives';

interface SceneIllustrationProps {
  theme: ThemeSpec;
  startFrame: number;
  fontFamily: string;
  temperature?: string;
  hospitalLabel?: string;
}

/**
 * 1) Clinical thermometer with animated rising red mercury up to 38.5°C and heat waves.
 */
export const ThermometerIllustration: React.FC<SceneIllustrationProps> = ({
  theme,
  startFrame,
  fontFamily,
  temperature = '38.5°C',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const boilPhase = theme.stroke.boilOnTwos ? Math.floor(frame / 2) % 3 : 0;

  const strokes = useMemo(() => {
    const body = sketchRoundedRect(104, 34, 48, 198, 24, {
      seed: 101,
      jitter: theme.stroke.jitter,
      boilPhase,
    });
    const bulb = sketchCircle(128, 250, 38, {
      seed: 102,
      jitter: theme.stroke.jitter,
      boilPhase,
    });
    const ticks = [0, 1, 2, 3, 4].map((i) =>
      sketchLine(156, 70 + i * 32, 174, 70 + i * 32, {
        seed: 110 + i,
        jitter: theme.stroke.jitter * 0.7,
        overshoot: 1,
      }),
    );
    const wave1 = sketchWave(44, 150, 44, 65, 6, 2, {
      seed: 120,
      jitter: 0.4,
    });
    const wave2 = sketchWave(208, 145, 208, 60, 6, 2, {
      seed: 121,
      jitter: 0.4,
    });
    const badgeBox = sketchRoundedRect(200, 150, 170, 74, 14, {
      seed: 125,
      jitter: theme.stroke.jitter,
      boilPhase,
    });
    return { body, bulb, ticks, wave1, wave2, badgeBox };
  }, [theme.stroke.jitter, boilPhase]);

  const mercuryProgress = interpolate(frame, [startFrame + 8, startFrame + 32], [0.15, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const mercuryTop = interpolate(mercuryProgress, [0, 1], [218, 66]);
  const mercuryHeight = Math.max(12, 232 - mercuryTop);

  const badgeScale = spring({
    frame: frame - (startFrame + 14),
    fps,
    config: { damping: 12, stiffness: 150 },
  });

  const dx = theme.stroke.misregisterOffset.dx;
  const dy = theme.stroke.misregisterOffset.dy;
  const heatPulse = 0.65 + 0.35 * Math.sin((frame - startFrame) * 0.16);

  return (
    <svg width={390} height={310} viewBox="0 0 390 310" style={{ overflow: 'visible' }}>
      {/* Soft thermometer fill */}
      <g transform={`translate(${dx}, ${dy})`}>
        <rect x={106} y={36} width={44} height={194} rx={22} fill={theme.palette.cardBg} />
        <circle cx={128} cy={250} r={35} fill={theme.palette.accentSoft} />
        {/* Rising mercury column */}
        <rect
          x={118}
          y={mercuryTop}
          width={20}
          height={mercuryHeight}
          rx={10}
          fill={theme.palette.accent}
        />
        <circle cx={128} cy={250} r={25} fill={theme.palette.accent} />
      </g>

      {/* Hand-drawn outlines */}
      <AnimatedSketchPath
        stroke={strokes.body}
        color={theme.palette.ink}
        strokeWidth={theme.stroke.width}
        startFrame={startFrame}
        endFrame={startFrame + 16}
        doublePassChalk={theme.stroke.doublePassChalk}
      />
      <AnimatedSketchPath
        stroke={strokes.bulb}
        color={theme.palette.ink}
        strokeWidth={theme.stroke.width}
        startFrame={startFrame + 5}
        endFrame={startFrame + 18}
        doublePassChalk={theme.stroke.doublePassChalk}
      />
      {strokes.ticks.map((tk, i) => (
        <AnimatedSketchPath
          key={i}
          stroke={tk}
          color={theme.palette.secondary}
          strokeWidth={theme.stroke.thinWidth}
          startFrame={startFrame + 10 + i * 2}
          endFrame={startFrame + 14 + i * 2}
        />
      ))}

      {/* Fever heat waves */}
      <g opacity={heatPulse}>
        <AnimatedSketchPath
          stroke={strokes.wave1}
          color={theme.palette.accent}
          strokeWidth={3.5}
          startFrame={startFrame + 14}
          endFrame={startFrame + 26}
        />
        <AnimatedSketchPath
          stroke={strokes.wave2}
          color={theme.palette.accent}
          strokeWidth={3.5}
          startFrame={startFrame + 16}
          endFrame={startFrame + 28}
        />
      </g>

      {/* 38.5°C Callout Badge */}
      <g
        transform={`translate(285, 187) scale(${Math.max(0, badgeScale)}) translate(-285, -187)`}
      >
        <rect
          x={200 + dx}
          y={150 + dy}
          width={170}
          height={74}
          rx={14}
          fill={theme.palette.accentSoft}
        />
        <AnimatedSketchPath
          stroke={strokes.badgeBox}
          color={theme.palette.accent}
          strokeWidth={theme.stroke.thinWidth}
          startFrame={startFrame + 12}
          endFrame={startFrame + 24}
        />
        <text
          x={285}
          y={197}
          textAnchor="middle"
          fill={theme.palette.accent}
          fontFamily={fontFamily}
          fontSize={36}
          fontWeight={700}
        >
          {temperature}
        </text>
      </g>
    </svg>
  );
};

/**
 * 2) Person with a fever: rosy cheeks, forehead cooling pad, wavy heat squiggles, cozy collar.
 */
export const FeverPersonIllustration: React.FC<SceneIllustrationProps> = ({
  theme,
  startFrame,
  fontFamily,
  temperature = '38.5°C',
}) => {
  const frame = useCurrentFrame();
  const boilPhase = theme.stroke.boilOnTwos ? Math.floor(frame / 2) % 3 : 0;

  const strokes = useMemo(() => {
    const head = sketchCircle(175, 132, 66, {
      seed: 201,
      jitter: theme.stroke.jitter,
      boilPhase,
    });
    const body = sketchRoundedRect(96, 198, 158, 92, 42, {
      seed: 202,
      jitter: theme.stroke.jitter,
      boilPhase,
    });
    const pad = sketchRoundedRect(138, 82, 74, 24, 6, {
      seed: 203,
      jitter: theme.stroke.jitter * 0.7,
      boilPhase,
    });
    const eyeL = sketchLine(140, 126, 158, 132, { seed: 204, overshoot: 1 });
    const eyeR = sketchLine(210, 126, 192, 132, { seed: 205, overshoot: 1 });
    const mouth = sketchWave(158, 166, 192, 166, 3.5, 1.5, { seed: 206 });
    const heatL = sketchWave(86, 120, 86, 46, 7, 2, { seed: 207 });
    const heatC = sketchWave(175, 52, 175, 10, 6, 1.5, { seed: 208 });
    const heatR = sketchWave(264, 120, 264, 46, 7, 2, { seed: 209 });
    return { head, body, pad, eyeL, eyeR, mouth, heatL, heatC, heatR };
  }, [theme.stroke.jitter, boilPhase]);

  const dx = theme.stroke.misregisterOffset.dx;
  const dy = theme.stroke.misregisterOffset.dy;
  const bob = Math.sin((frame - startFrame) * 0.14) * 2.5;
  const feverAlpha = 0.65 + 0.35 * Math.sin((frame - startFrame) * 0.18);

  return (
    <svg width={350} height={310} viewBox="0 0 350 310" style={{ overflow: 'visible' }}>
      <g transform={`translate(0, ${bob})`}>
        {/* Flat fills with optional woodblock misregistration */}
        <g transform={`translate(${dx}, ${dy})`}>
          <rect x={96} y={198} width={158} height={92} rx={42} fill={theme.palette.secondary} opacity={0.22} />
          <circle cx={175} cy={132} r={65} fill={theme.palette.skinTone} />
          {/* Rosy fever cheeks */}
          <ellipse cx={136} cy={148} rx={15} ry={10} fill={theme.palette.cheekBlush} opacity={0.78} />
          <ellipse cx={214} cy={148} rx={15} ry={10} fill={theme.palette.cheekBlush} opacity={0.78} />
          {/* Cooling pad */}
          <rect x={138} y={82} width={74} height={24} rx={6} fill={theme.palette.iceBlue} />
        </g>

        {/* Hand-drawn outlines */}
        <AnimatedSketchPath
          stroke={strokes.body}
          color={theme.palette.ink}
          strokeWidth={theme.stroke.width}
          startFrame={startFrame}
          endFrame={startFrame + 14}
          doublePassChalk={theme.stroke.doublePassChalk}
        />
        <AnimatedSketchPath
          stroke={strokes.head}
          color={theme.palette.ink}
          strokeWidth={theme.stroke.width}
          startFrame={startFrame + 2}
          endFrame={startFrame + 18}
          doublePassChalk={theme.stroke.doublePassChalk}
        />
        <AnimatedSketchPath
          stroke={strokes.pad}
          color={theme.palette.secondary}
          strokeWidth={theme.stroke.thinWidth}
          startFrame={startFrame + 8}
          endFrame={startFrame + 18}
        />
        <AnimatedSketchPath
          stroke={strokes.eyeL}
          color={theme.palette.ink}
          strokeWidth={theme.stroke.thinWidth}
          startFrame={startFrame + 10}
          endFrame={startFrame + 16}
        />
        <AnimatedSketchPath
          stroke={strokes.eyeR}
          color={theme.palette.ink}
          strokeWidth={theme.stroke.thinWidth}
          startFrame={startFrame + 10}
          endFrame={startFrame + 16}
        />
        <AnimatedSketchPath
          stroke={strokes.mouth}
          color={theme.palette.accent}
          strokeWidth={theme.stroke.thinWidth}
          startFrame={startFrame + 12}
          endFrame={startFrame + 18}
        />
      </g>

      {/* Rising fever heat waves */}
      <g opacity={feverAlpha}>
        <AnimatedSketchPath
          stroke={strokes.heatL}
          color={theme.palette.accent}
          strokeWidth={3.6}
          startFrame={startFrame + 10}
          endFrame={startFrame + 22}
        />
        <AnimatedSketchPath
          stroke={strokes.heatC}
          color={theme.palette.accent}
          strokeWidth={3.6}
          startFrame={startFrame + 12}
          endFrame={startFrame + 24}
        />
        <AnimatedSketchPath
          stroke={strokes.heatR}
          color={theme.palette.accent}
          strokeWidth={3.6}
          startFrame={startFrame + 14}
          endFrame={startFrame + 26}
        />
      </g>

      {/* Small floating temperature tag */}
      <g transform="translate(248, 178)">
        <rect
          x={0}
          y={0}
          width={92}
          height={42}
          rx={10}
          fill={theme.palette.accentSoft}
          stroke={theme.palette.accent}
          strokeWidth={2.5}
        />
        <text
          x={46}
          y={28}
          textAnchor="middle"
          fill={theme.palette.accent}
          fontFamily={fontFamily}
          fontSize={21}
          fontWeight={700}
        >
          {temperature}
        </text>
      </g>
    </svg>
  );
};

/**
 * 3) Hospital building + kind doctor with stethoscope scene.
 */
export const HospitalDoctorIllustration: React.FC<SceneIllustrationProps> = ({
  theme,
  startFrame,
  fontFamily,
  hospitalLabel = 'びょういん',
}) => {
  const frame = useCurrentFrame();
  const boilPhase = theme.stroke.boilOnTwos ? Math.floor(frame / 2) % 3 : 0;

  const strokes = useMemo(() => {
    const building = sketchRoundedRect(24, 72, 168, 212, 8, {
      seed: 301,
      jitter: theme.stroke.jitter,
      boilPhase,
    });
    const door = sketchRoundedRect(82, 214, 52, 70, 4, {
      seed: 302,
      jitter: theme.stroke.jitter * 0.7,
    });
    const signBox = sketchRoundedRect(44, 24, 128, 42, 8, {
      seed: 303,
      jitter: theme.stroke.jitter * 0.7,
    });
    const docHead = sketchCircle(278, 124, 48, {
      seed: 304,
      jitter: theme.stroke.jitter,
      boilPhase,
    });
    const docCoat = sketchRoundedRect(216, 176, 124, 108, 30, {
      seed: 305,
      jitter: theme.stroke.jitter,
      boilPhase,
    });
    const steth = sketchWave(248, 182, 308, 182, 26, 0.5, {
      seed: 306,
      jitter: 0.4,
    });
    const crossV = sketchLine(108, 108, 108, 164, { seed: 307, overshoot: 1 });
    const crossH = sketchLine(80, 136, 136, 136, { seed: 308, overshoot: 1 });
    return { building, door, signBox, docHead, docCoat, steth, crossV, crossH };
  }, [theme.stroke.jitter, boilPhase]);

  const dx = theme.stroke.misregisterOffset.dx;
  const dy = theme.stroke.misregisterOffset.dy;
  const docEnter = interpolate(frame, [startFrame + 6, startFrame + 18], [16, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <svg width={370} height={310} viewBox="0 0 370 310" style={{ overflow: 'visible' }}>
      {/* Hospital building */}
      <g transform={`translate(${dx}, ${dy})`}>
        <rect x={24} y={72} width={168} height={212} rx={8} fill={theme.palette.cardBg} />
        <rect x={44} y={24} width={128} height={42} rx={8} fill={theme.palette.accentSoft} />
        <rect x={82} y={214} width={52} height={70} rx={4} fill={theme.palette.iceBlue} opacity={0.7} />
        {/* Windows */}
        <rect x={46} y={176} width={28} height={28} rx={4} fill={theme.palette.iceBlue} opacity={0.7} />
        <rect x={142} y={176} width={28} height={28} rx={4} fill={theme.palette.iceBlue} opacity={0.7} />
      </g>

      <AnimatedSketchPath
        stroke={strokes.building}
        color={theme.palette.ink}
        strokeWidth={theme.stroke.width}
        startFrame={startFrame}
        endFrame={startFrame + 16}
        doublePassChalk={theme.stroke.doublePassChalk}
      />
      <AnimatedSketchPath
        stroke={strokes.door}
        color={theme.palette.secondary}
        strokeWidth={theme.stroke.thinWidth}
        startFrame={startFrame + 6}
        endFrame={startFrame + 16}
      />
      <AnimatedSketchPath
        stroke={strokes.signBox}
        color={theme.palette.accent}
        strokeWidth={theme.stroke.thinWidth}
        startFrame={startFrame + 4}
        endFrame={startFrame + 14}
      />
      <AnimatedSketchPath
        stroke={strokes.crossV}
        color={theme.palette.accent}
        strokeWidth={8}
        startFrame={startFrame + 8}
        endFrame={startFrame + 14}
      />
      <AnimatedSketchPath
        stroke={strokes.crossH}
        color={theme.palette.accent}
        strokeWidth={8}
        startFrame={startFrame + 10}
        endFrame={startFrame + 16}
      />

      {/* びょういん label on hospital sign */}
      <text
        x={108}
        y={52}
        textAnchor="middle"
        fill={theme.palette.accent}
        fontFamily={fontFamily}
        fontSize={21}
        fontWeight={700}
      >
        {hospitalLabel}
      </text>

      {/* Doctor figure */}
      <g transform={`translate(0, ${docEnter})`}>
        <g transform={`translate(${dx}, ${dy})`}>
          <rect
            x={216}
            y={176}
            width={124}
            height={108}
            rx={30}
            fill={theme.id === 'chalkboard' ? 'rgba(243, 241, 232, 0.16)' : theme.palette.cardBg}
          />
          <circle cx={278} cy={124} r={47} fill={theme.palette.skinTone} />
          {/* Doctor hair / mirror cap */}
          <path
            d="M 234 114 Q 278 68 322 114"
            fill="#2B2F36"
            opacity={0.92}
          />
          <circle cx={278} cy={88} r={12} fill={theme.palette.iceBlue} stroke={theme.palette.secondary} strokeWidth={3} />
          {/* Kind eyes & smile */}
          <circle cx={262} cy={126} r={4} fill="#23262C" />
          <circle cx={294} cy={126} r={4} fill="#23262C" />
          <path
            d="M 266 144 Q 278 154 290 144"
            fill="none"
            stroke="#23262C"
            strokeWidth={3}
            strokeLinecap="round"
          />
        </g>

        <AnimatedSketchPath
          stroke={strokes.docCoat}
          color={theme.palette.ink}
          strokeWidth={theme.stroke.width}
          startFrame={startFrame + 6}
          endFrame={startFrame + 18}
          doublePassChalk={theme.stroke.doublePassChalk}
        />
        <AnimatedSketchPath
          stroke={strokes.docHead}
          color={theme.palette.ink}
          strokeWidth={theme.stroke.width}
          startFrame={startFrame + 8}
          endFrame={startFrame + 20}
          doublePassChalk={theme.stroke.doublePassChalk}
        />
        <AnimatedSketchPath
          stroke={strokes.steth}
          color={theme.palette.secondary}
          strokeWidth={4}
          startFrame={startFrame + 14}
          endFrame={startFrame + 24}
        />
      </g>
    </svg>
  );
};
