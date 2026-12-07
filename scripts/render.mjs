#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

// Usage: node scripts/render.mjs <compId> <out.mp4> <timeline.json> [--res 2k|4k|1080p] [--crf N] [--frames a-b]
//   --res only affects compositions that read the `resolution` prop (flow episodes such as
//   ep01-hospital-flow): 2k = 2560x1440 (production default), 4k = 3840x2160, 1080p = 1920x1080.
const RESOLUTIONS = { '1080p': [1920, 1080], '2k': [2560, 1440], '4k': [3840, 2160] };
const argv = process.argv.slice(2);
const positional = [];
const flags = {};
for (let i = 0; i < argv.length; i++) {
  if (argv[i].startsWith('--')) {
    const [k, inline] = argv[i].slice(2).split('=');
    flags[k] = inline ?? argv[++i];
  } else {
    positional.push(argv[i]);
  }
}
const compId = positional[0] ?? 'HospitalNetsu';
const outRel = positional[1] ?? 'out/test_hospital_netsu_1080p.mp4';
const timelineRel = positional[2] ?? 'data/hospital_netsu.timeline.json';
const res = (flags.res ?? '2k').toLowerCase();
if (!RESOLUTIONS[res]) {
  console.error(`Unknown --res "${flags.res}". Use one of: ${Object.keys(RESOLUTIONS).join(', ')}`);
  process.exit(1);
}
const crf = String(flags.crf ?? 17);
const propsArg = `--props=${JSON.stringify({ resolution: res })}`;
const framesArgs = flags.frames ? [`--frames=${flags.frames}`] : [];

const outPath = path.resolve(ROOT, outRel);
const timelinePath = path.resolve(ROOT, timelineRel);

if (!fs.existsSync(timelinePath)) {
  console.error(`Timeline not found: ${timelinePath}`);
  process.exit(1);
}

const timeline = JSON.parse(fs.readFileSync(timelinePath, 'utf-8'));
const audioPath = path.resolve(ROOT, 'public', timeline.audioFile);
if (!fs.existsSync(audioPath)) {
  console.error(`Audio file not found: ${audioPath}`);
  process.exit(1);
}

fs.mkdirSync(path.dirname(outPath), { recursive: true });

function isLegacyMacOS() {
  if (os.platform() !== 'darwin') return false;
  const res = spawnSync('sw_vers', ['-productVersion'], { encoding: 'utf-8' });
  const major = Number((res.stdout ?? '').trim().split('.')[0]);
  return Number.isFinite(major) && major < 15;
}

async function resolveFfmpeg() {
  const which = spawnSync('which', ['ffmpeg'], { encoding: 'utf-8' });
  if (which.status === 0 && which.stdout.trim()) {
    return which.stdout.trim();
  }
  const mod = await import('ffmpeg-static');
  if (mod.default && fs.existsSync(mod.default)) {
    return mod.default;
  }
  throw new Error('ffmpeg not found on PATH or in ffmpeg-static');
}

if (!isLegacyMacOS()) {
  console.log(
    `Rendering ${compId} (${res}: ${RESOLUTIONS[res].join('x')}, crf ${crf}) via Remotion -> ${path.relative(ROOT, outPath)}`,
  );
  const res = spawnSync(
    'npx',
    [
      'remotion',
      'render',
      'src/index.ts',
      compId,
      outPath,
      '--codec=h264',
      '--audio-codec=aac',
      '--audio-bitrate=192k',
      '--pixel-format=yuv420p',
      `--crf=${crf}`,
      propsArg,
      ...framesArgs,
    ],
    { cwd: ROOT, stdio: 'inherit' },
  );
  process.exit(res.status ?? 1);
}

// Legacy macOS (< 15) path: render JPEG frame sequence via Headless Chrome, then mux with ffmpeg-static
const framesDir = path.join(ROOT, '.cache', 'frames', compId);
fs.rmSync(framesDir, { recursive: true, force: true });
fs.mkdirSync(framesDir, { recursive: true });

console.log(
  `Detected macOS < 15: rendering ${compId} frame sequence to ${path.relative(ROOT, framesDir)}...`,
);
const seqRes = spawnSync(
  'npx',
  [
    'remotion',
    'render',
    'src/index.ts',
    compId,
    framesDir,
    '--sequence',
    '--muted',
    '--concurrency=4',
    '--image-format=jpeg',
    '--jpeg-quality=92',
    '--overwrite',
    propsArg,
    ...framesArgs,
  ],
  { cwd: ROOT, stdio: 'inherit' },
);
if (seqRes.status !== 0) {
  process.exit(seqRes.status ?? 1);
}

const files = fs
  .readdirSync(framesDir)
  .filter((f) => /\.(jpe?g|png)$/i.test(f))
  .sort();

if (files.length === 0) {
  console.error(`No frames generated in ${framesDir}`);
  process.exit(1);
}

const match = files[0].match(/^(.*?)(\d+)(\.[a-zA-Z]+)$/);
if (!match) {
  console.error(`Unexpected frame filename pattern: ${files[0]}`);
  process.exit(1);
}
const [, prefix, digits, ext] = match;
const startNum = Number(digits);
const padLen = digits.length;
const pattern = path.join(framesDir, `${prefix}%0${padLen}d${ext}`);

const ffmpegBin = await resolveFfmpeg();
console.log(
  `Muxing ${files.length} frames @ ${timeline.fps} fps + ${timeline.audioFile} -> ${path.relative(ROOT, outPath)}`,
);

const muxRes = spawnSync(
  ffmpegBin,
  [
    '-y',
    '-loglevel',
    'error',
    '-framerate',
    String(timeline.fps),
    '-start_number',
    String(startNum),
    '-i',
    pattern,
    '-i',
    audioPath,
    '-c:v',
    'libx264',
    '-pix_fmt',
    'yuv420p',
    '-crf',
    crf,
    '-preset',
    'medium',
    '-c:a',
    'aac',
    '-ac',
    '2',
    '-ar',
    '48000',
    '-b:a',
    '192k',
    '-movflags',
    '+faststart',
    '-t',
    (files.length / timeline.fps).toFixed(3),
    outPath,
  ],
  { cwd: ROOT, stdio: 'inherit' },
);

if (muxRes.status !== 0) {
  process.exit(muxRes.status ?? 1);
}
console.log(`Render complete: ${path.relative(ROOT, outPath)}`);
