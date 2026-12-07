import type {
  FlowChapter,
  FlowEpisode,
  FlowTimeline,
  FlowTimelineSegment,
  FlowWord,
} from '../types/flow';

/** Scenes open this many frames before their first spoken line. */
export const SCENE_LEAD_FRAMES = 15;

/** Frame times are absolute (composition frames). Scene components subtract `from`. */
export type ExampleBeat = {
  start: number;
  end: number;
  /** Speaking-practice pause after the example: [practiceStart, practiceEnd). */
  practiceStart: number;
  practiceEnd: number;
};

export type WordPlan = {
  index: number;
  chapterIndex: number;
  word: FlowWord;
  from: number;
  durationInFrames: number;
  wordLine: FlowTimelineSegment;
  repeatLine: FlowTimelineSegment;
  /** Window where the "repeat after me" cue is visible. */
  repeatCue: [number, number];
  /** Stage 2 (situation) and Stage 3 (examples) start frames. */
  stage2: number;
  stage3: number;
  situationLine: FlowTimelineSegment;
  examples: ExampleBeat[];
};

export type ChapterPlan = {
  index: number;
  chapter: FlowChapter;
  from: number;
  durationInFrames: number;
  line: FlowTimelineSegment;
};

export type FlowPlan = {
  totalFrames: number;
  intro: { from: number; durationInFrames: number; lines: FlowTimelineSegment[] };
  chapters: ChapterPlan[];
  words: WordPlan[];
  /** The persistent header spans from the first chapter card until the outro. */
  lessonFrom: number;
  lessonTo: number;
  outro: { from: number; durationInFrames: number; lines: FlowTimelineSegment[] };
};

const byKind = (segs: FlowTimelineSegment[], kind: FlowTimelineSegment['kind']) =>
  segs.filter((s) => s.kind === kind);

function one(
  segs: FlowTimelineSegment[],
  pred: (s: FlowTimelineSegment) => boolean,
  what: string,
): FlowTimelineSegment {
  const s = segs.find(pred);
  if (!s) throw new Error(`Timeline is missing ${what}`);
  return s;
}

/** Builds every scene boundary and per-word stage timing from the measured voiceover timeline. */
export function buildFlowPlan(episode: FlowEpisode, timeline: FlowTimeline): FlowPlan {
  const segs = timeline.segments;
  const introLines = byKind(segs, 'intro');
  const outroLines = byKind(segs, 'outro');
  const chapterLines = byKind(segs, 'chapter');
  const words = episode.chapters.flatMap((ch, c) => ch.words.map((w) => ({ w, c })));

  // Ordered scene starts: chapter cards and words interleaved, then the outro
  type Start = { type: 'chapter' | 'word'; idx: number; at: number };
  const starts: Start[] = [];
  chapterLines.forEach((line, idx) =>
    starts.push({ type: 'chapter', idx, at: line.startFrame - SCENE_LEAD_FRAMES }),
  );
  words.forEach((_, idx) => {
    const wl = one(segs, (s) => s.kind === 'word' && s.word === idx, `word line #${idx}`);
    starts.push({ type: 'word', idx, at: wl.startFrame - SCENE_LEAD_FRAMES });
  });
  starts.sort((a, b) => a.at - b.at);

  const outroFrom = outroLines[0].startFrame - SCENE_LEAD_FRAMES;
  const nextStart = (i: number) => (i + 1 < starts.length ? starts[i + 1].at : outroFrom);

  const chapters: ChapterPlan[] = [];
  const wordPlans: WordPlan[] = [];

  starts.forEach((st, i) => {
    const durationInFrames = nextStart(i) - st.at;
    if (st.type === 'chapter') {
      chapters.push({
        index: st.idx,
        chapter: episode.chapters[st.idx],
        from: st.at,
        durationInFrames,
        line: chapterLines[st.idx],
      });
      return;
    }
    const idx = st.idx;
    const mine = segs.filter((s) => s.word === idx);
    const wordLine = one(mine, (s) => s.kind === 'word', `word line #${idx}`);
    const repeatLine = one(mine, (s) => s.kind === 'repeat', `repeat line #${idx}`);
    const situationLine = one(mine, (s) => s.kind === 'situation', `situation #${idx}`);
    const lead = one(mine, (s) => s.kind === 'examples_lead', `examples lead #${idx}`);
    const exLines = mine.filter((s) => s.kind === 'example');
    const sceneEnd = st.at + durationInFrames;

    wordPlans.push({
      index: idx,
      chapterIndex: words[idx].c,
      word: words[idx].w,
      from: st.at,
      durationInFrames,
      wordLine,
      repeatLine,
      repeatCue: [repeatLine.endFrame + 2, situationLine.startFrame - 10],
      stage2: situationLine.startFrame - 8,
      stage3: lead.startFrame - 6,
      situationLine,
      examples: exLines.map((ex, k) => ({
        start: ex.startFrame,
        end: ex.endFrame,
        practiceStart: ex.endFrame + 3,
        practiceEnd: (k + 1 < exLines.length ? exLines[k + 1].startFrame : sceneEnd) - 8,
      })),
    });
  });

  const lessonFrom = chapters.length > 0 ? chapters[0].from : outroFrom;
  return {
    totalFrames: timeline.totalFrames,
    intro: { from: 0, durationInFrames: lessonFrom, lines: introLines },
    chapters,
    words: wordPlans,
    lessonFrom,
    lessonTo: outroFrom,
    outro: {
      from: outroFrom,
      durationInFrames: timeline.totalFrames - outroFrom,
      lines: outroLines,
    },
  };
}

/** The segment being spoken at `frame` (with a short hold after it ends). */
export function activeLine(
  lines: FlowTimelineSegment[],
  frame: number,
  hold = 6,
): FlowTimelineSegment | null {
  return lines.find((s) => frame >= s.startFrame && frame <= s.endFrame + hold) ?? null;
}
