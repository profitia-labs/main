"""Hand-traced facet structure of the crystal P (coordinates on the 822x1000 hi-res cut-out).

Facet layout traced by hand over p-crystal-hd.png; token-engraving.js carries the same vertices.
"""
import json
from pathlib import Path
from PIL import Image, ImageDraw
# V17: outline and hole corners snapped to the artwork's alpha silhouette (cv2.approxPolyDP, 5 px), so every
# tip of the logo is part of the mesh; h2b follows the hole's curved top-right edge.
V = dict(A=(14, 21), B=(588, 14), C=(807, 246), D=(666, 554), E=(340, 666), F=(200, 986), Lb=(89, 679),
         G=(192, 193), V1=(368, 125), H=(487, 188), I=(600, 255), J=(620, 425), K=(393, 534), L=(200, 700), M=(273, 795),
         h1=(271, 250), h2=(451, 246), h2b=(486, 255), h3=(541, 300), h4=(545, 380), h5=(472, 438), h6=(276, 438), n1=(412, 439))
OUTLINE = ['A', 'B', 'C', 'D', 'E', 'F', 'Lb']
HOLE = ['h1', 'h2', 'h2b', 'h3', 'h4', 'h5', 'h6']
EDGES = [('A', 'G'), ('G', 'V1'), ('V1', 'B'), ('G', 'H'), ('V1', 'H'), ('B', 'H'), ('B', 'I'), ('H', 'I'), ('I', 'C'),
         ('I', 'J'), ('J', 'C'), ('J', 'D'), ('J', 'K'), ('K', 'D'), ('K', 'h6'), ('K', 'E'), ('G', 'L'), ('L', 'F'),
         ('A', 'L'), ('h6', 'M'), ('L', 'M'), ('M', 'E'), ('G', 'h1'), ('H', 'h2'), ('I', 'h3'), ('J', 'h4'), ('J', 'h5'), ('K', 'n1')]
if __name__ == '__main__':
    im = Image.open(Path(__file__).parent.parent / 'dist/assets/p-crystal-hd.webp').resize((822, 1000), Image.LANCZOS)
    o = Image.new('RGB', im.size, (8, 10, 20)); o.paste(im.convert('RGB'), mask=im.getchannel('A'))
    d = ImageDraw.Draw(o)
    for ring in (OUTLINE, HOLE):
        d.line([V[k] for k in ring + ring[:1]], fill=(255, 80, 80), width=3)
    for a, b in EDGES:
        d.line([V[a], V[b]], fill=(255, 220, 60), width=2)
    o.save('facets-b.png')
    json.dump({'size': [822, 1000], 'v': V, 'outline': OUTLINE, 'hole': HOLE, 'edges': EDGES}, open(Path(__file__).parent / 'facets.json', 'w'))
