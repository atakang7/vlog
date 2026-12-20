"""Generate episode thumbnails (480x270) for the vlog.

Episode 01 uses a real frame grabbed from media/ep-01.mp4 (done with ffmpeg);
the rest are drawn here: dark navy gradient, soft light, episode number and
title. Run:  python tools/make_thumbs.py
"""
import os
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ASSETS = os.path.join(ROOT, "assets")
W, H = 480, 270

FONT_BOLD = r"C:\Windows\Fonts\segoeuib.ttf"
FONT_SEMI = r"C:\Windows\Fonts\seguisb.ttf"
FONT_MONO = r"C:\Windows\Fonts\consolab.ttf"

# ep -> (top, bottom, accent, title, duration)
EPISODES = {
    "02": ((16, 28, 48), (28, 46, 86), (96, 165, 250), "Zero-downtime deploys, explained", "12:08"),
    "03": ((14, 30, 44), (22, 54, 70), (56, 189, 248), "Reading logs without crying", "09:41"),
    "04": ((18, 26, 46), (38, 34, 82), (129, 140, 248), "What a buildpack actually does", "15:23"),
    "05": ((16, 24, 40), (24, 40, 70), (34, 211, 238), "The 3am pager story", "07:55"),
    "06": ((15, 29, 44), (20, 52, 68), (96, 165, 250), "Static sites, dynamic problems", "11:17"),
    "07": ((17, 27, 45), (30, 42, 84), (125, 211, 252), "Edge functions in plain English", "13:02"),
    "08": ((14, 25, 42), (26, 38, 78), (96, 165, 250), "One year of shipping weekly", "18:36"),
}


def lerp(a, b, t):
    return tuple(int(round(a[i] + (b[i] - a[i]) * t)) for i in range(3))


def make(ep):
    top, bottom, accent, title, duration = EPISODES[ep]
    img = Image.new("RGB", (W, H))
    px = img.load()
    cx, cy, r = W * 0.80, H * 0.16, max(W, H) * 0.85
    for y in range(H):
        fy = y / (H - 1)
        for x in range(W):
            fx = x / (W - 1)
            t = min(1.0, max(0.0, fx * 0.35 + fy * 0.65))
            r0, g0, b0 = lerp(top, bottom, t)
            dx, dy = (x - cx) / r, (y - cy) / r
            glow = max(0.0, 1.0 - (dx * dx + dy * dy)) ** 2
            r0 = min(255, r0 + accent[0] * glow * 0.42)
            g0 = min(255, g0 + accent[1] * glow * 0.42)
            b0 = min(255, b0 + accent[2] * glow * 0.42)
            # subtle grid lines every 24px, like a blueprint
            if x % 24 == 0 or y % 24 == 0:
                r0, g0, b0 = r0 + 5, g0 + 7, b0 + 11
            px[x, y] = (int(min(255, r0)), int(min(255, g0)), int(min(255, b0)))

    d = ImageDraw.Draw(img, "RGBA")
    f_ep = ImageFont.truetype(FONT_MONO, 13)
    f_title = ImageFont.truetype(FONT_BOLD, 24)
    f_dur = ImageFont.truetype(FONT_MONO, 13)

    # top-left: EP label
    label = "EP %s" % ep
    d.rounded_rectangle((28, 26, 28 + 16 + d.textlength(label, font=f_ep) + 12, 52), radius=6,
                        fill=(255, 255, 255, 22), outline=(255, 255, 255, 46))
    d.text((28 + 14, 30), label, font=f_ep, fill=(226, 236, 255, 255))

    # title: wrap to 2 lines at ~22 chars
    words, lines, cur = title.split(), [], ""
    for w in words:
        trial = (cur + " " + w).strip()
        if d.textlength(trial, font=f_title) > W - 80 and cur:
            lines.append(cur)
            cur = w
        else:
            cur = trial
    if cur:
        lines.append(cur)
    y0 = H - 56 - len(lines) * 30
    for i, ln in enumerate(lines):
        d.text((28, y0 + i * 30), ln, font=f_title, fill=(255, 255, 255, 255))

    # bottom-right: duration pill
    tw = d.textlength(duration, font=f_dur)
    d.rounded_rectangle((W - 28 - tw - 20, H - 40, W - 28, H - 16), radius=6, fill=(6, 12, 26, 200))
    d.text((W - 28 - tw - 10, H - 36), duration, font=f_dur, fill=(235, 242, 255, 255))

    # thin accent line above title
    d.rectangle((28, y0 - 12, 28 + 36, y0 - 9), fill=accent + (255,))

    out = os.path.join(ASSETS, "thumb-ep-%s.jpg" % ep)
    img.save(out, "JPEG", quality=88, optimize=True)


if __name__ == "__main__":
    os.makedirs(ASSETS, exist_ok=True)
    for ep in EPISODES:
        make(ep)
    print("wrote %d thumbnails" % len(EPISODES))
