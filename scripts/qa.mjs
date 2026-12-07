#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

async function findFfprobe() {
  const which = spawnSync('which', ['ffprobe'], { encoding: 'utf-8' });
  if (which.status === 0 && which.stdout.trim()) {
    return which.stdout.trim();
  }
  try {
    const mod = await import('ffprobe-static');
    const staticPath = mod.default?.path;
    if (staticPath && fs.existsSync(staticPath)) {
      return staticPath;
    }
  } catch {
    // Fall back to Remotion compositor ffprobe
  }
  const remotionDir = path.join(ROOT, 'node_modules', '@remotion');
  if (fs.existsSync(remotionDir)) {
    for (const entry of fs.readdirSync(remotionDir)) {
      if (entry.startsWith('compositor-')) {
        const candidate = path.join(remotionDir, entry, 'ffprobe');
        if (fs.existsSync(candidate)) return candidate;
      }
    }
  }
  throw new Error('ffprobe not found on PATH, in ffprobe-static, or in @remotion/compositor-*');
}

const videoArg = process.argv[2] ?? 'out/test_hospital_netsu_1080p.mp4';
const timelineArg = process.argv[3] ?? 'data/hospital_netsu.timeline.json';
// Optional duration window in seconds (defaults match the original 15–20s test clip)
const minDur = Number(process.argv[4] ?? 15);
const maxDur = Number(process.argv[5] ?? 20);

const videoPath = path.resolve(ROOT, videoArg);
const timelinePath = path.resolve(ROOT, timelineArg);

if (!fs.existsSync(videoPath)) {
  console.error(`Video not found: ${videoPath}`);
  process.exit(1);
}
if (!fs.existsSync(timelinePath)) {
  console.error(`Timeline not found: ${timelinePath}`);
  process.exit(1);
}

const ffprobe = await findFfprobe();
const ffprobeDir = path.dirname(ffprobe);
const probeEnv = {
  ...process.env,
  DYLD_LIBRARY_PATH: process.env.DYLD_LIBRARY_PATH
    ? `${ffprobeDir}:${process.env.DYLD_LIBRARY_PATH}`
    : ffprobeDir,
  LD_LIBRARY_PATH: process.env.LD_LIBRARY_PATH
    ? `${ffprobeDir}:${process.env.LD_LIBRARY_PATH}`
    : ffprobeDir,
};
const probe = spawnSync(
  ffprobe,
  [
    '-v',
    'error',
    '-show_streams',
    '-show_format',
    '-of',
    'json',
    videoPath,
  ],
  { encoding: 'utf-8', env: probeEnv },
);

if (probe.status !== 0) {
  console.error(probe.stderr || 'ffprobe failed');
  process.exit(1);
}

const info = JSON.parse(probe.stdout);
const streams = info.streams ?? [];
const vStream = streams.find((s) => s.codec_type === 'video');
const aStream = streams.find((s) => s.codec_type === 'audio');
const formatDur = Number(info.format?.duration ?? 0);
const timeline = JSON.parse(fs.readFileSync(timelinePath, 'utf-8'));
const fileSizeBytes = fs.statSync(videoPath).size;
const fileSizeMB = fileSizeBytes / (1024 * 1024);

if (!vStream || !aStream) {
  console.error('Expected both video and audio streams in output MP4.');
  process.exit(1);
}

const vDur = Number(vStream.duration ?? formatDur);
const aDur = Number(aStream.duration ?? formatDur);
const syncDelta = Math.abs(vDur - aDur);
const timelineDelta = Math.abs(formatDur - Number(timeline.totalDurationSec));

console.log('=== QA Verification Summary ===');
console.log(`File:           ${path.relative(ROOT, videoPath)}`);
console.log(`Size:           ${fileSizeMB.toFixed(2)} MB (${fileSizeBytes} bytes)`);
console.log(`Duration:       ${formatDur.toFixed(3)} s (timeline: ${timeline.totalDurationSec} s)`);
console.log(`Video Stream:   ${vStream.codec_name} ${vStream.width}x${vStream.height} @ ${vStream.r_frame_rate}`);
console.log(`Audio Stream:   ${aStream.codec_name} ${aStream.sample_rate} Hz, ${aStream.channels} ch (${aStream.channel_layout})`);
console.log(`A/V Sync Delta: ${syncDelta.toFixed(4)} s`);
console.log(`Timeline Delta: ${timelineDelta.toFixed(4)} s`);

const failures = [];
if (vStream.codec_name !== 'h264') failures.push(`Expected h264, got ${vStream.codec_name}`);
if (vStream.width !== 1920 || vStream.height !== 1080) {
  failures.push(`Expected 1920x1080, got ${vStream.width}x${vStream.height}`);
}
if (aStream.codec_name !== 'aac') failures.push(`Expected aac, got ${aStream.codec_name}`);
if (aStream.channels !== 2) failures.push(`Expected 2 audio channels (stereo), got ${aStream.channels}`);
if (formatDur < minDur || formatDur > maxDur) {
  failures.push(
    `Expected duration between ${minDur.toFixed(1)}s and ${maxDur.toFixed(1)}s, got ${formatDur.toFixed(2)}s`,
  );
}
if (syncDelta > 0.25) failures.push(`A/V sync delta too large: ${syncDelta.toFixed(3)}s`);

if (failures.length > 0) {
  console.error('QA FAILED:\n - ' + failures.join('\n - '));
  process.exit(1);
}

console.log('QA PASSED: All video, audio, resolution, duration, and sync checks succeeded.');
