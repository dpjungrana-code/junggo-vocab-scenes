import type { ThemeId } from '../types/episode';
import { chalkboardTheme } from './chalkboard';
import { sketchnoteTheme } from './sketchnote';
import type { ThemeSpec } from './types';
import { ukiyoeTheme } from './ukiyoe';
import { whiteboardTheme } from './whiteboard';

export const THEMES: Record<ThemeId, ThemeSpec> = {
  whiteboard: whiteboardTheme,
  chalkboard: chalkboardTheme,
  sketchnote: sketchnoteTheme,
  ukiyoe: ukiyoeTheme,
};

export function getTheme(id: ThemeId): ThemeSpec {
  return THEMES[id] ?? whiteboardTheme;
}

export type { ThemeSpec } from './types';
export { getThemeFontFamily, FONT_FAMILIES } from './fonts';
export { whiteboardTheme, chalkboardTheme, sketchnoteTheme, ukiyoeTheme };
