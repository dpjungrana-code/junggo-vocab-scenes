import React from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';
import type { ThemeSpec } from '../../themes/types';
import type { EpisodeBranding } from '../../types/episode';
import { FuriganaText } from '../FuriganaText';
import { BRAND, ChannelWordmark, NinjaAvatar } from './JungGoLogo';

/** Header occupies y = HEADER_TOP .. HEADER_TOP + HEADER_HEIGHT. Lesson content must start below it. */
export const HEADER_TOP = 26;
export const HEADER_HEIGHT = 84;
export const HEADER_BOTTOM = HEADER_TOP + HEADER_HEIGHT;

interface BrandHeaderBarProps {
  branding: EpisodeBranding;
  theme: ThemeSpec;
  bodyFont: string;
  displayFont: string;
}

/** Persistent top bar: ninja icon + channel name (left), today's lesson title (right). */
export const BrandHeaderBar: React.FC<BrandHeaderBarProps> = ({
  branding,
  theme,
  bodyFont,
  displayFont,
}) => {
  const frame = useCurrentFrame();

  return (
    <div
      style={{
        position: 'absolute',
        top: HEADER_TOP,
        left: 40,
        right: theme.id === 'ukiyoe' ? 150 : 40,
        height: HEADER_HEIGHT,
        boxSizing: 'border-box',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 26px 0 16px',
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        border: `2px solid ${theme.palette.frameBorder}`,
        borderRadius: theme.id === 'ukiyoe' ? 4 : 22,
        boxShadow: '0 8px 22px rgba(35, 38, 44, 0.08)',
        zIndex: 40,
        opacity: interpolate(frame, [0, 10], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        }),
        translate: interpolate(frame, [0, 12], ['0px -18px', '0px 0px'], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.bezier(0.16, 1, 0.3, 1),
        }),
      }}
    >
      {/* Left: ninja icon + channel name */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
        <NinjaAvatar logo={branding.logo} size={60} />
        <ChannelWordmark
          channelName={branding.channelName}
          channelTagline={branding.channelTagline}
          fontFamily={bodyFont}
          fontSize={31}
        />
      </div>

      {/* Right: today's lesson title badge */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-end',
            gap: 14,
            padding: '2px 20px 6px',
            borderRadius: theme.id === 'ukiyoe' ? 4 : 16,
            backgroundColor: BRAND.greenSoft,
            border: `2px solid rgba(47, 122, 80, 0.35)`,
          }}
        >
          <FuriganaText
            text={branding.topicJpRuby}
            theme={theme}
            fontSize={29}
            rubySize={15}
            fontFamily={displayFont}
            color={BRAND.ink}
            rubyColor={BRAND.green}
          />
          <span
            style={{
              fontFamily: bodyFont,
              fontSize: 24,
              fontWeight: 700,
              color: BRAND.greenDeep,
              lineHeight: 1.45,
              whiteSpace: 'nowrap',
            }}
          >
            • {branding.topicEn}
          </span>
        </div>
      </div>
    </div>
  );
};
