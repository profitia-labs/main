// The Profitia token's face: platinum with the crystal P engraved as fine neon-lit linework, its silhouette and
// every facet edge traced from the real logo artwork (scripts/facets.json), plus the wordmark and a ring.
import * as T from './assets/vendor/three.module.js';
import {wordmarkImage,drawWhenReady} from './brand-art.js';
import {NEON_HALO as NEON,NEON_CORE} from './brand-neon.js';

// Facet vertices of the crystal P, in units of its height (1000), centred on the artwork.
const V={A:[-401,-480],B:[167,-488],C:[389,-257],D:[255,50],E:[-70,163],F:[-211,484],Lb:[-327,163],G:[-219,-307],V1:[-43,-375],H:[76,-312],I:[189,-245],J:[209,-75],K:[-18,34],L:[-211,200],M:[-138,295],h1:[-141,-253],h2:[37,-255],h3:[129,-202],h4:[135,-120],h5:[65,-60],h6:[-127,-60],n1:[1,-60]};
const OUTLINE=['A','B','C','D','E','F','Lb'],HOLE=['h1','h2','h3','h4','h5','h6'];
const FACETS='A-G G-V1 V1-B G-H V1-H B-H B-I H-I I-C I-J J-C J-D J-K K-D K-h6 K-E G-L L-F A-L h6-M L-M M-E G-h1 H-h2 I-h3 J-h4 J-h5 K-n1';

const SIZE=2048,GROOVE=46,FIELD=236;

function drawP(ctx,cx,cy,h){
  const p=k=>[cx+V[k][0]*h/1000,cy+V[k][1]*h/1000];
  const ring=keys=>{ctx.beginPath();keys.forEach((k,i)=>ctx[i?'lineTo':'moveTo'](...p(k)));ctx.closePath();ctx.stroke();};
  ctx.lineJoin='miter';ctx.lineCap='round';
  ctx.lineWidth=11;ring(OUTLINE);ring(HOLE);
  ctx.lineWidth=5.5;ctx.beginPath();
  for(const e of FACETS.split(' ')){const [a,b]=e.split('-');ctx.moveTo(...p(a));ctx.lineTo(...p(b));}
  ctx.stroke();
}


function cuts(colour){
  const c=document.createElement('canvas');c.width=c.height=SIZE;const g=c.getContext('2d'),m=SIZE/2;
  g.strokeStyle=g.fillStyle=colour;
  g.lineWidth=6;g.beginPath();g.arc(m,m,930,0,Math.PI*2);g.stroke();
  g.lineWidth=3;g.beginPath();g.arc(m,m,900,0,Math.PI*2);g.stroke();
  drawP(g,m+18,m+40,1060);
  g.textAlign='center';g.font='700 46px Arial';g.fillText('N A T I V E   T O K E N',m,1770);
  return c;
}
function tinted(image,colour){
  const h=78,w=Math.ceil(h*image.naturalWidth/image.naturalHeight),c=document.createElement('canvas');c.width=w;c.height=h;
  const x=c.getContext('2d');x.drawImage(image,0,0,w,h);x.globalCompositeOperation='source-in';x.fillStyle=colour;x.fillRect(0,0,w,h);return c;
}

/** Two canvas textures: the platinum face with its grooves (colour and bump), and the neon light in the grooves (emissive). */
export function engravingTexture(){
  const m=SIZE/2,ink=`rgb(${GROOVE},${GROOVE},${GROOVE})`;
  const face=document.createElement('canvas');face.width=face.height=SIZE;const f=face.getContext('2d');
  f.fillStyle=`rgb(${FIELD},${FIELD},${FIELD})`;f.fillRect(0,0,SIZE,SIZE);
  for(let r=8;r<m;r+=3){const v=FIELD+Math.round((Math.random()-.5)*10);f.strokeStyle=`rgb(${v},${v},${v})`;f.lineWidth=1.6;f.beginPath();f.arc(m,m,r,0,Math.PI*2);f.stroke();}
  f.filter='blur(1.2px)';f.drawImage(cuts(ink),0,0);f.filter='none';
  // The light: a soft halo in brand blue under a bright core, black everywhere else.
  const light=document.createElement('canvas');light.width=light.height=SIZE;const l=light.getContext('2d');
  l.fillStyle='#000';l.fillRect(0,0,SIZE,SIZE);
  const halo=cuts(NEON),core=cuts(NEON_CORE);
  l.filter='blur(14px)';l.drawImage(halo,0,0);l.filter='blur(6px)';l.drawImage(halo,0,0);l.drawImage(halo,0,0);l.filter='blur(.8px)';l.drawImage(core,0,0);l.filter='none';
  const engraving=new T.CanvasTexture(face),glow=new T.CanvasTexture(light);
  for(const t of [engraving,glow]){t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;}
  const word=wordmarkImage();
  drawWhenReady(word,i=>{f.filter='blur(1px)';f.drawImage(tinted(i,ink),m-tinted(i,ink).width/2,300);f.filter='none';},engraving);
  drawWhenReady(word,i=>{const h=tinted(i,NEON),c=tinted(i,NEON_CORE);l.filter='blur(10px)';l.drawImage(h,m-h.width/2,300);l.drawImage(h,m-h.width/2,300);l.filter='blur(.8px)';l.drawImage(c,m-c.width/2,300);l.filter='none';},glow);
  return {engraving,glow};
}
