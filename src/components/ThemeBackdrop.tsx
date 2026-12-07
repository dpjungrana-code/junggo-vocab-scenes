import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import type { ThemeSpec } from '../themes/types';

interface ThemeBackdropProps {
  theme: ThemeSpec;
  titleJp?: string;
}

export const ThemeBackdrop: React.FC<ThemeBackdropProps> = ({
  theme,
  titleJp = 'やさしい日本語',
}) => {
  const frame = useCurrentFrame();

  if (theme.id === 'whiteboard') {
    const sheenX = interpolate(frame, [0, 600], [-360, 1700]);
    return (
      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{ position: 'absolute', inset: 0 }}
      >
        <defs>
          <linearGradient id="wb-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FCFBF8" />
            <stop offset="55%" stopColor="#FAF9F5" />
            <stop offset="100%" stopColor="#F0EEE6" />
          </linearGradient>
          <pattern id="wb-grid" width="80" height="80" patternUnits="userSpaceOnUse">
            <path
              d="M 80 0 L 0 0 0 80"
              fill="none"
              stroke={theme.palette.gridDotOrLine}
              strokeWidth="1.2"
            />
          </pattern>
        </defs>
        <rect width={1920} height={1080} fill="url(#wb-grad)" />
        <rect width={1920} height={1080} fill="url(#wb-grid)" />

        {/* Faint ghost marks from previous whiteboard lessons */}
        <g opacity={0.06} stroke="#2A5CB3" strokeWidth={3} fill="none" strokeLinecap="round">
          <circle cx={210} cy={830} r={48} />
          <path d="M 1620 190 Q 1680 155 1740 195" />
          <path d="M 1690 800 L 1790 800 M 1765 782 L 1790 800 L 1765 818" />
        </g>

        {/* Soft diagonal glossy window sheen */}
        <polygon
          points={`${sheenX},0 ${sheenX + 260},0 ${sheenX - 180},1080 ${sheenX - 440},1080`}
          fill="rgba(255,255,255,0.45)"
        />

        {/* Dry-erase board frame */}
        <rect
          x={14}
          y={14}
          width={1892}
          height={1052}
          rx={16}
          fill="none"
          stroke={theme.palette.frameBorder}
          strokeWidth={4}
        />
      </svg>
    );
  }

  if (theme.id === 'chalkboard') {
    return (
      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{ position: 'absolute', inset: 0 }}
      >
        <defs>
          <radialGradient id="cb-grad" cx="50%" cy="45%" r="72%">
            <stop offset="0%" stopColor="#1E3C31" />
            <stop offset="70%" stopColor="#183027" />
            <stop offset="100%" stopColor="#11221C" />
          </radialGradient>
          <pattern id="cb-grid" width="96" height="96" patternUnits="userSpaceOnUse">
            <path
              d="M 96 0 L 0 0 0 96"
              fill="none"
              stroke={theme.palette.gridDotOrLine}
              strokeWidth="1"
              strokeDasharray="4 6"
            />
          </pattern>
        </defs>
        <rect width={1920} height={1080} fill="url(#cb-grad)" />
        <rect width={1920} height={1080} fill="url(#cb-grid)" />

        {/* Wooden classroom frame */}
        <rect
          x={12}
          y={12}
          width={1896}
          height={1056}
          fill="none"
          stroke="#7D5533"
          strokeWidth={24}
        />
        <rect
          x={24}
          y={24}
          width={1872}
          height={1032}
          fill="none"
          stroke="#593A21"
          strokeWidth={3}
        />
        <rect x={1650} y={1044} width={64} height={9} rx={4} fill="#F3F1E8" />
        <rect x={1730} y={1044} width={52} height={9} rx={4} fill="#F2994A" />
        <rect x={1798} y={1044} width={48} height={9} rx={4} fill="#F2DF8A" />
      </svg>
    );
  }

  if (theme.id === 'sketchnote') {
    return (
      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{ position: 'absolute', inset: 0 }}
      >
        <defs>
          <pattern id="sn-dots" width="26" height="26" patternUnits="userSpaceOnUse">
            <circle cx={13} cy={13} r={1.45} fill={theme.palette.gridDotOrLine} />
          </pattern>
        </defs>
        <rect width={1920} height={1080} fill={theme.palette.bgPrimary} />
        <rect width={1920} height={1080} fill="url(#sn-dots)" />
        <rect x={0} y={0} width={14} height={1080} fill="rgba(255, 205, 40, 0.55)" />
      </svg>
    );
  }

  return (
    <svg
      width={1920}
      height={1080}
      viewBox="0 0 1920 1080"
      style={{ position: 'absolute', inset: 0 }}
    >
      <defs>
        <linearGradient id="uk-paper" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#EFE4CA" />
          <stop offset="65%" stopColor="#EEE2C6" />
          <stop offset="100%" stopColor="#E4D4AF" />
        </linearGradient>
        <linearGradient id="uk-bokashi" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgba(29, 58, 102, 0.22)" />
          <stop offset="55%" stopColor="rgba(141, 176, 198, 0.12)" />
          <stop offset="100%" stopColor="rgba(238, 226, 198, 0)" />
        </linearGradient>
        <pattern id="uk-wave" width="120" height="60" patternUnits="userSpaceOnUse">
          <path
            d="M 0 30 Q 30 6 60 30 T 120 30"
            fill="none"
            stroke="rgba(29, 58, 102, 0.08)"
            strokeWidth="2"
          />
          <path
            d="M 0 50 Q 30 26 60 50 T 120 50"
            fill="none"
            stroke="rgba(29, 58, 102, 0.05)"
            strokeWidth="1.5"
          />
        </pattern>
      </defs>

      <rect width={1920} height={1080} fill="url(#uk-paper)" />
      <rect width={1920} height={1080} fill="url(#uk-wave)" />
      <rect x={44} y={36} width={1832} height={240} fill="url(#uk-bokashi)" />

      {/* Suyari-gasumi mist bands */}
      <g opacity={0.32} fill="#F6EFDC">
        <rect x={90} y={135} width={440} height={24} rx={12} />
        <rect x={1360} y={180} width={480} height={28} rx={14} />
        <rect x={1440} y={220} width={340} height={18} rx={9} />
      </g>

      {/* Double sumi key-line border */}
      <rect
        x={38}
        y={32}
        width={1844}
        height={1016}
        fill="none"
        stroke="#231F1C"
        strokeWidth={6}
      />
      <rect
        x={48}
        y={42}
        width={1824}
        height={996}
        fill="none"
        stroke="#231F1C"
        strokeWidth={2}
      />

      {/* Top-right vertical ukiyo-e title cartouche */}
      <g transform="translate(1786, 62)">
        <rect x={3} y={2} width={56} height={238} fill="#EFC4A8" opacity={0.8} />
        <rect
          x={0}
          y={0}
          width={56}
          height={238}
          fill="#F6EFDC"
          stroke="#231F1C"
          strokeWidth={3}
        />
        <rect
          x={5}
          y={5}
          width={46}
          height={228}
          fill="none"
          stroke="#231F1C"
          strokeWidth={1.3}
        />
        <text
          x={28}
          y={22}
          textAnchor="start"
          fill="#231F1C"
          fontSize={22}
          fontWeight={700}
          style={{ writingMode: 'vertical-rl', letterSpacing: '0.2em' }}
        >
          {titleJp}
        </text>
      </g>
    </svg>
  );
};
