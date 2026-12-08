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

export const DEPT_ILLU_W = 600;
export const DEPT_ILLU_H = 480;

type DeptTone = 'ink' | 'dept' | 'green' | 'blue' | 'red' | 'muted' | 'white' | 'yellow' | 'none';
type DeptFill =
  | 'white'
  | 'skin'
  | 'deptSoft'
  | 'dept'
  | 'greenSoft'
  | 'green'
  | 'blueSoft'
  | 'ice'
  | 'cream'
  | 'yellow'
  | 'redSoft'
  | 'red'
  | 'ink';

type Common = { ink?: DeptTone; fill?: DeptFill; sw?: number };
type DeptShape =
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
      ink?: DeptTone;
      weight?: number;
    };

type DeptSpec = {
  accent: string;
  soft: string;
  shapes: DeptShape[];
};

const arc = (cx: number, cy: number, r: number, a0: number, a1: number, n = 14): number[] => {
  const pts: number[] = [];
  for (let i = 0; i <= n; i++) {
    const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180;
    pts.push(cx + r * Math.cos(a), cy + r * Math.sin(a));
  }
  return pts;
};

/** Right-side department signboard + center arrow shared by departments 1-11. */
function signboard(
  kanji: string,
  kana: string,
  iconShapes: DeptShape[],
  kanjiSize = 44,
): DeptShape[] {
  return [
    // Symptom -> Department arrow
    { t: 'arrow', x1: 238, y1: 240, x2: 318, y2: 240, ink: 'dept', sw: 7 },
    // Signboard card
    { t: 'rr', x: 334, y: 74, w: 238, h: 332, r: 22, fill: 'white', ink: 'ink', sw: 4.5 },
    { t: 'rr', x: 342, y: 82, w: 222, h: 122, r: 16, fill: 'deptSoft', ink: 'none' },
    { t: 'text', x: 453, y: 146, text: kanji, size: kanjiSize, ink: 'dept', weight: 700 },
    { t: 'text', x: 453, y: 184, text: kana, size: 22, ink: 'ink', weight: 700 },
    ...iconShapes,
  ];
}

/** Left-side soft symptom card backing so each symptom cue reads as a crisp sketch badge. */
const symptomCard: DeptShape[] = [
  { t: 'rr', x: 24, y: 102, w: 202, h: 276, r: 22, fill: 'white', ink: 'ink', sw: 4 },
];

const DEPT_SPECS: Record<string, DeptSpec> = {
  dept_naika: {
    accent: '#D9534F',
    soft: '#FDE8E4',
    shapes: [
      ...symptomCard,
      // Fever person + thermometer
      { t: 'circle', cx: 112, cy: 196, r: 44, fill: 'skin', ink: 'ink' },
      { t: 'circle', cx: 88, cy: 204, r: 9, fill: 'redSoft', ink: 'none' },
      { t: 'circle', cx: 136, cy: 204, r: 9, fill: 'redSoft', ink: 'none' },
      { t: 'poly', pts: arc(96, 188, 7, 195, 345, 6), ink: 'ink', sw: 3 },
      { t: 'poly', pts: arc(128, 188, 7, 195, 345, 6), ink: 'ink', sw: 3 },
      { t: 'wave', x1: 96, y1: 218, x2: 128, y2: 218, amp: 4, cycles: 2, ink: 'ink', sw: 3 },
      // Thermometer
      { t: 'rr', x: 174, y: 134, w: 18, h: 98, r: 9, fill: 'white', ink: 'ink', sw: 3.5 },
      { t: 'circle', cx: 183, cy: 238, r: 15, fill: 'dept', ink: 'ink', sw: 3.5 },
      { t: 'line', x1: 183, y1: 164, x2: 183, y2: 228, ink: 'dept', sw: 6 },
      { t: 'text', x: 125, y: 316, text: '38.5°C', size: 30, ink: 'dept', weight: 700 },
      { t: 'text', x: 125, y: 350, text: 'ねつ・かぜ', size: 21, ink: 'muted', weight: 700 },
      ...signboard('内科', 'ないか', [
        // Stethoscope icon
        { t: 'poly', pts: arc(453, 276, 40, 0, 180, 14), ink: 'ink', sw: 5 },
        { t: 'line', x1: 413, y1: 244, x2: 413, y2: 276, ink: 'ink', sw: 5 },
        { t: 'line', x1: 493, y1: 244, x2: 493, y2: 276, ink: 'ink', sw: 5 },
        { t: 'circle', cx: 413, cy: 242, r: 7, fill: 'dept', ink: 'ink', sw: 3 },
        { t: 'circle', cx: 493, cy: 242, r: 7, fill: 'dept', ink: 'ink', sw: 3 },
        { t: 'line', x1: 453, y1: 316, x2: 453, y2: 358, ink: 'ink', sw: 5 },
        { t: 'circle', cx: 484, cy: 360, r: 18, fill: 'deptSoft', ink: 'dept', sw: 4.5 },
      ]),
    ],
  },

  dept_geka: {
    accent: '#D96B43',
    soft: '#FDECE4',
    shapes: [
      ...symptomCard,
      // Injured arm with cut & stitches
      { t: 'rr', x: 54, y: 186, w: 142, h: 66, r: 30, fill: 'skin', ink: 'ink', sw: 4 },
      { t: 'line', x1: 96, y1: 219, x2: 152, y2: 219, ink: 'red', sw: 4.5 },
      { t: 'line', x1: 108, y1: 208, x2: 108, y2: 230, ink: 'ink', sw: 3 },
      { t: 'line', x1: 124, y1: 208, x2: 124, y2: 230, ink: 'ink', sw: 3 },
      { t: 'line', x1: 140, y1: 208, x2: 140, y2: 230, ink: 'ink', sw: 3 },
      { t: 'text', x: 125, y: 314, text: 'けが', size: 32, ink: 'dept', weight: 700 },
      { t: 'text', x: 125, y: 348, text: 'きず・ぬう', size: 21, ink: 'muted', weight: 700 },
      ...signboard('外科', 'げか', [
        // Bandage / plaster cross
        { t: 'rr', x: 392, y: 280, w: 122, h: 50, r: 24, fill: 'deptSoft', ink: 'dept', sw: 4.5 },
        { t: 'rr', x: 432, y: 286, w: 42, h: 38, r: 6, fill: 'white', ink: 'dept', sw: 3 },
        { t: 'circle', cx: 446, cy: 300, r: 3, fill: 'dept', ink: 'none' },
        { t: 'circle', cx: 460, cy: 300, r: 3, fill: 'dept', ink: 'none' },
        { t: 'circle', cx: 446, cy: 312, r: 3, fill: 'dept', ink: 'none' },
        { t: 'circle', cx: 460, cy: 312, r: 3, fill: 'dept', ink: 'none' },
      ]),
    ],
  },

  dept_seikeigeka: {
    accent: '#C97A1A',
    soft: '#FEF3DF',
    shapes: [
      ...symptomCard,
      // Knee / bone with pain zaps
      { t: 'rr', x: 102, y: 132, w: 46, h: 136, r: 18, fill: 'cream', ink: 'ink', sw: 4 },
      { t: 'circle', cx: 104, cy: 136, r: 18, fill: 'cream', ink: 'ink', sw: 3.5 },
      { t: 'circle', cx: 146, cy: 136, r: 18, fill: 'cream', ink: 'ink', sw: 3.5 },
      { t: 'circle', cx: 104, cy: 266, r: 18, fill: 'cream', ink: 'ink', sw: 3.5 },
      { t: 'circle', cx: 146, cy: 266, r: 18, fill: 'cream', ink: 'ink', sw: 3.5 },
      // Pain lightning zap
      { t: 'poly', pts: [164, 178, 184, 198, 168, 206, 188, 228], ink: 'dept', sw: 4.5 },
      { t: 'poly', pts: [62, 182, 82, 198, 66, 208, 84, 226], ink: 'dept', sw: 4.5 },
      { t: 'text', x: 125, y: 320, text: 'ほね・こし', size: 25, ink: 'dept', weight: 700 },
      { t: 'text', x: 125, y: 352, text: 'ひざ・ねんざ', size: 20, ink: 'muted', weight: 700 },
      ...signboard(
        '整形外科',
        'せいけいげか',
        [
          // Clean bone & joint ring
          { t: 'rr', x: 392, y: 288, w: 122, h: 32, r: 14, fill: 'cream', ink: 'ink', sw: 4 },
          { t: 'circle', cx: 392, cy: 288, r: 14, fill: 'cream', ink: 'ink', sw: 3.5 },
          { t: 'circle', cx: 392, cy: 320, r: 14, fill: 'cream', ink: 'ink', sw: 3.5 },
          { t: 'circle', cx: 514, cy: 288, r: 14, fill: 'cream', ink: 'ink', sw: 3.5 },
          { t: 'circle', cx: 514, cy: 320, r: 14, fill: 'cream', ink: 'ink', sw: 3.5 },
          { t: 'circle', cx: 453, cy: 304, r: 34, ink: 'dept', sw: 4 },
        ],
        38,
      ),
    ],
  },

  dept_hifuka: {
    accent: '#C85A82',
    soft: '#FCE8F0',
    shapes: [
      ...symptomCard,
      // Hand/skin patch with rash dots
      { t: 'rr', x: 64, y: 152, w: 122, h: 122, r: 34, fill: 'skin', ink: 'ink', sw: 4 },
      { t: 'circle', cx: 102, cy: 196, r: 8, fill: 'dept', ink: 'none' },
      { t: 'circle', cx: 136, cy: 186, r: 7, fill: 'dept', ink: 'none' },
      { t: 'circle', cx: 122, cy: 224, r: 9, fill: 'dept', ink: 'none' },
      { t: 'circle', cx: 152, cy: 218, r: 6, fill: 'dept', ink: 'none' },
      { t: 'wave', x1: 76, y1: 134, x2: 174, y2: 134, amp: 5, cycles: 3, ink: 'dept', sw: 3.5 },
      { t: 'text', x: 125, y: 318, text: 'はだ・かゆい', size: 24, ink: 'dept', weight: 700 },
      { t: 'text', x: 125, y: 350, text: 'ぶつぶつ', size: 21, ink: 'muted', weight: 700 },
      ...signboard('皮膚科', 'ひふか', [
        // Ointment tube
        { t: 'rr', x: 422, y: 246, w: 62, h: 98, r: 12, fill: 'deptSoft', ink: 'dept', sw: 4 },
        { t: 'rr', x: 438, y: 344, w: 30, h: 22, r: 4, fill: 'white', ink: 'ink', sw: 3.5 },
        { t: 'line', x1: 434, y1: 288, x2: 472, y2: 288, ink: 'dept', sw: 4 },
        { t: 'line', x1: 453, y1: 269, x2: 453, y2: 307, ink: 'dept', sw: 4 },
      ]),
    ],
  },

  dept_shika: {
    accent: '#2B8A9E',
    soft: '#E2F4F8',
    shapes: [
      ...symptomCard,
      // Tooth with pain zap
      {
        t: 'poly',
        pts: [92, 150, 125, 162, 158, 150, 174, 184, 162, 256, 140, 260, 125, 224, 110, 260, 88, 256, 76, 184],
        closed: true,
        fill: 'white',
        ink: 'ink',
        sw: 4.5,
      },
      { t: 'poly', pts: [164, 146, 186, 162, 170, 174, 192, 190], ink: 'red', sw: 4.5 },
      { t: 'text', x: 125, y: 318, text: 'はが いたい', size: 24, ink: 'dept', weight: 700 },
      { t: 'text', x: 125, y: 350, text: 'むしば', size: 21, ink: 'muted', weight: 700 },
      ...signboard(
        '歯科・歯医者',
        'しか・はいしゃ',
        [
          // Clean sparkling tooth
          {
            t: 'poly',
            pts: [422, 252, 453, 262, 484, 252, 496, 282, 486, 344, 468, 348, 453, 316, 438, 348, 420, 344, 410, 282],
            closed: true,
            fill: 'deptSoft',
            ink: 'dept',
            sw: 4,
          },
          { t: 'line', x1: 514, y1: 246, x2: 514, y2: 274, ink: 'yellow', sw: 4 },
          { t: 'line', x1: 500, y1: 260, x2: 528, y2: 260, ink: 'yellow', sw: 4 },
        ],
        34,
      ),
    ],
  },

  dept_ganka: {
    accent: '#3A6CC6',
    soft: '#E5EEFC',
    shapes: [
      ...symptomCard,
      // Eye outline + red irritated iris
      { t: 'poly', pts: [...arc(125, 240, 62, 215, 325, 12), ...arc(125, 168, 62, 35, 145, 12)], closed: true, fill: 'white', ink: 'ink', sw: 4.5 },
      { t: 'circle', cx: 125, cy: 204, r: 22, fill: 'blueSoft', ink: 'dept', sw: 4 },
      { t: 'circle', cx: 125, cy: 204, r: 9, fill: 'ink', ink: 'none' },
      { t: 'line', x1: 74, y1: 204, x2: 96, y2: 200, ink: 'red', sw: 3 },
      { t: 'line', x1: 154, y1: 200, x2: 176, y2: 206, ink: 'red', sw: 3 },
      { t: 'text', x: 125, y: 318, text: 'めが いたい', size: 24, ink: 'dept', weight: 700 },
      { t: 'text', x: 125, y: 350, text: 'めが あかい', size: 21, ink: 'muted', weight: 700 },
      ...signboard('眼科', 'がんか', [
        // Landolt C eye test ring
        { t: 'poly', pts: arc(453, 304, 48, 22, 338, 24), ink: 'dept', sw: 14 },
      ]),
    ],
  },

  dept_jibika: {
    accent: '#6B5BB8',
    soft: '#ECE9FA',
    shapes: [
      ...symptomCard,
      // Ear + Nose + Throat simple sketch cues
      { t: 'poly', pts: arc(76, 190, 28, 120, 340, 14), ink: 'ink', sw: 4.5 },
      { t: 'poly', pts: arc(78, 192, 13, 130, 330, 10), ink: 'dept', sw: 3.5 },
      // Nose
      { t: 'poly', pts: [130, 152, 124, 206, 146, 212], ink: 'ink', sw: 4.5 },
      // Droplet / sneeze
      { t: 'circle', cx: 148, cy: 232, r: 8, fill: 'ice', ink: 'blue', sw: 3 },
      // Throat ring
      { t: 'circle', cx: 178, cy: 204, r: 22, fill: 'deptSoft', ink: 'dept', sw: 3.5 },
      { t: 'text', x: 178, y: 212, text: 'のど', size: 17, ink: 'dept', weight: 700 },
      { t: 'text', x: 125, y: 318, text: 'みみ・はな・のど', size: 21, ink: 'dept', weight: 700 },
      { t: 'text', x: 125, y: 350, text: 'かふんしょう', size: 20, ink: 'muted', weight: 700 },
      ...signboard('耳鼻科', 'じびか', [
        { t: 'circle', cx: 453, cy: 304, r: 50, fill: 'deptSoft', ink: 'dept', sw: 4 },
        { t: 'poly', pts: arc(453, 304, 24, 130, 350, 14), ink: 'dept', sw: 5 },
        { t: 'circle', cx: 453, cy: 308, r: 7, fill: 'dept', ink: 'none' },
      ]),
    ],
  },

  dept_shonika: {
    accent: '#4E944F',
    soft: '#E7F4E4',
    shapes: [
      ...symptomCard,
      // Small child face
      { t: 'circle', cx: 125, cy: 200, r: 52, fill: 'skin', ink: 'ink', sw: 4.5 },
      { t: 'poly', pts: arc(125, 174, 26, 200, 340, 8), ink: 'ink', sw: 4 },
      { t: 'circle', cx: 106, cy: 196, r: 5, fill: 'ink', ink: 'none' },
      { t: 'circle', cx: 144, cy: 196, r: 5, fill: 'ink', ink: 'none' },
      { t: 'circle', cx: 94, cy: 214, r: 9, fill: 'redSoft', ink: 'none' },
      { t: 'circle', cx: 156, cy: 214, r: 9, fill: 'redSoft', ink: 'none' },
      { t: 'poly', pts: arc(125, 212, 16, 25, 155, 8), ink: 'ink', sw: 3.5 },
      { t: 'text', x: 125, y: 318, text: 'こども', size: 28, ink: 'dept', weight: 700 },
      { t: 'text', x: 125, y: 350, text: 'ねつ・せき', size: 20, ink: 'muted', weight: 700 },
      ...signboard('小児科', 'しょうにか', [
        // Friendly star badge
        {
          t: 'poly',
          pts: [453, 244, 468, 282, 508, 286, 476, 312, 486, 352, 453, 330, 420, 352, 430, 312, 398, 286, 438, 282],
          closed: true,
          fill: 'yellow',
          ink: 'dept',
          sw: 4,
        },
        { t: 'circle', cx: 443, cy: 298, r: 4, fill: 'ink', ink: 'none' },
        { t: 'circle', cx: 463, cy: 298, r: 4, fill: 'ink', ink: 'none' },
      ]),
    ],
  },

  dept_sanfujinka: {
    accent: '#B85A9C',
    soft: '#F9E8F4',
    shapes: [
      ...symptomCard,
      // Gentle woman + baby heart symbol
      { t: 'circle', cx: 125, cy: 174, r: 34, fill: 'skin', ink: 'ink', sw: 4 },
      { t: 'circle', cx: 112, cy: 172, r: 4, fill: 'ink', ink: 'none' },
      { t: 'circle', cx: 138, cy: 172, r: 4, fill: 'ink', ink: 'none' },
      { t: 'poly', pts: arc(125, 178, 12, 25, 155, 8), ink: 'ink', sw: 3.2 },
      { t: 'rr', x: 84, y: 214, w: 82, h: 66, r: 28, fill: 'deptSoft', ink: 'dept', sw: 4 },
      { t: 'text', x: 125, y: 318, text: 'にんしん', size: 25, ink: 'dept', weight: 700 },
      { t: 'text', x: 125, y: 350, text: 'じょせいの からだ', size: 18, ink: 'muted', weight: 700 },
      ...signboard(
        '産婦人科',
        'さんふじんか',
        [
          {
            t: 'poly',
            pts: [453, 356, 404, 304, 412, 268, 438, 260, 453, 278, 468, 260, 494, 268, 502, 304],
            closed: true,
            fill: 'deptSoft',
            ink: 'dept',
            sw: 4.5,
          },
          { t: 'circle', cx: 453, cy: 302, r: 16, fill: 'white', ink: 'dept', sw: 3.5 },
        ],
        38,
      ),
    ],
  },

  dept_shinryonaika: {
    accent: '#5E6BA8',
    soft: '#EAEDF8',
    shapes: [
      ...symptomCard,
      // Stressed face + tangle + moon/Zz
      { t: 'circle', cx: 112, cy: 214, r: 42, fill: 'skin', ink: 'ink', sw: 4 },
      { t: 'poly', pts: arc(98, 206, 8, 20, 160, 6), ink: 'ink', sw: 3 },
      { t: 'poly', pts: arc(126, 206, 8, 20, 160, 6), ink: 'ink', sw: 3 },
      { t: 'wave', x1: 98, y1: 232, x2: 126, y2: 232, amp: 3.5, cycles: 2, ink: 'ink', sw: 3 },
      { t: 'wave', x1: 80, y1: 146, x2: 146, y2: 146, amp: 10, cycles: 3, ink: 'dept', sw: 4 },
      { t: 'text', x: 176, y: 168, text: 'Zz?', size: 24, ink: 'dept', weight: 700 },
      { t: 'text', x: 125, y: 318, text: 'ストレス', size: 24, ink: 'dept', weight: 700 },
      { t: 'text', x: 125, y: 350, text: 'ねむれない', size: 20, ink: 'muted', weight: 700 },
      ...signboard(
        '心療内科',
        'しんりょうないか',
        [
          // Calm heart + crescent moon
          { t: 'circle', cx: 453, cy: 304, r: 50, fill: 'deptSoft', ink: 'dept', sw: 4 },
          { t: 'poly', pts: [...arc(448, 304, 24, 55, 305, 14)], ink: 'dept', sw: 5 },
          { t: 'text', x: 478, y: 294, text: '♪', size: 26, ink: 'dept', weight: 700 },
        ],
        38,
      ),
    ],
  },

  dept_kyukyu: {
    accent: '#D63B3B',
    soft: '#FDE4E4',
    shapes: [
      ...symptomCard,
      // Ambulance
      { t: 'rr', x: 106, y: 144, w: 38, h: 20, r: 8, fill: 'red', ink: 'red', sw: 3 },
      { t: 'rr', x: 44, y: 164, w: 160, h: 92, r: 16, fill: 'white', ink: 'ink', sw: 4.5 },
      { t: 'rr', x: 144, y: 178, w: 46, h: 34, r: 6, fill: 'ice', ink: 'ink', sw: 3 },
      { t: 'line', x1: 72, y1: 208, x2: 112, y2: 208, ink: 'red', sw: 8 },
      { t: 'line', x1: 92, y1: 188, x2: 92, y2: 228, ink: 'red', sw: 8 },
      { t: 'circle', cx: 82, cy: 258, r: 18, fill: 'ink', ink: 'none' },
      { t: 'circle', cx: 166, cy: 258, r: 18, fill: 'ink', ink: 'none' },
      { t: 'text', x: 125, y: 320, text: 'きゅうきゅうしゃ', size: 19, ink: 'dept', weight: 700 },
      { t: 'text', x: 125, y: 352, text: 'TEL 119', size: 26, ink: 'red', weight: 700 },
      ...signboard('救急', 'きゅうきゅう', [
        { t: 'circle', cx: 453, cy: 300, r: 54, fill: 'deptSoft', ink: 'dept', sw: 4.5 },
        { t: 'text', x: 453, y: 318, text: '119', size: 44, ink: 'red', weight: 700 },
      ]),
    ],
  },

  dept_clinic_vs_hospital: {
    accent: '#2F7A50',
    soft: '#E4F1E8',
    shapes: [
      // Left: Local clinic (Step 1)
      { t: 'rr', x: 24, y: 126, w: 182, h: 240, r: 20, fill: 'white', ink: 'ink', sw: 4 },
      { t: 'rr', x: 32, y: 134, w: 166, h: 66, r: 14, fill: 'greenSoft', ink: 'none' },
      { t: 'text', x: 115, y: 174, text: 'クリニック', size: 24, ink: 'green', weight: 700 },
      { t: 'rr', x: 64, y: 222, w: 102, h: 98, r: 10, fill: 'cream', ink: 'ink', sw: 3.5 },
      { t: 'line', x1: 100, y1: 256, x2: 130, y2: 256, ink: 'green', sw: 6 },
      { t: 'line', x1: 115, y1: 241, x2: 115, y2: 271, ink: 'green', sw: 6 },
      { t: 'text', x: 115, y: 350, text: '① まず ここへ', size: 21, ink: 'green', weight: 700 },

      // Center: Referral letter arrow (紹介状)
      { t: 'rr', x: 224, y: 136, w: 132, h: 86, r: 12, fill: 'cream', ink: 'ink', sw: 3.5 },
      { t: 'poly', pts: [228, 142, 290, 184, 352, 142], ink: 'ink', sw: 3 },
      { t: 'text', x: 290, y: 206, text: '紹介状', size: 23, ink: 'ink', weight: 700 },
      { t: 'arrow', x1: 224, y1: 256, x2: 358, y2: 256, ink: 'green', sw: 6.5 },
      { t: 'text', x: 290, y: 294, text: 'ひつようなとき', size: 17, ink: 'muted', weight: 700 },

      // Right: General hospital (Step 2)
      { t: 'rr', x: 374, y: 66, w: 204, h: 334, r: 22, fill: 'white', ink: 'ink', sw: 4.5 },
      { t: 'rr', x: 382, y: 74, w: 188, h: 82, r: 16, fill: 'blueSoft', ink: 'none' },
      { t: 'text', x: 476, y: 124, text: '総合病院', size: 32, ink: 'blue', weight: 700 },
      { t: 'text', x: 476, y: 149, text: 'そうごうびょういん', size: 16, ink: 'ink', weight: 700 },
      { t: 'rr', x: 408, y: 178, w: 136, h: 166, r: 10, fill: 'ice', ink: 'ink', sw: 3.5 },
      { t: 'line', x1: 458, y1: 214, x2: 494, y2: 214, ink: 'red', sw: 7 },
      { t: 'line', x1: 476, y1: 196, x2: 476, y2: 232, ink: 'red', sw: 7 },
      { t: 'rr', x: 456, y: 274, w: 40, h: 70, r: 6, fill: 'white', ink: 'ink', sw: 3 },
      { t: 'text', x: 476, y: 382, text: '② おおきな びょういん', size: 18, ink: 'blue', weight: 700 },
    ],
  },
};

export const DEPARTMENT_SCENE_KEYS = Object.keys(DEPT_SPECS);

type DepartmentIllustrationProps = {
  scene: string;
  theme: ThemeSpec;
  startFrame: number;
  fontFamily: string;
  width: number;
};

const STEP = 2;

export const DepartmentIllustration: React.FC<DepartmentIllustrationProps> = ({
  scene,
  theme,
  startFrame,
  fontFamily,
  width,
}) => {
  const frame = useCurrentFrame();
  const height = (width / DEPT_ILLU_W) * DEPT_ILLU_H;
  const spec = DEPT_SPECS[scene];

  const strokes = useMemo(() => {
    if (!spec) return [];
    const jitter = theme.stroke.jitter;
    return spec.shapes.map((s, i): SketchStroke[] => {
      const seed = 1400 + i * 7;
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
    throw new Error(`Unknown department scene "${scene}"`);
  }

  const inkColor = (ink: DeptTone | undefined): string => {
    switch (ink ?? 'ink') {
      case 'dept':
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

  const fillColor = (fill: DeptFill | undefined): string => {
    switch (fill) {
      case undefined:
        return 'none';
      case 'white':
        return '#FFFFFF';
      case 'skin':
        return theme.palette.skinTone;
      case 'deptSoft':
        return spec.soft;
      case 'dept':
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
    }
  };

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${DEPT_ILLU_W} ${DEPT_ILLU_H}`}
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
