"""Draws the Fly Lantern app icon, Android adaptive icon, splash image and store graphics.
Run from the project folder:   python3 tools/make_icons.py     (needs: pip install pillow numpy)
Everything is drawn from code, so you can change colors/sizes below and run it again.
"""
import math, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.join(os.path.dirname(__file__), "..")
A = lambda *p: os.path.join(ROOT, *p)
SS = 2  # draw at 2x then shrink for smooth edges

SKY = [(0, (23, 15, 64)), (0.55, (64, 32, 111)), (1, (130, 64, 154))]
TOP, BOT, GLOW, TRIM = (255, 106, 61), (255, 179, 71), (255, 154, 60), (107, 42, 20)
FLY_CORE, FLY_GLOW, FLY_WING = (255, 247, 176), (255, 245, 160), (255, 255, 255)
GOLD = (255, 231, 163)


def hexc(h): return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))


def vgrad(w, h, stops):
    ys = np.linspace(0, 1, h)[:, None]
    out = np.zeros((h, w, 3))
    for c in range(3):
        xs = [s[0] for s in stops]; vs = [s[1][c] for s in stops]
        out[:, :, c] = np.interp(ys, xs, vs)
    return Image.fromarray(out.astype("uint8"), "RGB").convert("RGBA")


def glow(size, cx, cy, r, color, alpha):
    h, w = size[1], size[0]
    yy, xx = np.mgrid[0:h, 0:w]
    d = np.sqrt((xx - cx) ** 2 + (yy - cy) ** 2) / r
    a = np.clip(1 - d, 0, 1) ** 1.7 * alpha * 255
    img = np.zeros((h, w, 4), dtype="uint8")
    img[:, :, 0], img[:, :, 1], img[:, :, 2], img[:, :, 3] = color[0], color[1], color[2], a.astype("uint8")
    return Image.fromarray(img, "RGBA")


def bez(p0, p1, p2, p3, n=40):
    return [((1 - t) ** 3 * p0[0] + 3 * (1 - t) ** 2 * t * p1[0] + 3 * (1 - t) * t * t * p2[0] + t ** 3 * p3[0],
             (1 - t) ** 3 * p0[1] + 3 * (1 - t) ** 2 * t * p1[1] + 3 * (1 - t) * t * t * p2[1] + t ** 3 * p3[1]) for t in [i / n for i in range(n + 1)]]


def sparkle(draw, x, y, r, fill):
    k = r * 0.16
    draw.polygon([(x, y - r), (x + k, y - k), (x + r, y), (x + k, y + k), (x, y + r), (x - k, y + k), (x - r, y), (x - k, y - k)], fill=fill)


def art(img, cx, cy, u, glows=True, fly_angle=0.45):
    """Lantern with a glowing ring and a firefly. cx, cy = lantern center, u = pixels per unit."""
    W, H = img.size
    P = lambda x, y: (cx + x * u, cy + y * u)
    ringc = P(0, 17)
    ra, rb = 62 * u, 17 * u
    bbox = [ringc[0] - ra, ringc[1] - rb, ringc[0] + ra, ringc[1] + rb]
    if glows:
        img.alpha_composite(glow((W, H), cx, cy + 6 * u, 100 * u, GLOW, 0.55))
    # back half of the ring
    ring = Image.new("RGBA", (W, H), (0, 0, 0, 0)); rd = ImageDraw.Draw(ring)
    rd.arc(bbox, 180, 360, fill=FLY_GLOW + (110,), width=int(2.4 * u))
    if glows: img.alpha_composite(ring.filter(ImageFilter.GaussianBlur(2 * u)))
    img.alpha_composite(ring)
    # lantern body
    pts = bez((-25, 38), (-54, 20), (-50, -34), (0, -50)) + bez((0, -50), (50, -34), (54, 20), (25, 38))
    poly = [P(*p) for p in pts]
    mask = Image.new("L", (W, H), 0); ImageDraw.Draw(mask).polygon(poly, fill=255)
    body = vgrad(W, H, [(max(0, (cy - 50 * u) / H), TOP), (min(1, (cy + 40 * u) / H), BOT)])
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0)); layer.paste(body, (0, 0), mask)
    inner = glow((W, H), *P(0, 30), 48 * u, (255, 242, 176), 0.95)
    inner.putalpha(Image.fromarray(np.minimum(np.array(inner.split()[3]), np.array(mask))))
    layer.alpha_composite(inner)
    rib = Image.new("RGBA", (W, H), (0, 0, 0, 0)); ld = ImageDraw.Draw(rib)
    for k in (-1, -0.5, 0, 0.5, 1):
        seg = bez((k * 9, -47), (k * 30, -22), (k * 38, 0), (k * 24, 37), 20)
        ld.line([P(*q) for q in seg], fill=(150, 50, 40, 255), width=max(1, int(1.1 * u)))
    r = rib.split()[3].point(lambda v: int(v * 0.28)); rib.putalpha(r)
    layer.alpha_composite(rib)
    img.alpha_composite(layer)
    d = ImageDraw.Draw(img)
    d.ellipse([P(-25, 31), P(25, 45)], fill=(255, 229, 138, 255))
    d.ellipse([P(-26, 30), P(26, 46)], outline=TRIM + (255,), width=max(2, int(3.2 * u)))
    d.line([P(0, 46), P(0, 52)], fill=TRIM + (255,), width=max(1, int(1.6 * u)))
    d.ellipse([P(-4.5, 49.5), P(4.5, 58.5)], fill=TOP + (255,))
    d.polygon([P(-4, 56), P(4, 56), P(3, 78), P(0, 82), P(-3, 78)], fill=TOP + (255,))
    # front half of the ring
    ring = Image.new("RGBA", (W, H), (0, 0, 0, 0)); rd = ImageDraw.Draw(ring)
    rd.arc(bbox, 0, 180, fill=FLY_GLOW + (255,), width=int(2.8 * u))
    if glows: img.alpha_composite(ring.filter(ImageFilter.GaussianBlur(3 * u)))
    img.alpha_composite(ring)
    # firefly on the ring
    fx, fy = ringc[0] + ra * math.cos(fly_angle), ringc[1] + rb * math.sin(fly_angle)
    z = 0.95 * u
    if glows: img.alpha_composite(glow((W, H), fx, fy, 30 * z, FLY_GLOW, 0.95))
    wl = Image.new("RGBA", (W, H), (0, 0, 0, 0)); wd = ImageDraw.Draw(wl)
    for (wx, wy, rot, ln, ht) in [(-1, -6, -28, -17, 7.5), (3, -7, 32, 21, 9)]:
        r = math.radians(rot); ex, ey = ln / 2, 0
        cxw = fx + (wx + ex * math.cos(r) - ey * math.sin(r)) * z
        cyw = fy + (wy + ex * math.sin(r) + ey * math.cos(r)) * z
        rx, ry = abs(ln) / 2 * z, ht / 2 * 1.15 * z
        poly_ = []
        for i in range(48):
            t = 2 * math.pi * i / 48
            px, py = rx * math.cos(t), ry * math.sin(t)
            poly_.append((cxw + px * math.cos(r) - py * math.sin(r), cyw + px * math.sin(r) + py * math.cos(r)))
        wd.polygon(poly_, fill=FLY_WING + (150,), outline=FLY_WING + (230,))
    img.alpha_composite(wl)
    d = ImageDraw.Draw(img)
    for pts_ in [bez((-7, -9), (-10, -14), (-10, -17), (-7, -19), 10), bez((-4, -9), (-3, -14), (-1, -17), (1, -18), 10)]:
        d.line([(fx + x * z, fy + y * z) for x, y in pts_], fill=FLY_GLOW + (255,), width=max(2, int(1.3 * z)))
    d.ellipse([fx - 5.5 * z - 4.6 * z, fy - 6 * z - 4.6 * z, fx - 5.5 * z + 4.6 * z, fy - 6 * z + 4.6 * z], fill=(51, 38, 79, 255))
    d.ellipse([fx + 2 * z - 8 * z, fy + 3 * z - 8 * z, fx + 2 * z + 8 * z, fy + 3 * z + 8 * z], fill=FLY_CORE + (255,))
    d.ellipse([fx + 1 * z - 3.4 * z, fy + 1.5 * z - 3.4 * z, fx + 1 * z + 3.4 * z, fy + 1.5 * z + 3.4 * z], fill=(255, 255, 255, 230))


def sky(w, h):
    img = vgrad(w, h, SKY)
    d = ImageDraw.Draw(img)
    import random
    rnd = random.Random(7)
    for _ in range(26):
        x, y, r = rnd.random() * w, rnd.random() * h * 0.8, rnd.choice([3, 4, 5, 8, 14]) * w / 1024
        if r > 7: sparkle(d, x, y, r, GOLD + (190,))
        else: d.ellipse([x - r / 2, y - r / 2, x + r / 2, y + r / 2], fill=GOLD + (170,))
    return img


def shrink(img, size, mode=None):
    out = img.resize(size, Image.LANCZOS)
    return out.convert(mode) if mode else out


def save(img, *path):
    p = A(*path); os.makedirs(os.path.dirname(p), exist_ok=True); img.save(p); print("wrote", os.path.relpath(p, ROOT))


N = 1024 * SS
# 1. App icon (iOS / general): opaque square, no rounded corners (the stores round them)
icon = sky(N, N); art(icon, N * 0.5, N * 0.43, N / 1024 * 5.0)
icon_small = shrink(icon, (1024, 1024), "RGB")
save(icon_small, "assets", "icon.png")
save(shrink(icon, (48, 48), "RGB"), "assets", "favicon.png")
save(shrink(icon, (512, 512), "RGB"), "store", "play-store-icon-512.png")
save(icon_small, "store", "app-store-icon-1024.png")
# 2. Android adaptive icon: background + foreground (art kept inside the central safe zone) + one-color version
save(shrink(vgrad(N, N, SKY), (1024, 1024)), "assets", "android-icon-background.png")
fg = Image.new("RGBA", (N, N), (0, 0, 0, 0)); art(fg, N * 0.5, N * 0.46, N / 1024 * 3.5)
save(shrink(fg, (1024, 1024)), "assets", "android-icon-foreground.png")
mono = Image.new("RGBA", (N, N), (0, 0, 0, 0)); art(mono, N * 0.5, N * 0.46, N / 1024 * 3.5, glows=False)
alpha = mono.split()[3].point(lambda v: 255 if v > 40 else 0)
white = Image.new("RGBA", (N, N), (255, 255, 255, 255)); white.putalpha(alpha)
save(shrink(white, (1024, 1024)), "assets", "android-icon-monochrome.png")
# 3. Splash image: transparent art, the background color comes from app.json
sp = Image.new("RGBA", (N, N), (0, 0, 0, 0)); art(sp, N * 0.5, N * 0.44, N / 1024 * 4.6)
save(shrink(sp, (1024, 1024)), "assets", "splash-icon.png")
# 4. Google Play feature graphic (1024 x 500)
FW, FH = 1024 * SS, 500 * SS
fgc = sky(FW, FH); art(fgc, FW * 0.76, FH * 0.44, FH / 500 * 2.35)
font = ImageFont.truetype(A("assets", "fonts", "Fredoka_700Bold.ttf"), int(120 * SS))
small = ImageFont.truetype(A("assets", "fonts", "Fredoka_500Medium.ttf"), int(38 * SS))
txt = Image.new("RGBA", (FW, FH), (0, 0, 0, 0)); td = ImageDraw.Draw(txt)
td.text((70 * SS, 120 * SS), "Fly", font=font, fill=GOLD + (255,)); td.text((70 * SS, 235 * SS), "Lantern", font=font, fill=GOLD + (255,))
fgc.alpha_composite(txt.filter(ImageFilter.GaussianBlur(14 * SS)))
fgc.alpha_composite(txt)
ImageDraw.Draw(fgc).text((74 * SS, 395 * SS), "Circle. Tap. Light the sky.", font=small, fill=(255, 243, 216, 235))
save(shrink(fgc, (1024, 500), "RGB"), "store", "play-feature-graphic-1024x500.png")
