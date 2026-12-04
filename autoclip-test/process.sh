#!/usr/bin/env bash
set -euo pipefail
video="${1:?Supply a local test video}"
python - "$video" <<'PY'
import sys
from faster_whisper import WhisperModel
def stamp(t):
    ms=round(t*1000)
    return f"{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}"
model=WhisperModel("base",device="cpu",compute_type="int8")
segments,_=model.transcribe(sys.argv[1],vad_filter=True)
with open("test.srt","w",encoding="utf-8") as f:
    for i,s in enumerate(segments,1):
        f.write(f"{i}\n{stamp(s.start)} --> {stamp(s.end)}\n{s.text.strip()}\n\n")
PY
autoclip run "$video" --provider ollama --model qwen2.5:3b --srt test.srt --json
