"""Turns your phone screenshots into store-ready sizes.

1. Put your screenshots (PNG or JPG) in  store/raw/  (name them 01-..., 02-... to set the order).
2. Run:  python3 tools/make_store_screenshots.py      (needs: pip install pillow)
3. Upload the results:
     store/screenshots/play/      -> Google Play  (1080 x 2160, 2:1 phone screenshots)
     store/screenshots/appstore/  -> App Store Connect (1320 x 2868, 6.9-inch iPhone; also accepted for smaller sizes)

Screenshots are never stretched: each one is scaled to fit, and any left-over space is filled with a
blurred, darkened copy of the same picture so there are no black bars.
Real screenshots taken on a phone with a high-resolution screen will look sharper than low-resolution ones.
"""
import os
from PIL import Image, ImageFilter, ImageEnhance

ROOT = os.path.join(os.path.dirname(__file__), "..")
RAW = os.path.join(ROOT, "store", "raw")
TARGETS = {"play": (1080, 2160), "appstore": (1320, 2868)}


def fit(img, size):
    W, H = size
    bg = img.copy()
    k = max(W / bg.width, H / bg.height)
    bg = bg.resize((int(bg.width * k) + 1, int(bg.height * k) + 1), Image.LANCZOS)
    bg = bg.crop(((bg.width - W) // 2, (bg.height - H) // 2, (bg.width - W) // 2 + W, (bg.height - H) // 2 + H))
    bg = ImageEnhance.Brightness(bg.filter(ImageFilter.GaussianBlur(40))).enhance(0.75)
    k = min(W / img.width, H / img.height)
    fg = img.resize((round(img.width * k), round(img.height * k)), Image.LANCZOS)
    bg.paste(fg, ((W - fg.width) // 2, (H - fg.height) // 2))
    return bg


if not os.path.isdir(RAW):
    raise SystemExit("Put your screenshots in store/raw/ first")
files = sorted(f for f in os.listdir(RAW) if f.lower().endswith((".png", ".jpg", ".jpeg")))
if not files:
    raise SystemExit("No screenshots found in store/raw/")
for store, size in TARGETS.items():
    out = os.path.join(ROOT, "store", "screenshots", store)
    os.makedirs(out, exist_ok=True)
    for f in files:
        img = Image.open(os.path.join(RAW, f)).convert("RGB")
        name = os.path.splitext(f)[0] + ".png"
        fit(img, size).save(os.path.join(out, name))
        print(f"{store}: {name} -> {size[0]}x{size[1]}")
