#!/usr/bin/env node
// Local visual QA for flow episodes: renders verification stills (no video render).
//   node scripts/stills_flow.mjs [episode_id] [--res 2k|4k|1080p] [--word N] [--extra]
// Frames are picked from the measured timeline, so they stay valid when pacing changes.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};
const episodeId = args.find((a) => !a.startsWith('--') && !/^\d+$/.test(a) && !['2k', '4k', '1080p'].includes(a)) ?? 'ep01_hospital_flow';
const res = flag('--res', '2k');
const wordNo = Number(flag('--word', '1'));
const examplesWordArg = flag('--examples-word', String(wordNo));
const extra = args.includes('--extra');
const compId = episodeId.replace(/_/g, '-');
const epShort = episodeId.split('_')[0];

const timeline = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'data', `${episodeId}.timeline.json`), 'utf-8'),
);
const segs = timeline.segments;
const find = (pred, what) => {
  const s = segs.find(pred);
  if (!s) throw new Error(`Timeline has no ${what}`);
  return s;
};
const w = wordNo - 1;
const longest = (kind) =>
  segs.filter((s) => s.kind === kind).sort((a, b) => b.text.length - a.text.length)[0];
const exWordIdx =
  examplesWordArg === 'longest' ? longest('example').word : Number(examplesWordArg) - 1;
const situation = find((s) => s.kind === 'situation' && s.word === w, `situation for word ${wordNo}`);
const examples = segs.filter((s) => s.kind === 'example' && s.word === exWordIdx);
const introLines = segs.filter((s) => s.kind === 'intro');
const quizQ1 = segs.find((s) => s.kind === 'quiz_q' && s.quizIndex === 0);
const quizA1 = segs.find((s) => s.kind === 'quiz_a' && s.quizIndex === 0);
const teaser = find((s) => s.kind === 'outro' && s.key === 'teaser', 'outro teaser');

const stills = [
  // Topic + flow preview + subtitle
  { name: `${epShort}_intro_${res}`, frame: introLines[Math.min(2, introLines.length - 1)].endFrame - 6 },
  // Stage 1 + 2: word, meaning, illustration and the "when to use it" card
  { name: `${epShort}_word_stage_${res}`, frame: situation.endFrame - 8 },
  // Stage 3: all examples shown, last one active, speaking-practice cue visible
  { name: `${epShort}_examples_stage_${res}`, frame: examples[examples.length - 1].endFrame + 30 },
  ...(quizA1 ? [{ name: `${epShort}_quiz_${res}`, frame: quizA1.startFrame + 16 }] : []),
  // CTA pills + teaser + two-line subtitle
  { name: `${epShort}_outro_${res}`, frame: teaser.endFrame - 10 },
];

if (extra) {
  const repeat = find((s) => s.kind === 'repeat' && s.word === w, 'repeat line');
  const ch = segs.filter((s) => s.kind === 'chapter');
  // Longest situation and example texts across the episode (worst case for wrapping)
  const longSit = longest('situation');
  const longEx = longest('example');
  const lastExOfLongEx = segs.filter((s) => s.kind === 'example' && s.word === longEx.word).pop();
  const word12Sit = segs.find((s) => s.kind === 'situation' && s.word === 11);
  stills.push(
    { name: `qa_repeat_cue_${res}`, frame: repeat.endFrame + 25 },
    { name: `qa_chapter_${res}`, frame: ch[Math.min(2, ch.length - 1)].endFrame },
    { name: `qa_longest_situation_${res}`, frame: longSit.endFrame - 8 },
    { name: `qa_longest_example_${res}`, frame: lastExOfLongEx.endFrame + 30 },
    ...(quizQ1 && quizA1
      ? [{ name: `qa_quiz_countdown_${res}`, frame: Math.round((quizQ1.endFrame + quizA1.startFrame) / 2) }]
      : []),
    ...(word12Sit ? [{ name: `qa_word12_${res}`, frame: word12Sit.endFrame - 8 }] : []),
  );
}

const bundleDir = path.join(ROOT, '.cache', 'bundle');
console.log('Bundling once...');
const b = spawnSync('npx', ['remotion', 'bundle', 'src/index.ts', `--out-dir=${bundleDir}`], {
  cwd: ROOT,
  stdio: ['ignore', 'inherit', 'inherit'],
});
if (b.status !== 0) process.exit(b.status ?? 1);

const outDir = path.join(ROOT, 'out', 'stills');
fs.mkdirSync(outDir, { recursive: true });
for (const { name, frame } of stills) {
  const out = path.join(outDir, `${name}.png`);
  console.log(`Still ${name} @ frame ${frame} (${res}) -> ${path.relative(ROOT, out)}`);
  const r = spawnSync(
    'npx',
    [
      'remotion',
      'still',
      bundleDir,
      compId,
      out,
      `--frame=${frame}`,
      `--props=${JSON.stringify({ resolution: res })}`,
      '--image-format=png',
      '--overwrite',
      '--log=error',
    ],
    { cwd: ROOT, stdio: 'inherit' },
  );
  if (r.status !== 0) process.exit(r.status ?? 1);
}
