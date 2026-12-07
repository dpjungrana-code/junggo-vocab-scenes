// Deterministic hand-drawn geometry and stroke primitives adapted from
// lemo-opuscar (wb.js, sketchnote, ukiyoe) for crisp Remotion SVG rendering.

import { TAU, clamp, hash, vnoise } from './math';

export interface SketchOptions {
  seed?: number;
  step?: number;
  jitter?: number;
  wavelength?: number;
  overshoot?: number;
  smoothIterations?: number;
  boilPhase?: number;
}

export interface SketchStroke {
  d: string;
  length: number;
}

/**
 * Slow-fast-slow hand speed curve from lemo-opuscar/styles/whiteboard/demo/engine/wb.js.
 */
export function handSpeed(u: number): number {
  const c = clamp(u, 0, 1);
  return c - (Math.sin(TAU * c) / TAU) * 0.8;
}

/**
 * Evenly resample a flat [x0, y0, x1, y1, ...] polyline.
 */
export function resample(pts: ReadonlyArray<number>, step: number): number[] {
  if (pts.length < 4) return [...pts];
  const safeStep = Math.max(2, step);
  const out: number[] = [pts[0], pts[1]];
  let carry = 0;

  for (let i = 2; i < pts.length; i += 2) {
    const ax = pts[i - 2];
    const ay = pts[i - 1];
    const bx = pts[i];
    const by = pts[i + 1];
    const d = Math.hypot(bx - ax, by - ay);
    if (d < 1e-4) continue;

    let s = safeStep - carry;
    while (s <= d) {
      const u = s / d;
      out.push(ax + (bx - ax) * u, ay + (by - ay) * u);
      s += safeStep;
    }
    carry = d - (s - safeStep);
  }

  const n = pts.length;
  if (Math.hypot(out[out.length - 2] - pts[n - 2], out[out.length - 1] - pts[n - 1]) > safeStep * 0.25) {
    out.push(pts[n - 2], pts[n - 1]);
  }
  return out;
}

/**
 * Chaikin corner-cutting smoothing for organic hand-drawn curves.
 */
export function chaikin(pts: ReadonlyArray<number>, iterations = 1): number[] {
  let p = [...pts];
  for (let k = 0; k < iterations; k++) {
    if (p.length < 4) break;
    const out: number[] = [p[0], p[1]];
    for (let i = 0; i < p.length - 2; i += 2) {
      const ax = p[i];
      const ay = p[i + 1];
      const bx = p[i + 2];
      const by = p[i + 3];
      out.push(ax * 0.75 + bx * 0.25, ay * 0.75 + by * 0.25);
      out.push(ax * 0.25 + bx * 0.75, ay * 0.25 + by * 0.75);
    }
    out.push(p[p.length - 2], p[p.length - 1]);
    p = out;
  }
  return p;
}

/**
 * Apply normal-direction hand wobble with optional boilPhase (for Sketchnote boil on twos).
 */
export function wobblePolyline(
  pts: ReadonlyArray<number>,
  opts: SketchOptions = {},
): number[] {
  const seed = opts.seed ?? 1;
  const jitter = opts.jitter ?? 1.0;
  const wavelength = opts.wavelength ?? 180;
  const boilPhase = opts.boilPhase ?? 0;

  let p = opts.smoothIterations ? chaikin(pts, opts.smoothIterations) : [...pts];
  p = resample(p, opts.step ?? 6);

  if (jitter > 0 && p.length > 4) {
    const q = [...p];
    let arcLen = 0;
    for (let i = 0; i < p.length; i += 2) {
      const j = Math.min(i, p.length - 4);
      const tx = p[j + 2] - p[j];
      const ty = p[j + 3] - p[j + 1];
      const tl = Math.hypot(tx, ty) || 1;
      if (i > 0) {
        arcLen += Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]);
      }
      const n1 = vnoise(arcLen / wavelength + seed * 7.31 + boilPhase * 0.53) - 0.5;
      const n2 = vnoise(arcLen / (wavelength * 0.24) + seed * 3.17 + boilPhase * 0.37) - 0.5;
      const off = jitter * 2.4 * (n1 * 2 + 0.45 * n2);
      q[i] = p[i] - (ty / tl) * off;
      q[i + 1] = p[i + 1] + (tx / tl) * off;
    }
    p = q;
  }

  const overshoot = opts.overshoot ?? 0;
  if (overshoot > 0 && p.length > 4) {
    const n = p.length;
    const tx = p[n - 2] - p[n - 4];
    const ty = p[n - 1] - p[n - 3];
    const tl = Math.hypot(tx, ty) || 1;
    const hookAngle = (hash(seed) - 0.5) * 0.45;
    for (let k = 1; k <= 3; k++) {
      const f = (overshoot * k) / 3;
      const a = (hookAngle * k) / 3;
      const dx = (tx / tl) * Math.cos(a) - (ty / tl) * Math.sin(a);
      const dy = (ty / tl) * Math.cos(a) + (tx / tl) * Math.sin(a);
      p.push(p[n - 2] + dx * f, p[n - 1] + dy * f);
    }
  }

  return p;
}

export function measurePolyline(pts: ReadonlyArray<number>): number {
  let len = 0;
  for (let i = 2; i < pts.length; i += 2) {
    len += Math.hypot(pts[i] - pts[i - 2], pts[i + 1] - pts[i - 1]);
  }
  return Math.max(0.001, len);
}

export function pointsToSvgPath(pts: ReadonlyArray<number>): string {
  if (pts.length < 2) return '';
  const parts: string[] = [`M ${pts[0].toFixed(2)} ${pts[1].toFixed(2)}`];
  for (let i = 2; i < pts.length; i += 2) {
    parts.push(`L ${pts[i].toFixed(2)} ${pts[i + 1].toFixed(2)}`);
  }
  return parts.join(' ');
}

export function toSketchStroke(pts: ReadonlyArray<number>, opts: SketchOptions = {}): SketchStroke {
  const wobbled = wobblePolyline(pts, opts);
  return {
    d: pointsToSvgPath(wobbled),
    length: measurePolyline(wobbled),
  };
}

export function sketchLine(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  opts: SketchOptions = {},
): SketchStroke {
  return toSketchStroke([x1, y1, x2, y2], opts);
}

/**
 * Hand-drawn rectangle made of 4 individual strokes with subtle corner overshoot
 * (whiteboard / sketchnote), or crisp double-border strokes when overshoot = 0.
 */
export function sketchRect(
  x: number,
  y: number,
  w: number,
  h: number,
  opts: SketchOptions = {},
): SketchStroke[] {
  const seed = opts.seed ?? 10;
  const ov = opts.overshoot ?? 4;
  return [
    sketchLine(x, y, x + w, y, { ...opts, seed: seed + 1, overshoot: ov }),
    sketchLine(x + w, y, x + w, y + h, { ...opts, seed: seed + 2, overshoot: ov }),
    sketchLine(x + w, y + h, x, y + h, { ...opts, seed: seed + 3, overshoot: ov }),
    sketchLine(x, y + h, x, y, { ...opts, seed: seed + 4, overshoot: ov }),
  ];
}

export function sketchRoundedRect(
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  opts: SketchOptions = {},
): SketchStroke {
  const cr = Math.min(r, w * 0.45, h * 0.45);
  const pts: number[] = [];
  const arcSegs = 6;
  const corners = [
    { cx: x + w - cr, cy: y + cr, a0: -Math.PI / 2, a1: 0 },
    { cx: x + w - cr, cy: y + h - cr, a0: 0, a1: Math.PI / 2 },
    { cx: x + cr, cy: y + h - cr, a0: Math.PI / 2, a1: Math.PI },
    { cx: x + cr, cy: y + cr, a0: Math.PI, a1: (Math.PI * 3) / 2 },
  ];

  for (const c of corners) {
    for (let i = 0; i <= arcSegs; i++) {
      const a = c.a0 + ((c.a1 - c.a0) * i) / arcSegs;
      pts.push(c.cx + Math.cos(a) * cr, c.cy + Math.sin(a) * cr);
    }
  }
  // Slight closure overlap like a real marker stroke
  pts.push(pts[0], pts[1], pts[2], pts[3]);
  return toSketchStroke(pts, { ...opts, overshoot: 0 });
}

export function sketchCircle(
  cx: number,
  cy: number,
  r: number,
  opts: SketchOptions & { overlap?: number; segments?: number } = {},
): SketchStroke {
  const seed = opts.seed ?? 20;
  const segs = opts.segments ?? 42;
  const startAngle = hash(seed) * TAU;
  const overlap = opts.overlap ?? 0.16;
  const pts: number[] = [];

  for (let i = 0; i <= segs; i++) {
    const a = startAngle + ((TAU + overlap) * i) / segs;
    const rx = r * (1 + (hash(seed + i * 0.13) - 0.5) * 0.025);
    const ry = r * (1 + (hash(seed + i * 0.29) - 0.5) * 0.025);
    pts.push(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry);
  }
  return toSketchStroke(pts, { ...opts, overshoot: 0 });
}

export function sketchArrow(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  opts: SketchOptions & { headSize?: number; bow?: number } = {},
): SketchStroke[] {
  const seed = opts.seed ?? 30;
  const headSize = opts.headSize ?? 18;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const nx = -uy;
  const ny = ux;
  const bow = opts.bow ?? Math.min(12, len * 0.05);

  const shaftPts: number[] = [];
  const steps = 12;
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const b = Math.sin(u * Math.PI) * bow;
    shaftPts.push(x1 + dx * u + nx * b, y1 + dy * u + ny * b);
  }

  const angle = Math.atan2(dy, dx);
  const spread = 0.54;
  const h1x = x2 - Math.cos(angle - spread) * headSize;
  const h1y = y2 - Math.sin(angle - spread) * headSize;
  const h2x = x2 - Math.cos(angle + spread) * headSize;
  const h2y = y2 - Math.sin(angle + spread) * headSize;

  return [
    toSketchStroke(shaftPts, { ...opts, seed: seed + 1, overshoot: 2 }),
    sketchLine(h1x, h1y, x2, y2, { ...opts, seed: seed + 2, overshoot: 1 }),
    sketchLine(x2, y2, h2x, h2y, { ...opts, seed: seed + 3, overshoot: 2 }),
  ];
}

export function sketchWave(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  amp = 8,
  cycles = 3,
  opts: SketchOptions = {},
): SketchStroke {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const steps = Math.max(24, Math.ceil(cycles * 14));
  const pts: number[] = [];

  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const w = Math.sin(u * cycles * TAU) * amp;
    pts.push(x1 + dx * u + nx * w, y1 + dy * u + ny * w);
  }
  return toSketchStroke(pts, { ...opts, overshoot: 0 });
}
