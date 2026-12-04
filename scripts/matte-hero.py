"""Hi-res cut-out of the crystal P: Real-ESRGAN x8 image, isnet mask, colour unmixing against white.

Run after upscale-hero.py and `rembg` (isnet-general-use, only-mask) on crop-x4.png -> mask-x4.png.
Copy p-crystal-hd.webp to dist/assets/, and a 480 px tall copy as dist/assets/p-crystal.webp.
"""
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as ndi

src = np.asarray(Image.open('crop-x8.png').convert('RGB')).astype(np.float32)
H, W = src.shape[:2]
mask = np.asarray(Image.open('mask-x4.png').convert('L').resize((W, H), Image.LANCZOS)).astype(np.float32) / 255
core = ndi.binary_erosion(mask > 0.9, iterations=10)
_, (iy, ix) = ndi.distance_transform_edt(~core, return_indices=True)
fg = np.stack([ndi.gaussian_filter(src[iy, ix][..., c], 4) for c in range(3)], -1)
white = np.float32(255)
unmixed = np.clip(((white - src) * (white - fg)).sum(-1) / (((white - fg) ** 2).sum(-1) + 1e-6), 0, 1)
band = (mask > 0.02) & ~core
alpha = np.where(core, 1.0, np.where(band, np.minimum(unmixed, np.clip(mask * 1.15, 0, 1)), 0.0))
alpha = np.where(core, 1.0, ndi.gaussian_filter(alpha, 1.2))
solved = np.clip((src - (1 - alpha[..., None]) * white) / np.maximum(alpha[..., None], 1e-3), 0, 255)
rgb = np.where(core[..., None], src, np.where((alpha > 0.35)[..., None], solved, fg))
# a cleanly closed edge: drop faint specks and close tiny gaps
alpha = np.where(ndi.binary_opening(alpha > 0.04, iterations=2), alpha, 0)
image = Image.fromarray(np.dstack([rgb, alpha * 255]).round().astype(np.uint8), 'RGBA')
x0, y0, x1, y1 = image.getbbox(); pad = 32
image = image.crop((x0 - pad, y0 - pad, x1 + pad, y1 + pad))
image = image.resize((round(image.width * 2000 / image.height), 2000), Image.LANCZOS)
r, g, b, a = image.split()
rgb = Image.merge('RGB', (r, g, b)).filter(ImageFilter.UnsharpMask(radius=2.2, percent=45, threshold=3))
image = Image.merge('RGBA', (*rgb.split(), a))
image.save('p-crystal-hd.png')
image.save('p-crystal-hd.webp', quality=90, method=6)
print(image.size)
