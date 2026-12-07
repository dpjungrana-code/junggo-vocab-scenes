import React from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { FuriganaText } from '../../components/FuriganaText';
import { UnderlineFlourish } from '../../components/SketchPrimitives';
import { BRAND, ChannelWordmark, LogoCard } from '../../components/branding/JungGoLogo';
import { FlowStepStrip } from '../../components/flow/FlowStepStrip';
import { FlowSubtitle } from '../../components/flow/FlowSubtitle';
import { fadeUp } from '../../components/flow/motion';
import type { FlowPlan } from '../../engine/flowPlan';
import type { ThemeSpec } from '../../themes/types';
import type { FlowEpisode } from '../../types/flow';

type FlowIntroSceneProps = {
  episode: FlowEpisode;
  plan: FlowPlan;
  theme: ThemeSpec;
  bodyFont: string;
  displayFont: string;
};

/** Branded opening: logo, channel, today's topic, then the 4-step hospital flow preview. */
export const FlowIntroScene: React.FC<FlowIntroSceneProps> = ({
  episode,
  plan,
  theme,
  bodyFont,
  displayFont,
}) => {
  const frame = useCurrentFrame(); // intro starts at frame 0, so local = absolute
  const { lines, durationInFrames } = plan.intro;
  const b = episode.branding;
  const topicIn = (lines[1]?.startFrame ?? 30) - 4;
  const flowIn = (lines[2]?.startFrame ?? 120) - 4;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        opacity: interpolate(frame, [durationInFrames - 10, durationInFrames], [1, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        }),
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: 70,
          left: 0,
          right: 0,
          height: 720,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 96,
        }}
      >
        <div
          style={{
            opacity: interpolate(frame, [0, 8], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            }),
            scale: interpolate(frame, [0, 24], [0.74, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
              easing: Easing.spring({ damping: 14 }),
              output: 'perceptual-scale',
            }),
          }}
        >
          <LogoCard logo={b.logo} size={440} />
        </div>

        <div style={{ width: 900, display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
          <div style={fadeUp(frame, 6)}>
            <ChannelWordmark
              channelName={b.channelName}
              channelTagline={b.channelTagline}
              fontFamily={bodyFont}
              fontSize={58}
            />
          </div>
          <div style={{ marginTop: 8 }}>
            <UnderlineFlourish width={540} theme={theme} startFrame={16} color={BRAND.green} seed={611} />
          </div>

          <div
            style={{
              marginTop: 40,
              fontFamily: bodyFont,
              fontSize: 25,
              fontWeight: 700,
              letterSpacing: '0.08em',
              color: BRAND.greenDeep,
              ...fadeUp(frame, topicIn - 6),
            }}
          >
            きょうのテーマ · Today&apos;s Topic
          </div>
          <div style={{ marginTop: 6, ...fadeUp(frame, topicIn) }}>
            <FuriganaText
              text={b.topicJpRuby}
              theme={theme}
              fontSize={88}
              rubySize={29}
              fontFamily={displayFont}
            />
          </div>
          <div
            style={{
              marginTop: 4,
              fontFamily: bodyFont,
              fontSize: 50,
              fontWeight: 700,
              color: theme.palette.accent,
              ...fadeUp(frame, topicIn + 8),
            }}
          >
            {b.topicEn}
          </div>
        </div>
      </div>

      {/* Flow preview appears with 「受付から 退院まで…」 */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 770,
          display: 'flex',
          justifyContent: 'center',
          ...fadeUp(frame, flowIn, 14),
        }}
      >
        <div style={{ scale: '0.82', transformOrigin: 'top center' }}>
          <FlowStepStrip
            chapters={episode.chapters}
            current={-1}
            theme={theme}
            bodyFont={bodyFont}
            displayFont={displayFont}
            nodeSize={40}
          />
        </div>
      </div>

      <FlowSubtitle lines={lines} theme={theme} fontFamily={bodyFont} from={0} />
    </div>
  );
};
