# `junggo-vocab-scenes`

Modular **Remotion** framework for creating JLPT N5 **Easy Japanese (`やさしい日本語`)** educational vocabulary videos with synced `ja-JP-KeitaNeural` voiceover, stacked furigana typography, English meanings, and 4 switchable hand-drawn visual themes adapted from [`lemomo-ai/lemo-opuscar`](https://github.com/lemomo-ai/lemo-opuscar).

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

## Google Colab GPU Workflow (8-Minute Episodes)

For longer 8-minute JLPT N5 vocabulary compilations, open [`colab/render_on_colab.ipynb`](colab/render_on_colab.ipynb) in Google Colab with a **T4 / L4 / A100 GPU** runtime:
1. Run Cell 1 to install `ffmpeg`, `fonts-noto-cjk`, and Node.js 20.
2. Run Cell 2 to clone the repo, install npm packages, and install `edge-tts`.
3. Run Cell 3 to synthesize audio and render with `--gl=angle --concurrency=4`.
4. Run Cell 4 to run `scripts/qa.mjs` and download the final 1080p MP4.
