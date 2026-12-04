// The studio HDRI (Poly Haven, CC0) as a prefiltered environment for reflections.
import * as T from './assets/vendor/three.module.js';
import {HDRLoader} from './assets/vendor/HDRLoader.js';
import {studioData} from './studio-data.js';

export function studioEnvironment(renderer){
  const bytes=Uint8Array.from(atob(studioData),c=>c.charCodeAt(0));
  const parsed=new HDRLoader().parse(bytes.buffer);
  const hdr=new T.DataTexture(parsed.data,parsed.width,parsed.height,T.RGBAFormat,parsed.type);
  hdr.mapping=T.EquirectangularReflectionMapping;hdr.needsUpdate=true;
  const pmrem=new T.PMREMGenerator(renderer),target=pmrem.fromEquirectangular(hdr);
  hdr.dispose();pmrem.dispose();
  return target;   // .texture for scene.environment; dispose() when done
}
