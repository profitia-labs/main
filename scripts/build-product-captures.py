"""Convert inspected public DOM captures into inert, self-contained product previews.
Run with BeautifulSoup4 installed. Input captures live under tmp/product-reference.
No application scripts, authentication frames or trading handlers are copied.
"""
from pathlib import Path
import base64, json, re, urllib.request, mimetypes
from bs4 import BeautifulSoup
ROOT=Path(__file__).resolve().parents[1]
REF=ROOT/'tmp/product-reference'
OUT=ROOT/'dist/assets/product'; OUT.mkdir(parents=True,exist_ok=True)
cache={}
def embed(url):
    if url.startswith('data:'): return url
    if url.startswith('/'): url='https://profitia-sepia.vercel.app'+url
    if url not in cache:
        req=urllib.request.Request(url,headers={'User-Agent':'Mozilla/5.0'})
        with urllib.request.urlopen(req,timeout=20) as r:
            data=r.read(); mime=r.headers.get_content_type()
        if url.endswith('.ttf'): mime='font/ttf'
        cache[url]='data:'+mime+';base64,'+base64.b64encode(data).decode()
    return cache[url]
fonts=(REF/'fonts.css').read_text()
fonts=re.sub(r'url\((https:[^)]+)\)',lambda m:'url('+embed(m[1])+')',fonts)
css=fonts+'\n'+(REF/'theme.css').read_text()+'\n'+(REF/'app.css').read_text()
views={}
for name in ['perps','tokens','funded','multiscreen']:
    if name in ['tokens','multiscreen']:
        image='data:image/jpeg;base64,'+base64.b64encode((REF/(name+'.jpg')).read_bytes()).decode()
        html='<html><head><meta charset="utf-8"><style>html,body{margin:0;background:#000}img{width:100%;display:block;'+('height:100vh;object-fit:contain;' if name=='multiscreen' else '')+'}</style></head><body><img alt="'+('Multiscreen charts' if name=='multiscreen' else 'Token discovery')+' captured directly from Profitia on 1 December 2026" src="'+image+'"></body></html>'
        (OUT/(name+'.html')).write_text(html);views[name]=html;continue
    raw=json.loads((REF/(name+'.json')).read_text())
    soup=BeautifulSoup(raw['html'],'html.parser')
    for tag in soup.select('script,form,object,embed'): tag.decompose()
    for frame in soup.select('iframe'):
        if frame.get('title')=='Financial Chart':
            chart=soup.new_tag('img',alt='BTC-PERP 15-minute chart captured from the Profitia platform on 1 December 2026')
            chart['src']='data:image/jpeg;base64,'+base64.b64encode((REF/'perps.jpg').read_bytes()).decode()
            chart['style']='width:1920px;height:auto;max-width:none;display:block;transform:translate(-11px,-228.5px)'
            crop=soup.new_tag('div');crop['style']='width:100%;height:100%;overflow:hidden';crop.append(chart)
            frame.replace_with(crop)
        else: frame.decompose()
    if name=='tokens':
        for row in soup.select('tbody tr')[15:]: row.decompose()
    for el in soup.find_all(True):
        for attr in list(el.attrs):
            if attr.startswith('on') or attr in ['srcset','formaction','action']: del el[attr]
        if el.name=='a':
            el.attrs.pop('href',None);el.attrs.pop('target',None)
        if el.name in ['button','input','select','textarea']:
            el['tabindex']='-1';el['aria-disabled']='true'
    for img in soup.select('img[src]'):
        try: img['src']=embed(img['src'])
        except Exception as e:
            raise RuntimeError('Could not embed image '+img['src'][:100]) from e
    if name=='perps':
        for option in soup.select('select option'):
            if 'Arbitrum Sepolia' in option.get_text(): option['selected']='selected'
    # Keep the captured responsive desktop layout, with all text remaining native HTML.
    html='<!doctype html><html lang="en" class="dark"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src data:; font-src data:; style-src \'unsafe-inline\'"><style>'+css+'\nhtml,body{margin:0;background:#000;overflow:hidden}body{pointer-events:none}*{animation:none!important;transition:none!important}input{caret-color:transparent}</style></head><body>'+str(soup)+'</body></html>'
    (OUT/(name+'.html')).write_text(html)
    views[name]=html
(ROOT/'dist/product-captures.js').write_text('window.ProfitiaProductCaptures='+json.dumps(views,ensure_ascii=False).replace('</script','<\\/script')+';\n')
print('Built actual DOM previews:',', '.join(views))
