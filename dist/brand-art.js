// The Profitia wordmark and the real crystal P artwork as images, for drawing onto 3D textures.
const load = src => {
  const image = new Image();
  image.decoding = 'async';
  image.src = src;
  return image;
};

export const wordmarkImage = () => load('assets/wordmark.svg');
// The P as engraved linework (scripts/engraved-mark.py): the cut and the light on its edge, as separate masks.
export const engraveGrooveImage = () => load('assets/p-engrave-groove.webp');
export const engraveLipImage = () => load('assets/p-engrave-lip.webp');

/** Draws an image once it has loaded (immediately when cached), then flags the texture for upload. */
export function drawWhenReady(image, draw, texture) {
  const run = () => { draw(image); texture.needsUpdate = true; };
  if (image.complete && image.naturalWidth) run();
  else image.addEventListener('load', run, { once: true });
}
