import React, { useMemo } from 'react';
import { AbsoluteFill, Audio, Sequence, Track, staticFile } from 'remotion';
import { buildBrandedScenePlan } from '../engine/timeline';
import { getTheme } from '../themes';
import type { EpisodeData, EpisodeTimeline } from '../types/episode';
import { VocabSceneVideo } from './VocabSceneVideo';
import { BrandIntroScene } from './scenes/BrandIntroScene';
import { BrandOutroScene } from './scenes/BrandOutroScene';

export interface BrandedLessonVideoProps {
  episode: EpisodeData;
  timeline: EpisodeTimeline;
}

/**
 * JungGo branded template: Intro title card → main vocabulary lesson (with persistent
 * top header bar) → engagement outro. Scene boundaries come from the measured
 * ja-JP-KeitaNeural voiceover timeline, so one continuous audio track stays in sync.
 */
export const BrandedLessonVideo: React.FC<BrandedLessonVideoProps> = ({
  episode,
  timeline,
}) => {
  const theme = getTheme(episode.theme);
  const plan = useMemo(() => buildBrandedScenePlan(timeline), [timeline]);
  const branding = episode.branding;

  if (!branding) {
    throw new Error(`Episode "${episode.id}" has no "branding" block`);
  }

  return (
    <AbsoluteFill style={{ backgroundColor: theme.palette.bgPrimary }}>
      <Track name="Scenes">
        <Sequence name="Intro · Title card" durationInFrames={plan.lessonFrom}>
          <BrandIntroScene
            branding={branding}
            theme={theme}
            timeline={plan.introTimeline}
          />
        </Sequence>
        <Sequence
          name="Lesson · 熱がある"
          from={plan.lessonFrom}
          durationInFrames={plan.outroFrom - plan.lessonFrom}
        >
          <VocabSceneVideo
            episode={episode}
            timeline={plan.lessonTimeline}
            branding={branding}
            withAudio={false}
          />
        </Sequence>
        <Sequence
          name="Outro · Engagement"
          from={plan.outroFrom}
          durationInFrames={plan.totalFrames - plan.outroFrom}
        >
          <BrandOutroScene branding={branding} theme={theme} timeline={plan.outroTimeline} />
        </Sequence>
      </Track>

      {/* One continuous voiceover across all three scenes */}
      <Audio name="Voiceover · ja-JP-KeitaNeural" src={staticFile(timeline.audioFile)} />
    </AbsoluteFill>
  );
};
