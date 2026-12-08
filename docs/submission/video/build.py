"""Build the PRIMORDIAL promo video (58 s, 1920x1080, 30 fps).

Usage: python -I build.py <dir with A.mp4..E.mp4>
Needs: pip install imageio-ffmpeg numpy pillow   (voiceover mp3s are in build/)
Phone shots come from ../screens/*.jpg (real game screenshots), scrolled like a phone.
"""
import os, sys, subprocess, wave
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import imageio_ffmpeg

HERE = os.path.dirname(os.path.abspath(__file__))
BUILD = os.path.join(HERE, "build")
SCREENS = os.path.join(HERE, "..", "screens")
CLIPS = sys.argv[1] if len(sys.argv) > 1 else os.path.expanduser("~/Downloads")
OUT = os.path.join(HERE, "primordial-promo.mp4")
FF = imageio_ffmpeg.get_ffmpeg_exe()
W, H, FPS, SR = 1920, 1080, 30, 48000

BG = (0x12, 0x1F, 0x1D)
DARK = (0x0B, 0x14, 0x13)
CREAM = (0xF5, 0xEE, 0xD8)
YELLOW = (0xFF, 0xD2, 0x3F)
FONT = os.path.join(BUILD, "silkscreen-700.ttf")
FONT_REG = os.path.join(BUILD, "silkscreen-400.ttf")

# ---------------------------------------------------------------- timeline
# ("clip", letter, src_start, dur) | ("shot", file, dur, scroll_from, scroll_to) | ("freeze", letter, src_t, dur)
SEG = [
    ("clip", "A", 2.0, 4.0),
    ("shot", "01-play-tab-result-card.jpg", 5.0, 0, 0),
    ("clip", "B", 0.5, 2.0),
    ("shot", "03-design-creature.jpg", 5.0, 0, 266),
    ("clip", "D", 5.2, 1.5),
    ("shot", "04-design-traits-diet-habitat.jpg", 4.5, 0, 266),
    ("shot", "01-play-tab-result-card.jpg", 3.4, 266, 266),
    ("shot", "09-watch-last-night.jpg", 3.3, 0, 266),
    ("shot", "05-night-diorama.jpg", 3.3, 0, 266),
    ("shot", "02-evolution-panel.jpg", 4.0, 0, 200),
    ("clip", "C", 2.6, 2.0),
    ("shot", "02-evolution-panel.jpg", 1.0, 266, 266),
    ("shot", "06-daily-puzzle.jpg", 7.0, 0, 266),
    ("shot", "07-hall-gazette.jpg", 3.5, 0, 266),
    ("shot", "08-hall-hunters-feuds.jpg", 3.5, 0, 266),
    ("clip", "E", 4.6, 3.0),
    ("freeze", "E", 7.6, 2.0),
]
TOTAL = sum(s[3] if s[0] in ("clip", "freeze") else s[2] for s in SEG)

# captions: (start, end, text); words in KEY are yellow
CAPS = [
    (0.0, 3.0, "LAST NIGHT, SPECIES DIED."),
    (4.0, 7.0, "PRIMORDIAL"),
    (9.0, 12.0, "PLAY NOW, OR DESIGN YOUR OWN"),
    (16.0, 19.0, "PICK A HABITAT. BEAT THE FORECAST."),
    (22.0, 25.0, "EVERY MORNING, THE STORY"),
    (32.0, 35.0, "SURVIVE TO EVOLVE"),
    (36.0, 38.0, "DIE, AND BECOME A FOSSIL"),
    (39.0, 42.0, "A NEW PUZZLE EVERY DAY"),
    (46.0, 49.0, "ONE ECOSYSTEM PER SUBREDDIT"),
]
KEY = {"DIED.", "PRIMORDIAL", "DESIGN", "HABITAT.", "FORECAST.", "STORY", "EVOLVE",
       "FOSSIL", "PUZZLE", "SUBREDDIT"}
VO = [0.3, 4.25, 9.25, 16.25, 22.25, 32.25, 39.25, 46.25, 53.25]  # build/vo1..9.mp3


# ---------------------------------------------------------------- drawing
def text_layer(parts, size, font_path=FONT, outline=4):
    """parts: list of (text, color). Returns RGBA with hard edges and a square outline."""
    font = ImageFont.truetype(font_path, size)
    space = font.getlength(" ")
    widths = [font.getlength(t) for t, _ in parts]
    tw = int(sum(widths) + space * (len(parts) - 1))
    asc, desc = font.getmetrics()
    pad = outline + 2
    img = Image.new("RGBA", (tw + 2 * pad, asc + desc + 2 * pad), (0, 0, 0, 0))
    mask = Image.new("L", img.size, 0)
    md, cd = ImageDraw.Draw(mask), ImageDraw.Draw(img)
    md.fontmode = cd.fontmode = "1"
    x = pad
    for (t, col), w in zip(parts, widths):
        md.text((x, pad), t, font=font, fill=255)
        cd.text((x, pad), t, font=font, fill=col + (255,))
        x += w + space
    ring = mask.filter(ImageFilter.MaxFilter(2 * outline + 1))
    out = Image.new("RGBA", img.size, DARK + (0,))
    out.putalpha(ring.point(lambda v: 255 if v else 0))
    a = np.array(img); keep = a[..., 3] > 0
    o = np.array(out); o[keep] = a[keep]; o[keep, 3] = 255
    return Image.fromarray(o)


def caption_img(text):
    words = text.split(" ")
    parts = [(w, YELLOW if w in KEY else CREAM) for w in words]
    for size in (64, 56, 48):
        im = text_layer(parts, size)
        if im.width <= 1760:
            return im
    return im


def end_card(frame):
    img = Image.fromarray(frame)
    rows = [(text_layer([("PRIMORDIAL", YELLOW)], 80), 24),
            (text_layer([("WILL YOURS MAKE IT", CREAM)], 48), 0),
            (text_layer([("TO MORNING?", CREAM)], 48), 24),
            (text_layer([("PLAY IT ON REDDIT", CREAM)], 32, FONT_REG), 0)]
    bw = max(t.width for t, _ in rows) + 80
    bh = sum(t.height + g for t, g in rows) + 80
    # right-hand side, clear of the creature and its star (creature sits at x 560-1060)
    bx, by = W - 48 - bw, (H - bh) // 2
    d = ImageDraw.Draw(img)
    d.rectangle([bx - 4, by - 4, bx + bw + 3, by + bh + 3], fill=DARK)
    d.rectangle([bx, by, bx + bw - 1, by + bh - 1], fill=BG)
    y = by + 40
    for t, gap in rows:
        img.paste(t, (bx + (bw - t.width) // 2, y), t)
        y += t.height + gap
    return np.array(img)


SHOT_CACHE = {}
VIEW_H = 1000
BAR_H = 111          # bottom tab bar of the screenshot stays fixed while content scrolls


def phone_frame(name, off):
    if name not in SHOT_CACHE:
        SHOT_CACHE[name] = np.array(Image.open(os.path.join(SCREENS, name)).convert("RGB"))
    s = SHOT_CACHE[name]
    sh, sw, _ = s.shape
    f = np.empty((H, W, 3), np.uint8); f[:] = BG
    x0, y0 = (W - sw) // 2, (H - VIEW_H) // 2
    f[y0 - 4:y0 + VIEW_H + 4, x0 - 4:x0 + sw + 4] = DARK
    content_h = VIEW_H - BAR_H
    f[y0:y0 + content_h, x0:x0 + sw] = s[off:off + content_h]
    f[y0 + content_h:y0 + VIEW_H, x0:x0 + sw] = s[sh - BAR_H:sh]
    return f


def scroll_at(p, a, b):
    """hold 30 %, scroll 40 % (ease), hold 30 %; integer pixels."""
    if a == b: return a
    q = min(max((p - 0.3) / 0.4, 0), 1)
    q = q * q * (3 - 2 * q)
    return int(round(a + (b - a) * q))


def clip_frames(letter, start, dur):
    n = int(round(dur * FPS))
    cmd = [FF, "-v", "error", "-ss", f"{start:.3f}", "-i", os.path.join(CLIPS, f"{letter}.mp4"),
           "-vf", f"fps={FPS},scale={W}:{H}:flags=neighbor", "-frames:v", str(n),
           "-f", "rawvideo", "-pix_fmt", "rgb24", "-"]
    p = subprocess.Popen(cmd, stdout=subprocess.PIPE)
    last = None
    for _ in range(n):
        buf = p.stdout.read(W * H * 3)
        if len(buf) == W * H * 3:
            last = np.frombuffer(buf, np.uint8).reshape(H, W, 3).copy()
        yield last
    p.stdout.close(); p.wait()


def video():
    caps = [(a, b, caption_img(t)) for a, b, t in CAPS]
    enc = subprocess.Popen([FF, "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24",
                            "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                            "-c:v", "libx264", "-preset", "slow", "-crf", "14", "-tune", "animation",
                            "-pix_fmt", "yuv420p", os.path.join(BUILD, "video.mp4")], stdin=subprocess.PIPE)
    fi = 0
    for seg in SEG:
        if seg[0] == "clip":
            frames = clip_frames(seg[1], seg[2], seg[3])
        elif seg[0] == "freeze":
            still = end_card(next(clip_frames(seg[1], seg[2], 1 / FPS)))
            frames = (still for _ in range(int(round(seg[3] * FPS))))
        else:
            _, name, dur, a, b = seg
            n = int(round(dur * FPS))
            frames = (phone_frame(name, scroll_at(i / max(n - 1, 1), a, b)) for i in range(n))
        for f in frames:
            t = fi / FPS
            for a, b, im in caps:
                if a <= t < b:
                    pil = Image.fromarray(f)
                    pil.paste(im, ((W - im.width) // 2, int(H * 0.80) - im.height // 2), im)
                    f = np.array(pil)
            enc.stdin.write(np.ascontiguousarray(f).tobytes())
            fi += 1
    enc.stdin.close(); enc.wait()
    return fi


# ---------------------------------------------------------------- audio
def load(path, start=0.0, dur=None):
    cmd = [FF, "-v", "error", "-ss", f"{start:.3f}", "-i", path]
    if dur: cmd += ["-t", f"{dur:.3f}"]
    cmd += ["-f", "f32le", "-ac", "2", "-ar", str(SR), "-"]
    return np.frombuffer(subprocess.run(cmd, capture_output=True).stdout, np.float32).reshape(-1, 2)


def chiptune(n):
    """Original calm chiptune: 25 % pulse arpeggio, triangle bass, soft noise tick. 96 BPM."""
    t = np.arange(n) / SR
    beat = 60 / 96; six = beat / 4
    prog = [(57, [0, 3, 7, 12]), (53, [0, 4, 7, 12]), (48, [0, 4, 7, 12]), (55, [0, 4, 7, 12])]
    mel = np.zeros(n); bass = np.zeros(n); hat = np.zeros(n)
    hz = lambda m: 440 * 2 ** ((m - 69) / 12)
    step = int(six * SR); rng = np.random.default_rng(7)
    for k, s0 in enumerate(range(0, n, step)):
        s1 = min(s0 + step, n); tt = t[s0:s1] - t[s0]
        root, iv = prog[(k // 32) % 4]
        f = hz(root + 12 + iv[k % 4])
        env = np.exp(-tt * 9)
        mel[s0:s1] = np.where((tt * f) % 1 < 0.25, 1, -1) * env
        fb = hz(root - 12)
        bass[s0:s1] = (2 * np.abs(2 * ((tt * fb + k * step / SR * fb) % 1) - 1) - 1)
        if k % 2 == 0:
            hat[s0:s1] = rng.uniform(-1, 1, s1 - s0) * np.exp(-tt * 60)
    m = 0.10 * mel + 0.16 * bass + 0.04 * hat
    return np.stack([m, m], 1)


def audio(total):
    n = int(total * SR)
    voice = np.zeros((n, 2))
    duck = np.ones(n)
    for i, st in enumerate(VO):
        v = load(os.path.join(BUILD, f"vo{i + 1}.mp3"))
        a = int(st * SR); b = min(a + len(v), n)
        voice[a:b] += v[:b - a]
        lvl = np.abs(v[:b - a]).max(1)
        idx = np.nonzero(lvl > 0.01)[0]
        if len(idx):
            duck[a + idx[0]:a + idx[-1]] = 0.25   # -12 dB
    # smooth duck edges (80 ms)
    k = int(0.08 * SR); duck = np.convolve(duck, np.ones(k) / k, "same")
    music = chiptune(n) * duck[:, None]
    fx = np.zeros((n, 2))
    a = load(os.path.join(CLIPS, "A.mp4"), 2.0, 4.0); fx[:len(a)] += a * 0.5
    e = load(os.path.join(CLIPS, "E.mp4"), 4.6, 3.25)
    s = int(53 * SR); e = e[:n - s]
    fade = np.ones(len(e)); fl = int(0.3 * SR); fade[-fl:] = np.linspace(1, 0, fl)
    fx[s:s + len(e)] += e * fade[:, None] * 0.5
    mix = voice * 1.0 + music + fx * duck[:, None] ** 0.5
    end = np.ones(n); fo = int(1.0 * SR); end[-fo:] = np.linspace(1, 0, fo)
    mix *= end[:, None]
    mix *= 0.89 / max(np.abs(mix).max(), 1e-6)
    pcm = (np.clip(mix, -1, 1) * 32767).astype(np.int16)
    with wave.open(os.path.join(BUILD, "audio.wav"), "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())


if __name__ == "__main__":
    print(f"total {TOTAL:.2f} s")
    nf = video()
    audio(nf / FPS)
    subprocess.run([FF, "-v", "error", "-y", "-i", os.path.join(BUILD, "video.mp4"),
                    "-i", os.path.join(BUILD, "audio.wav"), "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
                    "-movflags", "+faststart", "-shortest", OUT], check=True)
    print("wrote", OUT, nf, "frames")
