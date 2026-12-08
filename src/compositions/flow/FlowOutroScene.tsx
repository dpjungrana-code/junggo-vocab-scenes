import React from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { FuriganaText, stripRuby } from '../../components/FuriganaText';
import { BRAND, LogoCard } from '../../components/branding/JungGoLogo';
import { FlowSubtitle } from '../../components/flow/FlowSubtitle';
import { fadeUp } from '../../components/flow/motion';
import type { FlowPlan } from '../../engine/flowPlan';
import type { ThemeSpec } from '../../themes/types';
import type { FlowEpisode, FlowTimelineSegment } from '../../types/flow';
import { CtaPill, ICON_CHAT, ICON_PLAY, ICON_THUMB } from '../scenes/BrandOutroScene';

type FlowOutroSceneProps = {
  episode: FlowEpisode;
  plan: FlowPlan;
  theme: ThemeSpec;
  bodyFont: string;
  displayFont: string;
};

const byKey = (lines: FlowTimelineSegment[], key: string): FlowTimelineSegment => {
  const l = lines.find((x) => x.key === key);
  if (!l) throw new Error(`Outro line "${key}" missing from timeline`);
  return l;
};

/** Engagement outro: thanks, Subscribe / Like / Comment, then the Part 2 teaser. */
export const FlowOutroScene: React.FC<FlowOutroSceneProps> = ({
  episode,
  plan,
  theme,
  bodyFont,
  displayFont,
}) => {
  const frame = useCurrentFrame();
  const { from, lines } = plan.outro;
  const abs = frame + from;
  const b = episode.branding;

  const thanks = byKey(lines, 'thanks');
  const cta = byKey(lines, 'cta');
  const teaser = byKey(lines, 'teaser');

  // Word positions inside 「よかったら、 チャンネル登録と 高評価、 コメントも よろしく お願いします！」
  const ctaLen = cta.endFrame - cta.startFrame;
  const subscribeAt = cta.startFrame + Math.round(ctaLen * 0.2);
  const likeAt = cta.startFrame + Math.round(ctaLen * 0.42);
  const commentAt = cta.startFrame + Math.round(ctaLen * 0.56);
  const swapAt = teaser.startFrame - 6;
  const teaserLen = stripRuby(episode.teaser.jpRuby).length;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        opacity: interpolate(abs, [from, from + 10], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        }),
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: 110,
          left: 0,
          right: 0,
          height: 730,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 84,
        }}
      >
        <div
          style={{
            scale: interpolate(abs, [from, from + 22], [0.8, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
              easing: Easing.spring({ damping: 14 }),
              output: 'perceptual-scale',
            }),
          }}
        >
          <LogoCard logo={b.logo} size={400} />
        </div>

        <div style={{ width: 980, display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
          <div style={fadeUp(abs, thanks.startFrame - 6)}>
            <div
              style={{
                fontFamily: displayFont,
                fontSize: 76,
                fontWeight: 700,
                color: theme.palette.ink,
                lineHeight: 1.15,
              }}
            >
              おつかれさまでした！
            </div>
            <div
              style={{
                marginTop: 6,
                fontFamily: bodyFont,
                fontSize: 30,
                fontWeight: 600,
                color: theme.palette.inkMuted,
              }}
            >
              Thanks for watching!
            </div>
          </div>

          <div style={{ display: 'flex', gap: 22, marginTop: 34 }}>
            <CtaPill label="Subscribe" labelJp="チャンネル登録" icon={ICON_PLAY} color={BRAND.red} popFrame={subscribeAt - from} fontFamily={bodyFont} />
            <CtaPill label="Like" labelJp="高評価" icon={ICON_THUMB} color={BRAND.blue} popFrame={likeAt - from} fontFamily={bodyFont} />
            <CtaPill label="Comment" labelJp="コメント" icon={ICON_CHAT} color={BRAND.green} popFrame={commentAt - from} fontFamily={bodyFont} />
          </div>

          {/* One slot: comment prompt, then the Part 2 teaser replaces it */}
          <div style={{ marginTop: 30, display: 'grid', width: 980 }}>
            <div
              style={{
                gridArea: '1 / 1',
                alignSelf: 'start',
                justifySelf: 'start',
                padding: '16px 28px',
                borderRadius: 18,
                backgroundColor: 'rgba(255, 255, 255, 0.95)',
                border: `2.5px dashed ${BRAND.green}`,
                fontFamily: bodyFont,
                fontSize: b.commentPrompt.length > 44 ? 27 : 32,
                fontWeight: 700,
                color: theme.palette.ink,
                whiteSpace: 'nowrap',
                ...fadeUp(abs, commentAt + 12),
                opacity: Math.min(
                  Number(fadeUp(abs, commentAt + 12).opacity),
                  interpolate(abs, [swapAt - 8, swapAt], [1, 0], {
                    extrapolateLeft: 'clamp',
                    extrapolateRight: 'clamp',
                  }),
                ),
              }}
            >
              {b.commentPrompt}
            </div>

            <div
              style={{
                gridArea: '1 / 1',
                justifySelf: 'start',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-start',
                gap: 6,
                padding: '18px 30px 20px',
                borderRadius: 22,
                backgroundColor: BRAND.greenSoft,
                border: `2.5px solid rgba(47, 122, 80, 0.4)`,
                ...fadeUp(abs, swapAt, 14),
              }}
            >
              <span
                style={{
                  padding: '4px 14px',
                  borderRadius: 999,
                  backgroundColor: BRAND.green,
                  color: '#FFFFFF',
                  fontFamily: bodyFont,
                  fontSize: 20,
                  fontWeight: 700,
                  letterSpacing: '0.08em',
                }}
              >
                {episode.teaser.badgeText ?? `NEXT · ${episode.teaser.label}`}
              </span>
              <FuriganaText
                text={episode.teaser.jpRuby}
                theme={theme}
                fontSize={teaserLen > 14 ? 42 : 50}
                rubySize={teaserLen > 14 ? 16 : 19}
                fontFamily={displayFont}
              />
              <span style={{ fontFamily: bodyFont, fontSize: 28, fontWeight: 700, color: BRAND.greenDeep }}>
                {episode.teaser.en}
              </span>
            </div>
          </div>

          <div
            style={{
              marginTop: 26,
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              fontFamily: bodyFont,
              fontSize: 30,
              fontWeight: 700,
              color: BRAND.greenDeep,
              ...fadeUp(abs, commentAt + 18),
            }}
          >
            <svg width={32} height={32} viewBox="0 0 34 34" fill="none">
              <circle cx={17} cy={17} r={14} stroke={BRAND.green} strokeWidth={3} />
              <ellipse cx={17} cy={17} rx={6.5} ry={14} stroke={BRAND.green} strokeWidth={2.5} />
              <path d="M3.5 12.5h27M3.5 21.5h27" stroke={BRAND.green} strokeWidth={2.5} />
            </svg>
            {b.website}
          </div>
        </div>
      </div>

      <FlowSubtitle lines={lines} theme={theme} fontFamily={bodyFont} from={from} />
    </div>
  );
};
