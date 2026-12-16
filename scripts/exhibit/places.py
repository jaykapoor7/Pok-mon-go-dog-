"""Square crops of each application region's Sentinel-2 imagery, and a
transparent overlay of its OpenStreetMap features, for the homepage
applications row. Reads public/atlas/<id>; writes public/exhibit/places.

    python3 scripts/exhibit/places.py
"""
import json, os
from PIL import Image, ImageDraw

ROOT = os.path.join(os.path.dirname(__file__), "..", "..")
SRC = os.path.join(ROOT, "public", "atlas")
OUT = os.path.join(ROOT, "public", "exhibit", "places")
SIZE, SS = 640, 3
# What each overlay shows: the features that matter for that application.
LAYERS = {
    "bovine": ("villages", "roads"),
    "poultry": ("villages", "roads"),
    "aquatic": ("water", "villages"),
    "canine": ("roads",),
    "ruminant": ("villages", "roads"),
    "wildlife": ("water", "villages"),
}
INK, OCHRE, WATER = (23, 32, 29), (169, 113, 27), (236, 238, 233)

os.makedirs(OUT, exist_ok=True)
for rid, layers in LAYERS.items():
    meta = json.load(open(os.path.join(SRC, rid, "region.json")))
    vec = json.load(open(os.path.join(SRC, rid, "vectors.json")))
    img = Image.open(os.path.join(SRC, rid, "imagery-2048.webp")).convert("RGB")
    w, h = img.size
    s = min(w, h)
    x0, y0 = (w - s) // 2, (h - s) // 2
    img.crop((x0, y0, x0 + s, y0 + s)).resize((SIZE, SIZE), Image.LANCZOS).save(os.path.join(OUT, f"{rid}.webp"), quality=74, method=6)
    # uv (0..1 over the full image) to overlay pixels, at supersampled size.
    def px(p):
        return (((p[0] * w) - x0) / s * SIZE * SS, ((p[1] * h) - y0) / s * SIZE * SS)
    ov = Image.new("RGBA", (SIZE * SS, SIZE * SS), (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    if "water" in layers:
        for ring in vec["water"]:
            if len(ring) > 2: d.polygon([px(p) for p in ring], outline=WATER + (255,), width=2 * SS)
        for line in vec["rivers"]:
            if len(line) > 1: d.line([px(p) for p in line], fill=WATER + (230,), width=2 * SS)
    if "roads" in layers:
        for line in vec["roads"]:
            if len(line) > 1: d.line([px(p) for p in line], fill=(243, 244, 240, 215), width=int(1.6 * SS))
    if "parks" in layers:
        for park in vec["parks"]:
            if len(park["ring"]) > 2: d.line([px(p) for p in park["ring"]] + [px(park["ring"][0])], fill=(243, 244, 240, 240), width=2 * SS)
    if "villages" in layers:
        r = 5.2 * SS
        for p in vec["villages"]:
            x, y = px(p)
            d.ellipse((x - r, y - r, x + r, y + r), fill=OCHRE + (255,), outline=(243, 244, 240, 255), width=int(1.6 * SS))
    ov.resize((SIZE, SIZE), Image.LANCZOS).save(os.path.join(OUT, f"{rid}-over.webp"), quality=90, method=6)
    print(rid, meta["label"], len(vec["villages"]), "villages")
