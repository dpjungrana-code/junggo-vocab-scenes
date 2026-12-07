import type {
  EpisodeSegmentSpec,
  EpisodeTimeline,
  TimelineSegment,
} from '../types/episode';

type SegmentId = EpisodeSegmentSpec['id'];

export const LESSON_SEGMENT_IDS: SegmentId[] = [
  'intro',
  'context',
  'example',
  'repeat_prompt',
  'repeat_phrase',
];
export const OPENING_SEGMENT_IDS: SegmentId[] = ['opening_hello', 'opening_topic'];
export const CLOSING_SEGMENT_IDS: SegmentId[] = [
  'closing_thanks',
  'closing_cta',
  'closing_bye',
];

/** Frames of silence the lesson scene shows before its first spoken beat (matches the original 16s clip). */
export const LESSON_LEAD_FRAMES = 17;
/** Frames the outro card is on screen before "おつかれさまでした！". */
export const OUTRO_LEAD_FRAMES = 12;

export function findSegment(
  segments: TimelineSegment[],
  id: SegmentId,
): TimelineSegment {
  const seg = segments.find((s) => s.id === id);
  if (!seg) {
    throw new Error(`Timeline is missing segment "${id}"`);
  }
  return seg;
}

/** Keeps the given segments and re-bases their frames so `offsetFrames` becomes frame 0. */
export function sliceTimeline(
  timeline: EpisodeTimeline,
  ids: SegmentId[],
  offsetFrames: number,
  durationInFrames: number,
): EpisodeTimeline {
  const offsetSec = offsetFrames / timeline.fps;
  return {
    ...timeline,
    totalFrames: durationInFrames,
    totalDurationSec: durationInFrames / timeline.fps,
    segments: timeline.segments
      .filter((s) => ids.includes(s.id))
      .map((s) => ({
        ...s,
        startFrame: s.startFrame - offsetFrames,
        endFrame: s.endFrame - offsetFrames,
        startSec: Number((s.startSec - offsetSec).toFixed(4)),
        endSec: Number((s.endSec - offsetSec).toFixed(4)),
      })),
  };
}

export interface BrandedScenePlan {
  lessonFrom: number;
  outroFrom: number;
  totalFrames: number;
  introTimeline: EpisodeTimeline;
  lessonTimeline: EpisodeTimeline;
  outroTimeline: EpisodeTimeline;
}

/** Derives Intro → Lesson → Outro scene boundaries from the measured voiceover timeline. */
export function buildBrandedScenePlan(timeline: EpisodeTimeline): BrandedScenePlan {
  const lessonFrom = findSegment(timeline.segments, 'intro').startFrame - LESSON_LEAD_FRAMES;
  const outroFrom =
    findSegment(timeline.segments, 'closing_thanks').startFrame - OUTRO_LEAD_FRAMES;
  const totalFrames = timeline.totalFrames;

  return {
    lessonFrom,
    outroFrom,
    totalFrames,
    introTimeline: sliceTimeline(timeline, OPENING_SEGMENT_IDS, 0, lessonFrom),
    lessonTimeline: sliceTimeline(
      timeline,
      LESSON_SEGMENT_IDS,
      lessonFrom,
      outroFrom - lessonFrom,
    ),
    outroTimeline: sliceTimeline(
      timeline,
      CLOSING_SEGMENT_IDS,
      outroFrom,
      totalFrames - outroFrom,
    ),
  };
}

export function activeSegmentAt(
  segments: TimelineSegment[],
  frame: number,
): TimelineSegment | null {
  return segments.find((s) => frame >= s.startFrame && frame <= s.endFrame + 4) ?? null;
}
