import React from 'react';
import type { ThemeSpec } from '../../themes/types';
import type { FlowChapter } from '../../types/flow';
import { FuriganaText } from '../FuriganaText';
import { BRAND } from '../branding/JungGoLogo';

type FlowStepStripProps = {
  chapters: FlowChapter[];
  /** Index of the current chapter, or -1 to show all steps neutrally. */
  current: number;
  theme: ThemeSpec;
  bodyFont: string;
  displayFont: string;
  nodeSize?: number;
};

/** Chronological hospital flow: 受付 → 診察 → 薬局・お会計 → 入院・退院. */
export const FlowStepStrip: React.FC<FlowStepStripProps> = ({
  chapters,
  current,
  theme,
  bodyFont,
  displayFont,
  nodeSize = 46,
}) => {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start' }}>
      {chapters.map((ch, i) => {
        const done = current >= 0 && i < current;
        const active = i === current;
        const color = active ? theme.palette.accent : done ? BRAND.green : '#B9BDC6';
        return (
          <React.Fragment key={i}>
            {i > 0 ? (
              <div
                style={{
                  width: 64,
                  height: 3,
                  marginTop: nodeSize / 2 - 1.5,
                  borderRadius: 2,
                  backgroundColor: done || active ? BRAND.green : '#DCD8CC',
                }}
              />
            ) : null}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 10,
                width: 190,
              }}
            >
              <div
                style={{
                  width: nodeSize,
                  height: nodeSize,
                  borderRadius: '50%',
                  backgroundColor: active ? theme.palette.accent : done ? BRAND.green : '#FFFFFF',
                  border: `3px solid ${color}`,
                  color: active || done ? '#FFFFFF' : '#9AA0AA',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: bodyFont,
                  fontSize: nodeSize * 0.46,
                  fontWeight: 700,
                  boxSizing: 'border-box',
                }}
              >
                {done ? '✓' : i + 1}
              </div>
              <FuriganaText
                text={ch.titleJpRuby}
                theme={theme}
                fontSize={26}
                rubySize={12}
                fontFamily={displayFont}
                color={active ? theme.palette.ink : theme.palette.inkMuted}
                rubyColor={active ? BRAND.green : '#9AA0AA'}
                justify="center"
              />
              <span
                style={{
                  fontFamily: bodyFont,
                  fontSize: 18,
                  fontWeight: 600,
                  color: active ? BRAND.greenDeep : '#9AA0AA',
                  whiteSpace: 'nowrap',
                }}
              >
                {ch.titleEn}
              </span>
            </div>
          </React.Fragment>
        );
      })}
    </div>
  );
};
