"""Compile real platform screenshots into inert, self-contained product previews.

Input:  tmp/product-reference/{perps,tokens,multiscreen,funded}.png, full-width
        1920px screenshots of the live Profitia platform (public market data, signed out).
Output: dist/assets/product/<name>.html and dist/product-captures.js.
Each preview is a sandboxed image document, so nothing in it can execute orders or connect wallets.
"""
from pathlib import Path
import base64, io, json
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
REF = ROOT / 'tmp/product-reference'
OUT = ROOT / 'dist/assets/product'
OUT.mkdir(parents=True, exist_ok=True)

ALT = {
    'perps': 'Profitia perpetuals terminal, captured from the platform on 4 December 2026',
    'tokens': 'Profitia token discovery, captured from the platform on 4 December 2026',
    'multiscreen': 'Profitia multiscreen perpetuals workspace, captured from the platform on 4 December 2026',
    'funded': 'Profitia funded accounts preview with its coming-soon overlay, captured from the platform on 4 December 2026',
}

views = {}
for name, alt in ALT.items():
    buffer = io.BytesIO()
    Image.open(REF / f'{name}.png').convert('RGB').save(buffer, 'JPEG', quality=88, optimize=True)
    data = 'data:image/jpeg;base64,' + base64.b64encode(buffer.getvalue()).decode()
    html = ('<html><head><meta charset="utf-8"><style>html,body{margin:0;background:#000}'
            'img{width:100%;display:block}</style></head>'
            f'<body><img alt="{alt}" src="{data}"></body></html>')
    (OUT / f'{name}.html').write_text(html)
    views[name] = html

(ROOT / 'dist/product-captures.js').write_text('window.ProfitiaProductCaptures=' + json.dumps(views) + ';\n')
print({name: len(html) for name, html in views.items()})
