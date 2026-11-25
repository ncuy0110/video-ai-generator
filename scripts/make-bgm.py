#!/usr/bin/env python
"""
scripts/make-bgm.py

Synthesizes a soft, warm emotional piano/pad bed for a story and mixes it under
the narration at -20 dB.

Output (all story-owned — the sources are tracked in git):
    stories/<slug>/bgm/bgm.wav         (soft pad, no narration)
    stories/<slug>/bgm/bgm.mp3         (same, encoded)
    public/audio/<slug>.mp3            (narration + BGM at -20 dB)

Usage:
    python scripts/make-bgm.py [story-slug]

Default story: banh-mi-trong-mua

NOTE: `npm run prep` mixes the narration with the already-committed
`stories/<slug>/bgm/bgm.mp3`. This script is only needed to SYNTHESIZE a new
BGM bed for a story that does not have one yet.
"""

import os
import subprocess
import sys
import wave

import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 44100

SLUG = sys.argv[1] if len(sys.argv) > 1 else "banh-mi-trong-mua"
STORY_DIR = os.path.join(ROOT, "stories", SLUG)

VOICE = os.path.join(STORY_DIR, "voice", "audio.mp3")
BGM_RAW = os.path.join(STORY_DIR, "bgm", "bgm.wav")
BGM = os.path.join(STORY_DIR, "bgm", "bgm.mp3")
MIXED = os.path.join(ROOT, "public", "audio", f"{SLUG}.mp3")

TAIL = 1.5          # seconds of tail after the narration
FADE = 1.7          # fade-out length (tail + a little extra)
BGM_DB = -20.0      # background music level under the narration


def midi_to_hz(m):
    return 440.0 * (2.0 ** ((m - 69) / 12.0))


def soft_piano_note(freq, dur, sr=SR, decay=2.2):
    """A soft felt-piano-ish tone: a few harmonics with an exponential decay."""
    t = np.arange(int(dur * sr)) / sr
    env = np.exp(-decay * t)
    # gentle attack so it never clicks
    attack = np.clip(t / 0.012, 0, 1)
    tone = np.zeros_like(t)
    for n, amp in ((1, 1.0), (2, 0.28), (3, 0.12), (4, 0.05)):
        tone += amp * np.sin(2 * np.pi * freq * n * t)
    # slight detune shimmer
    tone += 0.16 * np.sin(2 * np.pi * freq * 1.001 * t)
    return tone * env * attack


def build_pad(total_dur, sr=SR):
    """A slow, warm chord progression under the whole story."""
    # Am - F - C - G  (i - VI - III - VII in C major) — nostalgic and warm.
    chords = [
        (57, 60, 64),   # Am
        (53, 57, 60),   # F
        (48, 52, 55),   # C
        (55, 59, 62),   # G
    ]
    chord_dur = total_dur / len(chords)
    out = np.zeros(int(total_dur * sr))

    for ci, chord in enumerate(chords):
        start = int(ci * chord_dur * sr)
        length = int(chord_dur * sr)
        seg = np.zeros(length)
        for midi in chord:
            note = soft_piano_note(midi_to_hz(midi), chord_dur * 1.25, sr)
            seg[: min(len(note), length)] += note[: min(len(note), length)] * 0.30
        # gentle swell within the chord
        swell = np.sin(np.linspace(0, np.pi, length)) ** 0.6
        seg *= swell
        out[start : start + length] += seg

    return out


def write_wav(path, data, sr=SR):
    peak = np.max(np.abs(data))
    if peak > 0:
        data = data / peak * 0.9
    pcm = (data * 32767).astype(np.int16)
    with wave.open(path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(pcm.tobytes())


def probe_duration(path):
    out = subprocess.check_output(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=nw=1:nk=1",
            path,
        ],
        text=True,
    )
    return float(out.strip())


def main():
    if not os.path.exists(VOICE):
        print(f"❌ narration not found: {VOICE}")
        print("   Fix: generate it first (node scripts/generate-voice.cjs " + SLUG + ")")
        sys.exit(1)

    dur = probe_duration(VOICE)
    total = dur + TAIL
    print(f"narration: {dur:.2f}s   total bed: {total:.2f}s")

    # --- synthesize the pad --------------------------------------------
    os.makedirs(os.path.dirname(BGM_RAW), exist_ok=True)
    bed = build_pad(total)
    write_wav(BGM_RAW, bed)
    print(f"wrote {BGM_RAW}")

    subprocess.check_call(
        ["ffmpeg", "-y", "-loglevel", "error", "-i", BGM_RAW, "-codec:a", "libmp3lame", "-q:a", "2", BGM]
    )
    print(f"wrote {BGM}")

    # --- mix: narration + BGM at -20 dB, fade-out over the tail ----------
    os.makedirs(os.path.dirname(MIXED), exist_ok=True)
    voice_wav = os.path.join(ROOT, "out", "_voice_tmp.wav")
    bed_wav = os.path.join(ROOT, "out", "_bed_tmp.wav")
    os.makedirs(os.path.join(ROOT, "out"), exist_ok=True)

    subprocess.check_call(
        ["ffmpeg", "-y", "-loglevel", "error", "-i", VOICE, "-ac", "1", "-ar", str(SR), voice_wav]
    )
    subprocess.check_call(
        ["ffmpeg", "-y", "-loglevel", "error", "-i", BGM, "-ac", "1", "-ar", str(SR), bed_wav]
    )

    subprocess.check_call(
        [
            "ffmpeg",
            "-y",
            "-loglevel",
            "error",
            "-i",
            voice_wav,
            "-i",
            bed_wav,
            "-filter_complex",
            (
                # The bed fades out over the last 1.7s (1.5s tail + a little
                # extra so the fade completes before the video ends).
                f"[1:a]volume={BGM_DB}dB,afade=t=out:st={total - FADE:.3f}:d={FADE}[a];"
                # duration=longest keeps the BGM tail that follows the last
                # spoken word, so the mix matches audioDuration + 1.5s.
                f"[0:a][a]amix=inputs=2:duration=longest:dropout_transition=0:normalize=0[m]"
            ),
            "-map",
            "[m]",
            "-codec:a",
            "libmp3lame",
            "-q:a",
            "2",
            MIXED,
        ]
    )
    print(f"wrote {MIXED}")
    for p in (voice_wav, bed_wav):
        try:
            os.remove(p)
        except OSError:
            pass

    print(f"done — BGM at {BGM_DB} dB under narration, fade-out {FADE}s")


if __name__ == "__main__":
    sys.exit(main())
