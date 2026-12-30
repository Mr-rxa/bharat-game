"""Build Raunak's game clips using eSpeak NG's built-in Hindi formant synthesizer and FFmpeg."""
import json
import os
from pathlib import Path
import subprocess

root = Path(__file__).resolve().parents[1] / "src/audio"
out = root / "raunak"
out.mkdir(exist_ok=True)
for key, lines in json.loads((root / "lines.json").read_text()).items():
    for i, (hindi, _) in enumerate(lines):
        pitch = {"chase": 57, "near": 59, "fall": 42, "idle": 39, "pass": 54}.get(key, 47)
        synth = subprocess.run([os.getenv("ESPEAK", "espeak-ng"), "--stdout", "-v", "hi+m3",
                               "-s", str([166, 175, 160][i]), "-p", str(pitch + [0, 4, -3][i]),
                               "-a", "120", "-g", "1", hindi], check=True, stdout=subprocess.PIPE)
        filters = ("highpass=f=95,lowpass=f=7900,equalizer=f=2800:t=q:w=1:g=-3,"
                   "acompressor=threshold=0.12:ratio=2:attack=7:release=75,"
                   "loudnorm=I=-16:LRA=7:TP=-1.8")
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "pipe:0", "-af", filters,
                        "-ar", "24000", "-b:a", "56k", str(out / f"{key}{i}.mp3")],
                       input=synth.stdout, check=True)
