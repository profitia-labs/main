// The hero: the Profitia crystal P as a real 3D solid in the scene's perspective space.
// A cut gem: the outline and the hole are knife edges, facets slope from them to the ridges on both sides.
// Every front facet is coloured with the logo's own colour for that facet (sampled by scripts/crystal-mesh.py),
// lit as a physical surface, so the shading belongs to the geometry and nothing is painted on. The back is
// transmissive glass. A neon outline traces the silhouette and the facet edges. While the crystal moves the outline
// splits into echoes that drift sideways, lag behind the turn and overlap, as if the crystal were shifting between
// dimensions; when it stops they slide back and merge into one clean outline.
import * as T from './assets/vendor/three.module.js';
import {FRONT,TRIS,COLOURS,GLINTS} from './crystal-geometry.js';
import {studioEnvironment} from './studio-env.js';
import {NEON_LINE} from './brand-neon.js';

const HEIGHT=4.6;                          // world units for the artwork's height
const S=HEIGHT/1000;
const BACK=.9;                             // the back facets sit a little shallower than the front
// Echoes: [sideways spread, turn lag in frames, vertical drift, colour]. Two lean warmer/cooler for a slight spectral split.
const ECHOES=[[1,2,.15,0x3a74ff],[-.55,4,-.25,0x6a5cff],[1.9,6,.35,0x3fb6ff],[-1.2,8,-.1,0x3a74ff],[2.8,11,.2,0x5a6cff]];

const v=(x,y,z)=>new T.Vector3(x*S,y*S,z*S);

function solid(){
  // Every triangle gets its own vertices, so each facet is flat-shaded with its own normal and colour.
  const pos=[],col=[],groups=[[],[]];                     // front, back
  function tri(g,pts,facing,c){
    let [a,b,cc]=pts;
    const n=new T.Vector3().subVectors(b,a).cross(new T.Vector3().subVectors(cc,a));
    if(n.z*facing<0)[b,cc]=[cc,b];
    for(const p of [a,b,cc]){groups[g].push(pos.length/3);pos.push(p.x,p.y,p.z);col.push(c.r,c.g,c.b);}
  }
  TRIS.forEach((t,i)=>{
    const c=new T.Color(COLOURS[i]),[a,b,d]=t.map(n=>FRONT[n]);
    tri(0,[v(...a),v(...b),v(...d)],1,c);
    tri(1,[a,b,d].map(p=>v(p[0],p[1],-p[2]*BACK)),-1,c);
  });
  const g=new T.BufferGeometry(),order=groups.flat();
  const take=(src,n)=>order.flatMap(k=>src.slice(k*n,k*n+n));
  g.setAttribute('position',new T.Float32BufferAttribute(take(pos,3),3));
  g.setAttribute('color',new T.Float32BufferAttribute(take(col,3),3));
  let start=0;groups.forEach((list,m)=>{g.addGroup(start,list.length,m);start+=list.length;});
  g.computeVertexNormals();
  return g;
}

const FACET_EDGES=TRIS.flatMap(t=>t.map((a,i)=>[a,t[(i+1)%3]]));

/** Thin tubes along the given edges (pairs of FRONT indices), merged into one geometry. */
function edgeTubes(edges,radius){
  const seen=new Set(),pos=[],idx=[],up=new T.Vector3(0,1,0);
  for(const [a,b] of edges){
    const k=Math.min(a,b)+'-'+Math.max(a,b);
    if(seen.has(k))continue;seen.add(k);
    const p=v(...FRONT[a]),q=v(...FRONT[b]),len=p.distanceTo(q);
    const cyl=new T.CylinderGeometry(radius,radius,len,6,1,true);
    cyl.applyQuaternion(new T.Quaternion().setFromUnitVectors(up,new T.Vector3().subVectors(q,p).normalize()));
    cyl.translate((p.x+q.x)/2,(p.y+q.y)/2,(p.z+q.z)/2);
    const base=pos.length/3;pos.push(...cyl.attributes.position.array);idx.push(...Array.from(cyl.index.array,n=>n+base));
    cyl.dispose();
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);return g;
}

function neon(opacity){
  return new T.MeshBasicMaterial({color:NEON_LINE,transparent:true,opacity,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false});
}

function starTexture(){
  const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');
  const r=x.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'#fff');r.addColorStop(.12,'#cfe0ffaa');r.addColorStop(1,'#0000');
  x.fillStyle=r;x.fillRect(0,0,128,128);x.fillStyle='#e8f0ff';
  for(const [w,h] of [[128,3],[3,128]]){const g=x.createLinearGradient(64-w/2,64-h/2,64+w/2,64+h/2);g.addColorStop(0,'#0000');g.addColorStop(.5,'#fff');g.addColorStop(1,'#0000');x.fillStyle=g;x.fillRect(64-w/2,64-h/2,w,h);}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;
}

/** Builds the hero crystal. Returns its group and update(time, tiltX, tiltY, dt). */
export function crystalHero(renderer,scene){
  const env=studioEnvironment(renderer);scene.environment=env.texture;scene.environmentIntensity=.9;
  // Facets: the logo colour glows from within (emissive x vertex colour, untonemapped so the blues stay pure);
  // a dim diffuse term and the clearcoat let the lights and studio reflections model each facet.
  const face=new T.MeshPhysicalMaterial({vertexColors:true,color:0x1c1c1c,emissive:0xffffff,emissiveIntensity:.95,toneMapped:false,
    roughness:.18,metalness:0,clearcoat:.22,clearcoatRoughness:.06,ior:1.6,specularIntensity:.28,specularColor:new T.Color(0x8aa4ff),envMapIntensity:.12,flatShading:true});
  face.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('vec3 totalEmissiveRadiance = emissive;','vec3 totalEmissiveRadiance = emissive * vColor;');};
  const glass=new T.MeshPhysicalMaterial({color:0x1626c0,transmission:.35,thickness:.8,ior:1.6,roughness:.1,metalness:0,
    attenuationColor:new T.Color(0x0c1fb0),attenuationDistance:.4,specularColor:new T.Color(0x3d5cff),clearcoat:.5,clearcoatRoughness:.06,envMapIntensity:.22,flatShading:true});
  const group=new T.Group(),body=new T.Group();group.add(body);
  body.add(new T.Mesh(solid(),[face,glass]));
  // Neon outline on the gem: a fine core and a soft halo along every facet edge. Subtle at rest, brighter in motion.
  const tubes=(edges,ca,ha)=>{const o=new T.Group();o.add(new T.Mesh(edgeTubes(edges,.007),neon(ca)),new T.Mesh(edgeTubes(edges,.024),neon(ha)));o.children.forEach(m=>m.renderOrder=2);return o;};
  const lines=tubes(FACET_EDGES,.3,.1);body.add(lines);
  // Echoes of the whole outline live in world space, so they follow every movement: pointer, idle sway and scroll.
  const echoes=ECHOES.map(([spread,lag,drift,colour])=>{const o=tubes(FACET_EDGES,0,0);o.children.forEach(m=>{m.material.color.setHex(colour);m.material.depthTest=false;});   // seen through the gem, like light from another layer
    o.matrixAutoUpdate=false;o.visible=false;o.userData={spread,lag,drift};scene.add(o);return o;});
  // Small star glints on ridge corners: subtle, strongest while the crystal turns.
  const star=new T.SpriteMaterial({map:starTexture(),blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:0,color:0xbcd2ff});
  const glints=GLINTS.map((n,i)=>{const p=FRONT[n],s=new T.Sprite(star.clone());s.position.set(p[0]*S,p[1]*S,p[2]*S+.02);s.scale.setScalar(.5);s.userData.phase=i*1.7;body.add(s);return s;});
  const key=new T.DirectionalLight(0xdfe8ff,1.6);key.position.set(4,6,7);const rim=new T.PointLight(0x6f8cff,6,14);rim.position.set(-4,-1,3);
  scene.add(key,rim);
  const q=new T.Quaternion(),pq=new T.Quaternion(),tv=new T.Vector3(),ts=new T.Vector3(),shift=new T.Matrix4(),e1=new T.Euler(),e0=new T.Euler(),history=[];
  const MAXLAG=Math.max(...ECHOES.map(e=>e[1]));
  let shine=0,swing=0,lastCall=0;
  function update(time,x,y,dt){
    const now=performance.now(),real=(now-lastCall)/1000;if(real>.25)history.length=0;lastCall=now;   // off screen for a while: no stale trail
    body.rotation.y=-.42+x*1.15+Math.sin(time*.4)*.12;
    body.rotation.x=.1+y*.6+Math.sin(time*.3)*.05;
    body.position.y=Math.sin(time*.8)*.08;
    group.updateWorldMatrix(true,true);
    // How fast, and which way, the crystal is turning (world space), smoothed. The idle sway stays below the threshold.
    const last=history[history.length-1];
    body.matrixWorld.decompose(tv,q,ts);   // decompose: the hero is scaled down on mobile
    let turn=0,dir=0;
    if(last&&real>0){last.decompose(tv,pq,ts);turn=q.angleTo(pq)/real;   // real elapsed time: slow frames don't read as fast turns
dir=Math.sign(e1.setFromQuaternion(q).y-e0.setFromQuaternion(pq).y);}
    history.push(body.matrixWorld.clone());if(history.length>MAXLAG+1)history.shift();
    // Rises quickly with motion, settles over about half a second when it stops.
    const target=Math.min(1,Math.max(0,turn-.15)*1.3);
    shine+=(target-shine)*Math.min(1,dt*(target>shine?7:3.2));
    if(dir)swing+=(dir-swing)*Math.min(1,dt*6);
    lines.children.forEach((m,k)=>m.material.opacity=(k?.1:.3)+shine*(k?.3:.55));
    echoes.forEach((o,i)=>{
      const {spread,lag,drift}=o.userData,fade=shine*(1-i/(ECHOES.length+.5));
      o.visible=fade>.02;if(!o.visible)return;
      const past=history[Math.max(0,history.length-1-lag)];
      // Pushed sideways against the turn (some echoes cross to the other side), with a slow vertical drift and shimmer.
      const dx=-swing*spread*.34*shine+Math.sin(time*5.3+i*2.1)*.05*shine, dy=drift*.22*shine*Math.sin(time*1.7+i);
      o.matrix.copy(shift.makeTranslation(dx,dy,-.05*(i+1)*shine)).multiply(past);
      o.children[0].material.opacity=.62*fade;o.children[1].material.opacity=.2*fade;
    });
    for(const s of glints){const facing=Math.pow(.5+.5*Math.sin(time*1.3+s.userData.phase+body.rotation.y*4),8);s.material.opacity=facing*(.18+shine*.5);}
  }
  return {group,update};
}
