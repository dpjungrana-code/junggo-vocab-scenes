import React from 'react';
import { Composition } from 'remotion';
import hospitalNetsuEpisodeJson from '../data/episodes/hospital_netsu.json';
import hospitalNetsuTimelineJson from '../data/hospital_netsu.timeline.json';
import { VocabSceneVideo } from './compositions/VocabSceneVideo';
import type { EpisodeData, EpisodeTimeline } from './types/episode';

const hospitalNetsuEpisode = hospitalNetsuEpisodeJson as EpisodeData;
const hospitalNetsuTimeline = hospitalNetsuTimelineJson as EpisodeTimeline;

export const RemotionRoot: React.FC = () => {
  return (
    <>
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
