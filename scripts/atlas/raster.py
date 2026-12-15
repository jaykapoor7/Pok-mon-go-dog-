"""Raster assets for one atlas region (run with a Python that has numpy and Pillow).

Inputs, in CACHE (see scripts/atlas/README.md for how they are fetched):
  <region>-dem.npy   elevation in metres on the region's lon/lat grid (AWS Terrain Tiles, terrarium)
  <region>-s2.npz    Sentinel-2 L2A bands B02 B03 B04 B08 B11 on the same bbox (Copernicus, via AWS)
Outputs, in public/atlas/<region>/:
  imagery-2048.png, imagery-1024.png     true colour, graded (encoded to AVIF and WebP by encode.mjs)
  height.webp (lossless)                 elevation, 16 bits split over R (high) and G (low)
  data.webp (lossless)                           R: NDVI, G: NDWI, B: NDBI, each scaled to 0..255
  raster.json                            sizes, elevation range, encodings
"""
import json, os, sys
import numpy as np
from PIL import Image, ImageFilter

region, cache = sys.argv[1], sys.argv[2]
root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
out = os.path.join(root, 'public', 'atlas', region)
os.makedirs(out, exist_ok=True)
z = np.load(os.path.join(cache, f'{region}-s2.npz'))
dem = np.load(os.path.join(cache, f'{region}-dem.npy'))
R, G, B, N, S = [z[k].astype(np.float32) / 10000 for k in ('B04', 'B03', 'B02', 'B08', 'B11')]

def tone(x, gain):
    return np.clip(x * gain, 0, 1) ** (1 / 1.55)
rgb = np.dstack([tone(R, 3.0), tone(G, 3.0), tone(B, 3.05)])
L = rgb @ np.array([0.3, 0.59, 0.11], np.float32)
rgb = L[..., None] + (rgb - L[..., None]) * 0.9
img = Image.fromarray((np.clip(rgb, 0, 1) * 255).astype(np.uint8))
for w in (2048, 1024):
    h = round(img.height * w / img.width)
    im = img.resize((w, h), Image.LANCZOS)
    if w == 2048: im = im.filter(ImageFilter.UnsharpMask(radius=1.2, percent=40, threshold=2))
    im.save(os.path.join(out, f"imagery-{w}.png"))

MESH = 384
dem = np.asarray(Image.fromarray(dem).resize((MESH, round(dem.shape[0] * MESH / dem.shape[1])), Image.BOX))
lo, hi = float(dem.min()), float(dem.max())
q = np.round((dem - lo) / (hi - lo) * 65535).astype(np.uint32)
hp = np.dstack([(q >> 8).astype(np.uint8), (q & 255).astype(np.uint8), np.zeros_like(q, np.uint8)])
Image.fromarray(hp).save(os.path.join(out, 'height.webp'), lossless=True, quality=100, method=6)

def idx(a, b):
    return (a - b) / (a + b + 1e-6)
dh, dw = dem.shape[0] * 5 // 6, dem.shape[1] * 5 // 6
def small(x):
    return np.asarray(Image.fromarray(x).resize((dw, dh), Image.BOX))
ndvi, ndwi, ndbi = small(idx(N, R)), small(idx(G, N)), small(idx(S, N))
data = np.dstack([np.clip((ndvi + 0.2) / 1.2, 0, 1), np.clip((ndwi + 0.6) / 1.2, 0, 1), np.clip((ndbi + 0.6) / 1.2, 0, 1)])
Image.fromarray((data * 255).astype(np.uint8)).save(os.path.join(out, "data.webp"), quality=88, method=6)

json.dump({
    'imagery': {'w': img.width, 'h': img.height, 'sizes': [2048, 1024]},
    'height': {'w': dem.shape[1], 'h': dem.shape[0], 'min': round(lo, 1), 'max': round(hi, 1), 'encoding': 'R*256+G over 65535, metres = min + v*(max-min)'},
    'data': {'w': dw, 'h': dh, 'channels': {'r': 'NDVI, (x+0.2)/1.2', 'g': 'NDWI, (x+0.6)/1.2', 'b': 'NDBI, (x+0.6)/1.2'}},
}, open(os.path.join(out, 'raster.json'), 'w'), indent=1)
print('ok', region, img.size, (dw, dh), lo, hi)
