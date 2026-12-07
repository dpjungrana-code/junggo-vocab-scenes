#!/usr/bin/env node
/**
 * Chunked, resumable long-form render (designed for Google Colab, works on any Linux box).
 *
 *   node scripts/render_colab.mjs --episode ep01_hospital_flow --res 2k \
 *     --out-dir /content/drive/MyDrive/JungGo_Videos/Hospital_Vocabulary \
 *     [--chunk-cache <dir on Drive>] [--chunk-seconds 60] [--concurrency N] [--gl auto|angle-egl|swangle]
 *     [--max-frames N]   (smoke test: render only the first N frames)
 *     [--encoder auto|remotion|ffmpeg]  remotion = native h264 (Colab default);
 *                                       ffmpeg = JPEG frames + system libx264 (macOS < 15 / fallback)
 *
 * 1. Bundles the Remotion project once.
 * 2. Picks the Chrome GL backend: "auto" tries the GPU (angle-egl) and falls back to swangle.
 * 3. Renders video-only chunks (libx264, CRF 17, yuv420p). Each finished chunk is mirrored to
 *    --chunk-cache (e.g. on Google Drive), so a disconnected Colab session resumes, not restarts.
 * 4. Concats the chunks losslessly, muxes the voiceover as AAC 192 kbps stereo, verifies with
 *    ffprobe and writes <outputBaseName>_<2K|4K|1080p>.mp4 into --out-dir.
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const RES = { '1080p': [1920, 1080, '1080p'], '2k': [2560, 1440, '2K'], '4k': [3840, 2160, '4K'] };

function fail(msg) {
  console.error(`\n✖ ${msg}`);
  process.exit(1);
}
function run(cmd, args, { quiet = false } = {}) {
  return spawnSync(cmd, args, { cwd: ROOT, stdio: quiet ? 'pipe' : 'inherit', encoding: 'utf-8' });
}
function which(bin) {
  const r = spawnSync('which', [bin], { encoding: 'utf-8' });
  return r.status === 0 ? r.stdout.trim() : null;
}

const argv = process.argv.slice(2);
const opt = {};
for (let i = 0; i < argv.length; i++) {
  if (!argv[i].startsWith('--')) continue;
  const [k, inline] = argv[i].slice(2).split('=');
  opt[k] = inline ?? argv[++i];
}
const episodeId = opt.episode ?? 'ep01_hospital_flow';
const res = (opt.res ?? '2k').toLowerCase();
if (!RES[res]) fail(`--res must be one of ${Object.keys(RES).join(', ')}`);
const [W, H, resLabel] = RES[res];
const outDir = path.resolve(opt['out-dir'] ?? path.join(ROOT, 'out'));
const chunkCache = opt['chunk-cache'] ? path.resolve(opt['chunk-cache']) : null;
const chunkSeconds = Number(opt['chunk-seconds'] ?? 60);
const concurrency = Number(opt.concurrency ?? 0) || Math.max(1, os.cpus().length);
const glMode = opt.gl ?? 'auto';
const crf = String(opt.crf ?? 17);
const legacyMac = os.platform() === 'darwin' && Number(os.release().split('.')[0]) < 24;
const encoder = (opt.encoder ?? 'auto') === 'auto' ? (legacyMac ? 'ffmpeg' : 'remotion') : opt.encoder;

const episode = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', `${episodeId}.json`), 'utf-8'));
const timeline = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'data', `${episodeId}.timeline.json`), 'utf-8'),
);
const compId = episodeId.replace(/_/g, '-');
const fps = timeline.fps;
const maxFrames = Number(opt['max-frames'] ?? 0);
const totalFrames = maxFrames > 0 ? Math.min(maxFrames, timeline.totalFrames) : timeline.totalFrames;
const audioPath = path.join(ROOT, 'public', timeline.audioFile);
if (!fs.existsSync(audioPath)) fail(`Audio not found: ${audioPath} (run the TTS build first)`);
const baseName = episode.outputBaseName ?? `JungGo_${episodeId}`;
const finalName = `${baseName}_${resLabel}${maxFrames > 0 ? '_TEST' : ''}.mp4`;

// Prefer system ffmpeg (Colab: apt-get install ffmpeg); fall back to the npm static builds
async function staticBin(mod, pick) {
  try {
    const m = await import(mod);
    const p = pick(m.default);
    return p && fs.existsSync(p) ? p : null;
  } catch {
    return null;
  }
}
const ffmpeg =
  which('ffmpeg') ?? (await staticBin('ffmpeg-static', (d) => d)) ?? fail('ffmpeg not found');
const ffprobe =
  which('ffprobe') ?? (await staticBin('ffprobe-static', (d) => d?.path)) ?? fail('ffprobe not found');

const workDir = path.join(ROOT, '.cache', 'colab', `${episodeId}_${res}${maxFrames > 0 ? `_test${maxFrames}` : ''}`);
fs.mkdirSync(workDir, { recursive: true });
fs.mkdirSync(outDir, { recursive: true });
if (chunkCache) fs.mkdirSync(chunkCache, { recursive: true });

console.log(
  `▶ ${compId} · ${resLabel} ${W}x${H} · ${totalFrames} frames @ ${fps} fps (${(totalFrames / fps / 60).toFixed(2)} min)`,
);
console.log(
  `  concurrency ${concurrency} · crf ${crf} · encoder ${encoder} · chunks of ${chunkSeconds}s · output ${path.join(outDir, finalName)}`,
);

// 1. Bundle once
const bundleDir = path.join(ROOT, '.cache', 'bundle');
console.log('\n[1/4] Bundling...');
if (run('npx', ['remotion', 'bundle', 'src/index.ts', `--out-dir=${bundleDir}`]).status !== 0) {
  fail('Bundling failed');
}
const props = `--props=${JSON.stringify({ resolution: res })}`;

// 2. GL backend
let gl = glMode;
if (glMode === 'auto') {
  console.log('\n[2/4] Probing GPU (angle-egl)...');
  const probe = run(
    'npx',
    [
      'remotion', 'still', bundleDir, compId, path.join(workDir, 'gl_probe.png'),
      '--frame=60', '--gl=angle-egl', props, '--log=error',
    ],
    { quiet: true },
  );
  gl = probe.status === 0 ? 'angle-egl' : 'swangle';
  console.log(
    `  using --gl=${gl}${gl === 'swangle' ? ' (GPU not usable by Chrome here; software GL)' : ' (GPU)'}`,
  );
} else {
  console.log(`\n[2/4] Using --gl=${gl}`);
}

// 3. Chunks
const common = [`--concurrency=${concurrency}`, `--gl=${gl}`, '--timeout=120000', props, '--overwrite', '--log=error'];

/** Renders frames [c.start, c.end] to an H.264 (CRF, yuv420p) video-only MP4 at `out`. */
function renderChunk(c, out) {
  if (encoder === 'remotion') {
    const r = run('npx', [
      'remotion', 'render', bundleDir, compId, out,
      `--frames=${c.start}-${c.end}`, '--muted', '--codec=h264', `--crf=${crf}`,
      '--pixel-format=yuv420p', '--x264-preset=medium', ...common,
    ]);
    return r.status === 0;
  }
  const framesDir = path.join(workDir, `frames_${c.i}`);
  fs.rmSync(framesDir, { recursive: true, force: true });
  const seq = run('npx', [
    'remotion', 'render', bundleDir, compId, framesDir,
    '--sequence', '--muted', `--frames=${c.start}-${c.end}`, '--image-format=jpeg', '--jpeg-quality=95', ...common,
  ]);
  if (seq.status !== 0) return false;
  const files = fs.readdirSync(framesDir).filter((f) => /\.jpe?g$/i.test(f)).sort();
  const m = files[0]?.match(/^(.*?)(\d+)(\.[a-z]+)$/i);
  if (!m) return false;
  const enc = run(ffmpeg, [
    '-y', '-loglevel', 'error', '-framerate', String(fps), '-start_number', String(Number(m[2])),
    '-i', path.join(framesDir, `${m[1]}%0${m[2].length}d${m[3]}`), '-frames:v', String(files.length),
    '-c:v', 'libx264', '-preset', 'medium', '-crf', crf, '-pix_fmt', 'yuv420p', '-r', String(fps), out,
  ]);
  fs.rmSync(framesDir, { recursive: true, force: true });
  return enc.status === 0;
}

const chunkFrames = Math.max(fps, Math.round(chunkSeconds * fps));
const chunks = [];
for (let start = 0, i = 0; start < totalFrames; start += chunkFrames, i++) {
  const end = Math.min(totalFrames - 1, start + chunkFrames - 1);
  chunks.push({ i, start, end, name: `chunk_${String(i).padStart(3, '0')}_${start}-${end}.mp4` });
}
console.log(`\n[3/4] Rendering ${chunks.length} chunks...`);
const t0 = Date.now();
let rendered = 0;
for (const c of chunks) {
  const local = path.join(workDir, c.name);
  const cached = chunkCache ? path.join(chunkCache, c.name) : null;
  if (!fs.existsSync(local) && cached && fs.existsSync(cached) && fs.statSync(cached).size > 0) {
    fs.copyFileSync(cached, local);
  }
  if (fs.existsSync(local) && fs.statSync(local).size > 0) {
    console.log(`  ✓ ${c.name} (resumed)`);
    continue;
  }
  const tmp = path.join(workDir, `part_${c.name}`);
  const tc = Date.now();
  if (!renderChunk(c, tmp)) fail(`Chunk ${c.name} failed. Re-run the same command to resume.`);
  fs.renameSync(tmp, local);
  if (cached) fs.copyFileSync(local, cached);
  rendered++;
  const elapsed = (Date.now() - t0) / 1000;
  const remaining = chunks.length - (c.i + 1);
  const eta = (elapsed / rendered) * remaining;
  console.log(
    `  ✓ ${c.name} in ${((Date.now() - tc) / 1000).toFixed(0)}s · ${c.i + 1}/${chunks.length} · ETA ~${(eta / 60).toFixed(1)} min`,
  );
}

// 4. Concat + audio mux + verify
console.log('\n[4/4] Concatenating, muxing AAC 192k stereo, verifying...');
const listFile = path.join(workDir, 'concat.txt');
fs.writeFileSync(listFile, chunks.map((c) => `file '${path.join(workDir, c.name)}'`).join('\n') + '\n');
const localFinal = path.join(workDir, finalName);
const mux = run(ffmpeg, [
  '-y', '-loglevel', 'error',
  '-f', 'concat', '-safe', '0', '-i', listFile,
  '-i', audioPath,
  '-map', '0:v:0', '-map', '1:a:0',
  '-c:v', 'copy',
  '-c:a', 'aac', '-b:a', '192k', '-ac', '2', '-ar', '48000',
  '-t', (totalFrames / fps).toFixed(3),
  '-movflags', '+faststart',
  localFinal,
]);
if (mux.status !== 0) fail('ffmpeg concat/mux failed');

const probe = spawnSync(
  ffprobe,
  ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', localFinal],
  { encoding: 'utf-8' },
);
const info = JSON.parse(probe.stdout);
const v = info.streams.find((s) => s.codec_type === 'video');
const a = info.streams.find((s) => s.codec_type === 'audio');
const dur = Number(info.format.duration);
const problems = [];
if (v?.codec_name !== 'h264') problems.push(`video codec ${v?.codec_name}`);
if (v?.width !== W || v?.height !== H) problems.push(`size ${v?.width}x${v?.height}, expected ${W}x${H}`);
if (v?.pix_fmt !== 'yuv420p') problems.push(`pixel format ${v?.pix_fmt}`);
if (a?.codec_name !== 'aac' || a?.channels !== 2) problems.push(`audio ${a?.codec_name} ${a?.channels}ch`);
if (Math.abs(dur - totalFrames / fps) > 0.25) {
  problems.push(`duration ${dur.toFixed(2)}s vs ${(totalFrames / fps).toFixed(2)}s`);
}
if (problems.length) fail(`Verification failed: ${problems.join('; ')}`);

const finalPath = path.join(outDir, finalName);
fs.copyFileSync(localFinal, finalPath);
const copied = fs.statSync(finalPath).size;
if (copied !== fs.statSync(localFinal).size) fail('Copy to output dir is incomplete');

console.log('\n✅ Render complete & verified');
console.log(`   File:     ${finalPath}`);
console.log(`   Size:     ${(copied / 1024 / 1024).toFixed(1)} MB`);
console.log(`   Duration: ${Math.floor(dur / 60)}:${(dur % 60).toFixed(1).padStart(4, '0')} (${dur.toFixed(2)} s)`);
console.log(`   Video:    h264 ${v.width}x${v.height} ${v.pix_fmt} @ ${v.r_frame_rate} · CRF ${crf}`);
console.log(`   Audio:    aac ${a.sample_rate} Hz ${a.channels}ch · 192k`);
console.log(`   Render time: ${((Date.now() - t0) / 60000).toFixed(1)} min`);
