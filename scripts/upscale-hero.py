"""Real-ESRGAN (x4plus, then x2plus) on the crystal P, CPU, tiled.

Run in a working folder beside user-assets/ with RealESRGAN_x4plus.pth and RealESRGAN_x2plus.pth (github.com/xinntao/Real-ESRGAN releases). Needs torch (CPU) and spandrel.
"""
import sys, numpy as np, torch
from PIL import Image
from spandrel import ModelLoader
torch.set_num_threads(8)

def run(model_path, img, tile=256, pad=16):
    m = ModelLoader().load_from_file(model_path).eval()
    s = m.scale
    x = torch.from_numpy(np.asarray(img).astype(np.float32) / 255).permute(2, 0, 1)[None]
    _, _, h, w = x.shape
    out = torch.zeros(1, 3, h * s, w * s)
    with torch.no_grad():
        for y0 in range(0, h, tile):
            for x0 in range(0, w, tile):
                ya, yb, xa, xb = max(0, y0 - pad), min(h, y0 + tile + pad), max(0, x0 - pad), min(w, x0 + tile + pad)
                r = m(x[..., ya:yb, xa:xb])
                ty, tx = (y0 - ya) * s, (x0 - xa) * s
                hh, ww = min(tile, h - y0) * s, min(tile, w - x0) * s
                out[..., y0 * s:y0 * s + hh, x0 * s:x0 * s + ww] = r[..., ty:ty + hh, tx:tx + ww]
    return Image.fromarray((out[0].permute(1, 2, 0).clamp(0, 1).numpy() * 255).round().astype(np.uint8))

src = Image.open('../user-assets/p-crystal-real.png')
rgb = Image.new('RGB', src.size, 'white'); rgb.paste(src, mask=src.getchannel('A') if src.mode == 'RGBA' else None)
# crop around the crystal (white background is everywhere else)
a = np.asarray(rgb.convert('L')) < 245
ys, xs = np.where(a); box = (xs.min() - 16, ys.min() - 16, xs.max() + 17, ys.max() + 17)
crop = rgb.crop(box); crop.save('crop-src.png'); print('crop', box, crop.size)
x4 = run('RealESRGAN_x4plus.pth', crop); x4.save('crop-x4.png'); print('x4', x4.size)
x8 = run('RealESRGAN_x2plus.pth', x4, tile=384); x8.save('crop-x8.png'); print('x8', x8.size)
