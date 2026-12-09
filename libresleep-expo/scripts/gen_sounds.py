import numpy as np, wave, os, math

SR = 22050
DUR = 6.0
N = int(SR * DUR)
XF = int(SR * 0.35)
TOTAL = N + XF
t = np.arange(TOTAL) / SR
rng = np.random.default_rng(20261207)


def lowpass(x, cutoff):
    a = math.exp(-2.0 * math.pi * cutoff / SR)
    y = np.empty_like(x)
    prev = 0.0
    for i in range(len(x)):
        prev = (1 - a) * x[i] + a * prev
        y[i] = prev
    return y


def highpass(x, cutoff):
    return x - lowpass(x, cutoff)


def bandpass(x, lo, hi):
    return lowpass(highpass(x, lo), hi)


def pink(n):
    b0 = b1 = b2 = b3 = b4 = b5 = b6 = 0.0
    out = np.empty(n)
    for i in range(n):
        w = rng.standard_normal()
        b0 = 0.99886 * b0 + w * 0.0555179
        b1 = 0.99332 * b1 + w * 0.0750759
        b2 = 0.96900 * b2 + w * 0.1538520
        b3 = 0.86650 * b3 + w * 0.3104856
        b4 = 0.55000 * b4 + w * 0.5329522
        b5 = -0.7616 * b5 - w * 0.0168980
        out[i] = b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362
        b6 = w * 0.115926
    return out


def brown(n):
    w = rng.standard_normal(n)
    out = np.empty(n)
    last = 0.0
    for i in range(n):
        last = (last + 0.02 * w[i]) / 1.02
        out[i] = last
    return out


def lfo(cycles, phase=0.0):
    return np.sin(2 * np.pi * (cycles * t / DUR + phase))


def droplets(n, density=14.0, gain=0.5):
    out = np.zeros(n)
    count = int(density * n / SR)
    for _ in range(count):
        pos = rng.integers(0, n - 800)
        f = rng.uniform(900, 2600)
        ln = int(rng.uniform(120, 500))
        env = np.exp(-np.arange(ln) / (ln * 0.18))
        out[pos:pos + ln] += np.sin(2 * np.pi * f * np.arange(ln) / SR) * env * rng.uniform(0.2, 1.0) * gain
    return out


def normalize(x, peak=0.88):
    m = np.max(np.abs(x)) or 1.0
    return x / m * peak


def loopify(x):
    head = x[:XF]
    tail = x[N:N + XF]
    fade = np.linspace(0, 1, XF)
    out = x[:N].copy()
    out[:XF] = head * fade + tail * (1 - fade)
    return out


def make(kind):
    if kind == "brown":
        x = lowpass(brown(TOTAL), 520)
        x = x * (1 + 0.06 * lfo(1))
    elif kind == "rain":
        base = bandpass(pink(TOTAL), 450, 3200)
        x = base * (0.55 + 0.12 * lfo(3, 0.2)) + droplets(TOTAL, density=16, gain=0.5)
        x = x + lowpass(pink(TOTAL), 300) * 0.25
    elif kind == "white":
        x = highpass(np.random.default_rng(11).standard_normal(TOTAL), 260)
        x = x * (0.9 + 0.04 * lfo(2))
    elif kind == "ocean":
        swell = (0.5 + 0.5 * lfo(1, -0.25)) ** 2.1
        x = lowpass(brown(TOTAL), 620) * (0.35 + 0.65 * swell)
        x += lowpass(brown(TOTAL), 1500) * 0.18 * (1 - swell)
    elif kind == "wind":
        base = bandpass(pink(TOTAL), 260, 1500)
        gust = 0.45 + 0.55 * (0.5 + 0.5 * lfo(2, 0.15))
        whistle = bandpass(pink(TOTAL), 700, 1900) * (0.5 + 0.5 * lfo(1, 0.4)) * 0.25
        x = base * gust + whistle
    elif kind == "fan":
        hum = 0.16 * np.sin(2 * np.pi * 60 * t) + 0.05 * np.sin(2 * np.pi * 120 * t)
        blade = 0.08 * np.sin(2 * np.pi * 13 * t)
        x = lowpass(brown(TOTAL), 380) * (0.85 + blade) + hum
    elif kind == "stream":
        base = bandpass(np.random.default_rng(5).standard_normal(TOTAL), 1100, 3400)
        x = base * (0.5 + 0.25 * lfo(7, 0.1)) + droplets(TOTAL, density=22, gain=0.18)
        x += lowpass(pink(TOTAL), 800) * 0.15
    else:
        raise ValueError(kind)
    return normalize(loopify(x), 0.82 if kind != "white" else 0.62)


out_dir = os.path.join(os.path.dirname(__file__), "..", "assets", "sounds")
os.makedirs(out_dir, exist_ok=True)
for kind in ["brown", "rain", "white", "ocean", "wind", "fan", "stream"]:
    data = make(kind)
    pcm = np.clip(data, -1, 1)
    pcm = (pcm * 32767).astype("<i2")
    with wave.open(os.path.join(out_dir, kind + ".wav"), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    print(kind, os.path.getsize(os.path.join(out_dir, kind + ".wav")), "bytes")
