// Mesin 3D: memuat aset, membangun kota, landmark, peta, kontrol dan kamera.
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import * as SK from 'three/addons/utils/SkeletonUtils.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {AUS,PLACES} from './data.js';
export {T};
export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
export const pick=a=>a[Math.random()*a.length|0];
let seed=1;const sr=()=>{seed=(seed*16807)%2147483647;return (seed&0xfffff)/0xfffff};

export const canvas=document.getElementById('gl');
export const R=new T.WebGLRenderer({canvas,antialias:true});
R.setPixelRatio(Math.min(devicePixelRatio,1.75));R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
export const still=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- aset ---------- */
const props={},mats={},chars={};export let clips=[];
export async function load(onp){
 const L=new GLTFLoader(),TL=new T.TextureLoader();let got=0;const total=4623283;
 const bin=async f=>{const r=await fetch(f);if(!r.ok)throw Error(f+' '+r.status);const rd=r.body.getReader(),c=[];for(;;){const{done,value}=await rd.read();if(done)break;c.push(value);got+=value.length;onp(Math.min(.97,got/total))}return new Blob(c).arrayBuffer()};
 const tex=async n=>{const t=await TL.loadAsync(n+'.png');t.flipY=false;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t};
 // glTF JSON dengan buffer base64 dirakit kembali menjadi GLB di memori
 const parse=async f=>{const j=JSON.parse(await (new Response(await bin(f))).text()),s=atob(j.buffers[0].uri.split(',')[1]),bl=s.length+3&~3;delete j.buffers[0].uri;let h=new TextEncoder().encode(JSON.stringify(j));const jl=h.length+3&~3,u=new Uint8Array(28+jl+bl),d=new DataView(u.buffer);[0x46546c67,2,u.length,jl,0x4e4f534a].forEach((v,i)=>d.setUint32(i*4,v,true));u.fill(32,20,20+jl);u.set(h,20);d.setUint32(20+jl,bl,true);d.setUint32(24+jl,0x4e4942,true);for(let i=0;i<s.length;i++)u[28+jl+i]=s.charCodeAt(i);return L.parseAsync(u.buffer,'')};
 const kits=['city','rest','furn','kcity','krace','kplat'],ppl=['rogue','barbarian','mage','knight','rogue_hooded'];
 await Promise.all([...kits.map(async k=>mats[k]=new T.MeshLambertMaterial({map:await tex(k)})),
  parse('props.gltf.json').then(g=>{for(const c of[...g.scene.children]){props[c.name]=c;c.traverse(o=>{if(o.isMesh)o.userData.k=o.material.name})}}),
  ...ppl.map(async n=>{const[g,t]=await Promise.all([parse(n+'.gltf.json'),tex(n=='rogue_hooded'?'rogue':n)]);const m=new T.MeshLambertMaterial({map:t});
   g.scene.traverse(o=>{if(o.isMesh){o.material=m;o.castShadow=true;o.frustumCulled=false;if(/Hat|Cape|Helmet/.test(o.name))o.visible=false}});chars[n]=g.scene;if(g.animations.length)clips=g.animations})]);
 for(const k in props)props[k].traverse(o=>{if(o.isMesh){o.material=mats[o.userData.k];o.castShadow=o.receiveShadow=true}});
 onp(1)}
export function P(name,s=1,x=0,y=0,z=0,ry=0){const o=props[name].clone();const g=new T.Group();g.add(o);g.scale.setScalar(s);g.position.set(x,y,z);g.rotation.y=ry;g.name=name;return g}

/* ---------- bentuk prosedural ---------- */
const mc={};export const M=(c,o={})=>{const k=c+JSON.stringify(o);return mc[k]??=new T.MeshLambertMaterial({color:c,...o})};
const geo={box:new T.BoxGeometry(1,1,1),sph:new T.IcosahedronGeometry(.5,2),ico:new T.IcosahedronGeometry(.5,1),cyl:new T.CylinderGeometry(.5,.5,1,14),cone:new T.ConeGeometry(.5,1,10),taper:new T.CylinderGeometry(.32,.5,1,8)};
export function S(type,c,w,h,d,x=0,y=0,z=0,rx=0,ry=0,rz=0){const m=new T.Mesh(geo[type],typeof c=='string'?M(c):c);m.scale.set(w,h,d);m.position.set(x,y,z);m.rotation.set(rx,ry,rz);m.castShadow=m.receiveShadow=true;return m}
export const grp=(...a)=>{const g=new T.Group();a.forEach(x=>g.add(x));return g};
export function beam(c,a,b,w){const m=S('box',c,w,a.distanceTo(b),w);m.position.copy(a).lerp(b,.5);m.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize());return m}

export const gum=(h=7)=>{const g=grp(S('taper','#d9cdb8',.7,h*.7,.7,0,h*.35,0,0,0,.06),beam('#d9cdb8',V(0,h*.45,0),V(1.5,h*.8,.3),.25));for(const[x,y,z,s]of[[0,.95,0,3.4],[1.7,.85,.4,2.6],[-1.3,.8,-.5,2.5]])g.add(S('ico','#7f9a5b',s,s*.62,s,x,h*y,z,0,sr()*3));return g};
export const palm=(h=8)=>{const g=new T.Group();let p=V();for(let i=0;i<5;i++){const n=V(i*i*.07,h*(i+1)/5,0);g.add(beam('#a98659',p,n,.5-i*.05));p=n}for(let i=0;i<8;i++){const a=i/8*Math.PI*2,l=new T.Group();l.add(S('box','#4f9a45',2.4,.1,.7,1.1,-.1,0,0,0,-.2),S('box','#5fae4e',1.6,.1,.5,2.7,-.85,0,0,0,-.7));l.position.copy(p);l.rotation.y=a;g.add(l)}g.add(S('sph','#7a4f26',.5,.5,.5,p.x+.4,p.y-.3,.2));return g};
export const spinifex=()=>grp(S('ico','#c9b45c',1.1,.8,1.1,0,.3,0),S('ico','#b6a650',.8,.7,.8,.5,.25,.3));
export const vineRow=(n=5,fruit='#6d3a8c')=>{const g=new T.Group();for(let i=0;i<n;i++){const x=i*2.2;g.add(S('box','#8a6a45',.18,1.9,.18,x,.95,0),S('ico','#5f9440',2.3,1.3,1.1,x,1.7,0,0,i),S('ico','#6fa64b',1.5,.9,.9,x+1,1.5,.1,0,i*2));g.add(S('sph',fruit,.35,.5,.35,x+.4,1.05,.5),S('sph',fruit,.35,.5,.35,x-.5,1.1,.5))}return g};
export const orchard=(fruit='#d8352b')=>{const g=grp(S('taper','#85603f',.5,1.6,.5,0,.8,0),S('ico','#4f9140',3,2.5,3,0,2.6,0),S('ico','#62a64b',2,1.7,2,.7,3.2,.5));for(let i=0;i<7;i++){const a=i*2.4;g.add(S('sph',fruit,.36,.36,.36,Math.cos(a)*1.35,2.1+(i%3)*.5,Math.sin(a)*1.35))}return g};
export const grape=(s=1,c='#7a3fa0')=>{const g=new T.Group();[[0,0,0],[.3,.35,0],[-.3,.35,0],[0,.35,.3],[0,.35,-.25],[.33,.72,.2],[-.33,.72,.2],[.2,.72,-.3],[-.2,.72,-.3],[0,.75,.45]].forEach(p=>g.add(S('sph',c,.5,.5,.5,...p)));g.add(S('taper','#6b4c2b',.1,.4,.1,0,1.15,0),S('box','#6fa64b',.55,.06,.4,.25,1.1,0,0,0,.3));g.scale.setScalar(s);return g};
export const fruitBall=(c,s=1)=>{const g=grp(S('sph',c,.9,.85,.9,0,.42,0),S('taper','#6b4c2b',.08,.25,.08,0,.92,0),S('box','#5c9a3f',.34,.04,.18,.18,.95,0,0,0,.4));g.scale.setScalar(s);return g};
export const pearl=(s=1)=>{const g=grp(S('sph','#8c8174',1.1,.3,.9,0,.15,0),S('sph','#b9ab9a',1.1,.3,.9,0,.6,-.4,-.9),S('sph','#fdf7f0',.42,.42,.42,0,.42,.05));g.scale.setScalar(s);return g};
export const cup=()=>grp(S('cyl','#ffffff',.9,.8,.9,0,.4,0),S('cyl','#8a5a33',.78,.04,.78,0,.81,0),S('cyl','#fff3df',.4,.05,.4,0,.82,0),S('cyl','#e8e2da',1.4,.1,1.4,0,.02,0));
export const linen=()=>grp(S('box','#ffffff',1,.35,.8,0,.18,0),S('box','#bfe3f2',.95,.25,.75,0,.48,0),S('box','#ffffff',.9,.2,.7,0,.7,0));
export function forklift(){const car=grp(S('box','#5b6168',1.5,.9,.14,0,.75,1.12),S('box','#8d949b',.2,.1,1.6,.45,.35,1.9),S('box','#8d949b',.2,.1,1.6,-.45,.35,1.9));const g=grp(car,S('box','#f5b31b',1.7,1,2.2,0,.95,-.2),S('box','#33373b',1.5,.5,.7,0,1.5,-1),S('box','#33373b',.12,2.1,.12,.7,2.2,.5),S('box','#33373b',.12,2.1,.12,-.7,2.2,.5),S('box','#33373b',.12,1.5,.12,.7,2.1,-.9),S('box','#33373b',.12,1.5,.12,-.7,2.1,-.9),S('box','#f5b31b',1.6,.12,1.7,0,3.2,-.2),S('box','#5b6168',.14,3,.14,.5,1.6,1.1),S('box','#5b6168',.14,3,.14,-.5,1.6,1.1));g.userData.fork=car;for(const x of[-.85,.85])for(const z of[-1,.7])g.add(S('cyl','#222',.7,.3,.7,x,.35,z,0,0,Math.PI/2));return g}
export function roo(){const c='#a9744a',b='#d8b48c',g=new T.Group();g.add(S('sph',c,1,1.3,1.2,0,1.25,-.1,.5),S('sph',b,.75,1,.8,0,1.2,.18,.5),S('sph',c,.62,.9,.6,0,2,.35,.4),S('sph',c,.5,.5,.72,0,2.65,.6),S('sph',b,.3,.26,.4,0,2.55,.95),S('sph','#2a1b12',.14,.1,.1,0,2.62,1.14),S('cone',c,.2,.62,.14,.16,3.05,.45,-.1,0,-.2),S('cone',c,.2,.62,.14,-.16,3.05,.45,-.1,0,.2),beam(c,V(0,.95,-.5),V(0,.25,-1.4),.3),beam(c,V(0,.25,-1.4),V(0,.15,-2.2),.2));
 for(const s of[-1,1])g.add(S('sph','#1c120c',.09,.11,.09,s*.2,2.75,.82),S('sph',c,.42,.85,.7,s*.42,.75,.05),S('box',c,.2,.14,.95,s*.42,.08,.4),beam(c,V(s*.3,1.9,.5),V(s*.22,1.45,.9),.12));return g}
export function camel(){const c='#c9955a',g=grp(S('sph',c,1.6,1.5,3.1,0,2.5,0),S('sph',c,1.1,1.3,1.3,0,3.4,0),beam(c,V(0,2.5,1.3),V(0,3.3,2.2),.6),beam(c,V(0,3.2,2.1),V(0,4.2,2.4),.5),S('sph',c,.6,.6,1.1,0,4.3,2.75),S('box','#b63a3a',1.3,.14,1.3,0,3.5,0));for(const x of[-.5,.5])for(const z of[-1.1,1.1])g.add(S('taper',c,.4,2,.4,x,1,z));return g}
export function ibis(){const g=grp(S('sph','#f4f1ea',.6,.5,1,0,.85,0),beam('#222',V(0,1,.4),V(0,1.5,.65),.12),S('sph','#222',.26,.26,.3,0,1.6,.7),beam('#222',V(0,1.58,.8),V(0,1.2,1.4),.07),S('box','#222',.4,.1,.3,0,.9,-.5),S('box','#444',.06,.7,.06,.12,.35,0),S('box','#444',.06,.7,.06,-.12,.35,0));return g}
export function snake(){const g=new T.Group();for(let i=0;i<9;i++)g.add(S('sph',i%2?'#5d4a2a':'#84692f',.42-i*.028,.34-i*.02,.5,0,.18,-i*.36));g.add(S('box','#c33',.05,.03,.3,0,.16,.35));return g}

const winTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,64,64);for(let i=0;i<4;i++)for(let j=0;j<4;j++){x.fillStyle=(i*7+j*3)%5?'#7fa6bd':'#ffe9a8';x.fillRect(i*16+3,j*16+3,10,10)}const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;return t})();
function tower(w,h,d,c,x,z){const g=new T.BoxGeometry(w,h,d),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*w/5,u.getY(i)*h/7);const m=new T.Mesh(g,M(c,{map:winTex}));m.position.set(x,h/2-1,z);return m}

/* ---------- papan nama ---------- */
export function sign(text,{bg='#00573f',fg='#fff',w=7,border='#fff'}={}){const c=document.createElement('canvas');c.width=768;c.height=176;const x=c.getContext('2d');x.fillStyle=bg;x.beginPath();x.roundRect(4,4,760,168,34);x.fill();x.lineWidth=9;x.strokeStyle=border;x.beginPath();x.roundRect(16,16,736,144,24);x.stroke();x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';let s=92;do{x.font=`800 ${s}px Overpass, Arial, sans-serif`;s-=4}while(x.measureText(text).width>690);x.fillText(text,384,94);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;const m=new T.Sprite(new T.SpriteMaterial({map:t,fog:false}));m.scale.set(w,w*176/768,1);return m}

/* ---------- gabung mesh statis supaya ringan di HP ---------- */
export function bake(root){root.updateMatrixWorld(true);const by=new Map(),inv=root.matrixWorld.clone().invert();root.traverse(o=>{if(!o.isMesh||o.isSkinnedMesh)return;const s=o.geometry.index?o.geometry.toNonIndexed():o.geometry,g=new T.BufferGeometry(),mx=inv.clone().multiply(o.matrixWorld);for(const[k,n]of[['position',3],['normal',3],['uv',2]]){const a=s.attributes[k],f=new Float32Array(s.attributes.position.count*n);if(a)for(let i=0;i<a.count;i++){f[i*n]=a.getX(i);f[i*n+1]=a.getY(i);if(n>2)f[i*n+2]=a.getZ(i)}g.setAttribute(k,new T.BufferAttribute(f,n))}g.applyMatrix4(mx);const k=o.material.uuid+o.castShadow;(by.get(k)??by.set(k,{m:o.material,c:o.castShadow,g:[]}).get(k)).g.push(g)});const out=new T.Group();for(const{m,c,g}of by.values()){const x=new T.Mesh(mergeGeometries(g),m);x.castShadow=c;x.receiveShadow=true;out.add(x);g.forEach(q=>q.dispose())}out.position.copy(root.position);out.rotation.copy(root.rotation);out.scale.copy(root.scale);return out}

/* ---------- karakter ---------- */
// varian: geser warna kain pada tekstur supaya karakter yang sama terlihat sebagai orang berbeda
const vm={},CL={rogue:[110,190],rogue_hooded:[110,190],mage:[225,300],barbarian:[190,235],knight:null};
function variant(kind,hue,sat=.55){const k=kind+hue+sat;if(vm[k])return vm[k];let im;chars[kind].traverse(o=>{if(o.isMesh)im=o.material.map.image});const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,512,512);const d=x.getImageData(0,0,512,512),p=d.data,q=new T.Color(),h={},R_=CL[kind];for(let i=0;i<p.length;i+=4){q.setRGB(p[i]/255,p[i+1]/255,p[i+2]/255);q.getHSL(h);const H=h.h*360;if(R_?H>R_[0]&&H<R_[1]&&h.s>.12:h.s<.16&&h.l>.16&&h.l<.8){q.setHSL(hue/360,sat,Math.min(.8,h.l*1.12));p[i]=q.r*255;p[i+1]=q.g*255;p[i+2]=q.b*255}}x.putImageData(d,0,0);const t=new T.CanvasTexture(c);t.flipY=false;t.colorSpace=T.SRGBColorSpace;return vm[k]=new T.MeshLambertMaterial({map:t})}
export class Actor{constructor(kind,scale=.8,hue=null,sat){this.o=SK.clone(chars[kind]);if(hue!=null){const m=variant(kind,hue,sat);this.o.traverse(n=>{if(n.isMesh)n.material=m})}this.o.scale.setScalar(scale);this.mix=new T.AnimationMixer(this.o);this.acts={};this.head=null;this.o.traverse(n=>{if(n.name=='head')this.head=n;if(n.name=='chest')this.chest=n;if(n.name=='handslotr'||n.name=='handslot.r')this.hand=n});this.play('Idle')}
 play(n,once,fade=.18){if(this.cur==n)return;const c=clips.find(a=>a.name==n);const a=this.acts[n]??=this.mix.clipAction(c);a.reset();a.setLoop(once?T.LoopOnce:T.LoopRepeat);a.clampWhenFinished=!!once;this.acts[this.cur]?.fadeOut(fade);a.fadeIn(fade).play();this.cur=n}
 wear(k){if(this.gear)this.gear.forEach(g=>g.removeFromParent());this.gear=[];const add=(b,m)=>{if(b){b.add(m);this.gear.push(m)}};
  if(k=='hard')add(this.head,grp(S('sph','#ffd23c',1.28,1.0,1.28,0,.82,0),S('cyl','#ffd23c',1.5,.07,1.6,0,.72,.06)));
  if(k=='sun')add(this.head,grp(S('cyl','#d8b779',2.1,.07,2.1,0,.78,0),S('cyl','#d8b779',1.2,.5,1.2,0,1,0),S('cyl','#7a4b24',1.23,.12,1.23,0,.84,0)));
  if(k=='chef')add(this.head,grp(S('cyl','#fff',1.15,.45,1.15,0,1,0),S('sph','#fff',1.5,.7,1.5,0,1.35,0)));
  if(k=='cap')add(this.head,grp(S('sph','#c43c2c',1.2,.75,1.2,0,.86,0),S('box','#a52f21',.8,.07,.6,0,.78,.72)));
  if(k=='beanie')add(this.head,grp(S('sph','#2f4a7d',1.24,.95,1.24,0,.82,0),S('cyl','#eef1f6',1.26,.18,1.26,0,.62,0)));
  if(k=='apron')add(this.chest,grp(S('box','#2b2622',.78,.95,.1,0,-.18,.42),S('box','#f3efe6',.34,.2,.04,0,.1,.49)));
  if(k=='pack')add(this.chest,grp(S('box','#d9822b',.8,.95,.45,0,.15,-.55),S('cyl','#37526e',.3,.95,.3,0,.75,-.55,0,0,Math.PI/2)));
  if(k=='tie')add(this.chest,S('box','#b3282d',.14,.5,.05,0,-.02,.45));
  if(k=='hard'||k=='vis'){add(this.chest,grp(S('cyl','#ff7a1a',1.02,.6,.82,0,.1,0),S('cyl','#eaff5a',1.05,.12,.85,0,.1,0)))}}
 // lepas dari scene sekaligus bebaskan tekstur tulang di GPU
 remove(){this.o.removeFromParent();this.mix.stopAllAction();freeBones(this.o)}
 update(dt){this.mix.update(dt)}}
export const freeBones=o=>o.traverse(n=>{if(n.isSkinnedMesh)n.skeleton.dispose()});

/* ---------- input ---------- */
export const inp={x:0,y:0,keys:{},jx:0,jy:0,yaw:0,pitch:.62,hit:null,zoom:1};
addEventListener('keydown',e=>{if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;const k=e.key.toLowerCase();inp.keys[k]=1;if(/^arrow| $/.test(k)&&e.target.tagName!='BUTTON')e.preventDefault();if(!e.repeat)inp.hit?.(k)});
addEventListener('keyup',e=>inp.keys[e.key.toLowerCase()]=0);addEventListener('blur',()=>inp.keys={});
let drag=null;canvas.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,id:e.pointerId}});
addEventListener('pointermove',e=>{if(drag&&drag.id==e.pointerId){inp.yaw-=(e.clientX-drag.x)*.006;inp.dragAt=performance.now();inp.pitch=Math.min(1.25,Math.max(.28,inp.pitch+(e.clientY-drag.y)*.004));drag.x=e.clientX;drag.y=e.clientY}});
for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{if(drag?.id==e.pointerId)drag=null});
canvas.addEventListener('wheel',e=>{inp.zoom=Math.min(1.6,Math.max(.6,inp.zoom+e.deltaY*.0008));e.preventDefault()},{passive:false});
export function axis(){const k=inp.keys;let x=(k.d||k.arrowright?1:0)-(k.a||k.arrowleft?1:0)+inp.jx,y=(k.s||k.arrowdown?1:0)-(k.w||k.arrowup?1:0)+inp.jy;const l=Math.hypot(x,y);return l>1?[x/l,y/l]:[x,y]}

/* ---------- pencahayaan ---------- */
const SKIES=[{top:'#4aa3df',bot:'#d6efff',sun:'#fff4dc',si:2.3,hi:1.5,p:[30,45,28]},{top:'#6fb7e8',bot:'#ffe9c9',sun:'#ffe2b0',si:2.3,hi:1.35,p:[-38,30,24]},{top:'#5a6fc0',bot:'#ffb27a',sun:'#ffb066',si:2.2,hi:1.25,p:[42,20,14]}];
export function lights(scene,k=0,range=46,fog=[70,210]){const s=SKIES[k%3];const sky=new T.Mesh(new T.SphereGeometry(400,24,12),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{a:{value:new T.Color(s.top)},b:{value:new T.Color(s.bot)}},vertexShader:'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 a,b;varying float h;void main(){gl_FragColor=vec4(mix(b,a,smoothstep(0.,.55,h)),1.);\n#include <colorspace_fragment>\n}'}));sky.renderOrder=-1;scene.add(sky);scene.fog=new T.Fog(s.bot,...fog);
 const hemi=new T.HemisphereLight('#ffffff','#b79b7a',s.hi);scene.add(hemi);const l=new T.DirectionalLight(s.sun,s.si);l.castShadow=true;l.shadow.mapSize.set(2048,2048);const c=l.shadow.camera;c.left=c.bottom=-range;c.right=c.top=range;c.near=1;c.far=160;l.shadow.bias=-.0006;l.shadow.normalBias=.05;l.userData.off=V(...s.p);scene.add(l,l.target);l.position.copy(l.userData.off);return{sky,sun:l,night:0,time(h){const k=skyAt(h),u=sky.material.uniforms;u.a.value.copy(k.top);u.b.value.copy(k.bot);scene.fog.color.copy(k.bot);l.color.copy(k.sun);l.intensity=k.si;hemi.intensity=k.hi;hemi.color.set('#ffffff').lerp(NIGHT,k.n*.75);this.night=k.n;const a=(h-6)/12*Math.PI,d=h>5.5&&h<18.5;l.userData.off.set(d?Math.cos(a)*38:20,d?16+Math.sin(a)*32:38,24)},follow(p){l.target.position.copy(p);l.position.copy(p).add(l.userData.off);sky.position.copy(p)}}}

// kunci warna langit per jam: [jam, atas, bawah, matahari, kuat matahari, kuat langit, malam]
const NIGHT=new T.Color('#8ea6ea'),SK_=[[0,'#101d45','#31457d','#9db4ff',.75,1.05,1],[5,'#1a2a5c','#54629a','#9db4ff',.7,1.05,1],[6.5,'#6f9fd8','#ffc79a','#ffc489',1.7,1.25,.2],[9,'#4aa3df','#d6efff','#fff4dc',2.3,1.5,0],[16.3,'#4a9ddc','#dceffb','#fff0d0',2.3,1.45,0],[18.2,'#5a6fc0','#ffb27a','#ffab60',1.9,1.25,.3],[19.8,'#1d2c63','#6a6aa6','#a8b6ff',.8,1.05,.9],[24,'#101d45','#31457d','#9db4ff',.75,1.05,1]].map(a=>({h:a[0],top:new T.Color(a[1]),bot:new T.Color(a[2]),sun:new T.Color(a[3]),si:a[4],hi:a[5],n:a[6]}));
const sk_={top:new T.Color(),bot:new T.Color(),sun:new T.Color()};
export function skyAt(h){h=((h%24)+24)%24;let i=0;while(i<SK_.length-2&&SK_[i+1].h<=h)i++;const a=SK_[i],b=SK_[i+1],t=(h-a.h)/(b.h-a.h);for(const c of['top','bot','sun'])sk_[c].lerpColors(a[c],b[c],t);for(const c of['si','hi','n'])sk_[c]=a[c]+(b[c]-a[c])*t;return sk_}

/* ---------- tabrakan & kamera, dipakai bersama oleh kota dan interior ---------- */
// dorong lingkaran (p,rad) keluar dari kotak; hasil true bila menyentuh sesuatu
export function collide(p,rad,boxes){let hit=false;for(let n=0;n<2;n++)for(const q of boxes){const cx=Math.max(q.x-q.hw,Math.min(p.x,q.x+q.hw)),cz=Math.max(q.z-q.hd,Math.min(p.z,q.z+q.hd)),dx=p.x-cx,dz=p.z-cz,d2=dx*dx+dz*dz;if(d2>=rad*rad)continue;hit=true;if(d2>1e-6){const d=Math.sqrt(d2),k=(rad-d)/d;p.x+=dx*k;p.z+=dz*k}else{const ox=q.hw+rad-Math.abs(p.x-q.x),oz=q.hd+rad-Math.abs(p.z-q.z);if(ox<oz)p.x+=Math.sign(p.x-q.x||1)*ox;else p.z+=Math.sign(p.z-q.z||1)*oz}}return hit}
// jarak bebas dari a ke arah d sebelum terhalang kotak yang cukup tinggi
export function clearDist(a,d,max,boxes,pad=.45){let best=max;for(const q of boxes){if((q.h||0)<2.5)continue;let t0=0,t1=best;for(const[o,v,lo,hi]of[[a.x,d.x,q.x-q.hw-pad,q.x+q.hw+pad],[a.y,d.y,-1,q.h+pad],[a.z,d.z,q.z-q.hd-pad,q.z+q.hd+pad]]){if(Math.abs(v)<1e-6){if(o<lo||o>hi){t1=-1;break}continue}let x=(lo-o)/v,y=(hi-o)/v;if(x>y)[x,y]=[y,x];t0=Math.max(t0,x);t1=Math.min(t1,y);if(t0>t1)break}if(t0<=t1&&t0>0&&t0<best)best=t0}return best}

/* ---------- kota ---------- */
export const POI={bank:{n:'Bank & TFN',x:-36,z:-15},travel:{n:'Terminal',x:-36,z:15},train:{n:'Kursus',x:-15,z:-36},jobs:{n:'Info Loker',x:15,z:-36},work:{n:'Tempat Kerja',x:36,z:-15},cars:{n:'Mobil',x:36,z:15},home:{n:'Hostel',x:-10,z:24.2},social:{n:'Supermarket',x:10,z:24.2},cafe:{n:'Kafe & Pub',x:-10,z:-4.9},share:{n:'Share House',x:10,z:-4.9},photo:{n:'Spot Foto',x:0,z:-39}};
const sea='#2f9fc4';
function landmark(k,g,live){const z=-95;const a=(...m)=>m.forEach(x=>g.add(x));
 const water=()=>{const m=S('box',sea,420,.4,170,0,-.16,-142);m.castShadow=false;a(m)};
 if(k=='harbour'){water();const c='#5f6f78',N=16;for(const oz of[-3,3]){let p0,q0;for(let i=0;i<=N;i++){const t=i/N*2-1,x=t*44,top=V(x,9+25*(1-t*t),z+oz),low=V(x,5+21*(1-t*t)*(1-.0*t),z+oz);low.y=Math.min(top.y-2.5,low.y);if(i){a(beam(c,p0,top,.9),beam(c,q0,low,.7),beam(c,p0,low,.4))}a(beam(c,top,low,.4));if(i%2==0)a(beam(c,low,V(x,8,z+oz),.3));p0=top;q0=low}}a(S('box','#4d5a62',130,1.2,9,0,8,z));for(const x of[-46,46])for(const o of[-4.5,4.5])a(S('box','#d8b98c',5,24,4,x,10,z+o));for(const x of[-25,20]){const b=grp(S('box','#1f7a55',9,1.6,3.4,0,.8,0),S('box','#f6e7b5',7,1.4,2.8,0,2.2,0),S('cyl','#1f7a55',.9,2,.9,0,3.8,0));b.position.set(x,0,-66);live.push(t=>b.position.x=x+Math.sin(t*.15+x)*12);a(b)}}
 if(k=='city'){for(const[x,h,c]of[[-34,40,'#cfd8dc'],[-18,58,'#9fb6c4'],[18,66,'#8da4b8'],[36,46,'#d9cbb4'],[52,34,'#b7c8cf'],[-52,30,'#c9b8a4']])a(tower(11,h,11,c,x,z+rnd(-6,6)));a(beam('#eef2f4',V(-5,0,z+22),V(0,34,z+22),.8),beam('#eef2f4',V(5,0,z+22),V(0,34,z+22),.8));for(let i=1;i<6;i++)a(beam('#eef2f4',V(-5+i*.8,i*5.5,z+22),V(5-i*.8,i*5.5,z+22),.5));const tr=grp(S('box','#2f7d4f',3,2.4,13,0,2,0),S('box','#f4e6bb',3.05,1,12.4,0,2.6,0),S('box','#f4e6bb',2.6,.4,12,0,3.5,0));tr.position.set(2.6,0,0);live.push(t=>{tr.position.z=((t*5)%110)-55});a(tr);tr.userData.live=1}
 if(k=='wheel'){water();const w=new T.Group();for(let i=0;i<16;i++){const p=i/16*Math.PI*2,q=(i+1)/16*Math.PI*2,r=20;w.add(beam('#fff',V(Math.cos(p)*r,Math.sin(p)*r,0),V(Math.cos(q)*r,Math.sin(q)*r,0),.6),beam('#e9eef2',V(),V(Math.cos(p)*r,Math.sin(p)*r,0),.22),S('sph',['#ff6b57','#ffd23c','#3fb6d8','#7bc86c'][i%4],2.6,2.6,2.6,Math.cos(p)*r,Math.sin(p)*r,0))}w.position.set(0,24,-70);w.userData.live=1;live.push((t,dt)=>w.rotation.z+=dt*.12);a(w,beam('#dfe6ea',V(-9,0,-70),V(0,24,-71),1),beam('#dfe6ea',V(9,0,-70),V(0,24,-71),1));for(const[x,h]of[[-50,38],[-36,50],[40,56],[54,36]])a(tower(11,h,11,'#b9cbd6',x,-112))}
 if(k=='tower'){water();a(beam('#58b7b0',V(0,0,-66),V(0,40,-66),2.4),S('cone','#4aa39c',5,12,5,0,44,-66));for(const s of[-1,1])a(S('box','#b86a3a',.5,12,9,s*5,6,-66,0,0,s*.25));for(const[x,h,c]of[[-44,52,'#7f97ab'],[-28,40,'#c2ccd2'],[30,62,'#8fa8ba'],[46,44,'#cfc1ab']])a(tower(12,h,12,c,x,-115))}
 if(k=='hills'){for(const[x,w,h,c]of[[-60,90,24,'#8aa653'],[10,110,30,'#97b05c'],[75,80,22,'#80a04e']])a(S('sph',c,w,h*2,60,x,-4,z-20));for(let r=0;r<5;r++){const v=vineRow(12);v.position.set(-13,r*1.3,-58-r*6);a(v)}for(const x of[-40,-30,34])a(tower(9,26+x*.2,9,'#d5cdbd',x,-78))}
 if(k=='croc'){water();const c='#5f7f45',y=2;a(S('sph',c,7,5,20,0,y+1,-56),beam(c,V(0,3,-64),V(5,2,-74),3),beam(c,V(5,2,-74),V(13,1.5,-79),1.6),S('box',c,5,1.5,10,0,4.6,-45,-.35),S('box','#c8c78f',4.6,1.1,9,0,2.1,-45));for(const s of[-1,1]){a(S('sph','#ffd23c',1.4,1.4,1.4,s*1.6,6,-48.5),S('sph',c,2.4,2.2,4,s*4,1.2,-50),S('sph',c,2.4,2.2,4,s*4,1.2,-62));for(let i=0;i<6;i++)a(S('cone','#fff',.55,1,.55,s*2.1,3.2,-41-i*1.3,Math.PI))}for(let i=0;i<7;i++)a(S('cone','#4d6b37',1.6,1.8,1.6,0,4.5,-50-i*2))}
 if(k=='reef'){water();for(const x of[-18,14]){const b=grp(S('box','#fff',14,2,4.5,0,1,0),S('box','#2b7fb8',14.1,.6,4.6,0,1.2,0),S('box','#fff',8,2.2,3.6,-1,3,0),S('box','#234b66',8.1,.9,3.7,-1,3.2,0),beam('#ddd',V(-2,4,0),V(-2,9,0),.2));b.position.set(x,0,-64);b.userData.live=1;live.push(t=>{b.position.y=Math.sin(t+x)*.25;b.rotation.z=Math.sin(t*.8+x)*.02});a(b)}for(const x of[-90,-40,60,100])a(S('sph','#4d8f4a',60,30,30,x,-3,-170));for(let x=-40;x<=40;x+=10){const p=palm(9);p.position.set(x,0,-50);a(p)}}
 if(k=='grape'){const b=grape(13);b.position.set(0,3,-60);a(b,S('cyl','#d8c9a8',12,2,12,0,1,-60));for(let r=0;r<6;r++)for(const x of[-58,16]){const v=vineRow(14);v.position.set(x,0,-56-r*6);a(v)}}
 if(k=='guitar'){const y='#f2b721',d='#c98a12';a(S('cyl',y,11,2.4,11,0,8,-58,Math.PI/2),S('cyl',y,8.4,2.4,8.4,0,15.5,-58,Math.PI/2),S('cyl','#5a3510',3.4,.3,3.4,0,12,-56.7,Math.PI/2),S('box',d,1.7,16,1,0,26,-57.6),S('box',y,3,4.6,1.2,0,35,-57.6),S('cyl','#b9a17a',13,1.6,8,0,.8,-58),S('box','#5a3510',3.5,.8,.6,0,6.5,-56.6));for(const s of[-1,1])for(let i=0;i<3;i++)a(S('sph','#fff',.9,.9,.9,s*2,33.7+i*1.4,-57.6));for(let i=0;i<9;i++)a(S('ico','#8fa35a',30+i*3,14,16,-110+i*27,0,-125))}
 if(k=='camel'){water();const tr=new T.Group();for(let i=0;i<5;i++){const c=camel();c.position.x=-i*7;c.rotation.y=Math.PI/2;tr.add(c);live.push(t=>c.position.y=Math.abs(Math.sin(t*2+i))*.18)}tr.position.set(10,0,-52);tr.userData.live=1;live.push(t=>tr.position.x=((t*2+45)%120)-45);a(tr,S('box','#f0d9a6',300,.3,22,0,.02,-54));for(const[x,w]of[[-70,40],[70,46]])a(S('box','#b4512e',w,13,20,x,5,-64,0,.1))}
 if(k=='rock'){const m=new T.IcosahedronGeometry(1,4),p=m.attributes.position;for(let i=0;i<p.count;i++){const v=V().fromBufferAttribute(p,i);const y=Math.pow(Math.max(0,v.y),.42)*(1+.05*Math.sin(v.x*23)+.03*Math.sin(v.z*31));p.setXYZ(i,v.x*(1+.06*Math.sin(v.z*9)),v.y<0?-.1:y,v.z)}m.computeVertexNormals();const r=new T.Mesh(m,new T.MeshLambertMaterial({color:'#b5482a',flatShading:true}));r.scale.set(80,26,32);r.position.set(0,0,-120);a(r)}
 if(k=='apple'){a(S('sph','#d1332b',14,13,14,0,8,-58),S('sph','#d1332b',8,8,8,2.6,10,-56),S('taper','#6b4c2b',1,5,1,0,16,-58,0,0,.2),S('sph','#5c9a3f',6,1,3,3,17.5,-58,0,.4,.3),S('cyl','#cdbb97',11,1.6,11,0,.8,-58));for(const[x,w,h,c]of[[-70,110,44,'#4b7d4a'],[50,130,56,'#426f46']])a(S('sph',c,w,h,60,x,-4,-135));for(let r=0;r<4;r++)for(const s of[-1,1])for(let i=0;i<5;i++){const o=orchard();o.position.set(s*(15+i*7),0,-52-r*7);a(o)}}
}
export function buildTown(pid,phase=0){const pl=PLACES[pid];seed=[...pid].reduce((a,c)=>a*31+c.charCodeAt(0)|0,7)&0xffff||9;
 const town={people:[]},scene=new T.Scene(),L=lights(scene,phase),st=new T.Group(),live=[],boxes=[],lamps=[];
 const gnd=S('box',pl.ground,460,1,460,0,-.55,0);gnd.castShadow=false;st.add(gnd);
 if(pl.coast&&pl.sky!='harbour'||pl.sky=='harbour'){const b=S('box','#f1dcae',460,.3,30,0,-.12,66),w=S('box',sea,460,.3,160,0,-.08,158);b.castShadow=w.castShadow=false;st.add(b,w);for(let i=0;i<9;i++){const x=-60+i*15+sr()*6,c=['#ff6b57','#ffd23c','#3fb6d8','#ffffff'][i%4];st.add(S('cyl','#eee',.12,2.6,.12,x,1.3,60+sr()*8),S('cone',c,3.4,1,3.4,x,2.8,60+sr()*.1+4))}}
 // jalan: kotak 7x7 tile, jalan di baris/kolom 0,3,6
 const R0=[-30,0,30];
 for(let i=0;i<7;i++)for(let j=0;j<7;j++){const x=(i-3)*10,z=(j-3)*10,a=i%3==0,b=j%3==0;if(!a&&!b)continue;let n='road_straight',r=a?0:Math.PI/2;if(a&&b)n='road_junction';else if((i==3||j==3)&&(a?(j%3==1):(i%3==1)))n='road_straight_crossing';const o=P(n,5,x,-.25,z,r);o.traverse(m=>m.castShadow=false);st.add(o)}
 const pave=pl.red?'#d9925f':pl.dry?'#d7c59a':'#c9cdcf';for(const x of[-15,15])for(const z of[-15,15]){const b=S('box',pave,20,.2,20,x,-.02,z);b.castShadow=false;st.add(b)}
 for(const[x,z,w,d]of[[0,-38.5,87,7],[-38.5,0,7,77],[38.5,0,7,77],[0,37,87,4]]){const b=S('box',pave,w,.16,d,x,-.02,z);b.castShadow=false;st.add(b)}
 const solid=(x,z,hw,hd,h=1.4)=>boxes.push({x,z,hw,hd,h});
 const bl=pl.big?['building_A','building_B','building_C','building_D','building_E','building_F','building_G','building_H']:['building_A','building_B'],hs=['building-small-a','building-small-b','building-small-d','building-garage'];
 const put=(x,z,r,name)=>{let n=name,kay=1;if(!n){if(pl.big||sr()>.55)n=bl[sr()*bl.length|0];else{n=hs[sr()*hs.length|0];kay=0}}else kay=!n.startsWith('building-');st.add(kay?P(n+'_withoutBase',5,x,-.42,z,r):P(n,8,x,-.1,z,r));solid(x,z,r%Math.PI?4:kay?5:4.4,r%Math.PI?kay?5:4.4:4,kay?{A:7.5,B:7.5,H:14.5}[n.slice(-1)]||11:n=='building-garage'?4.4:8)};
 // gedung tujuan
 put(-44,-15,Math.PI/2,'building_B');put(-44,15,Math.PI/2,'building-garage');put(-15,-44,0,'building_D');put(15,-44,0,'building_E');put(44,-15,-Math.PI/2,pl.big?'building_H':'building_A');put(44,15,-Math.PI/2,'building-garage');put(-10,18,0,pl.big?'building_F':'building-small-d');put(10,18,0,'building_G');put(-10,-10,0,'building_A');put(10,-10,0,'building-small-a');
 // pengisi blok
 for(const bx of[-15,15])for(const bz of[-15,15])for(const ox of[-5,5])for(const oz of[-5,5]){const x=bx+ox,z=bz+oz;if(Math.abs(x)==10&&(z==20||z==-10))continue;if(!pl.big&&sr()<.5){const tr=pl.tropic?palm(6+sr()*3):pl.red?spinifex():gum(5+sr()*3);tr.position.set(x,0,z);st.add(tr);solid(x,z,.6,.6);if(sr()<.5)st.add(P('bench',5,x+2.5,0,z+1,sr()*6));continue}if(pl.big&&sr()<.16){st.add(P('pavement-fountain',8,x,0,z));solid(x,z,2.4,2.4);continue}put(x,z,oz>0?0:Math.PI)}
 for(const[x,z,r]of[[-32,-44,0],[32,-44,0],[-44,-31,1],[-44,0,1],[-44,31,1],[44,-31,-1],[44,0,-1],[44,31,-1]])if(pl.big||sr()<.6)put(x,z,r*Math.PI/2);else{const t=pl.tropic?palm():gum();t.position.set(x,0,z);st.add(t);solid(x,z,.6,.6)}
 if(pl.big)for(const s of[-1,1])for(let i=0;i<5;i++){st.add(tower(12,18+sr()*26,12,['#c7d3da','#a7bac6','#d8cbb7','#9db1c0'][sr()*4|0],s*(64+sr()*14),-44+i*20))}
 // pohon & perabot jalan
 for(let i=0;i<(pl.big?26:46);i++){const a=sr()*6.28,r=60+sr()*60,x=Math.cos(a)*r,z=Math.sin(a)*r;if(z<-44||pl.coast&&z>50||pl.big&&Math.abs(x)<76&&Math.abs(z)<48)continue;const t=pl.red?(sr()<.6?spinifex():gum(5)):pl.tropic?palm(7+sr()*4):gum(6+sr()*4);t.position.set(x,0,z);t.rotation.y=sr()*6;st.add(t)}
 for(const x of R0)for(const z of[-20,-8,8,20]){if(sr()<.75){st.add(P('streetlight',5.5,x+5.6,0,z,Math.PI));lamps.push([x+4.6,z])}if(sr()<.4)st.add(P('bush',4.5,x-6,0,z+2));if(sr()<.22&&x>-30)st.add(P(pick(['dumpster','firehydrant']),3.4,x-6.6,0,z-3,1.57))}
 if(pl.big)for(const x of R0)for(const z of R0)st.add(P('trafficlight_A',5,x+5.4,0,z+5.4,Math.PI));
 // mobil parkir, sekarang ikut tabrakan
 for(const[x,z]of[[35.2,-24],[35.2,-5.5],[35.2,25],[-35.2,-24.5],[-35.2,-4],[-35.2,4],[-35.2,25]]){const c=['car_sedan','car_hatchback','car_stationwagon'][sr()*3|0];st.add(P(c,4.6,x,.1,z,x<0?0:Math.PI));solid(x,z,1,2.2,1.7)}
 // dekor gedung tujuan
 for(let i=0;i<3;i++)st.add(P(['car_hatchback','vehicle-truck-green','car_stationwagon'][i],i==1?1.6:4.6,41,.05,10.5-i*3.4,-1.57));for(let i=0;i<3;i++)solid(41,10.5-i*3.4,2.2,1,1.7);solid(-39.9,9.5,2.2,1,1.7);
 st.add(P('car_taxi',4.6,-39.9,.05,9.5,1.57),P('crate_tomatoes',1,14.6,0,23.6),P('crate_lettuce',1,14.6,0,25.8),P('table_round_A',.8,6,0,24.4),P('menu',3,12.7,0,23.3),P('box_A',6,37.5,0,-19.5),P('box_B',6,38.6,0,-20.6));
 for(let i=0;i<4;i++)st.add(P('flag',2.4,-3.6+i*2.4,0,-42.5));
 landmark(pl.sky,st,live);
 // pisahkan objek bergerak sebelum digabung
 const moving=[];st.traverse(o=>{if(o.userData.live)moving.push(o)});moving.forEach(o=>{scene.attach(o)});
 scene.add(bake(st));
 // awan
 const clouds=[];for(let i=0;i<9;i++){const c=grp(S('ico','#fff',13,5,8),S('ico','#fff',9,5,7,6,1,1),S('ico','#fff',8,4,6,-6,-.4,0));c.traverse(m=>{m.castShadow=false;if(m.isMesh)m.material=M('#ffffff',{fog:false,emissive:'#8899aa'})});c.position.set(rnd(-170,170),rnd(52,80),rnd(-190,-60));clouds.push(c);scene.add(c)}
 live.push((t,dt)=>clouds.forEach(c=>{c.position.x+=dt*1.2;if(c.position.x>190)c.position.x=-190}));
 // penanda tempat
 const marks={};for(const k in POI){const p=POI[k];const g=new T.Group(),hue=k=='photo'?'#ffcd00':'#ffffff';const ring=new T.Mesh(new T.RingGeometry(1.5,2,32),new T.MeshBasicMaterial({color:hue,transparent:true,opacity:.95,side:2}));ring.rotation.x=-Math.PI/2;ring.position.y=.16;const beamM=new T.Mesh(new T.CylinderGeometry(1.75,1.75,3.4,24,1,true),new T.MeshBasicMaterial({color:hue,transparent:true,opacity:.2,side:2,depthWrite:false}));beamM.position.y=1.8;const s=sign(p.n,k=='photo'?{bg:'#ffcd00',fg:'#111',border:'#111'}:{});s.position.y=5.6;g.add(ring,beamM,s);g.position.set(p.x,0,p.z);scene.add(g);marks[k]=g;live.push(t=>{ring.scale.setScalar(1+Math.sin(t*3+p.x)*.07);s.position.y=5.6+Math.sin(t*1.6+p.z)*.18})}
 // lalu lintas (setir kiri) & pejalan kaki
 const loops=[[[-32.3,32.3],[-32.3,-32.3],[32.3,-32.3],[32.3,32.3]],[[2.3,27.7],[27.7,27.7],[27.7,2.3],[2.3,2.3]],[[-27.7,-2.3],[-2.3,-2.3],[-2.3,-27.7],[-27.7,-27.7]]];
 const cars=[];const nC=pl.big?6:3;for(let i=0;i<nC;i++){const m=pick(['car_sedan','car_hatchback','car_taxi','car_stationwagon','car_police']),o=P(m,4.6),lp=i%3==0?loops[0]:loops[1+i%2];const c={o,lp,s:i%lp.length,t:sr(),v:7+sr()*3};scene.add(o);cars.push(c)}
 const player={p:V(0,0,0)};
 live.push((t,dt)=>cars.forEach(c=>{const a=c.lp[c.s],b=c.lp[(c.s+1)%c.lp.length],len=Math.hypot(b[0]-a[0],b[1]-a[1]);const dx=(b[0]-a[0])/len,dz=(b[1]-a[1])/len;const tox=player.p.x-c.o.position.x,toz=player.p.z-c.o.position.z,f=tox*dx+toz*dz,si=Math.abs(tox*dz-toz*dx);let ok=!(f>0&&f<8&&si<2.2);for(const q of town.people){const qx=q.x-c.o.position.x,qz=q.z-c.o.position.z,qf=qx*dx+qz*dz;if(qf>0&&qf<6.5&&Math.abs(qx*dz-qz*dx)<1.6)ok=false}for(const q of cars)if(q!=c){const qx=q.o.position.x-c.o.position.x,qz=q.o.position.z-c.o.position.z,qf=qx*dx+qz*dz;if(qf>0&&qf<7&&Math.abs(qx*dz-qz*dx)<2)ok=false}c.w=(c.w??1)+((ok?1:0)-(c.w??1))*Math.min(1,dt*5);c.t+=dt*c.v*c.w/len;if(c.t>=1){c.t=0;c.s=(c.s+1)%c.lp.length}c.o.position.set(a[0]+(b[0]-a[0])*c.t,.05,a[1]+(b[1]-a[1])*c.t);const ry=Math.atan2(dx,dz);let d=ry-c.o.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));c.o.rotation.y+=d*Math.min(1,dt*7)}));
 // satwa
 const fauna=[];for(let i=0;i<(pl.reg?6:4);i++){const bird=!pl.reg,o=bird?ibis():roo();const x=pl.reg?(i%2?-1:1)*rnd(52,66):rnd(-24,24),z=pl.reg?rnd(-34,30):pick([-24.6,-5.6,5.6,38.5]);o.position.set(x,0,z);o.rotation.y=rnd(6);scene.add(o);const f={o,n:rnd(3),j:0,bird};live.push((t,dt)=>{f.n-=dt;if(f.n<0&&f.j<=0){f.j=1;f.k=3+rnd(4)|0;o.rotation.y+=rnd(-1,1);f.n=rnd(2,7)}if(f.j>0){if(bird){o.rotation.x=Math.sin((1-f.j)*9)*.25;f.j-=dt*.5;if(f.j<=0)o.rotation.x=0}else{f.j-=dt*1.8;o.position.y=Math.max(0,Math.sin((1-f.j)*Math.PI)*1.5);const nx=o.position.x+Math.sin(o.rotation.y)*dt*6,nz=o.position.z+Math.cos(o.rotation.y)*dt*6;if(Math.abs(nx)>50&&Math.abs(nx)<74&&Math.abs(nz)<42){o.position.x=nx;o.position.z=nz}else o.rotation.y+=1.6;if(f.j<=0&&--f.k>0)f.j=1;if(f.j<=0)o.position.y=0}}})}
 // pendar lampu jalan
 const gm=new T.MeshBasicMaterial({color:'#ffd98a',transparent:true,opacity:0,depthWrite:false}),gg=mergeGeometries(lamps.map(([x,z])=>new T.CircleGeometry(3.4,20).rotateX(-Math.PI/2).translate(x,.14,z)));if(gg){const g=new T.Mesh(gg,gm);g.renderOrder=1;scene.add(g)}
 let t=0;Object.assign(town,{pid,scene,L,boxes,marks,player,cars,time(h){L.time(h);gm.opacity=.34*L.night},tick(dt){t+=dt;for(const f of live)f(t,dt);L.follow(player.p)}});return town}

/* ---------- peta Australia ---------- */
export const proj=([lo,la])=>V((lo-134)*.9,0,-(la+27.5)*1.02);
export function buildMap(){const scene=new T.Scene();scene.background=new T.Color('#2a93bd');scene.add(new T.HemisphereLight('#fff','#9fb7c4',1.6));const l=new T.DirectionalLight('#fff1d6',2.4);l.position.set(-14,26,10);l.castShadow=true;l.shadow.mapSize.set(2048,2048);Object.assign(l.shadow.camera,{left:-26,right:26,top:22,bottom:-22,far:80});l.shadow.normalBias=.04;scene.add(l);
 const w=S('box','#2a93bd',300,.2,300,0,-.3,0);w.castShadow=false;scene.add(w);
 const g=new T.Group();for(const p of AUS){const sh=new T.Shape(p.map(q=>{const v=proj(q);return new T.Vector2(v.x,-v.z)}));const shal=new T.Mesh(new T.ShapeGeometry(sh),M('#5fc0d8'));shal.rotation.x=-Math.PI/2;const b=new T.Box3().setFromObject(shal),c=b.getCenter(V()),k=p.length>100?1.05:1.3;shal.scale.setScalar(k);shal.position.set(c.x*(1-k),-.16,c.z*(1-k));g.add(shal);
  const e=new T.ExtrudeGeometry(sh,{depth:.7,bevelEnabled:true,bevelSize:.12,bevelThickness:.12,bevelSegments:2});const m=new T.Mesh(e,M('#e2b066'));m.rotation.x=-Math.PI/2;m.castShadow=m.receiveShadow=true;g.add(m)}
 const inside=(lo,la)=>{let r=0;for(const p of AUS)for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>la)!=(p[j][1]>la)&&lo<(p[j][0]-p[i][0])*(la-p[i][1])/(p[j][1]-p[i][1])+p[i][0])r^=1;return r};
 seed=77;for(let i=0;i<620;i++){const lo=113+sr()*41,la=-11-sr()*33;if(!inside(lo,la)||!inside(lo+.7,la)||!inside(lo-.7,la)||!inside(lo,la+.6)||!inside(lo,la-.6))continue;const v=proj([lo,la]);if(Object.values(PLACES).some(q=>{const z=proj(q.ll);return Math.hypot(z.x-v.x,z.z-v.z)<.9}))continue;const green=lo>145.5||la<-34||la>-14.5||lo<117.5&&la<-31;if(green){g.add(S('cone',la<-40?'#3f7a4a':'#5d9a4a',.42,.8+sr()*.4,.42,v.x,1.2,v.z),S('cyl','#8fb55a',1.2,.03,1.2,v.x,.83,v.z))}else if(sr()<.6)g.add(S('cyl',['#d98a4c','#cf7440','#d89a55'][sr()*3|0],1.4+sr()*1.4,.03,1+sr(),v.x,.83,v.z,0,sr()*3));if(!green&&sr()<.1)g.add(S('ico','#b5482a',.7,.5,.5,v.x,.9,v.z,0,sr()*3))}
 const bg=bake(g);scene.add(bg);const pins={};for(const k in PLACES){const pl=PLACES[k],v=proj(pl.ll);const p=grp(S('cyl','#fff',.12,1,.12,0,1.3,0),S('sph',pl.reg?'#ffcd00':'#e8452c',pl.big?.75:.6,pl.big?.75:.6,pl.big?.75:.6,0,2,0));p.position.copy(v);pins[k]=p;scene.add(p)}
 const r=grp(roo());r.scale.setScalar(.42);r.position.set(-3,.8,1.5);r.rotation.y=.6;scene.add(r);const cm=camel();cm.scale.setScalar(.3);cm.position.set(-9,.8,-3.5);cm.rotation.y=1;scene.add(cm);
 return{scene,pins}}
export function dispose(scene){scene.traverse(o=>{if(o.isSkinnedMesh)o.skeleton.dispose();if(o.isMesh&&!o.isSkinnedMesh&&!Object.values(geo).includes(o.geometry)&&o.geometry.attributes.position?.array instanceof Float32Array)o.geometry.dispose();if(o.isSprite){o.material.map?.dispose()}if(o.isDirectionalLight)o.shadow.map?.dispose()})}

/* ---------- gambar kecil untuk panel ---------- */
export function thumbs(list){const r=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});r.setSize(200,160);const s=new T.Scene();s.add(new T.HemisphereLight('#fff','#c9b79c',2));const l=new T.DirectionalLight('#fff',2.2);l.position.set(3,6,5);s.add(l);const c=new T.PerspectiveCamera(28,200/160,.1,200),out={};for(const[k,f]of Object.entries(list)){const o=f();s.add(o);const b=new T.Box3().setFromObject(o),m=b.getCenter(V()),z=b.getSize(V()).length();c.position.copy(m).add(V(.75,.6,1).normalize().multiplyScalar(z*2.15));c.lookAt(m);r.render(s,c);out[k]=r.domElement.toDataURL('image/png');s.remove(o)}r.dispose();r.forceContextLoss();return out}
