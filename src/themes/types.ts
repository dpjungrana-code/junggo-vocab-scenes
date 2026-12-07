import type { ThemeId } from '../types/episode';

export interface ThemeSpec {
  id: ThemeId;
  label: string;
  labelJp: string;
  palette: {
    bgPrimary: string;
    bgSecondary: string;
    cardBg: string;
    cardShadow: string;
    ink: string;
    inkMuted: string;
    secondary: string;
    accent: string;
    accentSoft: string;
    highlightSwash: string;
    highlightText: string;
    frameBorder: string;
    gridDotOrLine: string;
    subtitleBg: string;
    subtitleBorder: string;
    subtitleText: string;
    subtitleAccent: string;
    badgeBg: string;
    badgeText: string;
    sealRed: string;
    skinTone: string;
    cheekBlush: string;
    iceBlue: string;
  };
  stroke: {
    width: number;
    thinWidth: number;
    jitter: number;
    overshoot: number;
    boilOnTwos: boolean;
    doublePassChalk: boolean;
    misregisterOffset: { dx: number; dy: number };
    lineCap: 'round' | 'square';
  };
  typography: {
    displayFamily: 'sans' | 'hand' | 'serif';
    bodyFamily: 'sans' | 'hand' | 'serif';
  };
}
