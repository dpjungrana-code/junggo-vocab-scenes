import type React from 'react';
import { Easing, interpolate } from 'remotion';

const CLAMP = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

/** Fade + slight rise, starting at `start` (same frame space as `frame`). */
export const fadeUp = (frame: number, start: number, rise = 20): React.CSSProperties => ({
  opacity: interpolate(frame, [start, start + 10], [0, 1], CLAMP),
  translate: interpolate(frame, [start, start + 14], [`0px ${rise}px`, '0px 0px'], {
    ...CLAMP,
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  }),
});

/** Opacity for an element visible inside [from, to) with short fades on both ends. */
export const windowOpacity = (frame: number, from: number, to: number, fade = 8): number => {
  if (to - from < fade * 2) return 0;
  return Math.min(
    interpolate(frame, [from, from + fade], [0, 1], CLAMP),
    interpolate(frame, [to - fade, to], [1, 0], CLAMP),
  );
};
