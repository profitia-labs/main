"""Profitia Display v7: the heading font, Michroma, capitals only.

Michroma (SIL Open Font License 1.1, The Michroma Project Authors) with every lowercase letter mapped to its capital,
renamed, set with the cap height at 0.66 em and subset to Latin. Writes tmp/font and dist/assets/profitia-display.woff2.

Needs scripts/Michroma-Regular.ttf (github.com/google/fonts/tree/main/ofl/michroma).
"""
import shutil
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools import subset

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
BASE = 'Michroma-Regular.ttf'
CAP_EM = 0.66             # cap height as a share of the em: Michroma is wide, so it is set smaller than a usual face
FAMILY = 'Profitia Display'

def build(out_dir):
    font = TTFont(HERE / BASE)
    cap = font['OS/2'].sCapHeight
    # Capitals only: every lowercase letter, accented ones included, shows its capital.
    for table in font['cmap'].tables:
        for c in list(table.cmap):
            up = chr(c).upper()
            if chr(c).isalpha() and len(up) == 1 and up != chr(c) and ord(up) in table.cmap:
                table.cmap[c] = table.cmap[ord(up)]
    if 'GSUB' in font:
        del font['GSUB']
    name = font['name']
    for rec in list(name.names):
        if rec.nameID in (1, 4, 6, 16, 17, 25):
            name.removeNames(nameID=rec.nameID)
    ps = FAMILY.replace(' ', '') + '-Regular'
    for nid, val in {1: FAMILY, 2: 'Regular', 4: FAMILY + ' Regular', 6: ps}.items():
        name.setName(val, nid, 3, 1, 0x409)
    name.setName(FAMILY + ' 7.000; based on Michroma (OFL 1.1)', 3, 3, 1, 0x409)
    font['head'].unitsPerEm = round(cap / CAP_EM)
    opts = subset.Options(); opts.layout_features = ['kern']; opts.name_IDs = ['*']; opts.notdef_outline = True
    sub = subset.Subsetter(opts)
    sub.populate(unicodes=list(range(0x20, 0x7F)) + list(range(0xA0, 0x180)) + [0x2013, 0x2014, 0x2018, 0x2019, 0x201C, 0x201D, 0x2026, 0x20AC])
    sub.subset(font)
    out = Path(out_dir); out.mkdir(parents=True, exist_ok=True)
    font.save(out / f'{ps}.ttf')
    font.flavor = 'woff2'
    font.save(out / f'{ps}.woff2')
    print(FAMILY, 'glyphs', len(font.getGlyphOrder()), 'upm', font['head'].unitsPerEm)
    return out / f'{ps}.woff2'

if __name__ == '__main__':
    shutil.copy(build(ROOT / 'tmp/font'), ROOT / 'dist/assets/profitia-display.woff2')
