"""Render the 48 kHz score from the two original Sound stems. Requires NumPy and FFmpeg."""
import json
from pathlib import Path
import subprocess
import numpy as np

HERE = Path(__file__).resolve().parent
RATE = 48000

def decode(stem):
    raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", HERE / stem,
                                   "-ar", str(RATE), "-ac", "2", "-f", "f32le", "-"])
    return np.frombuffer(raw, dtype="<f4").reshape(-1, 2)

music = decode("drive.flac")
foley = decode("foley.flac")
mix = music * (0.71 / np.max(np.abs(music)))
assert len(mix) == RATE * 56

def spot(at, start, end, db, pan=0, speed=1):
    src = foley[round(start * RATE):round(end * RATE)]
    pos = np.arange(0, len(src)-1, speed)
    clip = np.stack([np.interp(pos, np.arange(len(src)), channel) for channel in src.T], axis=1)
    clip *= (10 ** (db / 20)) / np.max(np.abs(clip))
    clip[:96] *= np.linspace(0, 1, 96)[:, None]
    clip[-480:] *= np.linspace(1, 0, 480)[:, None]
    i = round(at * RATE)
    mix[i:i+len(clip)] += clip * np.sqrt([1-pan, 1+pan])

for at, gain in [(3.52,-12), (16.60,-16), (32.18,-16), (49.86,-13)]:
    spot(at-.49, 5.18, 6.55, gain)
for at in [7.65, 12, 18.9, 24.36, 28.81, 34.55, 42.65, 45.8]:
    spot(at-.14, 8.08, 8.69, -21, speed=1.1)
for at, side in [(6.52,-.25),(9.43,.25),(13.56,0),(17,.12),(17.9,.3),
                 (22.46,.29),(25.16,-.4),(33.27,.36),(37.31,.31),(39.21,.3)]:
    spot(at-.018, 3.1, 3.31, -16, side)
for at, count, length in [(3.95,8,.81),(9.95,4,.37),(19.56,10,1.13),(34.8,4,.44)]:
    for j in range(count):
        spot(at+j*length/count, .24*(j%3), .24*(j%3)+.18, -22, .08*(-1)**j, 1.3+.11*(j%4))
    spot(at+length+.1, .96, 1.28, -17)
spot(52.16, 11.04, 12.1, -14)
mix[-24000:] *= np.linspace(1, 0, 24000)[:, None]

def render(filters, *args):
    result = subprocess.run(["ffmpeg","-hide_banner","-y","-f","f32le","-ar",str(RATE),
                             "-ac","2","-i","-","-af",filters,*args], check=True,
                            input=mix.astype("<f4").tobytes(),stderr=subprocess.PIPE)
    return result.stderr.decode(errors="replace")

target = "loudnorm=I=-14.5:TP=-1.6:LRA=11"
stats = render(target+":print_format=json","-f","null","-")
data = json.loads(stats[stats.rindex("{"):stats.rindex("}")+1])
measured = ":".join(f"measured_{key}={data['input_'+key.lower()]}" for key in ("I","TP","LRA","thresh"))
render(target+":"+measured+":offset="+data["target_offset"]+":linear=true",
       "-ar",str(RATE),"-c:a","pcm_s16le",HERE/"score.wav")
