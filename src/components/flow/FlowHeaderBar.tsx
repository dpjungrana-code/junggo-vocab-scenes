import React from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';
import type { ThemeSpec } from '../../themes/types';
import type { EpisodeBranding } from '../../types/episode';
import { FuriganaText } from '../FuriganaText';
import { BRAND, ChannelWordmark, NinjaAvatar } from '../branding/JungGoLogo';

/** Header occupies y = 26..110 on the logical stage; lesson content starts at y ≥ 150. */
export const FLOW_HEADER_TOP = 26;
export const FLOW_HEADER_HEIGHT = 84;

type FlowHeaderBarProps = {
  branding: EpisodeBranding;
  theme: ThemeSpec;
  bodyFont: string;
  displayFont: string;
  /** Absolute frame of this Sequence's start, to convert local frames. */
  from: number;
  /** Absolute start frame of each word scene, in order. */
  wordStarts: number[];
};

/** Minimal persistent top bar: logo + channel (left), topic + "n / 12" progress (right). */
export const FlowHeaderBar: React.FC<FlowHeaderBarProps> = ({
  branding,
  theme,
  bodyFont,
  displayFont,
  from,
  wordStarts,
}) => {
  const frame = useCurrentFrame();
  const abs = frame + from;
  const total = wordStarts.length;
  // Words whose scene has started; the last of them is the current word.
  const reached = wordStarts.filter((s) => s <= abs).length;

  return (
    <div
      style={{
        position: 'absolute',
        top: FLOW_HEADER_TOP,
        left: 44,
        right: 44,
        height: FLOW_HEADER_HEIGHT,
        boxSizing: 'border-box',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 30px 0 14px',
        backgroundColor: 'rgba(255, 255, 255, 0.92)',
        border: `1.5px solid ${theme.palette.frameBorder}`,
        borderRadius: 22,
        boxShadow: '0 6px 18px rgba(35, 38, 44, 0.05)',
        zIndex: 40,
        opacity: interpolate(frame, [0, 10], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        }),
        translate: interpolate(frame, [0, 12], ['0px -16px', '0px 0px'], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.bezier(0.16, 1, 0.3, 1),
        }),
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <NinjaAvatar logo={branding.logo} size={56} ringWidth={2.5} />
        <ChannelWordmark
          channelName={branding.channelName}
          channelTagline={branding.channelTagline}
          fontFamily={bodyFont}
          fontSize={29}
        />
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12 }}>
          <FuriganaText
            text={branding.topicJpRuby}
            theme={theme}
            fontSize={27}
            rubySize={13}
            fontFamily={displayFont}
            color={BRAND.ink}
            rubyColor={BRAND.green}
          />
          <span
            style={{
              fontFamily: bodyFont,
              fontSize: 23,
              fontWeight: 700,
              color: BRAND.greenDeep,
              lineHeight: 1.45,
              whiteSpace: 'nowrap',
            }}
          >
            • {branding.topicEn}
          </span>
        </div>

        {/* Subtle progress: segmented bar + "n / 12" */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            paddingLeft: 26,
            borderLeft: `1.5px solid ${theme.palette.frameBorder}`,
          }}
        >
          <div style={{ display: 'flex', gap: 4 }}>
            {wordStarts.map((_, i) => (
              <div
                key={i}
                style={{
                  width: 12,
                  height: 6,
                  borderRadius: 3,
                  backgroundColor:
                    i < reached - 1 ? BRAND.green : i === reached - 1 ? theme.palette.accent : '#DCD8CC',
                }}
              />
            ))}
          </div>
          <span
            style={{
              fontFamily: bodyFont,
              fontSize: 22,
              fontWeight: 700,
              color: theme.palette.inkMuted,
              fontVariantNumeric: 'tabular-nums',
              whiteSpace: 'nowrap',
              minWidth: 70,
              textAlign: 'right',
            }}
          >
            {Math.max(1, reached)} / {total}
          </span>
        </div>
      </div>
    </div>
  );
};
