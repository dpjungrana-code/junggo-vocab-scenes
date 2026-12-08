import React from 'react';
import { Composition } from 'remotion';
import ep01EpisodeJson from '../data/ep01_hospital_flow.json';
import ep01TimelineJson from '../data/ep01_hospital_flow.timeline.json';
import ep02EpisodeJson from '../data/ep02_hospital_departments.json';
import ep02TimelineJson from '../data/ep02_hospital_departments.timeline.json';
import ep03EpisodeJson from '../data/ep03_hospital_symptoms.json';
import ep03TimelineJson from '../data/ep03_hospital_symptoms.timeline.json';
import hospitalNetsuBrandedEpisodeJson from '../data/episodes/hospital_netsu_branded.json';
import hospitalNetsuEpisodeJson from '../data/episodes/hospital_netsu.json';
import hospitalNetsuBrandedTimelineJson from '../data/hospital_netsu_branded.timeline.json';
import hospitalNetsuTimelineJson from '../data/hospital_netsu.timeline.json';
import { BrandedLessonVideo } from './compositions/BrandedLessonVideo';
import { VocabSceneVideo } from './compositions/VocabSceneVideo';
import {
  FlowEpisodeVideo,
  calculateFlowMetadata,
} from './compositions/flow/FlowEpisodeVideo';
import type { FlowEpisode, FlowTimeline } from './types/flow';
import type { EpisodeData, EpisodeTimeline } from './types/episode';

const hospitalNetsuEpisode = hospitalNetsuEpisodeJson as EpisodeData;
const hospitalNetsuTimeline = hospitalNetsuTimelineJson as EpisodeTimeline;
const ep01Episode = ep01EpisodeJson as FlowEpisode;
const ep01Timeline = ep01TimelineJson as FlowTimeline;
const ep02Episode = ep02EpisodeJson as FlowEpisode;
const ep02Timeline = ep02TimelineJson as FlowTimeline;
const ep03Episode = ep03EpisodeJson as FlowEpisode;
const ep03Timeline = ep03TimelineJson as FlowTimeline;
const hospitalNetsuBrandedEpisode = hospitalNetsuBrandedEpisodeJson as EpisodeData;
const hospitalNetsuBrandedTimeline = hospitalNetsuBrandedTimelineJson as EpisodeTimeline;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* EP01 · 8-minute hospital flow. Resolution via --props='{"resolution":"2k"|"4k"|"1080p"}' */}
      <Composition
        id="ep01-hospital-flow"
        component={FlowEpisodeVideo}
        durationInFrames={ep01Timeline.totalFrames}
        fps={30}
        width={2560}
        height={1440}
        calculateMetadata={calculateFlowMetadata}
        defaultProps={{
          episode: ep01Episode,
          timeline: ep01Timeline,
          resolution: '2k' as const,
        }}
      />
      {/* EP02 · 8-minute hospital departments + mini quiz */}
      <Composition
        id="ep02-hospital-departments"
        component={FlowEpisodeVideo}
        durationInFrames={ep02Timeline.totalFrames}
        fps={30}
        width={2560}
        height={1440}
        calculateMetadata={calculateFlowMetadata}
        defaultProps={{
          episode: ep02Episode,
          timeline: ep02Timeline,
          resolution: '2k' as const,
        }}
      />
      {/* EP03 · 8-minute hospital symptoms + mini quiz */}
      <Composition
        id="ep03-hospital-symptoms"
        component={FlowEpisodeVideo}
        durationInFrames={ep03Timeline.totalFrames}
        fps={30}
        width={2560}
        height={1440}
        calculateMetadata={calculateFlowMetadata}
        defaultProps={{
          episode: ep03Episode,
          timeline: ep03Timeline,
          resolution: '2k' as const,
        }}
      />
      {/* JungGo branded template: Intro → Lesson (with top header bar) → Engagement outro */}
      <Composition
        id="HospitalNetsuBranded"
        component={BrandedLessonVideo}
        durationInFrames={hospitalNetsuBrandedTimeline.totalFrames}
        fps={hospitalNetsuBrandedTimeline.fps}
        width={1920}
        height={1080}
        defaultProps={{
          episode: hospitalNetsuBrandedEpisode,
          timeline: hospitalNetsuBrandedTimeline,
        }}
      />
      <Composition
        id="HospitalNetsu"
        component={VocabSceneVideo}
        durationInFrames={hospitalNetsuTimeline.totalFrames}
        fps={hospitalNetsuTimeline.fps}
        width={1920}
        height={1080}
        defaultProps={{
          episode: hospitalNetsuEpisode,
          timeline: hospitalNetsuTimeline,
        }}
      />
      <Composition
        id="HospitalNetsu-Whiteboard"
        component={VocabSceneVideo}
        durationInFrames={hospitalNetsuTimeline.totalFrames}
        fps={hospitalNetsuTimeline.fps}
        width={1920}
        height={1080}
        defaultProps={{
          episode: hospitalNetsuEpisode,
          timeline: hospitalNetsuTimeline,
          themeOverride: 'whiteboard',
        }}
      />
      <Composition
        id="HospitalNetsu-Chalkboard"
        component={VocabSceneVideo}
        durationInFrames={hospitalNetsuTimeline.totalFrames}
        fps={hospitalNetsuTimeline.fps}
        width={1920}
        height={1080}
        defaultProps={{
          episode: hospitalNetsuEpisode,
          timeline: hospitalNetsuTimeline,
          themeOverride: 'chalkboard',
        }}
      />
      <Composition
        id="HospitalNetsu-Sketchnote"
        component={VocabSceneVideo}
        durationInFrames={hospitalNetsuTimeline.totalFrames}
        fps={hospitalNetsuTimeline.fps}
        width={1920}
        height={1080}
        defaultProps={{
          episode: hospitalNetsuEpisode,
          timeline: hospitalNetsuTimeline,
          themeOverride: 'sketchnote',
        }}
      />
      <Composition
        id="HospitalNetsu-Ukiyoe"
        component={VocabSceneVideo}
        durationInFrames={hospitalNetsuTimeline.totalFrames}
        fps={hospitalNetsuTimeline.fps}
        width={1920}
        height={1080}
        defaultProps={{
          episode: hospitalNetsuEpisode,
          timeline: hospitalNetsuTimeline,
          themeOverride: 'ukiyoe',
        }}
      />
    </>
  );
};
