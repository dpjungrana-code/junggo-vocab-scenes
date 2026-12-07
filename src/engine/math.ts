// Deterministic math, easing, and noise primitives adapted from lemo-opuscar/core/lib.js

export const TAU = Math.PI * 2;

export const clamp = (x: number, a = 0, b = 1): number =>
  Math.max(a, Math.min(b, x));

export const lerp = (a: number, b: number, t: number): number =>
  a + (b - a) * t;

export const seg = (t: number, a: number, b: number): number =>
  b === a ? (t >= b ? 1 : 0) : clamp((t - a) / (b - a));

export const ss = (t: number): number => {
  const c = clamp(t);
  return c * c * (3 - 2 * c);
};

export const eio = (t: number): number => {
  const c = clamp(t);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
};

export const eo = (t: number): number => 1 - Math.pow(1 - clamp(t), 3);

export const ei = (t: number): number => Math.pow(clamp(t), 3);

export const back = (t: number, s = 1.8): number => {
  const c = clamp(t) - 1;
  return 1 + c * c * ((s + 1) * c + s);
};

/**
 * Spring settle: 0 -> 1 with damped oscillation.
 */
export const lemoSpring = (t: number, k = 7, z = 0.35): number => {
  const ct = Math.max(0, t);
  return (
    1 -
    Math.exp(-z * k * ct) * Math.cos(k * Math.sqrt(1 - z * z) * ct * 1.6)
  );
};

/**
 * Deterministic PRNG (Mulberry32) so every frame renders identically.
 */
export function mulberry(seed: number): () => number {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const hash = (n: number): number => {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};

export const vnoise = (x: number): number => {
  const i = Math.floor(x);
  const f = x - i;
  const u = f * f * (3 - 2 * f);
  return lerp(hash(i), hash(i + 1), u);
};

/**
 * Monotone cubic interpolation (Fritsch-Carlson) for smooth camera/value curves.
 */
export function monotone(keys: ReadonlyArray<readonly [number, number]>): (t: number) => number {
  const n = keys.length;
  const xs = keys.map((k) => k[0]);
  const ys = keys.map((k) => k[1]);
  if (n === 1) return () => ys[0];

  const d: number[] = [];
  const m = new Array<number>(n).fill(0);
  for (let i = 0; i < n - 1; i++) {
    d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i] || 1e-6));
  }
  m[0] = d[0];
  m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) {
    m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
  }
  for (let i = 0; i < n - 1; i++) {
    if (d[i] === 0) {
      m[i] = 0;
      m[i + 1] = 0;
      continue;
    }
    const a = m[i] / d[i];
    const b = m[i + 1] / d[i];
    const s = a * a + b * b;
    if (s > 9) {
      const k = 3 / Math.sqrt(s);
      m[i] = k * a * d[i];
      m[i + 1] = k * b * d[i];
    }
  }

  return (t: number) => {
    if (t <= xs[0]) return ys[0];
    if (t >= xs[n - 1]) return ys[n - 1];
    let i = 0;
    while (t > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i] || 1e-6;
    const u = (t - xs[i]) / h;
    const u2 = u * u;
    const u3 = u2 * u;
    return (
      (2 * u3 - 3 * u2 + 1) * ys[i] +
      (u3 - 2 * u2 + u) * h * m[i] +
      (-2 * u3 + 3 * u2) * ys[i + 1] +
      (u3 - u2) * h * m[i + 1]
    );
  };
}

export function track(
  keys: ReadonlyArray<readonly [number, readonly number[]]>,
): (t: number) => number[] {
  const dim = keys[0][1].length;
  const fs: Array<(t: number) => number> = [];
  for (let j = 0; j < dim; j++) {
    fs.push(monotone(keys.map((k) => [k[0], k[1][j]] as const)));
  }
  return (t: number) => fs.map((f) => f(t));
}

export const env = (t: number, a: number, b: number, fi = 0.3, fo = 0.3): number =>
  Math.min(seg(t, a, a + fi), 1 - seg(t, b - fo, b));
