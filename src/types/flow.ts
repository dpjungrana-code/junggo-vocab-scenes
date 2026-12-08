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
  accentColor?: string;
  accentSoft?: string;
  wordSay?: string;
  situation: { jpRuby: string; en: string; say?: string };
  examples: FlowExample[];
};

export type FlowChapter = {
  titleJpRuby: string;
  titleEn: string;
  narration: { text: string; say?: string };
  words: FlowWord[];
};

export type FlowLine = { id?: string; text: string; say?: string; rate?: string };

export type FlowQuizQuestion = {
  id: string;
  promptJpRuby: string;
  promptEn: string;
  questionJpRuby: string;
  questionSay?: string;
  scene?: string;
  answerJpRuby: string;
  answerEn: string;
  answerLineJpRuby: string;
  answerLineSay?: string;
  accentColor?: string;
  accentSoft?: string;
};

export type FlowQuiz = {
  titleJpRuby: string;
  titleEn: string;
  questionHeaderJpRuby?: string;
  thinkPromptEn?: string;
  waitingPrompt?: string;
  intro: FlowLine;
  questions: FlowQuizQuestion[];
};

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
  whenLabel?: { jp: string; en: string };
  teaser: { label: string; badgeText?: string; jpRuby: string; en: string };
  intro: FlowLine[];
  chapters: FlowChapter[];
  quiz?: FlowQuiz;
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
  | 'quiz_intro'
  | 'quiz_q'
  | 'quiz_a'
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
  quizIndex?: number;
};

export type FlowTimeline = {
  episodeId: string;
  fps: number;
  totalDurationSec: number;
  totalFrames: number;
  audioFile: string;
  segments: FlowTimelineSegment[];
};
