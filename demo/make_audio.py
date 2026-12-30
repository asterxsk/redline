#!/usr/bin/env python3
"""Generate original 48 kHz stereo score + frame-locked tactile foley for the Redline bloodmotion demo."""

import math
import wave
from pathlib import Path
import numpy as np

SR = 48000
DURATION_S = 20.0
OUT = Path(__file__).resolve().parent / "score.wav"


def main():
    n = int(SR * DURATION_S)
    L = np.zeros(n, dtype=np.float64)
    R = np.zeros(n, dtype=np.float64)

    def add(start_s: float, sig: np.ndarray, gain: float = 1.0, pan: float = 0.0):
        idx = int(round(start_s * SR))
        if idx >= n:
            return
        if idx < 0:
            sig = sig[-idx:]
            idx = 0
        end = min(n, idx + len(sig))
        seg = sig[: end - idx] * gain
        gl = math.cos((pan + 1.0) * math.pi * 0.25)
        gr = math.sin((pan + 1.0) * math.pi * 0.25)
        L[idx:end] += seg * gl
        R[idx:end] += seg * gr

    # 1. Dark minimal 128 BPM kinetic pulse bed (stops cleanly before brand lockup at 17.2s)
    beat_s = 60.0 / 128.0
    step_s = beat_s * 0.5
    notes = [55.0, 55.0, 65.41, 49.0]  # A1, A1, C2, G1
    cur = 0.0
    step = 0
    while cur < 17.1:
        if step % 2 == 0 and cur >= 0.15:
            kd = int(SR * 0.20)
            tk = np.arange(kd) / SR
            freq = 128.0 * np.exp(-tk * 34.0) + 44.0
            ph = 2.0 * math.pi * np.cumsum(freq) / SR
            kick = np.sin(ph) * np.exp(-tk * 16.0) * np.minimum(1.0, tk / 0.003)
            add(cur, kick, gain=(0.34 if cur < 14.0 else 0.24))

        f0 = notes[(step // 8) % len(notes)]
        nd = int(SR * 0.19)
        tn = np.arange(nd) / SR
        env = np.exp(-tn * 14.0) * np.minimum(1.0, tn / 0.004)
        tone = (
            0.72 * np.sin(2.0 * math.pi * f0 * tn)
            + 0.22 * np.sin(4.0 * math.pi * f0 * tn)
            + 0.06 * np.sin(6.0 * math.pi * f0 * tn)
        ) * env
        acc = 0.19 if step % 4 == 0 else 0.11
        if cur >= 14.0:
            acc *= 0.65
        add(cur, tone, gain=acc, pan=(-0.12 if step % 2 == 0 else 0.12))

        if step % 2 == 1 and 2.6 <= cur <= 13.9:
            hd = int(SR * 0.032)
            th = np.arange(hd) / SR
            rng = np.random.default_rng(1000 + step)
            hp = np.diff(rng.standard_normal(hd), prepend=0.0)
            add(cur, hp * np.exp(-th * 110.0), gain=0.035, pan=(0.22 if (step // 2) % 2 else -0.22))

        cur += step_s
        step += 1

    # 2. Frame-locked kinetic foley synchronized to exact GSAP timeline timestamps
    def whoosh(dur: float, seed: int, f_hi: float = 1200.0):
        m = int(SR * dur)
        tw = np.arange(m) / SR
        rng = np.random.default_rng(seed)
        k = max(3, int(SR / f_hi))
        smooth = np.convolve(rng.standard_normal(m), np.ones(k) / k, mode="same")
        env = np.sin(math.pi * (tw / dur)) ** 1.7
        sub = np.sin(2.0 * math.pi * (95.0 - 45.0 * (tw / dur)) * tw) * env * 0.45
        return smooth * env * 1.4 + sub

    def impact(dur: float = 0.34, pitch: float = 88.0):
        m = int(SR * dur)
        ti = np.arange(m) / SR
        freq = pitch * np.exp(-ti * 18.0) + 38.0
        ph = 2.0 * math.pi * np.cumsum(freq) / SR
        body = np.sin(ph) * np.exp(-ti * 10.5) * np.minimum(1.0, ti / 0.002)
        click = np.sin(2.0 * math.pi * 1650.0 * ti) * np.exp(-ti * 180.0) * 0.24
        return body + click

    def tick(freq: float = 1850.0):
        m = int(SR * 0.022)
        tt = np.arange(m) / SR
        return (np.sin(2.0 * math.pi * freq * tt) + 0.4 * np.sin(2.0 * math.pi * freq * 1.5 * tt)) * np.exp(-tt * 220.0)

    # Scene 1 (1.25s crimson sweep -> "Written in Blood.")
    add(1.18, whoosh(0.36, 11, 1450.0), gain=0.28)
    add(1.32, impact(0.32, 92.0), gain=0.40)

    # Scene 2 (3.90s collapse 370.6 -> 4.7 MB -> 4.42s lock -> 5.20s "79x smaller.")
    add(3.84, whoosh(0.36, 22, 1600.0), gain=0.28)
    for k in range(7):
        add(3.94 + k * 0.068, tick(1400.0 + k * 145.0), gain=0.10, pan=-0.18 + k * 0.06)
    add(4.42, impact(0.36, 108.0), gain=0.44)
    add(5.20, impact(0.32, 96.0), gain=0.40)

    # Scene 3 (7.90s crimson reset -> 8.55s 237 ms lock -> 9.20s "Instant first frame.")
    add(7.84, whoosh(0.32, 33, 1750.0), gain=0.26)
    add(8.55, impact(0.34, 118.0), gain=0.42)
    add(8.55, tick(2400.0), gain=0.13)
    add(9.20, impact(0.28, 88.0), gain=0.34)

    # Scene 4 (10.55..11.35s typing "blood build" -> 11.95s crimson flash -> 12.10s "3.5 s")
    for i in range(11):
        add(10.55 + i * 0.072, tick(1600.0 + (i % 3) * 180.0), gain=0.11, pan=-0.2 + i * 0.04)
    add(11.90, whoosh(0.34, 44, 1500.0), gain=0.30)
    add(12.08, impact(0.38, 104.0), gain=0.46)

    # Scene 5 (14.00s real UI aperture reveal -> 17.00s upward crimson wipe)
    add(13.94, whoosh(0.46, 55, 920.0), gain=0.28)
    add(14.08, impact(0.40, 74.0), gain=0.36)
    add(16.96, whoosh(0.36, 66, 1250.0), gain=0.26)

    # Scene 6 (17.35s Redline mark lock + resonant sub-drop + warm fifth chord tail fading to silence)
    add(17.38, impact(0.95, 72.0), gain=0.50)
    ne = int(SR * 2.25)
    te = np.arange(ne) / SR
    env_e = np.minimum(1.0, te / 0.04) * np.exp(-te * 1.9)
    chord = (
        0.55 * np.sin(2.0 * math.pi * 110.0 * te)
        + 0.28 * np.sin(2.0 * math.pi * 164.81 * te)
        + 0.17 * np.sin(2.0 * math.pi * 220.0 * te)
    ) * env_e
    add(17.40, chord, gain=0.22, pan=-0.16)
    add(17.43, chord, gain=0.22, pan=0.16)

    stereo = np.stack([L, R], axis=1)
    fade_in = np.minimum(1.0, np.arange(n) / (SR * 0.04))
    fade_out = np.minimum(1.0, np.arange(n)[::-1] / (SR * 0.25))
    stereo *= (fade_in * fade_out)[:, None]
    peak = np.max(np.abs(stereo)) + 1e-9
    stereo = np.tanh(stereo / max(peak, 0.95) * 1.15) * 0.78

    pcm = np.clip(stereo * 32767.0, -32768, 32767).astype(np.int16)
    with wave.open(str(OUT), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())
    print(f"Wrote {OUT} ({OUT.stat().st_size:,} bytes)")


if __name__ == "__main__":
    main()
