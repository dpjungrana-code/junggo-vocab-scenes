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
import { DEPARTMENT_SCENE_KEYS, DepartmentIllustration } from './DepartmentIllustrations';
import { FeverPersonIllustration } from './HospitalScenes';
import { SYMPTOM_SCENE_KEYS, SymptomIllustration } from './SymptomIllustrations';

/** All flow illustrations are authored in this viewBox. */
export const ILLU_W = 600;
export const ILLU_H = 480;

type Ink = 'ink' | 'accent' | 'secondary' | 'green' | 'muted' | 'white' | 'yellow' | 'none';
type Fill =
  | 'white'
  | 'skin'
  | 'accentSoft'
  | 'greenSoft'
  | 'blueSoft'
  | 'ice'
  | 'cream'
  | 'yellow'
  | 'ink'
  | 'accent'
  | 'secondary'
  | 'green';

type Common = { ink?: Ink; fill?: Fill; sw?: number };
type Shape =
  | ({ t: 'rr'; x: number; y: number; w: number; h: number; r: number } & Common)
  | ({ t: 'circle'; cx: number; cy: number; r: number } & Common)
  | ({ t: 'line'; x1: number; y1: number; x2: number; y2: number } & Common)
  | ({ t: 'poly'; pts: number[]; closed?: boolean } & Common)
  | ({ t: 'wave'; x1: number; y1: number; x2: number; y2: number; amp: number; cycles: number } & Common)
  | ({ t: 'arrow'; x1: number; y1: number; x2: number; y2: number } & Common)
  | { t: 'text'; x: number; y: number; text: string; size: number; ink?: Ink; weight?: number };

// ---------- geometry helpers ----------

/** Points along an arc; angles in degrees, 0° = +x, clockwise (SVG y-down). */
const arc = (cx: number, cy: number, r: number, a0: number, a1: number, n = 14): number[] => {
  const pts: number[] = [];
  for (let i = 0; i <= n; i++) {
    const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180;
    pts.push(cx + r * Math.cos(a), cy + r * Math.sin(a));
  }
  return pts;
};

const face = (cx: number, cy: number, r: number, mood: 'smile' | 'sleep' | 'o' = 'smile'): Shape[] => {
  const ex = r * 0.36;
  const ey = cy - r * 0.08;
  if (mood === 'sleep') {
    return [
      { t: 'poly', pts: arc(cx - ex, ey, r * 0.14, 20, 160, 6), ink: 'ink', sw: 3 },
      { t: 'poly', pts: arc(cx + ex, ey, r * 0.14, 20, 160, 6), ink: 'ink', sw: 3 },
    ];
  }
  const eyes: Shape[] = [
    { t: 'circle', cx: cx - ex, cy: ey, r: r * 0.08, fill: 'ink', ink: 'none' },
    { t: 'circle', cx: cx + ex, cy: ey, r: r * 0.08, fill: 'ink', ink: 'none' },
  ];
  if (mood === 'o') {
    return [...eyes, { t: 'circle', cx, cy: cy + r * 0.38, r: r * 0.11, ink: 'ink', sw: 3 }];
  }
  return [...eyes, { t: 'poly', pts: arc(cx, cy + r * 0.12, r * 0.32, 25, 155, 8), ink: 'ink', sw: 3.2 }];
};

const heart = (cx: number, cy: number, s: number): number[] => {
  const pts: number[] = [];
  for (let i = 0; i <= 40; i++) {
    const t = (i / 40) * Math.PI * 2;
    const x = 16 * Math.pow(Math.sin(t), 3);
    const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
    pts.push(cx + x * s, cy + y * s);
  }
  return pts;
};

const crescent = (cx: number, cy: number, r: number): number[] => [
  ...arc(cx, cy, r, 70, 290, 16),
  ...arc(cx + r * 0.42, cy - r * 0.1, r * 0.78, 245, 115, 12),
];

const flower = (cx: number, cy: number, stemTo: number): Shape[] => [
  { t: 'line', x1: cx, y1: stemTo, x2: cx, y2: cy + 14, ink: 'green', sw: 4.5 },
  { t: 'poly', pts: [cx, stemTo - 40, cx + 26, stemTo - 62, cx + 6, stemTo - 30], closed: true, ink: 'green', fill: 'greenSoft', sw: 3 },
  ...[0, 72, 144, 216, 288].map(
    (a): Shape => ({
      t: 'circle',
      cx: cx + 15 * Math.cos((a * Math.PI) / 180),
      cy: cy + 15 * Math.sin((a * Math.PI) / 180),
      r: 12,
      fill: 'accentSoft',
      ink: 'accent',
      sw: 2.4,
    }),
  ),
  { t: 'circle', cx, cy, r: 8, fill: 'yellow', ink: 'none' },
];

// ---------- the 12 scenes ----------

const SCENES: Record<string, Shape[]> = {
  reception: [
    { t: 'line', x1: 300, y1: 18, x2: 300, y2: 58, ink: 'muted', sw: 3 },
    { t: 'rr', x: 196, y: 58, w: 208, h: 100, r: 16, fill: 'greenSoft', ink: 'green' },
    { t: 'text', x: 300, y: 112, text: '受付', size: 42, ink: 'green', weight: 700 },
    { t: 'text', x: 300, y: 144, text: 'うけつけ', size: 20, ink: 'green', weight: 700 },
    { t: 'circle', cx: 300, cy: 236, r: 40, fill: 'skin', ink: 'ink' },
    ...face(300, 236, 40),
    { t: 'rr', x: 246, y: 276, w: 108, h: 70, r: 30, fill: 'blueSoft', ink: 'ink' },
    { t: 'rr', x: 84, y: 306, w: 432, h: 126, r: 16, fill: 'white', ink: 'ink' },
    { t: 'line', x1: 118, y1: 360, x2: 482, y2: 360, ink: 'muted', sw: 3 },
    { t: 'rr', x: 128, y: 284, w: 84, h: 22, r: 4, fill: 'white', ink: 'muted', sw: 3 },
    { t: 'poly', pts: [...arc(448, 304, 26, 180, 360, 10)], closed: true, fill: 'yellow', ink: 'ink', sw: 3.5 },
    { t: 'circle', cx: 448, cy: 274, r: 5, fill: 'ink', ink: 'none' },
  ],
  insurance: [
    { t: 'rr', x: 96, y: 110, w: 408, h: 256, r: 26, fill: 'white', ink: 'ink' },
    { t: 'rr', x: 104, y: 118, w: 392, h: 60, r: 20, fill: 'greenSoft', ink: 'none' },
    { t: 'text', x: 300, y: 160, text: '保険証', size: 34, ink: 'green', weight: 700 },
    { t: 'circle', cx: 180, cy: 268, r: 50, fill: 'blueSoft', ink: 'secondary', sw: 3.5 },
    { t: 'circle', cx: 180, cy: 252, r: 16, fill: 'secondary', ink: 'none' },
    { t: 'poly', pts: arc(180, 304, 30, 200, 340, 10), closed: true, fill: 'secondary', ink: 'none' },
    { t: 'line', x1: 252, y1: 236, x2: 456, y2: 236, ink: 'muted', sw: 4 },
    { t: 'line', x1: 252, y1: 272, x2: 430, y2: 272, ink: 'muted', sw: 4 },
    { t: 'line', x1: 252, y1: 308, x2: 400, y2: 308, ink: 'muted', sw: 4 },
    { t: 'circle', cx: 490, cy: 112, r: 34, fill: 'accent', ink: 'accent' },
    { t: 'poly', pts: [474, 112, 486, 125, 507, 99], ink: 'white', sw: 6 },
  ],
  appointment: [
    { t: 'rr', x: 60, y: 82, w: 330, h: 318, r: 20, fill: 'white', ink: 'ink' },
    { t: 'rr', x: 66, y: 88, w: 318, h: 62, r: 16, fill: 'accentSoft', ink: 'none' },
    { t: 'text', x: 225, y: 132, text: '予約', size: 32, ink: 'accent', weight: 700 },
    { t: 'line', x1: 130, y1: 60, x2: 130, y2: 106, ink: 'ink', sw: 8 },
    { t: 'line', x1: 320, y1: 60, x2: 320, y2: 106, ink: 'ink', sw: 8 },
    { t: 'line', x1: 80, y1: 238, x2: 370, y2: 238, ink: 'muted', sw: 3 },
    { t: 'line', x1: 80, y1: 316, x2: 370, y2: 316, ink: 'muted', sw: 3 },
    { t: 'line', x1: 152, y1: 166, x2: 152, y2: 384, ink: 'muted', sw: 3 },
    { t: 'line', x1: 225, y1: 166, x2: 225, y2: 384, ink: 'muted', sw: 3 },
    { t: 'line', x1: 298, y1: 166, x2: 298, y2: 384, ink: 'muted', sw: 3 },
    { t: 'circle', cx: 262, cy: 277, r: 32, ink: 'accent', sw: 5 },
    { t: 'poly', pts: [248, 278, 258, 290, 278, 264], ink: 'accent', sw: 5 },
    { t: 'circle', cx: 488, cy: 318, r: 78, fill: 'white', ink: 'ink' },
    { t: 'line', x1: 488, y1: 318, x2: 488, y2: 258, ink: 'ink', sw: 6 },
    { t: 'line', x1: 488, y1: 318, x2: 449, y2: 296, ink: 'ink', sw: 7 },
    { t: 'circle', cx: 488, cy: 318, r: 7, fill: 'ink', ink: 'none' },
    { t: 'text', x: 488, y: 446, text: '10:00', size: 30, ink: 'secondary', weight: 700 },
  ],
  questionnaire: [
    { t: 'rr', x: 158, y: 62, w: 284, h: 376, r: 22, fill: 'cream', ink: 'ink' },
    { t: 'rr', x: 182, y: 100, w: 236, h: 318, r: 10, fill: 'white', ink: 'muted', sw: 3 },
    { t: 'rr', x: 245, y: 40, w: 110, h: 46, r: 12, fill: 'secondary', ink: 'ink' },
    { t: 'text', x: 300, y: 146, text: '問診票', size: 30, ink: 'ink', weight: 700 },
    ...[196, 252, 308, 364].flatMap((y, i): Shape[] => [
      { t: 'rr', x: 204, y: y - 16, w: 28, h: 28, r: 6, ink: 'ink', sw: 3 },
      { t: 'line', x1: 248, y1: y, x2: 394, y2: y, ink: 'muted', sw: 4 },
      ...(i % 2 === 0
        ? [{ t: 'poly', pts: [208, y - 2, 216, y + 8, 234, y - 18], ink: 'accent', sw: 5 } as Shape]
        : []),
    ]),
    { t: 'line', x1: 432, y1: 410, x2: 522, y2: 288, ink: 'secondary', sw: 14 },
    { t: 'line', x1: 432, y1: 410, x2: 422, y2: 426, ink: 'ink', sw: 5 },
  ],
  exam: [
    { t: 'line', x1: 70, y1: 424, x2: 540, y2: 424, ink: 'muted', sw: 3 },
    { t: 'circle', cx: 190, cy: 168, r: 52, fill: 'skin', ink: 'ink' },
    { t: 'circle', cx: 190, cy: 122, r: 14, fill: 'ice', ink: 'secondary', sw: 3 },
    ...face(190, 172, 52),
    { t: 'rr', x: 118, y: 226, w: 144, h: 196, r: 52, fill: 'white', ink: 'ink' },
    { t: 'poly', pts: [164, 230, 190, 272, 216, 230], ink: 'secondary', sw: 4 },
    { t: 'poly', pts: [158, 236, 168, 286, 190, 302, 212, 286, 222, 236], ink: 'ink', sw: 3.5 },
    { t: 'poly', pts: [190, 302, 232, 348, 292, 356, 338, 332, 364, 316], ink: 'ink', sw: 3.5 },
    { t: 'circle', cx: 372, cy: 312, r: 12, fill: 'ice', ink: 'ink', sw: 3 },
    { t: 'circle', cx: 420, cy: 190, r: 48, fill: 'skin', ink: 'ink' },
    ...face(420, 194, 48, 'o'),
    { t: 'rr', x: 356, y: 244, w: 128, h: 178, r: 48, fill: 'blueSoft', ink: 'ink' },
  ],
  prescription: [
    { t: 'rr', x: 150, y: 46, w: 300, h: 392, r: 14, fill: 'white', ink: 'ink' },
    { t: 'text', x: 300, y: 108, text: '処方箋', size: 36, ink: 'ink', weight: 700 },
    { t: 'line', x1: 200, y1: 126, x2: 400, y2: 126, ink: 'accent', sw: 4 },
    { t: 'line', x1: 190, y1: 172, x2: 410, y2: 172, ink: 'muted', sw: 4 },
    { t: 'line', x1: 190, y1: 208, x2: 410, y2: 208, ink: 'muted', sw: 4 },
    { t: 'line', x1: 190, y1: 244, x2: 350, y2: 244, ink: 'muted', sw: 4 },
    { t: 'rr', x: 190, y: 290, w: 112, h: 46, r: 23, fill: 'accentSoft', ink: 'accent', sw: 3.5 },
    { t: 'line', x1: 246, y1: 292, x2: 246, y2: 334, ink: 'accent', sw: 3 },
    { t: 'circle', cx: 346, cy: 313, r: 23, fill: 'blueSoft', ink: 'secondary', sw: 3.5 },
    { t: 'line', x1: 330, y1: 313, x2: 362, y2: 313, ink: 'secondary', sw: 3 },
    { t: 'circle', cx: 392, cy: 392, r: 28, ink: 'accent', sw: 4 },
    { t: 'text', x: 392, y: 403, text: '医', size: 28, ink: 'accent', weight: 700 },
  ],
  pharmacy: [
    { t: 'line', x1: 60, y1: 424, x2: 540, y2: 424, ink: 'muted', sw: 3 },
    { t: 'rr', x: 206, y: 50, w: 188, h: 60, r: 14, fill: 'green', ink: 'green' },
    { t: 'text', x: 300, y: 92, text: 'くすり', size: 32, ink: 'white', weight: 700 },
    { t: 'rr', x: 110, y: 170, w: 380, h: 254, r: 10, fill: 'white', ink: 'ink' },
    { t: 'poly', pts: [96, 172, 504, 172, 482, 122, 118, 122], closed: true, fill: 'greenSoft', ink: 'green' },
    { t: 'wave', x1: 96, y1: 176, x2: 504, y2: 176, amp: 7, cycles: 6, ink: 'green', sw: 3.5 },
    { t: 'rr', x: 140, y: 214, w: 92, h: 76, r: 8, fill: 'ice', ink: 'ink', sw: 3.5 },
    { t: 'rr', x: 368, y: 214, w: 92, h: 76, r: 8, fill: 'ice', ink: 'ink', sw: 3.5 },
    { t: 'rr', x: 392, y: 236, w: 44, h: 20, r: 10, fill: 'accentSoft', ink: 'accent', sw: 2.5 },
    { t: 'rr', x: 255, y: 296, w: 90, h: 128, r: 6, fill: 'blueSoft', ink: 'ink' },
    { t: 'circle', cx: 330, cy: 362, r: 5, fill: 'ink', ink: 'none' },
  ],
  payment: [
    { t: 'rr', x: 130, y: 60, w: 176, h: 216, r: 8, fill: 'white', ink: 'ink' },
    { t: 'text', x: 218, y: 104, text: 'お会計', size: 28, ink: 'ink', weight: 700 },
    { t: 'line', x1: 156, y1: 138, x2: 280, y2: 138, ink: 'muted', sw: 4 },
    { t: 'line', x1: 156, y1: 170, x2: 262, y2: 170, ink: 'muted', sw: 4 },
    { t: 'line', x1: 156, y1: 204, x2: 280, y2: 204, ink: 'ink', sw: 3 },
    { t: 'text', x: 218, y: 246, text: '¥1,500', size: 30, ink: 'accent', weight: 700 },
    { t: 'rr', x: 110, y: 340, w: 390, h: 60, r: 30, fill: 'cream', ink: 'ink' },
    { t: 'circle', cx: 210, cy: 318, r: 32, fill: 'yellow', ink: 'ink', sw: 3.5 },
    { t: 'text', x: 210, y: 330, text: '¥', size: 32, ink: 'ink', weight: 700 },
    { t: 'circle', cx: 282, cy: 328, r: 24, fill: 'yellow', ink: 'ink', sw: 3.5 },
    { t: 'text', x: 282, y: 338, text: '¥', size: 24, ink: 'ink', weight: 700 },
    { t: 'rr', x: 340, y: 250, w: 156, h: 98, r: 12, fill: 'blueSoft', ink: 'secondary' },
    { t: 'line', x1: 344, y1: 278, x2: 492, y2: 278, ink: 'secondary', sw: 9 },
    { t: 'rr', x: 360, y: 300, w: 32, h: 24, r: 5, fill: 'yellow', ink: 'none' },
  ],
  hospitalization: [
    { t: 'poly', pts: crescent(110, 86, 30), closed: true, fill: 'yellow', ink: 'none' },
    { t: 'text', x: 262, y: 168, text: 'Zz', size: 34, ink: 'secondary', weight: 700 },
    { t: 'rr', x: 70, y: 196, w: 36, h: 200, r: 10, fill: 'blueSoft', ink: 'ink' },
    { t: 'rr', x: 92, y: 264, w: 420, h: 70, r: 16, fill: 'white', ink: 'ink' },
    { t: 'line', x1: 116, y1: 334, x2: 116, y2: 404, ink: 'ink', sw: 5 },
    { t: 'line', x1: 488, y1: 334, x2: 488, y2: 404, ink: 'ink', sw: 5 },
    { t: 'rr', x: 112, y: 230, w: 124, h: 46, r: 20, fill: 'white', ink: 'muted', sw: 3 },
    { t: 'circle', cx: 176, cy: 228, r: 36, fill: 'skin', ink: 'ink' },
    ...face(176, 230, 36, 'sleep'),
    { t: 'rr', x: 206, y: 240, w: 300, h: 66, r: 24, fill: 'greenSoft', ink: 'green' },
    { t: 'rr', x: 500, y: 232, w: 26, h: 140, r: 8, fill: 'blueSoft', ink: 'ink' },
    { t: 'line', x1: 566, y1: 84, x2: 566, y2: 404, ink: 'muted', sw: 4 },
    { t: 'line', x1: 520, y1: 86, x2: 566, y2: 86, ink: 'muted', sw: 4 },
    { t: 'rr', x: 508, y: 96, w: 42, h: 66, r: 10, fill: 'ice', ink: 'secondary', sw: 3.5 },
    { t: 'wave', x1: 528, y1: 164, x2: 452, y2: 246, amp: 6, cycles: 2, ink: 'secondary', sw: 2.6 },
  ],
  discharge: [
    { t: 'circle', cx: 300, cy: 92, r: 32, fill: 'yellow', ink: 'none' },
    ...[0, 45, 90, 135, 180, 225, 270, 315].map(
      (a): Shape => ({
        t: 'line',
        x1: 300 + 44 * Math.cos((a * Math.PI) / 180),
        y1: 92 + 44 * Math.sin((a * Math.PI) / 180),
        x2: 300 + 58 * Math.cos((a * Math.PI) / 180),
        y2: 92 + 58 * Math.sin((a * Math.PI) / 180),
        ink: 'yellow',
        sw: 4,
      }),
    ),
    { t: 'rr', x: 40, y: 176, w: 176, h: 244, r: 8, fill: 'white', ink: 'ink' },
    { t: 'rr', x: 106, y: 206, w: 44, h: 14, r: 3, fill: 'accent', ink: 'none' },
    { t: 'rr', x: 121, y: 191, w: 14, h: 44, r: 3, fill: 'accent', ink: 'none' },
    { t: 'rr', x: 64, y: 260, w: 44, h: 40, r: 5, fill: 'ice', ink: 'ink', sw: 3 },
    { t: 'rr', x: 148, y: 260, w: 44, h: 40, r: 5, fill: 'ice', ink: 'ink', sw: 3 },
    { t: 'rr', x: 104, y: 340, w: 48, h: 80, r: 5, fill: 'blueSoft', ink: 'ink', sw: 3.5 },
    { t: 'poly', pts: [384, 232, 468, 160, 552, 232], closed: true, fill: 'accentSoft', ink: 'accent' },
    { t: 'rr', x: 400, y: 232, w: 136, h: 188, r: 6, fill: 'white', ink: 'ink' },
    { t: 'rr', x: 448, y: 336, w: 40, h: 84, r: 5, fill: 'cream', ink: 'ink', sw: 3.5 },
    { t: 'circle', cx: 300, cy: 252, r: 30, fill: 'skin', ink: 'ink' },
    ...face(300, 254, 30),
    { t: 'rr', x: 276, y: 284, w: 48, h: 82, r: 20, fill: 'greenSoft', ink: 'ink' },
    { t: 'line', x1: 290, y1: 366, x2: 278, y2: 408, ink: 'ink', sw: 5 },
    { t: 'line', x1: 310, y1: 366, x2: 324, y2: 408, ink: 'ink', sw: 5 },
    { t: 'rr', x: 326, y: 318, w: 36, h: 34, r: 6, fill: 'cream', ink: 'ink', sw: 3.5 },
    { t: 'arrow', x1: 232, y1: 444, x2: 384, y2: 444, ink: 'accent', sw: 4 },
  ],
  getwell: [
    { t: 'rr', x: 140, y: 64, w: 320, h: 352, r: 18, fill: 'white', ink: 'ink' },
    { t: 'poly', pts: heart(300, 186, 5.2), closed: true, fill: 'accentSoft', ink: 'accent' },
    { t: 'text', x: 300, y: 310, text: 'おだいじに', size: 22, ink: 'secondary', weight: 700 },
    { t: 'text', x: 300, y: 362, text: 'お大事に', size: 44, ink: 'ink', weight: 700 },
    ...flower(76, 300, 430),
    ...flower(526, 280, 430),
    { t: 'poly', pts: [470, 92, 478, 108, 494, 116, 478, 124, 470, 140, 462, 124, 446, 116, 462, 108], closed: true, fill: 'yellow', ink: 'none' },
    { t: 'poly', pts: [112, 120, 117, 131, 128, 136, 117, 141, 112, 152, 107, 141, 96, 136, 107, 131], closed: true, fill: 'yellow', ink: 'none' },
  ],
};

export const FLOW_SCENE_KEYS = [
  ...Object.keys(SCENES),
  ...DEPARTMENT_SCENE_KEYS,
  ...SYMPTOM_SCENE_KEYS,
  'fever',
];

// ---------- renderer ----------

const STEP = 3;

type FlowIllustrationProps = {
  scene: string;
  theme: ThemeSpec;
  /** Local frame at which drawing starts. */
  startFrame: number;
  fontFamily: string;
  width: number;
};

export const FlowIllustration: React.FC<FlowIllustrationProps> = ({
  scene,
  theme,
  startFrame,
  fontFamily,
  width,
}) => {
  const frame = useCurrentFrame();
  const height = (width / ILLU_W) * ILLU_H;
  const shapes = SCENES[scene];

  const inkColor = (ink: Ink | undefined): string => {
    switch (ink ?? 'ink') {
      case 'accent':
        return theme.palette.accent;
      case 'secondary':
        return theme.palette.secondary;
      case 'green':
        return BRAND.green;
      case 'muted':
        return '#9AA0AA';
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
  const fillColor = (fill: Fill | undefined): string => {
    switch (fill) {
      case undefined:
        return 'none';
      case 'white':
        return '#FFFFFF';
      case 'skin':
        return theme.palette.skinTone;
      case 'accentSoft':
        return theme.palette.accentSoft;
      case 'greenSoft':
        return BRAND.greenSoft;
      case 'blueSoft':
        return BRAND.blueSoft;
      case 'ice':
        return theme.palette.iceBlue;
      case 'cream':
        return '#F6EBD2';
      case 'yellow':
        return '#FFD95E';
      case 'ink':
        return theme.palette.ink;
      case 'accent':
        return theme.palette.accent;
      case 'secondary':
        return theme.palette.secondary;
      case 'green':
        return BRAND.green;
    }
  };

  const strokes = useMemo(() => {
    if (!shapes) return [];
    const jitter = theme.stroke.jitter;
    return shapes.map((s, i): SketchStroke[] => {
      const seed = 900 + i * 7;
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
  }, [shapes, theme.stroke.jitter]);

  if (scene === 'fever') {
    // Re-use the original 熱がある character for continuity with the test clip
    return (
      <svg width={width} height={height} viewBox={`0 0 ${ILLU_W} ${ILLU_H}`} style={{ overflow: 'visible' }}>
        <g transform={`translate(${(ILLU_W - 350 * 1.32) / 2}, 44) scale(1.32)`}>
          <FeverPersonIllustration
            theme={theme}
            startFrame={startFrame}
            fontFamily={fontFamily}
            temperature="38.5°C"
          />
        </g>
      </svg>
    );
  }

  if (DEPARTMENT_SCENE_KEYS.includes(scene)) {
    return (
      <DepartmentIllustration
        scene={scene}
        theme={theme}
        startFrame={startFrame}
        fontFamily={fontFamily}
        width={width}
      />
    );
  }

  if (SYMPTOM_SCENE_KEYS.includes(scene)) {
    return (
      <SymptomIllustration
        scene={scene}
        theme={theme}
        startFrame={startFrame}
        fontFamily={fontFamily}
        width={width}
      />
    );
  }

  if (!shapes) {
    throw new Error(`Unknown illustration scene "${scene}". Known: ${FLOW_SCENE_KEYS.join(', ')}`);
  }

  return (
    <svg width={width} height={height} viewBox={`0 0 ${ILLU_W} ${ILLU_H}`} style={{ overflow: 'visible' }}>
      {shapes.map((s, i) => {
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
              const dur = clamp(Math.round(st.length / 40), 6, 16);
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
