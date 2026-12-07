import React from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { FuriganaText } from '../../components/FuriganaText';
import { UnderlineFlourish } from '../../components/SketchPrimitives';
import { SubtitlePlate } from '../../components/SubtitlePlate';
import { ThemeBackdrop } from '../../components/ThemeBackdrop';
import { BRAND, ChannelWordmark, LogoCard } from '../../components/branding/JungGoLogo';
import { activeSegmentAt, findSegment } from '../../engine/timeline';
import { getThemeFontFamily } from '../../themes';
import type { ThemeSpec } from '../../themes/types';
import type { EpisodeBranding, EpisodeTimeline } from '../../types/episode';

interface BrandIntroSceneProps {
  branding: EpisodeBranding;
  theme: ThemeSpec;
  /** Scene-local timeline holding the opening_* segments. */
  timeline: EpisodeTimeline;
}

const fadeUp = (frame: number, start: number) => ({
  opacity: interpolate(frame, [start, start + 10], [0, 1], {
    extrapolateLeft: 'clamp' as const,
    extrapolateRight: 'clamp' as const,
  }),
  translate: interpolate(frame, [start, start + 14], ['0px 22px', '0px 0px'], {
    extrapolateLeft: 'clamp' as const,
    extrapolateRight: 'clamp' as const,
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  }),
});

/** Opening title card: JungGo logo, channel name and today's topic (with furigana). */
export const BrandIntroScene: React.FC<BrandIntroSceneProps> = ({
  branding,
  theme,
  timeline,
}) => {
  const frame = useCurrentFrame();
  const displayFont = getThemeFontFamily(theme, 'display');
  const bodyFont = getThemeFontFamily(theme, 'body');

  const segTopic = findSegment(timeline.segments, 'opening_topic');
  const topicIn = segTopic.startFrame - 4;
  const sceneEnd = timeline.totalFrames;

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

      {/* Title card content (y ≈ 150..810), fades out into the lesson */}
      <div
        style={{
          position: 'absolute',
          top: 150,
          left: 0,
          right: 0,
          height: 660,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 92,
          zIndex: 10,
          opacity: interpolate(frame, [sceneEnd - 9, sceneEnd - 1], [1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        }}
      >
        <div
          style={{
            opacity: interpolate(frame, [0, 8], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            }),
            scale: interpolate(frame, [0, 22], [0.72, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
              easing: Easing.spring({ damping: 14 }),
              output: 'perceptual-scale',
            }),
          }}
        >
          <LogoCard logo={branding.logo} size={470} />
        </div>

        <div
          style={{
            width: 900,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-start',
            gap: 18,
          }}
        >
          <div style={{ display: 'flex', gap: 14, ...fadeUp(frame, 10) }}>
            <span
              style={{
                padding: '5px 18px',
                borderRadius: 999,
                border: `2px dashed ${theme.palette.inkMuted}`,
                color: theme.palette.inkMuted,
                fontFamily: bodyFont,
                fontSize: 22,
                fontWeight: 600,
              }}
            >
              やさしい日本語 · Easy Japanese
            </span>
          </div>

          <div style={fadeUp(frame, 4)}>
            <ChannelWordmark
              channelName={branding.channelName}
              channelTagline={branding.channelTagline}
              fontFamily={bodyFont}
              fontSize={60}
            />
          </div>

          <UnderlineFlourish
            width={560}
            theme={theme}
            startFrame={14}
            color={BRAND.green}
            seed={611}
          />

          <div
            style={{
              marginTop: 18,
              fontFamily: bodyFont,
              fontSize: 26,
              fontWeight: 700,
              color: BRAND.greenDeep,
              letterSpacing: '0.04em',
              ...fadeUp(frame, topicIn - 6),
            }}
          >
            きょうのテーマ · Today&apos;s Topic
          </div>

          <div style={fadeUp(frame, topicIn)}>
            <FuriganaText
              text={branding.topicJpRuby}
              theme={theme}
              fontSize={92}
              rubySize={30}
              fontFamily={displayFont}
              highlightSubstring="病院[びょういん]"
              highlightProgress={interpolate(
                frame,
                [topicIn + 12, topicIn + 34],
                [0, 1],
                { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
              )}
            />
          </div>

          <div
            style={{
              fontFamily: bodyFont,
              fontSize: 54,
              fontWeight: 700,
              color: theme.palette.accent,
              lineHeight: 1.1,
              ...fadeUp(frame, topicIn + 8),
            }}
          >
            {branding.topicEn}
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
