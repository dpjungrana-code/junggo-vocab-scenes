import React from 'react';
import { interpolate } from 'remotion';
import type { ThemeSpec } from '../themes/types';

export interface RubyToken {
  base: string;
  reading?: string;
}

/** A ruby base is a run of kanji directly followed by [reading]; kana before it stays plain (お会計[かいけい]). */
const RUBY_RE = /([\u3005\u3006\u30F6\u4E00-\u9FFF]+)\[([^\]]+)\]/g;

/**
 * Parses tokens like "きのうから 熱[ねつ]が あります。" into base + optional furigana reading.
 * Whitespace is returned as its own token.
 */
export function parseRubyTokens(input: string): RubyToken[] {
  return parseRubyWords(input).flat();
}

/**
 * Same as parseRubyTokens, grouped per space-separated word so a word never breaks across lines.
 */
export function parseRubyWords(input: string): RubyToken[][] {
  const words: RubyToken[][] = [];
  for (const part of input.split(/(\s+)/)) {
    if (part === '') continue;
    if (/^\s+$/.test(part)) {
      words.push([{ base: part }]);
      continue;
    }
    const tokens: RubyToken[] = [];
    let last = 0;
    for (const m of part.matchAll(RUBY_RE)) {
      const idx = m.index ?? 0;
      if (idx > last) tokens.push({ base: part.slice(last, idx) });
      tokens.push({ base: m[1], reading: m[2] });
      last = idx + m[0].length;
    }
    if (last < part.length) tokens.push({ base: part.slice(last) });
    words.push(tokens);
  }
  return words;
}

/** Strips ruby markup: "病院[びょういん]で" → "病院で". */
export function stripRuby(input: string): string {
  return input.replace(RUBY_RE, '$1');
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
  /** Horizontal alignment of wrapped lines. */
  justify?: 'flex-start' | 'center';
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
  justify = 'flex-start',
}) => {
  const resolvedRubySize = rubySize ?? Math.max(18, Math.round(fontSize * 0.36));
  const mainColor = color ?? theme.palette.ink;
  const furiColor = rubyColor ?? theme.palette.secondary;
  const swashWidthPct = interpolate(highlightProgress, [0, 1], [0, 100], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const renderToken = (tok: RubyToken, idx: number, keyPrefix: string) => {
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
  };

  const renderTokens = (segmentText: string, keyPrefix: string) => {
    return parseRubyWords(segmentText).map((word, wIdx) => {
      if (word.length === 1 && /^\s+$/.test(word[0].base)) {
        return renderToken(word[0], wIdx, keyPrefix);
      }
      // Keep each やさしい日本語 word together; lines wrap only at the spaces between words
      return (
        <span
          key={`${keyPrefix}-w-${wIdx}`}
          style={{ display: 'inline-flex', alignItems: 'flex-end', whiteSpace: 'nowrap' }}
        >
          {word.map((tok, tIdx) => renderToken(tok, tIdx, `${keyPrefix}-${wIdx}`))}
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
          justifyContent: justify,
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
        justifyContent: justify,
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
