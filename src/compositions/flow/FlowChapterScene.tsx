import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { FuriganaText } from '../../components/FuriganaText';
import { BRAND } from '../../components/branding/JungGoLogo';
import { FlowStepStrip } from '../../components/flow/FlowStepStrip';
import { FlowSubtitle } from '../../components/flow/FlowSubtitle';
import { fadeUp } from '../../components/flow/motion';
import type { ChapterPlan } from '../../engine/flowPlan';
import type { ThemeSpec } from '../../themes/types';
import type { FlowChapter } from '../../types/flow';

type FlowChapterSceneProps = {
  plan: ChapterPlan;
  chapters: FlowChapter[];
  theme: ThemeSpec;
  bodyFont: string;
  displayFont: string;
};

/** Short chapter card that keeps the chronological order clear: 受付 → 診察 → 薬局 → 入院・退院. */
export const FlowChapterScene: React.FC<FlowChapterSceneProps> = ({
  plan,
  chapters,
  theme,
  bodyFont,
  displayFont,
}) => {
  const frame = useCurrentFrame();
  const abs = frame + plan.from;
  const end = plan.from + plan.durationInFrames;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        opacity: Math.min(
          interpolate(abs, [plan.from, plan.from + 8], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
          interpolate(abs, [end - 8, end], [1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        ),
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: 230,
          left: 0,
          right: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <div
          style={{
            fontFamily: bodyFont,
            fontSize: 24,
            fontWeight: 700,
            letterSpacing: '0.2em',
            color: BRAND.green,
            ...fadeUp(abs, plan.from + 2),
          }}
        >
          STEP {plan.index + 1} / {chapters.length}
        </div>
        <div style={{ marginTop: 18, ...fadeUp(abs, plan.from + 6) }}>
          <FuriganaText
            text={plan.chapter.titleJpRuby}
            theme={theme}
            fontSize={104}
            rubySize={34}
            fontFamily={displayFont}
            justify="center"
          />
        </div>
        <div
          style={{
            marginTop: 8,
            fontFamily: bodyFont,
            fontSize: 46,
            fontWeight: 700,
            color: theme.palette.accent,
            ...fadeUp(abs, plan.from + 12),
          }}
        >
          {plan.chapter.titleEn}
        </div>

        <div style={{ marginTop: 70, ...fadeUp(abs, plan.from + 16, 12) }}>
          <FlowStepStrip
            chapters={chapters}
            current={plan.index}
            theme={theme}
            bodyFont={bodyFont}
            displayFont={displayFont}
          />
        </div>
      </div>

      <FlowSubtitle lines={[plan.line]} theme={theme} fontFamily={bodyFont} from={plan.from} />
    </div>
  );
};
