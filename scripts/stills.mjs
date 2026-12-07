#!/usr/bin/env node
// Renders layout-verification stills for the branded template (intro / lesson+header / outro).
// Frames are picked from the measured timeline so they stay valid when pacing changes.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const compId = process.argv[2] ?? 'HospitalNetsuBranded';
const timelineRel = process.argv[3] ?? 'data/hospital_netsu_branded.timeline.json';
const outDir = path.resolve(ROOT, process.argv[4] ?? 'out/stills');

const timeline = JSON.parse(fs.readFileSync(path.resolve(ROOT, timelineRel), 'utf-8'));
const seg = (id) => {
  const s = timeline.segments.find((x) => x.id === id);
  if (!s) throw new Error(`Timeline is missing segment "${id}"`);
  return s;
};
const mid = (s) => Math.round((s.startFrame + s.endFrame) / 2);

const stills = [
  // Title card with topic fully revealed + subtitle
  { name: 'intro', frame: seg('opening_topic').endFrame - 12 },
  // Lesson: header bar + hero card + 3 sketches + example card + "Say it together" + subtitle
  { name: 'lesson_header', frame: mid(seg('repeat_prompt')) },
  // Outro: all CTA pills, comment prompt, website + subtitle
  { name: 'outro', frame: mid(seg('closing_bye')) },
];

fs.mkdirSync(outDir, { recursive: true });
for (const { name, frame } of stills) {
  const out = path.join(outDir, `${name}.png`);
  console.log(`Still ${name} @ frame ${frame} -> ${path.relative(ROOT, out)}`);
  const res = spawnSync(
    'npx',
    [
      'remotion',
      'still',
      'src/index.ts',
      compId,
      out,
      `--frame=${frame}`,
      '--image-format=png',
      '--overwrite',
    ],
    { cwd: ROOT, stdio: 'inherit' },
  );
  if (res.status !== 0) process.exit(res.status ?? 1);
}
