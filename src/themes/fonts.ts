import { loadFont as loadKleeOne } from '@remotion/google-fonts/KleeOne';
import { loadFont as loadNotoSansJP } from '@remotion/google-fonts/NotoSansJP';
import { loadFont as loadShipporiMincho } from '@remotion/google-fonts/ShipporiMincho';
import type { ThemeSpec } from './types';

const notoSansJp = loadNotoSansJP('normal', {
  weights: ['400', '700'],
  subsets: ['japanese', 'latin'],
  ignoreTooManyRequestsWarning: true,
});

const kleeOne = loadKleeOne('normal', {
  weights: ['400', '600'],
  subsets: ['japanese', 'latin'],
  ignoreTooManyRequestsWarning: true,
});

const shipporiMincho = loadShipporiMincho('normal', {
  weights: ['400', '700'],
  subsets: ['japanese', 'latin'],
  ignoreTooManyRequestsWarning: true,
});

export const FONT_FAMILIES = {
  sans: `${notoSansJp.fontFamily}, "Hiragino Maru Gothic ProN", "Hiragino Sans", sans-serif`,
  hand: `${kleeOne.fontFamily}, ${notoSansJp.fontFamily}, "Hiragino Maru Gothic ProN", sans-serif`,
  serif: `${shipporiMincho.fontFamily}, "Hiragino Mincho ProN", serif`,
} as const;

export function getThemeFontFamily(
  theme: ThemeSpec,
  role: 'display' | 'body' = 'display',
): string {
  const key = role === 'display' ? theme.typography.displayFamily : theme.typography.bodyFamily;
  return FONT_FAMILIES[key];
}

export async function waitForThemeFonts(): Promise<void> {
  await Promise.all([
    notoSansJp.waitUntilDone(),
    kleeOne.waitUntilDone(),
    shipporiMincho.waitUntilDone(),
  ]);
}
