export type ThemeId = 'whiteboard' | 'chalkboard' | 'sketchnote' | 'ukiyoe';

/** Core lesson beats rendered by VocabSceneVideo. */
export type LessonSegmentId =
  | 'intro'
  | 'context'
  | 'example'
  | 'repeat_prompt'
  | 'repeat_phrase';

/** Branded wrapper beats (title card voiceover + engagement outro). */
export type BrandSegmentId =
  | 'opening_hello'
  | 'opening_topic'
  | 'closing_thanks'
  | 'closing_cta'
  | 'closing_bye';

export interface EpisodeSegmentSpec {
  id: LessonSegmentId | BrandSegmentId;
  /** Subtitle text shown on screen. */
  text: string;
  /** Optional TTS-only text (e.g. kana readings for kanji). */
  say?: string;
  /** Optional per-segment edge-tts rate override, e.g. "+6%". */
  rate?: string;
  /** Optional silence (seconds) after this segment. */
  pauseAfter?: number;
}

export interface EpisodeBranding {
  channelName: string;
  channelTagline: string;
  /** Path inside public/, e.g. "images/junggo-logo.jpg". */
  logo: string;
  topicJpRuby: string;
  topicEn: string;
  commentPrompt: string;
  website: string;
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
  branding?: EpisodeBranding;
  voice: string;
  rate: string;
  pitch: string;
  pacing?: {
    leadIn?: number;
    gap?: number;
    tail?: number;
  };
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
