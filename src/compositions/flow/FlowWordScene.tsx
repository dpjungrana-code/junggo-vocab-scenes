import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { FuriganaText, stripRuby } from '../../components/FuriganaText';
import { UnderlineFlourish } from '../../components/SketchPrimitives';
import { BRAND } from '../../components/branding/JungGoLogo';
import { fadeUp, windowOpacity } from '../../components/flow/motion';
import { FlowIllustration } from '../../components/illustrations/FlowIllustrations';
import type { WordPlan } from '../../engine/flowPlan';
import type { ThemeSpec } from '../../themes/types';

const CLAMP = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

// Logical-stage layout (1920×1080). Header ends at y=110; nothing here starts above y=150.
const MARGIN_X = 150;
const STAGE_A_TOP = 178;
const ILLU_LEFT = 1090;
const ILLU_WIDTH = 680;
const STAGE_B_TOP = 160;
const EXAMPLES_TOP = 346;

const MicIcon: React.FC<{ color: string; size?: number }> = ({ color, size = 26 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    {/* Material "mic" (Apache 2.0) */}
    <path
      fill={color}
      d="M12 14c1.66 0 2.99-1.34 2.99-3L15 5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.3-3c0 3-2.54 5.1-5.3 5.1S6.7 14 6.7 11H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c3.28-.48 6-3.3 6-6.72h-1.7z"
    />
  </svg>
);

const CuePill: React.FC<{
  jp: string;
  en: string;
  color: string;
  fontFamily: string;
  style?: React.CSSProperties;
}> = ({ jp, en, color, fontFamily, style }) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 12,
      padding: '10px 24px 10px 14px',
      borderRadius: 999,
      backgroundColor: '#FFFFFF',
      border: `2.5px solid ${color}`,
      boxShadow: '0 8px 20px rgba(35, 38, 44, 0.07)',
      fontFamily,
      whiteSpace: 'nowrap',
      ...style,
    }}
  >
    <div
      style={{
        width: 40,
        height: 40,
        borderRadius: '50%',
        backgroundColor: color,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <MicIcon color="#FFFFFF" />
    </div>
    <span style={{ fontSize: 26, fontWeight: 700, color }}>{jp}</span>
    <span style={{ fontSize: 22, fontWeight: 600, color: '#5A606D' }}>· {en}</span>
  </div>
);

type FlowWordSceneProps = {
  plan: WordPlan;
  chapterTitleEn: string;
  whenLabel?: { jp: string; en: string };
  theme: ThemeSpec;
  bodyFont: string;
  displayFont: string;
};

/**
 * One vocabulary word, staged progressively:
 *   Stage 1 – word + furigana + meaning + illustration (and a "repeat" cue)
 *   Stage 2 – when to use it (Easy Japanese situation + English)
 *   Stage 3 – examples one by one, with speaking-practice pauses
 */
export const FlowWordScene: React.FC<FlowWordSceneProps> = ({
  plan,
  chapterTitleEn,
  whenLabel = { jp: 'いつ つかう？', en: 'When to use it' },
  theme,
  bodyFont,
  displayFont,
}) => {
  const frame = useCurrentFrame();
  const abs = frame + plan.from;
  const sceneEnd = plan.from + plan.durationInFrames;
  const word = plan.word;

  const wordIn = plan.wordLine.startFrame - 4;
  // Sequential (not cross-faded) so the two layouts are never visible on top of each other
  const stageAOpacity = interpolate(abs, [plan.stage3 - 12, plan.stage3 - 2], [1, 0], CLAMP);
  const stageBOpacity = interpolate(abs, [plan.stage3, plan.stage3 + 10], [0, 1], CLAMP);
  const sceneOpacity = Math.min(
    interpolate(abs, [plan.from, plan.from + 8], [0, 1], CLAMP),
    interpolate(abs, [sceneEnd - 8, sceneEnd], [1, 0], CLAMP),
  );

  const activeExample = plan.examples.findIndex(
    (ex, k) =>
      abs >= ex.start - 4 &&
      abs < (k + 1 < plan.examples.length ? plan.examples[k + 1].start - 4 : sceneEnd),
  );
  const practice = plan.examples.find((ex) => abs >= ex.practiceStart && abs < ex.practiceEnd);
  const titleLen = stripRuby(word.jpRuby).length;
  const stageAFontSize = titleLen <= 4 ? 124 : titleLen <= 7 ? 94 : titleLen <= 9 ? 78 : 68;
  const stageARubySize = titleLen <= 4 ? 40 : titleLen <= 7 ? 31 : titleLen <= 9 ? 27 : 24;
  const stageAEnSize = word.en.length > 26 ? 42 : 54;
  const compactStack = titleLen >= 5 || word.en.length > 24;
  const accentColor = word.accentColor ?? theme.palette.accent;
  const haloColor = word.accentSoft ?? BRAND.greenSoft;

  return (
    <div style={{ position: 'absolute', inset: 0, opacity: sceneOpacity }}>
      {/* ───────── Stage A: word & scene (1) + when to use it (2) ───────── */}
      {stageAOpacity > 0 ? (
        <div style={{ position: 'absolute', inset: 0, opacity: stageAOpacity }}>
          <div
            style={{
              position: 'absolute',
              left: MARGIN_X,
              top: STAGE_A_TOP,
              width: 880,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-start',
            }}
          >
            <div
              style={{
                fontFamily: bodyFont,
                fontSize: 22,
                fontWeight: 700,
                letterSpacing: '0.14em',
                textTransform: 'uppercase',
                color: BRAND.green,
                ...fadeUp(abs, plan.from + 2),
              }}
            >
              {chapterTitleEn} · {String(plan.index + 1).padStart(2, '0')}
            </div>

            <div style={{ marginTop: 10, ...fadeUp(abs, wordIn) }}>
              <FuriganaText
                text={word.jpRuby}
                theme={theme}
                fontSize={stageAFontSize}
                rubySize={stageARubySize}
                fontFamily={displayFont}
              />
            </div>
            <UnderlineFlourish
              width={300}
              theme={theme}
              color={accentColor}
              startFrame={wordIn + 12 - plan.from}
              seed={700 + plan.index}
            />
            <div
              style={{
                marginTop: 12,
                fontFamily: bodyFont,
                fontSize: stageAEnSize,
                fontWeight: 700,
                color: accentColor,
                lineHeight: 1.15,
                ...fadeUp(abs, wordIn + 10),
              }}
            >
              {word.en}
            </div>

            {/* Stage-2 slot: the repeat cue and the situation card share one grid cell */}
            <div style={{ marginTop: 46, display: 'grid', width: 880 }}>
              <div
                style={{
                  gridArea: '1 / 1',
                  alignSelf: 'start',
                  opacity: windowOpacity(abs, plan.repeatCue[0], plan.repeatCue[1]),
                }}
              >
                <CuePill
                  jp="くりかえして"
                  en="Repeat after me"
                  color={theme.palette.secondary}
                  fontFamily={bodyFont}
                />
              </div>

              <div
                style={{
                  gridArea: '1 / 1',
                  boxSizing: 'border-box',
                  padding: '26px 34px 28px',
                  backgroundColor: 'rgba(255, 255, 255, 0.94)',
                  border: `2px solid ${theme.palette.frameBorder}`,
                  borderRadius: 24,
                  boxShadow: '0 10px 28px rgba(35, 38, 44, 0.06)',
                  ...fadeUp(abs, plan.stage2, 16),
                }}
              >
                <div
                  style={{
                    display: 'inline-block',
                    padding: '5px 16px',
                    borderRadius: 999,
                    backgroundColor: BRAND.greenSoft,
                    color: BRAND.greenDeep,
                    fontFamily: bodyFont,
                    fontSize: 21,
                    fontWeight: 700,
                    marginBottom: 14,
                  }}
                >
                  {whenLabel.jp} · {whenLabel.en}
                </div>
                <FuriganaText
                  text={word.situation.jpRuby}
                  theme={theme}
                  fontSize={37}
                  rubySize={15}
                  fontFamily={displayFont}
                  fontWeight={700}
                />
                <div
                  style={{
                    marginTop: 12,
                    fontFamily: bodyFont,
                    fontSize: 25,
                    fontWeight: 600,
                    lineHeight: 1.4,
                    color: theme.palette.inkMuted,
                  }}
                >
                  {word.situation.en}
                </div>
              </div>
            </div>
          </div>

          {/* Illustration with a soft halo */}
          <div
            style={{
              position: 'absolute',
              left: ILLU_LEFT,
              top: 236,
              width: ILLU_WIDTH,
              height: (ILLU_WIDTH / 600) * 480,
              ...fadeUp(abs, wordIn + 2, 10),
            }}
          >
            <div
              style={{
                position: 'absolute',
                left: '50%',
                top: '52%',
                width: 600,
                height: 600,
                marginLeft: -300,
                marginTop: -300,
                borderRadius: '50%',
                background: `radial-gradient(circle, ${haloColor} 0%, rgba(228, 241, 232, 0.35) 55%, rgba(228, 241, 232, 0) 72%)`,
              }}
            />
            <div style={{ position: 'relative' }}>
              <FlowIllustration
                scene={word.scene}
                theme={theme}
                startFrame={wordIn + 6 - plan.from}
                fontFamily={bodyFont}
                width={ILLU_WIDTH}
              />
            </div>
          </div>
        </div>
      ) : null}

      {/* ───────── Stage B: examples ───────── */}
      {stageBOpacity > 0 ? (
        <div style={{ position: 'absolute', inset: 0, opacity: stageBOpacity }}>
          {/* Compact word row */}
          <div
            style={{
              position: 'absolute',
              left: MARGIN_X,
              top: compactStack ? 148 : STAGE_B_TOP,
              maxWidth: 940,
              display: 'flex',
              flexDirection: compactStack ? 'column' : 'row',
              alignItems: compactStack ? 'flex-start' : 'flex-end',
              gap: compactStack ? 4 : 28,
            }}
          >
            <FuriganaText
              text={word.jpRuby}
              theme={theme}
              fontSize={compactStack ? (titleLen > 8 ? 46 : 54) : 66}
              rubySize={compactStack ? (titleLen > 8 ? 18 : 20) : 23}
              fontFamily={displayFont}
            />
            <span
              style={{
                fontFamily: bodyFont,
                fontSize: compactStack ? 27 : 34,
                fontWeight: 700,
                color: accentColor,
                lineHeight: compactStack ? 1.2 : 1.6,
                whiteSpace: 'nowrap',
              }}
            >
              {word.en}
            </span>
          </div>

          {/* Speaking-practice cue (top right, never over the examples) */}
          <div
            style={{
              position: 'absolute',
              right: MARGIN_X + 230,
              top: 196,
              opacity: practice ? windowOpacity(abs, practice.practiceStart, practice.practiceEnd) : 0,
            }}
          >
            <CuePill
              jp="いってみましょう"
              en="Your turn"
              color={theme.palette.accent}
              fontFamily={bodyFont}
            />
          </div>

          {/* Small illustration thumbnail for context */}
          <div style={{ position: 'absolute', right: MARGIN_X - 10, top: 148, width: 210, opacity: 0.95 }}>
            <FlowIllustration
              scene={word.scene}
              theme={theme}
              startFrame={-10000}
              fontFamily={bodyFont}
              width={210}
            />
          </div>

          <div
            style={{
              position: 'absolute',
              left: MARGIN_X,
              right: MARGIN_X,
              top: 314,
              height: 2,
              borderRadius: 1,
              backgroundColor: theme.palette.frameBorder,
            }}
          />

          {/* Examples, one by one; space is reserved so nothing shifts */}
          <div
            style={{
              position: 'absolute',
              left: MARGIN_X,
              right: MARGIN_X,
              top: EXAMPLES_TOP,
              display: 'flex',
              flexDirection: 'column',
              gap: 18,
            }}
          >
            {word.examples.map((ex, k) => {
              const beat = plan.examples[k];
              const isActive = k === activeExample;
              const shown = abs >= beat.start - 4;
              const enter = fadeUp(abs, beat.start - 4, 14);
              return (
                <div
                  key={k}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 26,
                    padding: '18px 30px 20px',
                    borderRadius: 22,
                    backgroundColor: isActive ? 'rgba(255, 255, 255, 0.96)' : 'rgba(255, 255, 255, 0)',
                    border: `2.5px solid ${isActive ? theme.palette.accent : 'rgba(0, 0, 0, 0)'}`,
                    boxShadow: isActive ? '0 12px 30px rgba(35, 38, 44, 0.08)' : 'none',
                    opacity: shown ? (isActive ? 1 : 0.42) * Number(enter.opacity) : 0,
                    translate: enter.translate,
                  }}
                >
                  <div
                    style={{
                      width: 50,
                      height: 50,
                      borderRadius: '50%',
                      flexShrink: 0,
                      backgroundColor: isActive ? theme.palette.accent : '#E6E2D8',
                      color: isActive ? '#FFFFFF' : '#7A808C',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontFamily: bodyFont,
                      fontSize: 25,
                      fontWeight: 700,
                    }}
                  >
                    {k + 1}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <FuriganaText
                      text={ex.jpRuby}
                      theme={theme}
                      fontSize={48}
                      rubySize={18}
                      fontFamily={displayFont}
                    />
                    <div
                      style={{
                        fontFamily: bodyFont,
                        fontSize: 27,
                        fontWeight: 600,
                        color: theme.palette.inkMuted,
                        lineHeight: 1.3,
                      }}
                    >
                      {ex.en}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
};
