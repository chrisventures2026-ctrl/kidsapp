# Pip's recorded voice

Every sentence the app can read aloud is pre-recorded, once per voice, as `public/voice/<voice>/<key>.mp3`.
`<key>` is a short hash of the sentence (`src/ui/voiceLines.ts`), and `keys.json` lists the sentences each voice has.

| App name | Setting value | Kokoro voice |
|---|---|---|
| Pip (warm), default | `heart` | `af_heart` |
| Pip (lively) | `bella` | `af_bella` |

The voices are [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) (Apache-2.0), an open-source computer voice
that runs on the Mac with no internet. No text is sent anywhere. The founder chose the two voices from an audition
on 2026-11-29.

## How the app uses the files

`speak(text)` in `src/ui/speech.ts` splits the text into sentences. If every sentence has a file in the chosen
voice, it plays them in order and moves the word highlight through each one. If any sentence has no file (it has a
number or a child's answer in it, for example), the **whole** text is read by the device voice, so one text never
changes voice halfway. The device voice is also used if a file cannot load (offline and not heard before).

The files are not in the install-time cache (about 70 MB per voice). Each one is cached the first time it plays.

In a dev build, `window.__pipVoiceMisses` in the browser console lists every text the device voice had to read.

## Sentences built while a lesson runs

Some lines are filled in at run time: "You sorted them all by colour!", "Let's look again. Look at the shape.",
"Oops! Pip bumped the wall at step 3." The collector cannot read those from the code, so
[`runtime-lines.ts`](runtime-lines.ts) lists them: one block per template, filled from the lessons' content and the
number ranges the lessons use. **When you add or change a template in `src/lessons` or `src/screens`, update the
matching block**, then re-run the steps below. Lines with any number at all (a child's own text in a Labs write-up,
the debugger's step counter) stay with the device voice.

## After changing lesson text

```bash
# 1. once: a Python environment with Kokoro, outside the repo
python3 -m venv ~/pip-voice/venv && ~/pip-voice/venv/bin/pip install kokoro-onnx soundfile
curl -L -o ~/pip-voice/kokoro-v1.0.onnx https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx
curl -L -o ~/pip-voice/voices-v1.0.bin  https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin

# 2. rebuild the recording script (scripts/voice/lines.json) from the content and UI code
npx tsx scripts/voice/collect-lines.ts

# 3. record the new sentences only (existing files are kept; files for removed sentences are deleted)
~/pip-voice/venv/bin/python -I scripts/voice/render.py ~/pip-voice/kokoro-v1.0.onnx ~/pip-voice/voices-v1.0.bin heart bella

# 4. check
npx vitest run src/ui/voice.test.ts
```

A full re-record (both voices, about 7,700 sentences) takes about two hours on an M2 Pro. To use all cores, run
several shards side by side (`--shard 0/5 --threads 2` … `--shard 4/5`), then once more with `--index-only`.

`render.py` also fixes pronunciation for the ear only (the key stays on the written text): "AI" is said as the
letters A-I, `turn_right()` as "turn right", "3–4" as "3 to 4", °C and °F in full, and emoji are skipped. Add a
rule to `say_text()` if a word comes out wrong.

`lines.json` is also the script for a human voice actor, should the voice ever be recorded by a person: one row per
sentence, with where it is used.
