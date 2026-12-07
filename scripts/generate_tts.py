#!/usr/bin/env python3
"""
Generate ja-JP-KeitaNeural TTS audio via edge-tts, measure segment durations,
enforce 15-20s target pacing for short test clips (or natural pacing for longer episodes),
concatenate stereo 48 kHz MP3 for Remotion, and write timeline JSON.
"""

from __future__ import annotations

import argparse
import asyncio
import glob
import hashlib
import json
import os
import shutil
import subprocess
import sys
from pathlib import Path

import edge_tts

ROOT = Path(__file__).resolve().parent.parent
FPS = 30


def find_media_tool(name: str) -> str:
    on_path = shutil.which(name)
    if on_path:
        return on_path
    if name == "ffmpeg":
        static_ffmpeg = ROOT / "node_modules" / "ffmpeg-static" / "ffmpeg"
        if static_ffmpeg.exists():
            return str(static_ffmpeg)
    elif name == "ffprobe":
        plat = "darwin" if sys.platform == "darwin" else "linux"
        arch = "arm64" if os.uname().machine in ("arm64", "aarch64") else "x64"
        preferred = ROOT / "node_modules" / "ffprobe-static" / "bin" / plat / arch / "ffprobe"
        if preferred.exists():
            return str(preferred)
        static_probes = sorted(
            glob.glob(str(ROOT / "node_modules" / "ffprobe-static" / "bin" / "*" / "*" / "ffprobe"))
        )
        if static_probes:
            return static_probes[0]
    patterns = [
        str(ROOT / "node_modules" / "@remotion" / "compositor-*" / name),
        str(ROOT / "node_modules" / "@remotion" / "compositor-*" / f"{name}.exe"),
    ]
    for pattern in patterns:
        matches = sorted(glob.glob(pattern))
        if matches:
            return matches[0]
    raise FileNotFoundError(
        f"Could not find {name} on PATH, in ffmpeg-static/ffprobe-static, or in @remotion/compositor-*"
    )


def media_env(binary_path: str) -> dict[str, str]:
    env = os.environ.copy()
    lib_dir = str(Path(binary_path).resolve().parent)
    for var in ("DYLD_LIBRARY_PATH", "LD_LIBRARY_PATH"):
        prev = env.get(var, "")
        env[var] = f"{lib_dir}:{prev}" if prev else lib_dir
    return env


def ffprobe_duration(ffprobe_bin: str, media_path: Path) -> float:
    out = subprocess.check_output(
        [
            ffprobe_bin,
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            str(media_path),
        ],
        text=True,
        env=media_env(ffprobe_bin),
    ).strip()
    return float(out)


async def synth_line(text: str, voice: str, rate: str, pitch: str, out_mp3: Path) -> None:
    part = out_mp3.with_suffix(".mp3.part")
    last_err: Exception | None = None
    try:
        for attempt in range(3):
            try:
                comm = edge_tts.Communicate(text=text, voice=voice, rate=rate, pitch=pitch)
                await comm.save(str(part))
                if not part.exists() or part.stat().st_size == 0:
                    raise OSError("edge-tts returned an empty MP3 file")
                os.replace(part, out_mp3)
                return
            except Exception as exc:  # noqa: BLE001
                last_err = exc
                if type(exc).__name__ == "NoAudioReceived":
                    break
                await asyncio.sleep(1.2 * (attempt + 1))
        if last_err is not None:
            raise last_err
    finally:
        if part.exists():
            part.unlink()


def trim_and_normalize_wav(ffmpeg_bin: str, src_mp3: Path, out_wav: Path) -> None:
    # Trim leading/trailing near-silence gently so segments snap cleanly to timeline beats
    af = (
        "silenceremove=start_periods=1:start_duration=0.02:start_threshold=-42dB,"
        "areverse,"
        "silenceremove=start_periods=1:start_duration=0.04:start_threshold=-45dB,"
        "areverse,"
        "apad=pad_dur=0.06"
    )
    subprocess.run(
        [
            ffmpeg_bin,
            "-y",
            "-loglevel",
            "error",
            "-i",
            str(src_mp3),
            "-af",
            af,
            "-ar",
            "48000",
            "-ac",
            "2",
            str(out_wav),
        ],
        check=True,
        env=media_env(ffmpeg_bin),
    )


def make_silence_wav(ffmpeg_bin: str, dur_sec: float, out_wav: Path) -> None:
    subprocess.run(
        [
            ffmpeg_bin,
            "-y",
            "-loglevel",
            "error",
            "-f",
            "lavfi",
            "-i",
            "anullsrc=r=48000:cl=stereo",
            "-t",
            f"{dur_sec:.4f}",
            "-c:a",
            "pcm_s16le",
            str(out_wav),
        ],
        check=True,
        env=media_env(ffmpeg_bin),
    )


def build_episode_audio(episode_path: Path, timeline_out: Path | None = None) -> dict:
    ffmpeg_bin = find_media_tool("ffmpeg")
    ffprobe_bin = find_media_tool("ffprobe")

    episode = json.loads(episode_path.read_text(encoding="utf-8"))
    ep_id = episode["id"]
    voice = episode.get("voice", "ja-JP-KeitaNeural")
    rate = episode.get("rate", "-12%")
    pitch = episode.get("pitch", "+0Hz")
    segments = episode["segments"]

    cache_dir = ROOT / ".cache" / "tts" / ep_id
    cache_dir.mkdir(parents=True, exist_ok=True)
    public_audio_dir = ROOT / "public" / "audio"
    public_audio_dir.mkdir(parents=True, exist_ok=True)

    seg_wavs: list[tuple[dict, Path, float]] = []
    for idx, seg in enumerate(segments):
        say_text = seg.get("say", seg["text"])
        key = hashlib.sha1(
            json.dumps([voice, rate, pitch, say_text], ensure_ascii=False).encode("utf-8")
        ).hexdigest()[:16]
        raw_mp3 = cache_dir / f"{idx:02d}_{seg['id']}_{key}.mp3"
        clean_wav = cache_dir / f"{idx:02d}_{seg['id']}_{key}.wav"

        if not raw_mp3.exists() or raw_mp3.stat().st_size < 512:
            asyncio.run(synth_line(say_text, voice, rate, pitch, raw_mp3))
        if not clean_wav.exists():
            trim_and_normalize_wav(ffmpeg_bin, raw_mp3, clean_wav)
        dur = ffprobe_duration(ffprobe_bin, clean_wav)
        seg_wavs.append((seg, clean_wav, dur))

    speech_sum = sum(d for _, _, d in seg_wavs)

    # Default pauses for N5 comprehension
    intro_pad = 0.35
    gaps = [0.45 for _ in range(max(0, len(seg_wavs) - 1))]
    outro_hold = 1.45

    # For 5-segment test clips, keep total duration strictly within [15.2, 19.6]s
    if len(seg_wavs) == 5:
        total_pauses = intro_pad + sum(gaps) + outro_hold
        target_total = speech_sum + total_pauses
        if target_total < 15.5:
            needed = 16.0 - speech_sum
            scale = needed / max(0.1, total_pauses)
            intro_pad = round(intro_pad * scale, 3)
            gaps = [round(g * scale, 3) for g in gaps]
            outro_hold = round(outro_hold * scale, 3)
        elif target_total > 19.5:
            allowed = 19.2 - speech_sum
            if allowed >= 1.0:
                scale = allowed / max(0.1, total_pauses)
                intro_pad = round(max(0.2, intro_pad * scale), 3)
                gaps = [round(max(0.25, g * scale), 3) for g in gaps]
                outro_hold = round(max(0.6, outro_hold * scale), 3)

    concat_list_path = cache_dir / "concat.txt"
    concat_entries: list[Path] = []

    if intro_pad > 0.02:
        intro_sil = cache_dir / "sil_intro.wav"
        make_silence_wav(ffmpeg_bin, intro_pad, intro_sil)
        concat_entries.append(intro_sil)

    cursor = intro_pad
    timeline_segments: list[dict] = []
    for i, (seg, wav_path, dur) in enumerate(seg_wavs):
        start_sec = round(cursor, 4)
        end_sec = round(cursor + dur, 4)
        timeline_segments.append(
            {
                "id": seg["id"],
                "text": seg["text"],
                "startSec": start_sec,
                "endSec": end_sec,
                "startFrame": int(round(start_sec * FPS)),
                "endFrame": int(round(end_sec * FPS)),
            }
        )
        concat_entries.append(wav_path)
        cursor += dur
        if i < len(gaps) and gaps[i] > 0.02:
            gap_wav = cache_dir / f"sil_gap_{i:02d}.wav"
            make_silence_wav(ffmpeg_bin, gaps[i], gap_wav)
            concat_entries.append(gap_wav)
            cursor += gaps[i]

    if outro_hold > 0.02:
        outro_sil = cache_dir / "sil_outro.wav"
        make_silence_wav(ffmpeg_bin, outro_hold, outro_sil)
        concat_entries.append(outro_sil)
        cursor += outro_hold

    concat_lines = [f"file '{p.as_posix()}'" for p in concat_entries]
    concat_list_path.write_text("\n".join(concat_lines) + "\n", encoding="utf-8")

    out_mp3 = public_audio_dir / f"{ep_id}.mp3"
    subprocess.run(
        [
            ffmpeg_bin,
            "-y",
            "-loglevel",
            "error",
            "-f",
            "concat",
            "-safe",
            "0",
            "-i",
            str(concat_list_path),
            "-af",
            "loudnorm=I=-16:TP=-1.5:LRA=11",
            "-ar",
            "48000",
            "-ac",
            "2",
            "-b:a",
            "192k",
            str(out_mp3),
        ],
        check=True,
        env=media_env(ffmpeg_bin),
    )

    actual_duration = ffprobe_duration(ffprobe_bin, out_mp3)
    total_frames = int(round(actual_duration * FPS))

    timeline = {
        "episodeId": ep_id,
        "fps": FPS,
        "totalDurationSec": round(actual_duration, 3),
        "totalFrames": total_frames,
        "audioFile": f"audio/{ep_id}.mp3",
        "segments": timeline_segments,
    }

    out_timeline = timeline_out or (ROOT / "data" / f"{ep_id}.timeline.json")
    out_timeline.write_text(json.dumps(timeline, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return timeline


def main() -> None:
    ap = argparse.ArgumentParser(description="Generate ja-JP-KeitaNeural TTS & Remotion timeline")
    ap.add_argument("episode", type=Path, help="Path to episode JSON")
    ap.add_argument("--timeline", type=Path, default=None, help="Output timeline JSON path")
    args = ap.parse_args()

    ep_path = args.episode if args.episode.is_absolute() else (ROOT / args.episode)
    if not ep_path.exists():
        sys.exit(f"Episode file not found: {ep_path}")

    tl = build_episode_audio(ep_path, args.timeline)
    print(
        f"[TTS OK] {tl['episodeId']}: {tl['totalDurationSec']:.2f}s "
        f"({tl['totalFrames']} frames @ {tl['fps']} fps) -> public/{tl['audioFile']}"
    )
    for seg in tl["segments"]:
        print(
            f"  - {seg['id']:13s} {seg['startSec']:5.2f}s..{seg['endSec']:5.2f}s "
            f"(f{seg['startFrame']}..f{seg['endFrame']}): {seg['text']}"
        )


if __name__ == "__main__":
    main()
