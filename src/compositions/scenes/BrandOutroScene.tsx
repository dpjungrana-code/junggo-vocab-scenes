import React from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { SubtitlePlate } from '../../components/SubtitlePlate';
import { ThemeBackdrop } from '../../components/ThemeBackdrop';
import { BRAND, LogoCard } from '../../components/branding/JungGoLogo';
import { activeSegmentAt, findSegment } from '../../engine/timeline';
import { getThemeFontFamily } from '../../themes';
import type { ThemeSpec } from '../../themes/types';
import type { EpisodeBranding, EpisodeTimeline } from '../../types/episode';

interface BrandOutroSceneProps {
  branding: EpisodeBranding;
  theme: ThemeSpec;
  /** Scene-local timeline holding the closing_* segments. */
  timeline: EpisodeTimeline;
}

// Material Design icon paths (Apache 2.0), 24x24 viewBox
export const ICON_PLAY = 'M8 5v14l11-7z';
export const ICON_THUMB =
  'M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z';
export const ICON_CHAT =
  'M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z';

interface CtaPillProps {
  label: string;
  labelJp: string;
  icon: string;
  color: string;
  popFrame: number;
  fontFamily: string;
}

export const CtaPill: React.FC<CtaPillProps> = ({
  label,
  labelJp,
  icon,
  color,
  popFrame,
  fontFamily,
}) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 14,
        height: 82,
        padding: '0 30px 0 14px',
        borderRadius: 999,
        backgroundColor: color,
        color: '#FFFFFF',
        boxShadow: `0 10px 24px ${color}55`,
        opacity: interpolate(frame, [popFrame - 2, popFrame + 4], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        }),
        // Pop in when the voiceover says the word, then a short emphasis bump
        scale: interpolate(
          frame,
          [popFrame - 2, popFrame + 10, popFrame + 18, popFrame + 26],
          [0.4, 1.08, 1.08, 1],
          {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
            easing: Easing.bezier(0.34, 1.4, 0.64, 1),
            output: 'perceptual-scale',
          },
        ),
      }}
    >
      <div
        style={{
          width: 56,
          height: 56,
          borderRadius: '50%',
          backgroundColor: '#FFFFFF',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <svg width={32} height={32} viewBox="0 0 24 24">
          <path d={icon} fill={color} />
        </svg>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', fontFamily, lineHeight: 1.1 }}>
        <span style={{ fontSize: 31, fontWeight: 700, whiteSpace: 'nowrap' }}>{label}</span>
        <span style={{ fontSize: 18, fontWeight: 700, opacity: 0.9, whiteSpace: 'nowrap' }}>
          {labelJp}
        </span>
      </div>
    </div>
  );
};

const fadeUp = (frame: number, start: number) => ({
  opacity: interpolate(frame, [start, start + 10], [0, 1], {
    extrapolateLeft: 'clamp' as const,
    extrapolateRight: 'clamp' as const,
  }),
  translate: interpolate(frame, [start, start + 14], ['0px 20px', '0px 0px'], {
    extrapolateLeft: 'clamp' as const,
    extrapolateRight: 'clamp' as const,
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  }),
});

/** Closing engagement card: logo, thanks, Subscribe / Like / Comment CTAs, comment prompt, website. */
export const BrandOutroScene: React.FC<BrandOutroSceneProps> = ({
  branding,
  theme,
  timeline,
}) => {
  const frame = useCurrentFrame();
  const displayFont = getThemeFontFamily(theme, 'display');
  const bodyFont = getThemeFontFamily(theme, 'body');

  const segThanks = findSegment(timeline.segments, 'closing_thanks');
  const segCta = findSegment(timeline.segments, 'closing_cta');
  const segBye = findSegment(timeline.segments, 'closing_bye');

  // Approximate word positions inside
  // 「よかったら、チャンネル登録と高評価、コメントもよろしくお願いします！」
  const ctaLen = segCta.endFrame - segCta.startFrame;
  const subscribeAt = segCta.startFrame + Math.round(ctaLen * 0.17);
  const likeAt = segCta.startFrame + Math.round(ctaLen * 0.4);
  const commentAt = segCta.startFrame + Math.round(ctaLen * 0.54);

  return (
    <div
      style={{
        position: 'relative',
        width: 1920,
        height: 1080,
        overflow: 'hidden',
        backgroundColor: theme.palette.bgPrimary,
      }}
    >
      <ThemeBackdrop theme={theme} titleJp="やさしい日本語" />

      {/* Closing card content (y ≈ 120..830) */}
      <div
        style={{
          position: 'absolute',
          top: 120,
          left: 0,
          right: 0,
          height: 710,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 84,
          zIndex: 10,
          opacity: interpolate(frame, [0, 9], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        }}
      >
        <div
          style={{
            scale: interpolate(frame, [0, 20], [0.8, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
              easing: Easing.spring({ damping: 14 }),
              output: 'perceptual-scale',
            }),
          }}
        >
          <LogoCard logo={branding.logo} size={420} />
        </div>

        <div
          style={{
            width: 960,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-start',
            gap: 22,
          }}
        >
          <div style={fadeUp(frame, segThanks.startFrame - 6)}>
            <div
              style={{
                fontFamily: displayFont,
                fontSize: 80,
                fontWeight: 700,
                color: theme.palette.ink,
                lineHeight: 1.15,
              }}
            >
              おつかれさまでした！
            </div>
            <div
              style={{
                fontFamily: bodyFont,
                fontSize: 32,
                fontWeight: 600,
                color: theme.palette.inkMuted,
                marginTop: 6,
              }}
            >
              Thanks for watching! See you in the next video.
            </div>
          </div>

          <div style={{ display: 'flex', gap: 22, marginTop: 10 }}>
            <CtaPill
              label="Subscribe"
              labelJp="チャンネル登録"
              icon={ICON_PLAY}
              color={BRAND.red}
              popFrame={subscribeAt}
              fontFamily={bodyFont}
            />
            <CtaPill
              label="Like"
              labelJp="高評価"
              icon={ICON_THUMB}
              color={BRAND.blue}
              popFrame={likeAt}
              fontFamily={bodyFont}
            />
            <CtaPill
              label="Comment"
              labelJp="コメント"
              icon={ICON_CHAT}
              color={BRAND.green}
              popFrame={commentAt}
              fontFamily={bodyFont}
            />
          </div>

          <div
            style={{
              marginTop: 8,
              padding: '16px 28px',
              borderRadius: 18,
              backgroundColor: 'rgba(255, 255, 255, 0.95)',
              border: `2.5px dashed ${BRAND.green}`,
              fontFamily: bodyFont,
              fontSize: 33,
              fontWeight: 700,
              color: theme.palette.ink,
              whiteSpace: 'nowrap',
              ...fadeUp(frame, commentAt + 12),
            }}
          >
            {branding.commentPrompt}
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              fontFamily: bodyFont,
              fontSize: 32,
              fontWeight: 700,
              color: BRAND.greenDeep,
              ...fadeUp(frame, segBye.startFrame - 4),
            }}
          >
            <svg width={34} height={34} viewBox="0 0 34 34" fill="none">
              <circle cx={17} cy={17} r={14} stroke={BRAND.green} strokeWidth={3} />
              <ellipse cx={17} cy={17} rx={6.5} ry={14} stroke={BRAND.green} strokeWidth={2.5} />
              <path d="M3.5 12.5h27M3.5 21.5h27" stroke={BRAND.green} strokeWidth={2.5} />
            </svg>
            {branding.website}
          </div>
        </div>
      </div>

      <SubtitlePlate
        activeSegment={activeSegmentAt(timeline.segments, frame)}
        theme={theme}
        fontFamily={bodyFont}
      />
    </div>
  );
};
