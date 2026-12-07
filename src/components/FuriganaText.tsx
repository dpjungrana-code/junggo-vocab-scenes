import React from 'react';
import { interpolate } from 'remotion';
import type { ThemeSpec } from '../themes/types';

export interface RubyToken {
  base: string;
  reading?: string;
}

/**
 * Parses tokens like "きのうから 熱[ねつ]が あります。" into base + optional furigana reading.
 */
export function parseRubyTokens(input: string): RubyToken[] {
  const tokens: RubyToken[] = [];
  const regex = /([^\s[\]]+)\[([^\]]+)\]|([^\s[\]]+)|(\s+)/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(input)) !== null) {
    if (match[1] && match[2]) {
      tokens.push({ base: match[1], reading: match[2] });
    } else if (match[3]) {
      tokens.push({ base: match[3] });
    } else if (match[4]) {
      tokens.push({ base: match[4] });
    }
  }
  return tokens;
}

interface FuriganaTextProps {
  text: string;
  theme: ThemeSpec;
  fontSize: number;
  rubySize?: number;
  color?: string;
  rubyColor?: string;
  fontFamily: string;
  fontWeight?: number;
  highlightSubstring?: string;
  highlightProgress?: number;
  letterSpacing?: string;
}

export const FuriganaText: React.FC<FuriganaTextProps> = ({
  text,
  theme,
  fontSize,
  rubySize,
  color,
  rubyColor,
  fontFamily,
  fontWeight = 700,
  highlightSubstring,
  highlightProgress = 0,
  letterSpacing = '0.02em',
}) => {
  const resolvedRubySize = rubySize ?? Math.max(18, Math.round(fontSize * 0.36));
  const mainColor = color ?? theme.palette.ink;
  const furiColor = rubyColor ?? theme.palette.secondary;
  const swashWidthPct = interpolate(highlightProgress, [0, 1], [0, 100], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const renderTokens = (segmentText: string, keyPrefix: string) => {
    const tokens = parseRubyTokens(segmentText);
    return tokens.map((tok, idx) => {
      if (!tok.reading) {
        if (/^\s+$/.test(tok.base)) {
          return (
            <span
              key={`${keyPrefix}-sp-${idx}`}
              style={{ display: 'inline-block', width: fontSize * 0.28 }}
            />
          );
        }
        return (
          <span
            key={`${keyPrefix}-tx-${idx}`}
            style={{
              display: 'inline-flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'flex-end',
            }}
          >
            <span
              style={{
                fontSize: resolvedRubySize,
                lineHeight: 1.15,
                visibility: 'hidden',
                userSelect: 'none',
              }}
            >
              あ
            </span>
            <span style={{ lineHeight: 1.18 }}>{tok.base}</span>
          </span>
        );
      }

      return (
        <span
          key={`${keyPrefix}-rb-${idx}`}
          style={{
            display: 'inline-flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'flex-end',
            margin: '0 2px',
          }}
        >
          <span
            style={{
              fontSize: resolvedRubySize,
              lineHeight: 1.15,
              fontWeight: 700,
              color: furiColor,
              letterSpacing: '0.03em',
              marginBottom: Math.max(3, Math.round(fontSize * 0.06)),
              whiteSpace: 'nowrap',
            }}
          >
            {tok.reading}
          </span>
          <span style={{ lineHeight: 1.18 }}>{tok.base}</span>
        </span>
      );
    });
  };

  if (highlightSubstring && text.includes(highlightSubstring)) {
    const startIdx = text.indexOf(highlightSubstring);
    const before = text.slice(0, startIdx);
    const target = highlightSubstring;
    const after = text.slice(startIdx + target.length);

    return (
      <div
        style={{
          display: 'inline-flex',
          flexWrap: 'wrap',
          alignItems: 'flex-end',
          fontFamily,
          fontSize,
          fontWeight,
          color: mainColor,
          letterSpacing,
        }}
      >
        {before ? renderTokens(before, 'pre') : null}
        <span
          style={{
            position: 'relative',
            display: 'inline-flex',
            alignItems: 'flex-end',
            padding: '0 8px',
          }}
        >
          <span
            style={{
              position: 'absolute',
              left: 0,
              bottom: 4,
              height: Math.round(fontSize * 0.44),
              width: `${swashWidthPct}%`,
              backgroundColor: theme.palette.highlightSwash,
              borderRadius: 6,
              zIndex: 0,
            }}
          />
          <span
            style={{
              position: 'relative',
              zIndex: 1,
              display: 'inline-flex',
              alignItems: 'flex-end',
            }}
          >
            {renderTokens(target, 'hl')}
          </span>
        </span>
        {after ? renderTokens(after, 'post') : null}
      </div>
    );
  }

  return (
    <div
      style={{
        display: 'inline-flex',
        flexWrap: 'wrap',
        alignItems: 'flex-end',
        fontFamily,
        fontSize,
        fontWeight,
        color: mainColor,
        letterSpacing,
      }}
    >
      {renderTokens(text, 'all')}
    </div>
  );
};
