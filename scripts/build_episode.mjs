#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function parseArgs(argv) {
  const args = {
    episode: 'data/episodes/hospital_netsu.json',
    theme: null,
    out: null,
    render: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--theme' && argv[i + 1]) {
      args.theme = argv[++i];
    } else if (a === '--out' && argv[i + 1]) {
      args.out = argv[++i];
    } else if (a === '--render') {
      args.render = true;
    } else if (!a.startsWith('-')) {
      args.episode = a;
    }
  }
  return args;
}

const opts = parseArgs(process.argv.slice(2));
const epPath = path.resolve(ROOT, opts.episode);
if (!fs.existsSync(epPath)) {
  console.error(`Episode file not found: ${epPath}`);
  process.exit(1);
}

const episode = JSON.parse(fs.readFileSync(epPath, 'utf-8'));
if (episode.format === 'flow') {
  console.error(
    `"${episode.id}" is a long-form flow episode. Build it with:\n` +
      `  python3 scripts/generate_tts.py ${opts.episode}\n` +
      `  node scripts/stills_flow.mjs ${episode.id} --res 2k   # local stills\n` +
      `  node scripts/render_colab.mjs --episode ${episode.id} --res 2k   # full render (Colab)`,
  );
  process.exit(1);
}
if (!episode.id || !episode.theme || !Array.isArray(episode.segments) || episode.segments.length === 0) {
  console.error('Invalid episode JSON: expected id, theme, and non-empty segments');
  process.exit(1);
}

const pythonBin = fs.existsSync(path.join(ROOT, '.venv/bin/python'))
  ? path.join(ROOT, '.venv/bin/python')
  : 'python3';

console.log(`Building TTS & timeline for ${episode.id}...`);
const ttsRes = spawnSync(pythonBin, ['scripts/generate_tts.py', opts.episode], {
  cwd: ROOT,
  stdio: 'inherit',
});
if (ttsRes.status !== 0) {
  process.exit(ttsRes.status ?? 1);
}

if (opts.render) {
  const themeMap = {
    whiteboard: 'HospitalNetsu',
    sketchnote: 'HospitalNetsu-Sketchnote',
    chalkboard: 'HospitalNetsu-Chalkboard',
    ukiyoe: 'HospitalNetsu-Ukiyoe',
  };
  const selectedTheme = opts.theme ?? episode.theme;
  const compId = themeMap[selectedTheme] ?? 'HospitalNetsu';
  const outPath = opts.out ?? `out/${episode.id}_${selectedTheme}_1080p.mp4`;
  const timelinePath = `data/${episode.id}.timeline.json`;

  console.log(`Rendering ${compId} -> ${outPath}...`);
  const renderRes = spawnSync(
    'node',
    ['scripts/render.mjs', compId, outPath, timelinePath],
    {
      cwd: ROOT,
      stdio: 'inherit',
    },
  );
  if (renderRes.status !== 0) {
    process.exit(renderRes.status ?? 1);
  }
}
