import React, { useMemo } from 'react';
import {
  Audio,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { FuriganaText } from '../components/FuriganaText';
import { BrandHeaderBar } from '../components/branding/BrandHeaderBar';
import {
  AnimatedSketchPath,
  SketchCard,
  ThemeBadge,
  UnderlineFlourish,
} from '../components/SketchPrimitives';
import { SubtitlePlate } from '../components/SubtitlePlate';
import { ThemeBackdrop } from '../components/ThemeBackdrop';
import {
  FeverPersonIllustration,
  HospitalDoctorIllustration,
  ThermometerIllustration,
} from '../components/illustrations/HospitalScenes';
import { sketchArrow } from '../engine/sketch';
import { getTheme, getThemeFontFamily } from '../themes';
import type {
  EpisodeBranding,
  EpisodeData,
  EpisodeSegmentSpec,
  EpisodeTimeline,
  ThemeId,
  TimelineSegment,
} from '../types/episode';

export interface VocabSceneVideoProps {
  episode: EpisodeData;
  timeline: EpisodeTimeline;
  themeOverride?: ThemeId;
  /** When set, replaces the classic badge strip with the JungGo branded header bar. */
  branding?: EpisodeBranding;
  /** Set to false when a parent composition plays one continuous voiceover. */
  withAudio?: boolean;
}

/** Extra downward shift of lesson content when the taller branded header is shown. */
const BRANDED_CONTENT_SHIFT = 22;

function getSegment(
  segments: TimelineSegment[],
  id: EpisodeSegmentSpec['id'],
): TimelineSegment {
  return segments.find((s) => s.id === id) ?? segments[0];
}

export const VocabSceneVideo: React.FC<VocabSceneVideoProps> = ({
  episode,
  timeline,
  themeOverride,
  branding,
  withAudio = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const theme = getTheme(themeOverride ?? episode.theme);
  const displayFont = getThemeFontFamily(theme, 'display');
  const bodyFont = getThemeFontFamily(theme, 'body');

  const segIntro = getSegment(timeline.segments, 'intro');
  const segContext = getSegment(timeline.segments, 'context');
  const segExample = getSegment(timeline.segments, 'example');
  const segPrompt = getSegment(timeline.segments, 'repeat_prompt');
  const segRepeat = getSegment(timeline.segments, 'repeat_phrase');

  const activeSegment =
    timeline.segments.find(
      (s) => frame >= s.startFrame && frame <= s.endFrame + 4,
    ) ?? null;

  // Deterministic hand-drawn connecting arrows between the 3 scene stages
  const boilPhase = theme.stroke.boilOnTwos ? Math.floor(frame / 2) % 3 : 0;
  const arrow1 = useMemo(
    () =>
      sketchArrow(425, 160, 520, 160, {
        seed: 501,
        jitter: theme.stroke.jitter,
        headSize: 20,
        boilPhase,
      }),
    [theme.stroke.jitter, boilPhase],
  );
  const arrow2 = useMemo(
    () =>
      sketchArrow(910, 160, 1005, 160, {
        seed: 502,
        jitter: theme.stroke.jitter,
        headSize: 20,
        boilPhase,
      }),
    [theme.stroke.jitter, boilPhase],
  );

  // Beat timings (all frame-driven via timeline)
  const heroStart = Math.max(2, segIntro.startFrame - 4);
  const thermoStart = segIntro.startFrame + 6;
  const arrow1Start = Math.max(segIntro.endFrame - 6, segContext.startFrame - 4);
  const feverStart = segContext.startFrame + 4;
  const arrow2Start = segContext.startFrame + 36;
  const hospitalStart = segContext.startFrame + 40;
  const exampleStart = Math.max(segContext.endFrame - 4, segExample.startFrame - 6);

  const highlightProg = interpolate(
    frame,
    [segExample.startFrame + 24, segExample.startFrame + 56],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  const repeatActive = frame >= segPrompt.startFrame - 2;
  const repeatBadgeScale = repeatActive
    ? spring({
        frame: frame - segPrompt.startFrame,
        fps,
        config: { damping: 12, stiffness: 150 },
      })
    : 0;
  const repeatPulse =
    frame >= segRepeat.startFrame
      ? 1 + 0.025 * Math.sin(((frame - segRepeat.startFrame) / fps) * Math.PI * 2.4)
      : 1;

  const stylePillOpacity = interpolate(frame, [0, 12], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const stageOpacity = interpolate(frame, [thermoStart - 4, thermoStart + 8], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const contentShift = branding ? BRANDED_CONTENT_SHIFT : 0;

  const arrowColor =
    theme.id === 'sketchnote' ? theme.palette.subtitleAccent : theme.palette.accent;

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
      {/* Synced ja-JP-KeitaNeural Easy Japanese voiceover */}
      {withAudio ? <Audio src={staticFile(timeline.audioFile)} /> : null}

      {/* 4-style material surface backdrop */}
      <ThemeBackdrop theme={theme} titleJp="やさしい日本語" />

      {/* Top Header: JungGo branded bar, or the classic badge strip */}
      {branding ? (
        <BrandHeaderBar
          branding={branding}
          theme={theme}
          bodyFont={bodyFont}
          displayFont={displayFont}
        />
      ) : (
      <div
        style={{
          position: 'absolute',
          top: 46,
          left: 72,
          right: theme.id === 'ukiyoe' ? 166 : 72,
          height: 58,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          zIndex: 10,
        }}
      >
        <ThemeBadge
          jpLabel={episode.category.jp}
          enLabel={episode.category.en}
          level={episode.level}
          theme={theme}
          fontFamily={bodyFont}
        />

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            opacity: stylePillOpacity,
            fontFamily: bodyFont,
          }}
        >
          <span
            style={{
              padding: '7px 18px',
              borderRadius: theme.id === 'ukiyoe' ? 4 : 999,
              border: `2px dashed ${theme.palette.inkMuted}`,
              color: theme.palette.inkMuted,
              fontSize: 19,
              fontWeight: 600,
            }}
          >
            やさしい日本語 · {theme.label}
          </span>
        </div>
      </div>
      )}

      {/* Hero Target Vocabulary Card (y: 122..278) */}
      <div
        style={{
          position: 'absolute',
          top: 122 + contentShift,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          zIndex: 10,
        }}
      >
        <div style={{ transform: `scale(${frame >= segRepeat.startFrame ? repeatPulse : 1})` }}>
          <SketchCard
            width={1260}
            height={156}
            theme={theme}
            startFrame={heroStart}
            drawDurationFrames={18}
            seed={101}
            accentTop={frame >= segRepeat.startFrame}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                height: '100%',
                padding: '0 48px',
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <FuriganaText
                  text={episode.targetWord.jpRuby}
                  theme={theme}
                  fontSize={72}
                  rubySize={25}
                  fontFamily={displayFont}
                  highlightSubstring="熱[ねつ]"
                  highlightProgress={interpolate(
                    frame,
                    [segIntro.startFrame + 18, segIntro.startFrame + 42],
                    [0, 1],
                    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
                  )}
                />
                <UnderlineFlourish
                  width={360}
                  theme={theme}
                  startFrame={segIntro.startFrame + 14}
                  seed={144}
                />
              </div>

              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'flex-end',
                  gap: 6,
                }}
              >
                <div
                  style={{
                    fontFamily: bodyFont,
                    fontSize: 42,
                    fontWeight: 700,
                    color: theme.palette.accent,
                    lineHeight: 1.15,
                  }}
                >
                  {episode.targetWord.en}
                </div>
                <div
                  style={{
                    fontFamily: bodyFont,
                    fontSize: 22,
                    fontWeight: 600,
                    color: theme.palette.inkMuted,
                  }}
                >
                  よみかた：{episode.targetWord.reading}
                </div>
              </div>
            </div>
          </SketchCard>
        </div>
      </div>

      {/* 3-Stage Hand-Drawn Hospital Visual Row (y: 296..626) */}
      <div
        style={{
          position: 'absolute',
          top: 296 + contentShift,
          left: 72,
          right: 72,
          height: 330,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          opacity: stageOpacity,
          zIndex: 10,
        }}
      >
        <svg
          width={1420}
          height={320}
          viewBox="0 0 1420 320"
          style={{ overflow: 'visible' }}
        >
          {/* Stage 1: Thermometer (38.5°C) */}
          <g transform="translate(15, 4)">
            <ThermometerIllustration
              theme={theme}
              startFrame={thermoStart}
              fontFamily={bodyFont}
              temperature={episode.sceneVisuals.temperature}
            />
          </g>

          {/* Connecting Arrow 1 */}
          {arrow1.map((st, idx) => (
            <AnimatedSketchPath
              key={`a1-${idx}`}
              stroke={st}
              color={arrowColor}
              strokeWidth={theme.stroke.width}
              startFrame={arrow1Start + idx * 3}
              endFrame={arrow1Start + 10 + idx * 3}
              doublePassChalk={theme.stroke.doublePassChalk}
            />
          ))}

          {/* Stage 2: Person with a Fever */}
          <g transform="translate(535, 4)">
            <FeverPersonIllustration
              theme={theme}
              startFrame={feverStart}
              fontFamily={bodyFont}
              temperature={episode.sceneVisuals.temperature}
            />
          </g>

          {/* Connecting Arrow 2 */}
          {arrow2.map((st, idx) => (
            <AnimatedSketchPath
              key={`a2-${idx}`}
              stroke={st}
              color={arrowColor}
              strokeWidth={theme.stroke.width}
              startFrame={arrow2Start + idx * 3}
              endFrame={arrow2Start + 10 + idx * 3}
              doublePassChalk={theme.stroke.doublePassChalk}
            />
          ))}

          {/* Stage 3: Hospital + Doctor */}
          <g transform="translate(1025, 4)">
            <HospitalDoctorIllustration
              theme={theme}
              startFrame={hospitalStart}
              fontFamily={bodyFont}
              hospitalLabel={episode.sceneVisuals.hospitalLabel}
            />
          </g>
        </svg>
      </div>

      {/* Example Sentence Card + Repeat Callout (y: 644..834) */}
      <div
        style={{
          position: 'absolute',
          top: 644 + contentShift,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          zIndex: 10,
        }}
      >
        <SketchCard
          width={1460}
          height={190}
          theme={theme}
          startFrame={exampleStart}
          drawDurationFrames={18}
          seed={303}
          accentTop={repeatActive}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              height: '100%',
              padding: '0 44px',
              gap: 24,
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <span
                  style={{
                    padding: '5px 14px',
                    borderRadius: theme.id === 'ukiyoe' ? 4 : 8,
                    backgroundColor: theme.palette.secondary,
                    color: theme.id === 'chalkboard' ? '#12241E' : '#FFFFFF',
                    fontFamily: bodyFont,
                    fontSize: 19,
                    fontWeight: 700,
                  }}
                >
                  れいぶん · Example
                </span>
                <span
                  style={{
                    fontFamily: bodyFont,
                    fontSize: 27,
                    fontWeight: 600,
                    color: theme.palette.inkMuted,
                  }}
                >
                  {episode.example.en}
                </span>
              </div>

              <FuriganaText
                text={episode.example.jpRuby}
                theme={theme}
                fontSize={48}
                rubySize={19}
                fontFamily={displayFont}
                highlightSubstring={episode.example.highlight}
                highlightProgress={Math.max(
                  highlightProg,
                  frame >= segRepeat.startFrame ? 1 : 0,
                )}
              />
            </div>

            {repeatActive ? (
              <div
                style={{
                  transform: `scale(${Math.max(0, repeatBadgeScale) * repeatPulse})`,
                  padding: '14px 26px',
                  borderRadius: theme.id === 'ukiyoe' ? 4 : 16,
                  backgroundColor: theme.palette.accent,
                  color: theme.id === 'chalkboard' ? '#12241E' : '#FFFFFF',
                  border: `3px solid ${theme.palette.ink}`,
                  boxShadow:
                    theme.id === 'sketchnote'
                      ? `5px 5px 0 ${theme.palette.cardShadow}`
                      : 'none',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  flexShrink: 0,
                }}
              >
                <span
                  style={{
                    fontFamily: displayFont,
                    fontSize: 25,
                    fontWeight: 700,
                    lineHeight: 1.2,
                  }}
                >
                  いっしょに！
                </span>
                <span
                  style={{
                    fontFamily: bodyFont,
                    fontSize: 18,
                    fontWeight: 700,
                  }}
                >
                  Say it together
                </span>
              </div>
            ) : null}
          </div>
        </SketchCard>
      </div>

      {/* Bottom Safe-Area Subtitle Plate */}
      <SubtitlePlate
        activeSegment={activeSegment}
        theme={theme}
        fontFamily={bodyFont}
      />
    </div>
  );
};
