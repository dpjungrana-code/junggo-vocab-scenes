import React, { useMemo } from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { clamp } from '../../engine/math';
import {
  sketchArrow,
  sketchCircle,
  sketchLine,
  sketchRoundedRect,
  sketchWave,
  toSketchStroke,
  type SketchStroke,
} from '../../engine/sketch';
import type { ThemeSpec } from '../../themes/types';
import { AnimatedSketchPath } from '../SketchPrimitives';
import { BRAND } from '../branding/JungGoLogo';

export const SYM_ILLU_W = 600;
export const SYM_ILLU_H = 480;

type SymTone = 'ink' | 'sym' | 'green' | 'blue' | 'red' | 'muted' | 'white' | 'yellow' | 'none';
type SymFill =
  | 'white'
  | 'skin'
  | 'symSoft'
  | 'sym'
  | 'greenSoft'
  | 'green'
  | 'blueSoft'
  | 'ice'
  | 'cream'
  | 'yellow'
  | 'redSoft'
  | 'red'
  | 'ink'
  | 'paleGreen';

type Common = { ink?: SymTone; fill?: SymFill; sw?: number };
type SymShape =
  | ({ t: 'rr'; x: number; y: number; w: number; h: number; r: number } & Common)
  | ({ t: 'circle'; cx: number; cy: number; r: number } & Common)
  | ({ t: 'line'; x1: number; y1: number; x2: number; y2: number } & Common)
  | ({ t: 'poly'; pts: number[]; closed?: boolean } & Common)
  | ({ t: 'wave'; x1: number; y1: number; x2: number; y2: number; amp: number; cycles: number } & Common)
  | ({ t: 'arrow'; x1: number; y1: number; x2: number; y2: number } & Common)
  | {
      t: 'text';
      x: number;
      y: number;
      text: string;
      size: number;
      ink?: SymTone;
      weight?: number;
    };

type SymSpec = {
  accent: string;
  soft: string;
  shapes: SymShape[];
};

const arc = (cx: number, cy: number, r: number, a0: number, a1: number, n = 14): number[] => {
  const pts: number[] = [];
  for (let i = 0; i <= n; i++) {
    const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180;
    pts.push(cx + r * Math.cos(a), cy + r * Math.sin(a));
  }
  return pts;
};

const starPts = (cx: number, cy: number, rOut: number, rIn: number): number[] => {
  const pts: number[] = [];
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? rOut : rIn;
    const a = (i * Math.PI) / 4;
    pts.push(cx + r * Math.cos(a), cy + r * Math.sin(a));
  }
  return pts;
};

/** Soft rounded whiteboard card framing each symptom illustration. */
const cardFrame = (label: string): SymShape[] => [
  { t: 'rr', x: 76, y: 40, w: 448, h: 398, r: 32, fill: 'white', ink: 'ink', sw: 4.5 },
  { t: 'rr', x: 184, y: 368, w: 232, h: 48, r: 24, fill: 'symSoft', ink: 'none' },
  { t: 'text', x: 300, y: 402, text: label, size: 28, ink: 'sym', weight: 700 },
];

const SYM_SPECS: Record<string, SymSpec> = {
  sym_headache: {
    accent: '#D9534F',
    soft: '#FDE8E4',
    shapes: [
      ...cardFrame('あたま · ズキズキ'),
      // Body + head
      { t: 'rr', x: 222, y: 242, w: 156, h: 108, r: 46, fill: 'blueSoft', ink: 'ink', sw: 4.5 },
      { t: 'circle', cx: 300, cy: 174, r: 66, fill: 'skin', ink: 'ink', sw: 4.5 },
      // Hair cap
      { t: 'poly', pts: arc(300, 166, 66, 195, 345, 14), closed: true, fill: 'ink', ink: 'ink', sw: 3 },
      // Wincing brows + eyes + wavy mouth
      { t: 'line', x1: 262, y1: 156, x2: 286, y2: 168, ink: 'ink', sw: 4 },
      { t: 'line', x1: 338, y1: 156, x2: 314, y2: 168, ink: 'ink', sw: 4 },
      { t: 'line', x1: 266, y1: 176, x2: 286, y2: 176, ink: 'ink', sw: 4 },
      { t: 'line', x1: 314, y1: 176, x2: 334, y2: 176, ink: 'ink', sw: 4 },
      { t: 'wave', x1: 278, y1: 204, x2: 322, y2: 204, amp: 4, cycles: 2, ink: 'ink', sw: 3.5 },
      // Hands holding temples
      { t: 'circle', cx: 224, cy: 184, r: 22, fill: 'skin', ink: 'ink', sw: 4 },
      { t: 'circle', cx: 376, cy: 184, r: 22, fill: 'skin', ink: 'ink', sw: 4 },
      // Red headache lightning zaps
      { t: 'poly', pts: [188, 98, 218, 118, 200, 128, 232, 146], ink: 'sym', sw: 5.5 },
      { t: 'poly', pts: [412, 98, 382, 118, 400, 128, 368, 146], ink: 'sym', sw: 5.5 },
      { t: 'poly', pts: [300, 62, 314, 86, 294, 92, 308, 112], ink: 'sym', sw: 5 },
    ],
  },

  sym_stomachache: {
    accent: '#D96B43',
    soft: '#FDECE4',
    shapes: [
      ...cardFrame('おなかが いたい'),
      // Head + torso
      { t: 'circle', cx: 300, cy: 120, r: 44, fill: 'skin', ink: 'ink', sw: 4 },
      { t: 'line', x1: 276, y1: 112, x2: 292, y2: 120, ink: 'ink', sw: 3.5 },
      { t: 'line', x1: 324, y1: 112, x2: 308, y2: 120, ink: 'ink', sw: 3.5 },
      { t: 'wave', x1: 282, y1: 138, x2: 318, y2: 138, amp: 3.5, cycles: 2, ink: 'ink', sw: 3.2 },
      { t: 'rr', x: 214, y: 170, w: 172, h: 178, r: 50, fill: 'blueSoft', ink: 'ink', sw: 4.5 },
      // Pain area on stomach
      { t: 'circle', cx: 300, cy: 264, r: 46, fill: 'symSoft', ink: 'sym', sw: 4 },
      { t: 'poly', pts: arc(300, 264, 24, 0, 310, 16), ink: 'sym', sw: 4.5 },
      // Hands clutching stomach
      { t: 'rr', x: 214, y: 238, w: 66, h: 36, r: 18, fill: 'skin', ink: 'ink', sw: 3.8 },
      { t: 'rr', x: 320, y: 238, w: 66, h: 36, r: 18, fill: 'skin', ink: 'ink', sw: 3.8 },
      // Pain sparks
      { t: 'poly', pts: [176, 244, 196, 256, 178, 266, 198, 280], ink: 'sym', sw: 4.5 },
      { t: 'poly', pts: [424, 244, 404, 256, 422, 266, 402, 280], ink: 'sym', sw: 4.5 },
    ],
  },

  sym_throat: {
    accent: '#C97A1A',
    soft: '#FEF3DF',
    shapes: [
      ...cardFrame('のどが いたい'),
      // Shoulders + neck + head
      { t: 'rr', x: 204, y: 256, w: 192, h: 96, r: 44, fill: 'blueSoft', ink: 'ink', sw: 4.5 },
      { t: 'rr', x: 268, y: 196, w: 64, h: 72, r: 16, fill: 'skin', ink: 'ink', sw: 4 },
      { t: 'circle', cx: 300, cy: 136, r: 56, fill: 'skin', ink: 'ink', sw: 4.5 },
      { t: 'circle', cx: 280, cy: 130, r: 5, fill: 'ink', ink: 'none' },
      { t: 'circle', cx: 320, cy: 130, r: 5, fill: 'ink', ink: 'none' },
      { t: 'poly', pts: arc(300, 162, 14, 200, 340, 8), ink: 'ink', sw: 3.5 },
      // Glowing throat pain ring + rays
      { t: 'circle', cx: 300, cy: 232, r: 28, fill: 'symSoft', ink: 'sym', sw: 4.5 },
      { t: 'line', x1: 234, y1: 214, x2: 262, y2: 224, ink: 'red', sw: 4.5 },
      { t: 'line', x1: 230, y1: 242, x2: 260, y2: 238, ink: 'red', sw: 4.5 },
      { t: 'line', x1: 366, y1: 214, x2: 338, y2: 224, ink: 'red', sw: 4.5 },
      { t: 'line', x1: 370, y1: 242, x2: 340, y2: 238, ink: 'red', sw: 4.5 },
      // Hand gently touching neck
      { t: 'rr', x: 320, y: 218, w: 54, h: 30, r: 14, fill: 'skin', ink: 'ink', sw: 3.5 },
    ],
  },

  sym_cough: {
    accent: '#2B8A9E',
    soft: '#E2F4F8',
    shapes: [
      ...cardFrame('せき · ゴホゴホ'),
      // Side-facing coughing person
      { t: 'rr', x: 144, y: 236, w: 152, h: 112, r: 44, fill: 'blueSoft', ink: 'ink', sw: 4.5 },
      { t: 'circle', cx: 222, cy: 156, r: 62, fill: 'skin', ink: 'ink', sw: 4.5 },
      { t: 'line', x1: 236, y1: 144, x2: 256, y2: 150, ink: 'ink', sw: 4 },
      { t: 'circle', cx: 268, cy: 182, r: 12, fill: 'redSoft', ink: 'ink', sw: 3.2 },
      // Hand near mouth
      { t: 'rr', x: 254, y: 196, w: 48, h: 32, r: 14, fill: 'skin', ink: 'ink', sw: 3.8 },
      // Cough puff waves
      { t: 'poly', pts: arc(290, 182, 46, -38, 38, 12), ink: 'sym', sw: 5 },
      { t: 'poly', pts: arc(306, 182, 74, -40, 40, 14), ink: 'sym', sw: 4.5 },
      { t: 'poly', pts: arc(322, 182, 102, -38, 38, 14), ink: 'sym', sw: 4 },
      { t: 'circle', cx: 432, cy: 144, r: 8, fill: 'symSoft', ink: 'sym', sw: 3 },
      { t: 'circle', cx: 454, cy: 184, r: 10, fill: 'symSoft', ink: 'sym', sw: 3 },
      { t: 'circle', cx: 432, cy: 224, r: 7, fill: 'symSoft', ink: 'sym', sw: 3 },
    ],
  },

  sym_runny_nose: {
    accent: '#3A6CC6',
    soft: '#E5EEFC',
    shapes: [
      ...cardFrame('はなみずが でる'),
      // Head + shoulders
      { t: 'rr', x: 188, y: 244, w: 168, h: 106, r: 44, fill: 'blueSoft', ink: 'ink', sw: 4.5 },
      { t: 'circle', cx: 272, cy: 162, r: 64, fill: 'skin', ink: 'ink', sw: 4.5 },
      { t: 'circle', cx: 250, cy: 152, r: 5.5, fill: 'ink', ink: 'none' },
      { t: 'circle', cx: 294, cy: 152, r: 5.5, fill: 'ink', ink: 'none' },
      // Reddish nose + blue droplet
      { t: 'circle', cx: 272, cy: 174, r: 11, fill: 'redSoft', ink: 'red', sw: 3 },
      { t: 'poly', pts: [272, 188, 260, 214, 272, 224, 284, 214], closed: true, fill: 'ice', ink: 'sym', sw: 3.5 },
      { t: 'poly', pts: arc(272, 206, 12, 210, 330, 8), ink: 'ink', sw: 3.2 },
      // Tissue box on the right
      { t: 'rr', x: 378, y: 268, w: 112, h: 68, r: 12, fill: 'white', ink: 'ink', sw: 4 },
      { t: 'rr', x: 386, y: 276, w: 96, h: 20, r: 8, fill: 'symSoft', ink: 'none' },
      { t: 'poly', pts: [414, 268, 422, 218, 456, 228, 444, 268], closed: true, fill: 'white', ink: 'sym', sw: 3.5 },
    ],
  },

  sym_fatigue: {
    accent: '#6B5BB8',
    soft: '#ECE9FA',
    shapes: [
      ...cardFrame('からだが だるい'),
      // Slumped tired person
      { t: 'rr', x: 164, y: 236, w: 168, h: 112, r: 44, fill: 'symSoft', ink: 'ink', sw: 4.5 },
      { t: 'circle', cx: 248, cy: 166, r: 58, fill: 'skin', ink: 'ink', sw: 4.5 },
      // Heavy half-closed eyes
      { t: 'line', x1: 218, y1: 160, x2: 238, y2: 164, ink: 'ink', sw: 4 },
      { t: 'line', x1: 278, y1: 160, x2: 258, y2: 164, ink: 'ink', sw: 4 },
      { t: 'line', x1: 232, y1: 194, x2: 264, y2: 194, ink: 'ink', sw: 3.5 },
      // Sweat drop
      { t: 'poly', pts: [316, 134, 306, 154, 316, 162, 326, 154], closed: true, fill: 'ice', ink: 'blue', sw: 3 },
      // Low battery icon on right
      { t: 'rr', x: 374, y: 122, w: 84, h: 152, r: 16, fill: 'white', ink: 'ink', sw: 4.5 },
      { t: 'rr', x: 398, y: 104, w: 36, h: 18, r: 6, fill: 'ink', ink: 'ink', sw: 3 },
      { t: 'rr', x: 386, y: 232, w: 60, h: 30, r: 8, fill: 'red', ink: 'none' },
      { t: 'text', x: 416, y: 190, text: '10%', size: 28, ink: 'red', weight: 700 },
    ],
  },

  sym_chills: {
    accent: '#2E7EA8',
    soft: '#E0F2FA',
    shapes: [
      ...cardFrame('さむけ · ブルブル'),
      // Shivering person hugging self
      { t: 'rr', x: 222, y: 236, w: 156, h: 112, r: 44, fill: 'ice', ink: 'ink', sw: 4.5 },
      { t: 'circle', cx: 300, cy: 156, r: 58, fill: 'skin', ink: 'ink', sw: 4.5 },
      { t: 'circle', cx: 280, cy: 150, r: 5, fill: 'ink', ink: 'none' },
      { t: 'circle', cx: 320, cy: 150, r: 5, fill: 'ink', ink: 'none' },
      { t: 'wave', x1: 280, y1: 182, x2: 320, y2: 182, amp: 4, cycles: 3, ink: 'ink', sw: 3.5 },
      // Crossed arms
      { t: 'line', x1: 236, y1: 284, x2: 364, y2: 284, ink: 'ink', sw: 4 },
      // Shiver waves on both sides
      { t: 'wave', x1: 166, y1: 132, x2: 166, y2: 298, amp: 9, cycles: 4, ink: 'sym', sw: 4 },
      { t: 'wave', x1: 434, y1: 132, x2: 434, y2: 298, amp: 9, cycles: 4, ink: 'sym', sw: 4 },
      // Snowflake on upper right
      { t: 'line', x1: 458, y1: 86, x2: 458, y2: 126, ink: 'sym', sw: 3.5 },
      { t: 'line', x1: 438, y1: 106, x2: 478, y2: 106, ink: 'sym', sw: 3.5 },
      { t: 'line', x1: 444, y1: 92, x2: 472, y2: 120, ink: 'sym', sw: 3 },
      { t: 'line', x1: 472, y1: 92, x2: 444, y2: 120, ink: 'sym', sw: 3 },
    ],
  },

  sym_nausea: {
    accent: '#5E8C5A',
    soft: '#E6F4E4',
    shapes: [
      ...cardFrame('はきけ · ムカムカ'),
      // Pale-green queasy face
      { t: 'rr', x: 214, y: 242, w: 172, h: 108, r: 44, fill: 'blueSoft', ink: 'ink', sw: 4.5 },
      { t: 'circle', cx: 300, cy: 160, r: 62, fill: 'paleGreen', ink: 'ink', sw: 4.5 },
      { t: 'poly', pts: arc(276, 152, 10, 15, 165, 8), ink: 'ink', sw: 3.5 },
      { t: 'poly', pts: arc(324, 152, 10, 15, 165, 8), ink: 'ink', sw: 3.5 },
      { t: 'wave', x1: 274, y1: 186, x2: 326, y2: 186, amp: 5, cycles: 2, ink: 'ink', sw: 3.8 },
      // Hand near mouth
      { t: 'rr', x: 302, y: 194, w: 54, h: 34, r: 16, fill: 'skin', ink: 'ink', sw: 3.8 },
      // Queasy waves rising
      { t: 'wave', x1: 168, y1: 132, x2: 168, y2: 232, amp: 10, cycles: 3, ink: 'sym', sw: 4 },
      { t: 'wave', x1: 432, y1: 132, x2: 432, y2: 232, amp: 10, cycles: 3, ink: 'sym', sw: 4 },
    ],
  },

  sym_dizzy: {
    accent: '#8E5BB8',
    soft: '#F2E9FA',
    shapes: [
      ...cardFrame('めまい · クラクラ'),
      // Dizzy person with spiral eyes + spinning stars above head
      { t: 'rr', x: 218, y: 244, w: 164, h: 106, r: 44, fill: 'symSoft', ink: 'ink', sw: 4.5 },
      { t: 'circle', cx: 300, cy: 174, r: 58, fill: 'skin', ink: 'ink', sw: 4.5 },
      // Spiral eyes
      { t: 'poly', pts: arc(276, 166, 12, 0, 300, 12), ink: 'ink', sw: 3.2 },
      { t: 'poly', pts: arc(324, 166, 12, 0, 300, 12), ink: 'ink', sw: 3.2 },
      { t: 'circle', cx: 300, cy: 202, r: 9, ink: 'ink', sw: 3.2 },
      // Spinning halo rings above head
      { t: 'poly', pts: arc(300, 96, 84, 150, 390, 20), ink: 'sym', sw: 4.5 },
      { t: 'poly', pts: arc(300, 82, 54, 160, 380, 16), ink: 'sym', sw: 4 },
      // Spinning stars
      { t: 'poly', pts: starPts(196, 102, 16, 6), closed: true, fill: 'yellow', ink: 'sym', sw: 3 },
      { t: 'poly', pts: starPts(404, 102, 16, 6), closed: true, fill: 'yellow', ink: 'sym', sw: 3 },
    ],
  },

  sym_itchy: {
    accent: '#C85A82',
    soft: '#FCE8F0',
    shapes: [
      ...cardFrame('かゆい'),
      // Forearm / skin patch
      { t: 'rr', x: 146, y: 158, w: 308, h: 112, r: 54, fill: 'skin', ink: 'ink', sw: 4.5 },
      // Red rash dots
      { t: 'circle', cx: 246, cy: 202, r: 10, fill: 'sym', ink: 'none' },
      { t: 'circle', cx: 294, cy: 190, r: 9, fill: 'sym', ink: 'none' },
      { t: 'circle', cx: 280, cy: 232, r: 11, fill: 'sym', ink: 'none' },
      { t: 'circle', cx: 332, cy: 214, r: 9, fill: 'sym', ink: 'none' },
      { t: 'circle', cx: 356, cy: 236, r: 7, fill: 'sym', ink: 'none' },
      // Scratching zigzag waves above
      { t: 'wave', x1: 214, y1: 114, x2: 386, y2: 114, amp: 10, cycles: 4, ink: 'sym', sw: 4.5 },
      { t: 'line', x1: 266, y1: 132, x2: 246, y2: 154, ink: 'sym', sw: 4 },
      { t: 'line', x1: 300, y1: 132, x2: 280, y2: 154, ink: 'sym', sw: 4 },
      { t: 'line', x1: 334, y1: 132, x2: 314, y2: 154, ink: 'sym', sw: 4 },
    ],
  },

  sym_swollen: {
    accent: '#D4604A',
    soft: '#FDEAE6',
    shapes: [
      ...cardFrame('はれている'),
      // Leg & swollen ankle / foot silhouette
      { t: 'rr', x: 222, y: 84, w: 84, h: 170, r: 22, fill: 'skin', ink: 'ink', sw: 4.5 },
      // Swollen bump
      { t: 'circle', cx: 296, cy: 248, r: 62, fill: 'symSoft', ink: 'sym', sw: 4.5 },
      // Foot
      { t: 'rr', x: 222, y: 262, w: 186, h: 66, r: 30, fill: 'skin', ink: 'ink', sw: 4.5 },
      // Red swelling arcs radiating outward
      { t: 'poly', pts: arc(308, 244, 82, -55, 45, 12), ink: 'red', sw: 4.5 },
      { t: 'poly', pts: arc(318, 244, 102, -50, 40, 12), ink: 'red', sw: 4 },
      { t: 'line', x1: 274, y1: 228, x2: 318, y2: 228, ink: 'red', sw: 4 },
      { t: 'line', x1: 296, y1: 206, x2: 296, y2: 250, ink: 'red', sw: 4 },
    ],
  },

  sym_allergy: {
    accent: '#2F7A50',
    soft: '#E4F1E8',
    shapes: [
      ...cardFrame('アレルギーが ある'),
      // Medicine capsule + prohibition circle (e.g. drug allergy)
      { t: 'rr', x: 164, y: 170, w: 136, h: 58, r: 29, fill: 'white', ink: 'ink', sw: 4.5 },
      { t: 'rr', x: 232, y: 174, w: 64, h: 50, r: 24, fill: 'blueSoft', ink: 'none' },
      { t: 'line', x1: 232, y1: 170, x2: 232, y2: 228, ink: 'ink', sw: 4 },
      // Red warning / no circle over allergen
      { t: 'circle', cx: 232, cy: 199, r: 88, ink: 'red', sw: 7 },
      { t: 'line', x1: 170, y1: 137, x2: 294, y2: 261, ink: 'red', sw: 7 },
      // Warning triangle + exclamation on the right
      {
        t: 'poly',
        pts: [414, 122, 478, 250, 350, 250],
        closed: true,
        fill: 'yellow',
        ink: 'ink',
        sw: 4.5,
      },
      { t: 'line', x1: 414, y1: 166, x2: 414, y2: 210, ink: 'ink', sw: 7 },
      { t: 'circle', cx: 414, cy: 230, r: 5.5, fill: 'ink', ink: 'none' },
    ],
  },
};

export const SYMPTOM_SCENE_KEYS = Object.keys(SYM_SPECS);

type SymptomIllustrationProps = {
  scene: string;
  theme: ThemeSpec;
  startFrame: number;
  fontFamily: string;
  width: number;
};

const STEP = 2;

export const SymptomIllustration: React.FC<SymptomIllustrationProps> = ({
  scene,
  theme,
  startFrame,
  fontFamily,
  width,
}) => {
  const frame = useCurrentFrame();
  const height = (width / SYM_ILLU_W) * SYM_ILLU_H;
  const spec = SYM_SPECS[scene];

  const strokes = useMemo(() => {
    if (!spec) return [];
    const jitter = theme.stroke.jitter;
    return spec.shapes.map((s, i): SketchStroke[] => {
      const seed = 2100 + i * 7;
      if ('ink' in s && s.ink === 'none') return [];
      switch (s.t) {
        case 'rr':
          return [sketchRoundedRect(s.x, s.y, s.w, s.h, s.r, { seed, jitter })];
        case 'circle':
          return [sketchCircle(s.cx, s.cy, s.r, { seed, jitter: Math.min(jitter, s.r * 0.05) })];
        case 'line':
          return [sketchLine(s.x1, s.y1, s.x2, s.y2, { seed, jitter, overshoot: 2 })];
        case 'poly':
          return [
            toSketchStroke(s.closed ? [...s.pts, s.pts[0], s.pts[1]] : s.pts, {
              seed,
              jitter: jitter * 0.7,
            }),
          ];
        case 'wave':
          return [sketchWave(s.x1, s.y1, s.x2, s.y2, s.amp, s.cycles, { seed, jitter: 0.4 })];
        case 'arrow':
          return sketchArrow(s.x1, s.y1, s.x2, s.y2, { seed, jitter, headSize: 18 });
        default:
          return [];
      }
    });
  }, [spec, theme.stroke.jitter]);

  if (!spec) {
    throw new Error(`Unknown symptom scene "${scene}"`);
  }

  const inkColor = (ink: SymTone | undefined): string => {
    switch (ink ?? 'ink') {
      case 'sym':
        return spec.accent;
      case 'green':
        return BRAND.green;
      case 'blue':
        return BRAND.blue;
      case 'red':
        return BRAND.red;
      case 'muted':
        return '#5A606D';
      case 'white':
        return '#FFFFFF';
      case 'yellow':
        return '#F2B632';
      case 'none':
        return 'none';
      default:
        return theme.palette.ink;
    }
  };

  const fillColor = (fill: SymFill | undefined): string => {
    switch (fill) {
      case undefined:
        return 'none';
      case 'white':
        return '#FFFFFF';
      case 'skin':
        return theme.palette.skinTone;
      case 'symSoft':
        return spec.soft;
      case 'sym':
        return spec.accent;
      case 'greenSoft':
        return BRAND.greenSoft;
      case 'green':
        return BRAND.green;
      case 'blueSoft':
        return BRAND.blueSoft;
      case 'ice':
        return theme.palette.iceBlue;
      case 'cream':
        return '#F6EBD2';
      case 'yellow':
        return '#FFD95E';
      case 'redSoft':
        return BRAND.redSoft;
      case 'red':
        return BRAND.red;
      case 'ink':
        return theme.palette.ink;
      case 'paleGreen':
        return '#DCF0D9';
    }
  };

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${SYM_ILLU_W} ${SYM_ILLU_H}`}
      style={{ overflow: 'visible' }}
    >
      {spec.shapes.map((s, i) => {
        const start = startFrame + i * STEP;
        const appear = interpolate(frame, [start, start + 8], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });
        if (s.t === 'text') {
          return (
            <text
              key={i}
              x={s.x}
              y={s.y}
              textAnchor="middle"
              fontFamily={fontFamily}
              fontSize={s.size}
              fontWeight={s.weight ?? 700}
              fill={inkColor(s.ink)}
              opacity={appear}
            >
              {s.text}
            </text>
          );
        }
        const fill = fillColor(s.fill);
        const sw = s.sw ?? theme.stroke.width * 0.82;
        const color = inkColor(s.ink);
        const fillEl =
          fill === 'none' ? null : s.t === 'rr' ? (
            <rect x={s.x} y={s.y} width={s.w} height={s.h} rx={s.r} fill={fill} opacity={appear} />
          ) : s.t === 'circle' ? (
            <circle cx={s.cx} cy={s.cy} r={s.r} fill={fill} opacity={appear} />
          ) : s.t === 'poly' ? (
            <polygon points={s.pts.join(' ')} fill={fill} opacity={appear} />
          ) : null;
        return (
          <g key={i}>
            {fillEl}
            {strokes[i].map((st, k) => {
              const dur = clamp(Math.round(st.length / 40), 5, 14);
              return (
                <AnimatedSketchPath
                  key={k}
                  stroke={st}
                  color={color}
                  strokeWidth={sw}
                  startFrame={start + k * 2}
                  endFrame={start + k * 2 + dur}
                  lineCap="round"
                />
              );
            })}
          </g>
        );
      })}
    </svg>
  );
};
