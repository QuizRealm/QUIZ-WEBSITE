"""Re-project NASA's Blue Marble (already used by elsewhen/) to the Natural Earth projection of the maps,
toned down so coloured data reads clearly on top. Usage: python tools/build_world_base.py"""
import math
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter
ROOT = Path(__file__).resolve().parents[1]
src = np.asarray(Image.open(ROOT / 'elsewhen' / 'media' / 'earth-day.jpg').convert('RGB'), dtype=np.float32)
SH, SW = src.shape[:2]
XMAX = 0.8707 * math.pi
def ypoly(p): p2 = p * p; p4 = p2 * p2; return p * (1.007226 + p2 * (0.015085 + p4 * (-0.044475 + 0.028874 * p2 - 0.005916 * p4)))
def xpoly(p): p2 = p * p; p4 = p2 * p2; return 0.8707 - 0.131979 * p2 + p4 * (-0.013791 + p4 * (0.003971 * p2 - 0.001529 * p4))
def render(width):
    height = round(width * 520 / 1000)
    k = width / (2 * XMAX)
    x = (np.arange(width) + 0.5 - width / 2) / k
    y = (height / 2 - (np.arange(height) + 0.5)) / k
    # invert y(latitude) by interpolation, which is exact enough at any size
    lats = np.linspace(-math.pi / 2, math.pi / 2, 20001)
    phi = np.interp(y, ypoly(lats), lats, left=np.nan, right=np.nan)
    lam = x[None, :] / xpoly(phi)[:, None]
    inside = np.isfinite(lam) & (np.abs(lam) <= math.pi)
    u = (np.nan_to_num(lam) / (2 * math.pi) + 0.5) * SW - 0.5
    v = (0.5 - np.nan_to_num(phi) / math.pi) * SH - 0.5
    v = np.clip(v, 0, SH - 1.001)[:, None] * np.ones((1, width))
    u0 = np.floor(u).astype(int); v0 = np.floor(v).astype(int); fu = (u - u0)[..., None]; fv = (v - v0)[..., None]
    a = src[v0, u0 % SW]; b = src[v0, (u0 + 1) % SW]; c = src[v0 + 1, u0 % SW]; d = src[v0 + 1, (u0 + 1) % SW]
    img = (a * (1 - fu) + b * fu) * (1 - fv) + (c * (1 - fu) + d * fu) * fv
    # night-blue grade: keep the terrain and sea-floor relief, lower the brightness
    grey = img @ np.array([0.299, 0.587, 0.114], dtype=np.float32)
    water = np.clip((img[..., 2] - img[..., 0] - 12) / 30, 0, 1)[..., None]
    land = img * 0.50 + grey[..., None] * 0.08 + np.array([6, 10, 22], dtype=np.float32)
    sea = grey[..., None] * np.array([0.22, 0.40, 0.72], dtype=np.float32) + np.array([4, 12, 30], dtype=np.float32)
    out = land * (1 - water) + sea * water
    out[~inside] = (7, 15, 34)
    return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)).filter(ImageFilter.UnsharpMask(radius=1.6, percent=90, threshold=2))
for width, name in ((4096, 'earth-4k.jpg'), (2048, 'earth-2k.jpg')):
    path = ROOT / 'assets' / 'maps' / name
    render(width).save(path, quality=84, optimize=True, progressive=True)
    print(name, Image.open(path).size, path.stat().st_size // 1024, 'KB')
