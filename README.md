# `junggo-vocab-scenes`

Modular **Remotion** framework for creating **Easy Japanese (`やさしい日本語`)** educational vocabulary videos with synced `ja-JP-KeitaNeural` voiceover, stacked furigana typography, English meanings, and 4 switchable hand-drawn visual themes adapted from [`lemomo-ai/lemo-opuscar`](https://github.com/lemomo-ai/lemo-opuscar).

---

## Visual Engine & `lemo-opuscar` Integration

Core motion and hand-drawn sketch primitives from `lemo-opuscar` (`core/lib.js`, `styles/whiteboard/demo/engine/wb.js`, `styles/chalkboard/STYLE.md`, `styles/sketchnote/STYLE.md`, and `styles/ukiyoe/STYLE.md`) are ported into deterministic TypeScript under `src/engine/`:

- **`src/engine/math.ts`**: Deterministic Mulberry32 PRNG, smoothstep/cubic easing, and noise (`hash`, `vnoise`, `lemoSpring`).
- **`src/engine/sketch.ts`**: Polyline resampling, Chaikin smoothing, normal-direction hand wobble, slow-fast-slow pen velocity (`handSpeed`), corner overshoot, and SVG path builders (`sketchLine`, `sketchRect`, `sketchRoundedRect`, `sketchCircle`, `sketchArrow`, `sketchWave`).

---

## 4 Switchable Visual Styles

Switch the visual theme anytime via `"theme"` in an episode JSON file (e.g., `data/episodes/hospital_netsu.json`), or preview/render any style composition directly:

| Theme ID | Style Name | Visual Characteristics |
|---|---|---|
| `whiteboard` | **Whiteboard Explainer** | Warm glossy dry-erase board (`#FAF9F5`), faint ghost lesson marks, drifting window sheen, 3-marker ink palette (dark ink, blue, coral red). |
| `chalkboard` | **Chalkboard** | Deep ink-green slate (`#1A332A`), wooden classroom frame & chalk tray, double-pass chalk strokes, warm orange & pale yellow chalks. |
| `sketchnote` | **Sketchnote** | Warm dot-grid notebook paper (`#FBFAF6`), fineliner ink with subtle 2-frame boil, grey drop shadows, yellow marker highlights, washi-tape subtitle slip. |
| `ukiyoe` | **Ukiyo-e Woodblock** | Aged washi paper (`#EEE2C6`), Prussian-blue bokashi gradient, *suyari-gasumi* mist bands, double sumi border, beni red hanko seal, color-block misregistration. |

---

## Repository Structure

```text
junggo-vocab-scenes/
├── src/
│   ├── engine/               # Deterministic math & lemo-opuscar sketch stroke engine
│   ├── themes/               # 4-style theme definitions + @remotion/google-fonts loader
│   ├── types/                # EpisodeData & EpisodeTimeline TypeScript types
│   ├── components/           # ThemeBackdrop, SketchPrimitives, FuriganaText, SubtitlePlate
│   │   └── illustrations/    # Hand-drawn SVG educational scenes (Hospital/Fever)
│   ├── compositions/         # VocabSceneVideo main Remotion composition
│   ├── Root.tsx              # Registers HospitalNetsu + all 4 style compositions
│   └── index.ts              # Remotion entrypoint
├── scripts/
│   ├── generate_tts.py       # ja-JP-KeitaNeural TTS via edge-tts + ffmpeg concat + timeline JSON
│   ├── build_episode.mjs     # Validate episode JSON, run TTS, optionally render MP4
│   └── qa.mjs                # ffprobe check for H.264 1080p, AAC stereo, duration & A/V sync
├── data/
│   ├── episodes/             # Vocabulary episode JSON scripts (e.g. hospital_netsu.json)
│   └── *.timeline.json       # Measured segment timestamps & frame offsets
├── colab/
│   └── render_on_colab.ipynb # GPU-accelerated Colab notebook for 8-minute batch renders
├── public/audio/             # Generated MP3 audio tracks
├── out/                      # Rendered MP4 outputs (git-ignored)
├── remotion.config.ts
├── tsconfig.json
└── package.json
```

---

## Local VS Code Workflow

### 1. Preview in Remotion Studio
```bash
npm run dev
```

### 2. Generate `ja-JP-KeitaNeural` Voiceover & Timeline
```bash
npm run tts:test
```
> Uses `.venv/bin/python scripts/generate_tts.py data/episodes/hospital_netsu.json` and auto-detects Remotion's bundled `ffmpeg` / `ffprobe` if not installed globally.

### 3. Typecheck & Lint (0 errors)
```bash
npm run check
```

### 4. Render 1080p Test Clip & Verify QA
```bash
npm run render:test
npm run qa:test
```
Output: `out/test_hospital_netsu_1080p.mp4` (`1920x1080`, `30 fps`, `h264`, `aac` stereo).

To build and render a different style from CLI:
```bash
node scripts/build_episode.mjs data/episodes/hospital_netsu.json --render --theme ukiyoe
```

---

## JungGo Branded Template (Intro → Lesson → Engagement Outro)

Composition **`HospitalNetsuBranded`** wraps the lesson in a branded ~30s clip driven by one continuous `ja-JP-KeitaNeural` voiceover:

| Scene | Source | Content |
|---|---|---|
| Intro | `src/compositions/scenes/BrandIntroScene.tsx` | JungGo logo, `JungGo – Learn Japanese`, topic `病院で使う言葉 / Hospital Vocabulary` (furigana) |
| Lesson | `src/compositions/VocabSceneVideo.tsx` (`branding` prop) | Original 熱がある explanation + persistent top header bar (`src/components/branding/BrandHeaderBar.tsx`) |
| Outro | `src/compositions/scenes/BrandOutroScene.tsx` | Logo, Subscribe / Like / Comment pills timed to the VO, comment prompt, website |

- Episode script: `data/episodes/hospital_netsu_branded.json` (`branding` block, per-segment `pauseAfter` / `rate`, `say` for TTS-only kana readings).
- Scene boundaries are derived from the measured timeline in `src/engine/timeline.ts` (`buildBrandedScenePlan`).
- Logo: `public/images/junggo-logo.jpg` (copied from `junggo-kanji-strokes`).

```bash
npm run tts:branded      # voiceover + data/hospital_netsu_branded.timeline.json
npm run stills:branded   # out/stills/{intro,lesson_header,outro}.png
npm run render:branded   # out/test_hospital_branded_30s.mp4
npm run qa:branded       # h264 1080p30, AAC stereo, 27–34s, A/V sync
```

---

## EP01 · 病院で使う言葉 · Hospital Vocabulary (long-form flow episode)

`data/ep01_hospital_flow.json` covers 12 hospital words in the order a patient meets them. Each word has a situation explanation in Easy Japanese and 3 examples:

| Step | Words |
|---|---|
| 1 · 受付 Reception | 受付 · 保険証 · 予約 · 問診票 |
| 2 · 診察 Examination | 診察 · 熱がある |
| 3 · 薬局・お会計 Pharmacy & Payment | 処方箋 · 薬局 · お会計 |
| 4 · 入院・退院 Hospital Stay | 入院 · 退院 · お大事に |

- **Length:** 7:59.8 total (14,393 frames at 30 fps), with a 14.8 s intro and a 19.4 s outro.
- **Outro:** Subscribe / Like / Comment, then a Part 2 teaser (内科・皮膚科・歯科).
- **Composition:** `ep01-hospital-flow`. Every scene boundary comes from the measured voiceover timeline.

**Each word is shown in stages:**
1. The word, its furigana, the English meaning and a hand-drawn sketch.
2. The 「いつ つかう？」 situation card.
3. Examples 1–3, one at a time. Each example has furigana and English, followed by a 「いってみましょう · Your turn」 speaking pause.

**Header:** the logo and channel name on the left; the topic and the `n / 12` progress on the right.

### Output resolution

The layout is designed on a 1920×1080 stage and scaled up, so text and SVG stay sharp at every size.

| `--res` / `RESOLUTION` | Size | Use |
|---|---|---|
| `2k` (default) | 2560×1440 | YouTube upload (VP9 "1440p" quality tier) |
| `4k` | 3840×2160 | Archive / maximum quality |
| `1080p` | 1920×1080 | Quick previews |

### Local workflow (stills only, no full MP4 render on the Mac)

```bash
npm run tts:ep01          # rebuild voiceover + timeline (only after editing the script)
npm run stills:ep01       # out/stills/ep01_{intro,word_stage,examples_stage,outro}_2k.png
npm run stills:ep01:4k    # same frames at 3840×2160
node scripts/stills_flow.mjs ep01_hospital_flow --res 2k --word 7 --extra   # other words + QA frames
npm run check             # typecheck + lint, 0 errors
```

Use `npm run dev` to scrub the full episode in Remotion Studio.

---

## Google Colab: render 2K / 4K straight to Google Drive

[![Open In Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/dpjungrana-code/junggo-vocab-scenes/blob/feat/ep01-hospital-flow/colab/render_on_colab.ipynb)

Repository: <https://github.com/dpjungrana-code/junggo-vocab-scenes>. The notebook's default `REPO_URL` is `https://github.com/dpjungrana-code/junggo-vocab-scenes.git` and its default `BRANCH` is `feat/ep01-hospital-flow`.

1. Make sure your latest commits are pushed to GitHub, because Colab clones the repo from there.
2. Open the notebook with the **Open In Colab** badge above, or open [`colab/render_on_colab.ipynb`](colab/render_on_colab.ipynb) in Colab yourself.
3. Choose **Runtime → Change runtime type → GPU** (T4 / L4 / A100; pick High-RAM if it is offered).
4. Fill in the **① Settings** form:
   - `EPISODE = "ep01_hospital_flow"`
   - `RESOLUTION = "2k"`, or `"4k"` / `"1080p"`
   - `DRIVE_OUTPUT_DIR = "/content/drive/MyDrive/JungGo_Videos/Hospital_Vocabulary"`
   - `REPO_URL` / `BRANCH`: the defaults point at the public repo above. A fork or private repo needs its own URL, and a private repo also needs a Colab secret named `GITHUB_TOKEN`.
5. Choose **Runtime → Run all**. The notebook then:
   1. Mounts Drive and creates the output folder.
   2. Installs FFmpeg, Noto Sans CJK JP, the Chrome libraries and Node 20.
   3. Clones the repo and runs `npm ci` and `pip install edge-tts`.
   4. Rebuilds the KeitaNeural voiceover. If TTS fails, it uses the committed audio instead.
   5. Runs `scripts/render_colab.mjs`.
   6. Checks the final file with ffprobe.
6. Result: `MyDrive/JungGo_Videos/Hospital_Vocabulary/JungGo_Hospital_Vocabulary_EP01_2K.mp4`, or `..._4K.mp4` for 4K.

**How `scripts/render_colab.mjs` renders:**
- **Bundling:** the project is bundled once.
- **GL:** it tries `--gl=angle-egl` (the GPU) and falls back to `swangle` automatically.
- **Chunks:** the video is rendered in 60-second chunks (libx264, CRF 17, yuv420p, 30 fps).
- **Resuming:** each finished chunk is copied to `DRIVE_OUTPUT_DIR/_chunks/`. If Colab disconnects, run all cells again and finished chunks are skipped.
- **Joining:** the chunks are joined without re-encoding, and the voiceover is added as AAC 192 kbps stereo at 48 kHz.
- **Checks:** before copying to Drive, it confirms the codec, size, pixel format, audio and duration (±0.25 s).
- **Quick test:** set `SMOKE_TEST_FRAMES = 90` in the form to render a 3-second `_TEST.mp4` first.

You can also run it by hand on any Linux machine with Chrome dependencies:

```bash
node scripts/render_colab.mjs --episode ep01_hospital_flow --res 4k \
  --out-dir /content/drive/MyDrive/JungGo_Videos/Hospital_Vocabulary \
  --chunk-cache /content/drive/MyDrive/JungGo_Videos/Hospital_Vocabulary/_chunks/ep01_hospital_flow_4k
```

> Note: Remotion draws frames with headless Chrome (DOM and SVG), so a GPU speeds up drawing only a little, and H.264 encoding runs on the CPU. Expect roughly 1–2 hours for 2K, and longer for 4K, depending on the runtime's CPU count.
