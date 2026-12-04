from pathlib import Path
import base64,re
root=Path(__file__).resolve().parent
source=root/'dist'
html=(source/'index.html').read_text()
def data_url(path):
    mime={'.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.ttf':'font/ttf','.woff2':'font/woff2'}[path.suffix]
    return 'data:'+mime+';base64,'+base64.b64encode(path.read_bytes()).decode('ascii')
css=(source/'style.css').read_text()
css=re.sub(r"url\(['\"]?(assets/[^'\")]+)['\"]?\)",lambda m:'url('+data_url(source/m[1])+')',css)
html=html.replace('<link rel="stylesheet" href="style.css">','<style>'+css+'</style>')
html=html.replace('<link rel="stylesheet" href="v4.css">','<style>'+(source/'v4.css').read_text()+'</style>')
html=html.replace('<link rel="stylesheet" href="visual-pages.css">','<style>'+(source/'visual-pages.css').read_text()+'</style>')
html=html.replace('<link rel="stylesheet" href="v6.css">','<style>'+(source/'v6.css').read_text()+'</style>')
html=html.replace('<link rel="stylesheet" href="depth-pages.css">','<style>'+(source/'depth-pages.css').read_text()+'</style>')
html=html.replace('<link rel="stylesheet" href="polish.css">','<style>'+(source/'polish.css').read_text()+'</style>')
html=html.replace('<link rel="stylesheet" href="clarity.css">','<style>'+(source/'clarity.css').read_text()+'</style>')
type_css=(source/'typography.css').read_text()
type_css=re.sub(r"url\(['\"]?(assets/[^'\")]+)['\"]?\)",lambda m:'url('+data_url(source/m[1])+')',type_css)
html=html.replace('<link rel="stylesheet" href="typography.css">','<style>'+type_css+'</style>')
html=html.replace('<link rel="stylesheet" href="product-previews.css">','<style>'+(source/'product-previews.css').read_text()+'</style>')
html=html.replace('<link rel="stylesheet" href="platform-theme.css">','<style>'+(source/'platform-theme.css').read_text()+'</style>')
for script in ['assets/vendor/gsap.min.js','assets/vendor/ScrollTrigger.min.js','assets/vendor/lenis.min.js','app.js','choreography.js','product-captures.js','product-previews.js','visual-pages.js','routes.js','motion.js','experience.js','cinematic.js','liquid.js','stars.js','v6.js','simulation.js','depth-pages.js','heading-periods.js','heading-fit.js']:
    js=(source/script).read_text().replace('</script','<\\/script')
    # Source-map annotations are unnecessary for an offline review artifact.
    js=re.sub(r'//# sourceMappingURL=.*','',js)
    html=html.replace('<script src="'+script+'"></script>','<script>'+js+'</script>')
scene=(root/'tmp/scene-bundle.js').read_text().replace('</script','<\\/script')
html=html.replace('<script type="module" src="scene.js"></script>','<script>'+scene+'</script>')
for asset in ['assets/mark.svg','assets/wordmark.svg','assets/p-crystal.webp','assets/p-outline-engraved.webp','assets/p-engrave-groove.webp','assets/p-engrave-lip.webp','assets/trading-photo.jpg']:
    html=html.replace(asset,data_url(source/asset))
licenses=['Profitia Display: Michroma (SIL Open Font License 1.1, The Michroma Project Authors), capitals only. Clash Display and General Sans by Indian Type Foundry, via Fontshare. License: https://www.fontshare.com/licenses .', 'Trading photograph: lonely blue / Unsplash, https://unsplash.com/photos/n37BD6BFbRQ . Unsplash License. Studio HDRI: Story Studio 01 by Grzegorz Wronkowski / Poly Haven, https://polyhaven.com/a/story_studio_01 . CC0. Profitia token geometry is original concept artwork.']
for f in ['THREE-LICENSE.txt','LENIS-LICENSE.txt','REACT-BITS-LICENSE.txt','CARD-MODEL-LICENSE.txt','MICHROMA-LICENSE.txt']:
    licenses.append(f+'\n'+(source/'assets/vendor'/f).read_text())
licenses.append('GSAP 3.14.2 and ScrollTrigger. Copyright GSAP. Standard no-charge license: https://gsap.com/standard-license . Original license notices are retained in the embedded distributions.')
html=html.replace('</head>','<!-- Third-party notices\n'+'\n\n'.join(licenses).replace('--','—')+'\n-->\n</head>',1)
(root/'review').mkdir(exist_ok=True)
for name in ['Profitia.html','Profitia-v12.html']:
    out=root/'review'/name;out.write_text(html)
print(f'Standalone v12: {len(html.encode()):,} bytes, 8 routes, embedded fonts and animation libraries.')
