"""Faceted 3D crystal P: constrained triangulation of the traced facet layout, with heights.

Coordinates: the traced facets (facets.json, 822 x 1000 artwork px, centred), y up.
The outer outline and the hole outline are knife edges (height 0, like a gem's girdle); the ridge corners
inside rise to their full height, so every facet slopes from an edge up to a ridge.
Each triangle also gets the mean colour of the artwork inside it, so the solid is coloured per facet
(no projected texture: nothing is painted that is not modelled). Writes dist/crystal-geometry.js. Needs `triangle` (pip). facets.json comes from hero-facets.py.
"""
from pathlib import Path
import json
import numpy as np
import triangle as tr
from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
f = json.load(open(HERE / 'facets.json'))
V = {k: (v[0] - 411.0, 500.0 - v[1]) for k, v in f['v'].items()}
OUT, HOLE = f['outline'], f['hole']
RIDGE, MID = 170, 135
HEIGHT = {**{k: RIDGE for k in 'G H I J K L'.split()}, 'V1': MID, 'M': MID - 15}
EDGE_POINTS = OUT + HOLE + ['n1']            # n1 sits on the hole's lower edge

keys = list(V)
idx = {k: i for i, k in enumerate(keys)}
pts = np.array([V[k] for k in keys])
z = [HEIGHT.get(k, 0) for k in keys]
segs = [(idx[r[i]], idx[r[(i + 1) % len(r)]]) for r in (OUT, HOLE) for i in range(len(r))]
segs += [(idx[a], idx[b]) for a, b in f['edges']]
hole_centre = np.mean([V[k] for k in HOLE], axis=0)
t = tr.triangulate({'vertices': pts, 'segments': np.array(segs), 'holes': [hole_centre]}, 'p')
verts = t['vertices']
# Points the triangulator adds where constraints cross take the height of their nearest neighbours.
zz = z + [0.0] * (len(verts) - len(z))
for i in range(len(z), len(verts)):
    d = np.linalg.norm(pts - verts[i], axis=1); j = np.argsort(d)[:2]
    zz[i] = float(np.average(np.array(z)[j], weights=1 / (d[j] + 1e-6)))

# Per-facet colour: the artwork's mean colour inside each triangle (shrunk a little to stay off neighbouring facets).
art = Image.open(HERE.parent / 'dist/assets/p-crystal-hd.webp').convert('RGBA')
sx, sy = art.width / 822, art.height / 1000
rgba = np.asarray(art).astype(float)
def facet_colour(tri):
    p = verts[tri]; c = p.mean(0); p = c + (p - c) * .8
    mask = Image.new('L', art.size); ImageDraw.Draw(mask).polygon([((x + 411) * sx, (500 - y) * sy) for x, y in p], fill=255)
    m = (np.asarray(mask) > 0) & (rgba[..., 3] > 200)
    if not m.any(): m = np.asarray(mask) > 0
    rgb = rgba[m][:, :3].mean(0)
    return int(rgb[0]) << 16 | int(rgb[1]) << 8 | int(rgb[2])
colours = [facet_colour(t_) for t_ in t['triangles']]
print('vertices', len(verts), 'added', len(verts) - len(z), 'triangles', len(t['triangles']))

fmt = lambda rows: ','.join('[' + ','.join(f'{round(float(c), 1):g}' for c in r) + ']' for r in rows)
(HERE.parent / 'dist/crystal-geometry.js').write_text(f"""// The crystal P as a cut gem: front facets from the facet layout traced on the logo artwork
// (scripts/hero-facets.py, triangulated with heights by scripts/crystal-mesh.py). The outline and the hole are
// knife edges at z = 0; the back is the front turned over. Units: the artwork's height is 1000, centred, y up, z toward the viewer.
export const FRONT=[{fmt((x, y, zz[i]) for i, (x, y) in enumerate(verts))}];
export const TRIS=[{fmt(t['triangles'].tolist())}];
export const COLOURS=[{','.join(f'0x{c:06x}' for c in colours)}];   // per triangle, sampled from the logo artwork
export const GLINTS={json.dumps([idx[k] for k in 'G H I J K V1 B C'.split()])};   // corners that catch the light
""")
