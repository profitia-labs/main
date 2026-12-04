"""The crystal P as fine engraved linework, for the cards: its silhouette and facet edges (the same trace as the
token, dist/token-engraving.js) as a bright cut: a pale metallic line with a polished white edge, no glow.
Writes dist/assets/p-outline-engraved.webp (the finished bright cut, for HTML card art) and
p-engrave-groove.webp / p-engrave-lip.webp (white masks the 3D card tints per finish)."""
import re
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

DIST = Path(__file__).resolve().parent.parent / 'dist'
src = (DIST / 'token-engraving.js').read_text()
V = {k: (int(x), int(y)) for k, x, y in re.findall(r'(\w+):\[(-?\d+),(-?\d+)\]', re.search(r'const V=\{(.*?)\};', src).group(1))}
OUTLINE = re.findall(r"'(\w+)'", re.search(r'const OUTLINE=\[(.*?)\]', src).group(1))
HOLE = re.findall(r"'(\w+)'", re.search(r'HOLE=\[(.*?)\]', src).group(1))
FACETS = [e.split('-') for e in re.search(r"const FACETS='(.*?)'", src).group(1).split()]

H, PAD, SS = 600, 12, 3                                   # mark height, margin, supersampling
xs = [x for x, _ in V.values()]
size = ((max(xs) - min(xs)) * H // 1000 * SS + 2 * PAD * SS, (H + 2 * PAD) * SS)
cx, cy = size[0] / 2 - (max(xs) + min(xs)) / 2 * H / 1000 * SS, size[1] / 2

def lines(dx=0.0, dy=0.0, scale=1.0):
    m = Image.new('L', size); d = ImageDraw.Draw(m)
    pt = lambda k: (cx + V[k][0] * H / 1000 * SS + dx * SS, cy + V[k][1] * H / 1000 * SS + dy * SS)
    for ring in (OUTLINE, HOLE):
        d.line([pt(k) for k in ring + ring[:1]], fill=255, width=round(9 * scale * SS), joint='curve')
    for a, b in FACETS:
        d.line([pt(a), pt(b)], fill=255, width=round(6 * scale * SS))
    return np.asarray(m.filter(ImageFilter.GaussianBlur(.5 * SS)), float) / 255

groove = lines()                                          # the cut itself
lip = np.clip(lines(2.2, 2.2, .75) - groove * .8, 0, 1)   # light catching the far edge of the cut
rgba = np.zeros((size[1], size[0], 4))
rgba[..., :3] = (205 + 50 * lip / np.maximum(lip + groove, 1e-6))[..., None]    # bright cut: pale metal line, white polished edge
rgba[..., 3] = np.clip(groove * .9 + lip, 0, 1) * 255
def save(arr, name):
    img = Image.fromarray(arr.astype(np.uint8), 'RGBA').resize((size[0] // SS, size[1] // SS), Image.LANCZOS)
    img.save(DIST / 'assets' / name, quality=92, method=6)
    print(name, img.size, (DIST / 'assets' / name).stat().st_size)
save(rgba, 'p-outline-engraved.webp')
for arr, name in ((groove, 'p-engrave-groove.webp'), (lip, 'p-engrave-lip.webp')):
    mask = np.full((size[1], size[0], 4), 255.0); mask[..., 3] = arr * 255
    save(mask, name)
