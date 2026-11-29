"""
Renders the recording script (scripts/voice/lines.json) into audio files the app plays:
    public/voice/<voice>/<key>.mp3   and   public/voice/<voice>/keys.json (the list of recorded keys)

Voices are Kokoro-82M (Apache-2.0), an open-source neural voice that runs offline. Nothing is sent to any service.

Setup (once, outside the repo):
    python3 -m venv ~/pip-voice/venv && ~/pip-voice/venv/bin/pip install kokoro-onnx soundfile
    download kokoro-v1.0.onnx and voices-v1.0.bin from
    https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0

Run (from app/; re-running only renders sentences that have no file yet):
    ~/pip-voice/venv/bin/python -I scripts/voice/render.py MODEL.onnx VOICES.bin heart bella [--limit N]
Faster on a many-core Mac: run several shards side by side, each with a couple of threads, e.g. 5 of
    ... render.py MODEL VOICES heart bella --shard 0/5 --threads 2      (… --shard 4/5)
then once more with --index-only to write keys.json.

Needs ffmpeg on the PATH for MP3 encoding.
"""
import json
import os
import re
import subprocess
import sys
import time
from concurrent.futures import ThreadPoolExecutor

import numpy as np
import onnxruntime as rt
from kokoro_onnx import Kokoro

HERE = os.path.dirname(os.path.abspath(__file__))
APP = os.path.dirname(os.path.dirname(HERE))
OUT = os.path.join(APP, 'public', 'voice')

# App voice name -> Kokoro voice. Audition: voice-auditions/ (US-1 Heart, US-2 Bella), chosen 2026-11-29.
VOICES = {'heart': 'af_heart', 'bella': 'af_bella'}
LANG = 'en-us'
# Recorded at a calm pace; the app slows Sprouts down further with playbackRate (ui/speech.ts).
SPEED = 0.95
SAMPLE_RATE_OUT = 24000
BITRATE = '32k'
TARGET_RMS_DB = -20.0  # same loudness on every file (speech RMS, roughly -16 LUFS after the encoder)
PEAK_DB = -1.0


def say_text(s: str) -> str:
    """What the voice should say for a sentence (spelling for the ear; the key stays on the original text)."""
    t = s
    t = re.sub(r'[\U0001F000-\U0001FAFF☀-➿️‍]', '', t)  # emoji and symbols
    t = re.sub(r'\bAI\b', 'A.I.', t)
    t = re.sub(r'\bIF\b', 'if', t)
    t = re.sub(r'\bELSE\b', 'else', t)
    t = re.sub(r'\b([a-z]+)_([a-z_]+)\(\)', lambda m: (m.group(1) + ' ' + m.group(2)).replace('_', ' '), t)
    t = re.sub(r'\b([a-z]+)_([a-z_]+)\b', lambda m: (m.group(1) + ' ' + m.group(2)).replace('_', ' '), t)
    t = re.sub(r'(\d)\s*[–-]\s*(\d)', r'\1 to \2', t)
    t = t.replace('×', ' times ').replace('°F', ' degrees Fahrenheit').replace('°C', ' degrees Celsius')
    t = re.sub(r'\bvs\.?\b', 'versus', t)
    t = t.replace('→', ', then ').replace('…', '...').replace('·', ',')
    t = re.sub(r'\s+', ' ', t).strip()
    return t


def tidy_audio(a: np.ndarray, sr: int) -> np.ndarray:
    a = a.astype(np.float32)
    # trim silence, keeping 40 ms either side
    loud = np.where(np.abs(a) > 0.01)[0]
    if len(loud):
        pad = int(sr * 0.04)
        a = a[max(0, loud[0] - pad): min(len(a), loud[-1] + pad)]
    # even loudness, then keep peaks under the ceiling
    rms = np.sqrt(np.mean(a ** 2)) or 1e-9
    a = a * (10 ** (TARGET_RMS_DB / 20) / rms)
    peak = np.max(np.abs(a)) or 1e-9
    ceiling = 10 ** (PEAK_DB / 20)
    if peak > ceiling:
        a = a * (ceiling / peak)
    # 10 ms fades so clips never click
    f = min(len(a) // 2, int(sr * 0.01))
    if f:
        a[:f] *= np.linspace(0, 1, f)
        a[-f:] *= np.linspace(1, 0, f)
    return a


def encode(a: np.ndarray, sr: int, path: str) -> None:
    pcm = (np.clip(a, -1, 1) * 32767).astype('<i2').tobytes()
    tmp = path + '.part.mp3'
    subprocess.run(
        ['ffmpeg', '-loglevel', 'error', '-y', '-f', 's16le', '-ar', str(sr), '-ac', '1', '-i', 'pipe:0',
         '-ar', str(SAMPLE_RATE_OUT), '-ac', '1', '-b:a', BITRATE, '-map_metadata', '-1', '-write_xing', '1', tmp],
        input=pcm, check=True)
    os.replace(tmp, path)


def option(args: list, name: str):
    if name not in args:
        return None
    i = args.index(name)
    value = args[i + 1]
    del args[i:i + 2]
    return value


def write_index(name: str) -> None:
    """keys.json lists every sentence that has a file, so the app knows before playing whether a text is recorded."""
    out_dir = os.path.join(OUT, name)
    wanted = {l['key'] for l in json.load(open(os.path.join(HERE, 'lines.json')))}
    keys = sorted(f[:-4] for f in os.listdir(out_dir) if f.endswith('.mp3') and not f.endswith('.part.mp3'))
    stale = [key for key in keys if key not in wanted]
    for key in stale:  # sentences no longer in the app
        os.remove(os.path.join(out_dir, key + '.mp3'))
    keys = [key for key in keys if key in wanted]
    json.dump(keys, open(os.path.join(out_dir, 'keys.json'), 'w'), separators=(',', ':'))
    print(f'{name}: {len(keys)} of {len(wanted)} sentences recorded, removed {len(stale)} stale', flush=True)


def main() -> None:
    args = [a for a in sys.argv[1:]]
    limit = option(args, '--limit')
    shard = option(args, '--shard')
    threads = option(args, '--threads')
    index_only = '--index-only' in args
    args = [a for a in args if a != '--index-only']
    model, voices_bin, *names = args
    names = names or list(VOICES)
    if index_only:
        for name in names:
            write_index(name)
        return
    lines = json.load(open(os.path.join(HERE, 'lines.json')))
    if limit:
        lines = lines[:int(limit)]
    opts = rt.SessionOptions()
    if threads:
        opts.intra_op_num_threads = int(threads)
        opts.inter_op_num_threads = 1
    k = Kokoro.from_session(rt.InferenceSession(model, opts, providers=['CPUExecutionProvider']), voices_bin)
    pool = ThreadPoolExecutor(max_workers=2)
    for name in names:
        out_dir = os.path.join(OUT, name)
        os.makedirs(out_dir, exist_ok=True)
        todo = [l for l in lines if not os.path.exists(os.path.join(out_dir, l['key'] + '.mp3'))]
        if shard:
            i, n = map(int, shard.split('/'))
            todo = [l for l in todo if int(l['key'], 36) % n == i]
        print(f'{name}: {len(todo)} to render, {len(lines) - len(todo)} already done', flush=True)
        t0 = time.time()
        jobs = []
        for i, l in enumerate(todo, 1):
            audio, sr = k.create(say_text(l['text']), voice=VOICES[name], speed=SPEED, lang=LANG)
            jobs.append(pool.submit(encode, tidy_audio(audio, sr), sr, os.path.join(out_dir, l['key'] + '.mp3')))
            if i % 200 == 0:
                rate = i / (time.time() - t0)
                print(f'  {name}: {i}/{len(todo)}  ({rate:.1f}/s, ~{(len(todo) - i) / rate / 60:.0f} min left)', flush=True)
        for j in jobs:
            j.result()
        if not shard:
            write_index(name)
    pool.shutdown()


if __name__ == '__main__':
    main()
