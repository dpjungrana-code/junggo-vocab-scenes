export type ThemeId = 'whiteboard' | 'chalkboard' | 'sketchnote' | 'ukiyoe';

export interface EpisodeSegmentSpec {
  id: 'intro' | 'context' | 'example' | 'repeat_prompt' | 'repeat_phrase';
  text: string;
  say?: string;
}

export interface EpisodeData {
  id: string;
  theme: ThemeId;
  level: string;
  category: {
    jp: string;
    en: string;
  };
  targetWord: {
    jpRuby: string;
    reading: string;
    en: string;
  };
  example: {
    jpRuby: string;
    en: string;
    highlight: string;
  };
  sceneVisuals: {
    temperature: string;
    hospitalLabel: string;
  };
  voice: string;
  rate: string;
  pitch: string;
  segments: EpisodeSegmentSpec[];
}

export interface TimelineSegment {
  id: EpisodeSegmentSpec['id'];
  text: string;
  startSec: number;
  endSec: number;
  startFrame: number;
  endFrame: number;
}

export interface EpisodeTimeline {
  episodeId: string;
  fps: number;
  totalDurationSec: number;
  totalFrames: number;
  audioFile: string;
  segments: TimelineSegment[];
}
