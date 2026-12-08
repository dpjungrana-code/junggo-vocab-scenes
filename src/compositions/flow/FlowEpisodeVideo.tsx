import React, { useMemo } from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  Track,
  staticFile,
  type CalculateMetadataFunction,
} from 'remotion';
import { ThemeBackdrop } from '../../components/ThemeBackdrop';
import { FlowHeaderBar } from '../../components/flow/FlowHeaderBar';
import { ResolutionStage } from '../../components/flow/ResolutionStage';
import { buildFlowPlan } from '../../engine/flowPlan';
import { getTheme, getThemeFontFamily } from '../../themes';
import { RESOLUTIONS, type FlowEpisode, type FlowTimeline, type Resolution } from '../../types/flow';
import { FlowChapterScene } from './FlowChapterScene';
import { FlowIntroScene } from './FlowIntroScene';
import { FlowOutroScene } from './FlowOutroScene';
import { FlowWordScene } from './FlowWordScene';
import { MiniQuizScene } from './MiniQuizScene';

export type FlowEpisodeVideoProps = {
  episode: FlowEpisode;
  timeline: FlowTimeline;
  resolution: Resolution;
};

/** Output size follows the `resolution` prop: 1080p (preview) · 2K (production) · 4K. */
export const calculateFlowMetadata: CalculateMetadataFunction<FlowEpisodeVideoProps> = ({
  props,
}) => {
  const res = RESOLUTIONS[props.resolution] ?? RESOLUTIONS['2k'];
  return {
    width: res.width,
    height: res.height,
    fps: props.timeline.fps,
    durationInFrames: props.timeline.totalFrames,
    defaultOutName: `${props.episode.outputBaseName ?? `JungGo_${props.episode.id}`}_${res.label}`,
  };
};

/**
 * Long-form episode: Intro → (chapter card → words)×4 → Outro.
 * Every boundary comes from the measured ja-JP-KeitaNeural timeline.
 */
export const FlowEpisodeVideo: React.FC<FlowEpisodeVideoProps> = ({ episode, timeline }) => {
  const theme = getTheme(episode.theme);
  const bodyFont = getThemeFontFamily(theme, 'body');
  const displayFont = getThemeFontFamily(theme, 'display');
  const plan = useMemo(() => buildFlowPlan(episode, timeline), [episode, timeline]);

  const lessonScenes = useMemo(
    () =>
      [
        ...plan.chapters.map((c) => ({ type: 'chapter' as const, from: c.from, c })),
        ...plan.words.map((w) => ({ type: 'word' as const, from: w.from, w })),
      ].sort((a, b) => a.from - b.from),
    [plan],
  );

  return (
    <AbsoluteFill style={{ backgroundColor: theme.palette.bgPrimary }}>
      <ResolutionStage>
        <ThemeBackdrop theme={theme} titleJp="やさしい日本語" />

        <Track name="Scenes">
          <Sequence name="Intro" durationInFrames={plan.intro.durationInFrames}>
            <FlowIntroScene
              episode={episode}
              plan={plan}
              theme={theme}
              bodyFont={bodyFont}
              displayFont={displayFont}
            />
          </Sequence>
          {lessonScenes.map((s) =>
            s.type === 'chapter' ? (
              <Sequence
                key={`ch-${s.c.index}`}
                name={`Step ${s.c.index + 1} · ${s.c.chapter.titleEn}`}
                from={s.c.from}
                durationInFrames={s.c.durationInFrames}
              >
                <FlowChapterScene
                  plan={s.c}
                  chapters={episode.chapters}
                  theme={theme}
                  bodyFont={bodyFont}
                  displayFont={displayFont}
                />
              </Sequence>
            ) : (
              <Sequence
                key={`w-${s.w.index}`}
                name={`${String(s.w.index + 1).padStart(2, '0')} · ${s.w.word.reading} · ${s.w.word.en}`}
                from={s.w.from}
                durationInFrames={s.w.durationInFrames}
              >
                <FlowWordScene
                  plan={s.w}
                  chapterTitleEn={episode.chapters[s.w.chapterIndex].titleEn}
                  whenLabel={episode.whenLabel}
                  theme={theme}
                  bodyFont={bodyFont}
                  displayFont={displayFont}
                />
              </Sequence>
            ),
          )}
          {plan.quiz && episode.quiz ? (
            <Sequence name="Mini Quiz" from={plan.quiz.from} durationInFrames={plan.quiz.durationInFrames}>
              <MiniQuizScene
                quiz={episode.quiz}
                plan={plan.quiz}
                theme={theme}
                bodyFont={bodyFont}
                displayFont={displayFont}
              />
            </Sequence>
          ) : null}
          <Sequence name="Outro" from={plan.outro.from} durationInFrames={plan.outro.durationInFrames}>
            <FlowOutroScene
              episode={episode}
              plan={plan}
              theme={theme}
              bodyFont={bodyFont}
              displayFont={displayFont}
            />
          </Sequence>
        </Track>

        <Sequence
          name="Header bar"
          from={plan.lessonFrom}
          durationInFrames={plan.lessonTo - plan.lessonFrom}
        >
          <FlowHeaderBar
            branding={episode.branding}
            theme={theme}
            bodyFont={bodyFont}
            displayFont={displayFont}
            from={plan.lessonFrom}
            wordStarts={plan.words.map((w) => w.from)}
          />
        </Sequence>
      </ResolutionStage>

      <Audio name="Voiceover · ja-JP-KeitaNeural" src={staticFile(timeline.audioFile)} />
    </AbsoluteFill>
  );
};
