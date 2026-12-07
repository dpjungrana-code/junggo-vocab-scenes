import type { EpisodeBranding, ThemeId } from './episode';

/** Supported output resolutions. Layout is authored on a 1920×1080 logical stage and scaled. */
export type Resolution = '1080p' | '2k' | '4k';

export const RESOLUTIONS: Record<Resolution, { width: number; height: number; label: string }> = {
  '1080p': { width: 1920, height: 1080, label: '1080p' },
  '2k': { width: 2560, height: 1440, label: '2K' },
  '4k': { width: 3840, height: 2160, label: '4K' },
};

export type FlowExample = {
  jpRuby: string;
  en: string;
  say?: string;
};

export type FlowWord = {
  id: string;
  jpRuby: string;
  reading: string;
  en: string;
  /** Illustration key, see components/illustrations/FlowIllustrations.tsx */
  scene: string;
  situation: { jpRuby: string; en: string; say?: string };
  examples: FlowExample[];
};

export type FlowChapter = {
  titleJpRuby: string;
  titleEn: string;
  narration: { text: string; say?: string };
  words: FlowWord[];
};

export type FlowLine = { id?: string; text: string; say?: string };

export type FlowEpisode = {
  id: string;
  format: 'flow';
  title: string;
  /** Final file name without resolution suffix, e.g. JungGo_Hospital_Vocabulary_EP01 */
  outputBaseName?: string;
  theme: ThemeId;
  voice: string;
  rate: string;
  narrationRate?: string;
  pitch: string;
  branding: EpisodeBranding;
  teaser: { label: string; jpRuby: string; en: string };
  intro: FlowLine[];
  chapters: FlowChapter[];
  outro: FlowLine[];
};

export type FlowSegmentKind =
  | 'intro'
  | 'chapter'
  | 'word'
  | 'repeat'
  | 'situation'
  | 'examples_lead'
  | 'example'
  | 'outro';

export type FlowTimelineSegment = {
  id: string;
  kind: FlowSegmentKind;
  /** Ruby markup text, e.g. "病院[びょういん]で". */
  text: string;
  startSec: number;
  endSec: number;
  startFrame: number;
  endFrame: number;
  key?: string;
  chapter?: number;
  word?: number;
  example?: number;
};

export type FlowTimeline = {
  episodeId: string;
  fps: number;
  totalDurationSec: number;
  totalFrames: number;
  audioFile: string;
  segments: FlowTimelineSegment[];
};
