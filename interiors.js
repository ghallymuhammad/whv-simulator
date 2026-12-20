// Sistem interior: registry templat, pembangun ruang, pencahayaan, tabrakan, dan navigasi NPC di dalam ruang.
// Menambah interior baru: tulis satu fungsi templat di INTERIORS lalu daftarkan pintunya di DOORS.
import * as W from './world.js';
const{T,V,S:sh,P,grp,M,beam}=W,PI=Math.PI;

// titik di kota -> templat interior, dengan jam buka
export const DOORS={home:{key:'hostel'},share:{key:'share'},cafe:{key:'cafe',open:[6.5,22.5]},social:{key:'market',open:[7,22]},jobs:{key:'agency',open:[8.5,17],wk:1},bank:{key:'bank',open:[8.5,16.5],wk:1}};
export const DOOR_OF=Object.fromEntries(Object.entries(DOORS).map(([p,d])=>[d.key,p]));

export const PRODUCTS={
 pantry:['Rak mi dan pasta',[['mie','Mi instan 5 bungkus',4.5,{meal:2}],['pasta','Pasta dan saus tomat',6.2,{meal:3}]]],
 veg:['Sayur dan buah',[['sayur','Sayur musiman',5,{meal:2}],['salad','Salad siap makan',9.5,{meal:1}]]],
 protein:['Kulkas protein',[['telur','Telur isi 12',6.9,{meal:3}],['ayam','Dada ayam 1 kg',12.5,{meal:4}]]],
 dairy:['Kulkas susu',[['oat','Susu oat',4.2,{oat:1}],['susu','Susu segar 2 liter',3.6,{meal:1}]]],
 snack:['Rak camilan',[['coklat','Biskuit cokelat buat kado',5.5,{choc:1}],['chips','Keripik kentang',3.8,{snack:1}]]],
 phone:['Rak SIM card',[['sim','SIM prabayar 28 hari',30,{sim:1}],['sim2','SIM prabayar 7 hari',12,{sim:1}]]],
};

/* ---------- furnitur prosedural ---------- */
const washer=()=>grp(sh('box','#f2f4f5',1.5,1.7,1.4,0,.85,0),sh('cyl','#6f7f8a',1,.1,1,0,.8,.71,PI/2),sh('cyl','#9fd0e6',.74,.12,.74,0,.8,.72,PI/2),sh('box','#c9d1d6',1.4,.26,.06,0,1.5,.7),sh('cyl','#f0a72b',.16,.08,.16,.5,1.5,.74,PI/2));
const toilet=()=>grp(sh('box','#fff',.9,.9,.4,0,1,-.4),sh('cyl','#fff',.85,.6,.95,0,.35,.15),sh('cyl','#e3edf1',.9,.1,1,0,.68,.15));
const shower=()=>grp(sh('box','#e6eef1',2,.14,2,0,.07,0),sh('box','#cfe6ef',.08,2.2,2,-1,1.1,0),sh('box','#cfe6ef',2,2.2,.08,0,1.1,-1),beam('#9aa5ac',V(.6,0,-.9),V(.6,2.3,-.9),.08),sh('cyl','#9aa5ac',.4,.08,.4,.6,2.3,-.6));
const atm=()=>grp(sh('box','#00573f',1.4,2.4,1,0,1.2,0),sh('box','#bfe8ff',.9,.6,.06,0,1.65,.5),sh('box','#1c2422',1,.12,.4,0,1.2,.55),sh('box','#ffcd00',1.4,.3,1.02,0,2.3,0));
const register=()=>grp(sh('box','#33393e',.8,.3,.7,0,.15,0),sh('box','#1b2023',.7,.5,.08,0,.55,-.1,-.3),sh('box','#9fe0c0',.58,.38,.02,0,.56,-.04,-.3));
const coffeeMc=()=>grp(sh('box','#c9d1d6',1.7,.95,1,0,.5,0),sh('box','#1f2a2e',1.5,.3,.3,0,.35,.5),sh('cyl','#222',.16,.3,.16,-.4,.28,.6),sh('cyl','#222',.16,.3,.16,.4,.28,.6),sh('box','#b3282d',1.7,.1,1.02,0,1,0));
const pastry=()=>grp(sh('box','#8a5a33',1.8,.1,.9,0,.05,0),...[-.55,0,.55].flatMap((x,i)=>[sh('sph',['#d9a05a','#c97b3a','#e8c27a'][i],.42,.25,.36,x,.22,.15),sh('sph',['#c97b3a','#7a4526','#d9a05a'][i],.4,.24,.34,x,.22,-.2)]),new T.Mesh(new T.BoxGeometry(1.8,.62,.9),M('#dff3fa',{transparent:true,opacity:.28,depthWrite:false})).translateY(.42));
const gondola=(len,cols)=>{const g=grp(sh('box','#e9edf0',1.3,.2,len,0,.1,0),sh('box','#cfd6da',.12,1.8,len,0,.9,0));for(const s of[-1,1])for(const y of[.2,.72,1.24]){g.add(sh('box','#dfe4e7',.55,.06,len,s*.35,y,0));for(let i=0;i<len/.48-.5;i++)g.add(sh(i%3?'box':'cyl',cols[(i+Math.round(y*3)+(s+1))%cols.length],.34,.36,.34,s*.36,y+.22,-len/2+.32+i*.48))}return g};
const pc=()=>grp(sh('box','#23292c',1,.64,.07,0,.55,0),sh('box','#9ccbe6',.9,.54,.02,0,.55,.045),sh('box','#555',.1,.25,.1,0,.14,0),sh('box','#555',.5,.04,.3,0,.02,0));
const tv=()=>grp(sh('box','#15191b',2.4,1.35,.1,0,1.1,0),sh('box','#3b78a8',2.2,1.15,.02,0,1.1,.06),sh('box','#6b4a30',2.8,.45,.7,0,.22,0));
const board=(c='#b98a55')=>grp(sh('box','#6b4a30',3,1.9,.1,0,2,0),sh('box',c,2.8,1.7,.06,0,2,.04),...[[-.9,2.35,'#fff'],[-.15,2.2,'#ffe27a'],[.75,2.4,'#bfe3f2'],[-.7,1.6,'#ffc9c0'],[.2,1.55,'#fff'],[.95,1.65,'#cdebd2']].map(([x,y,k],i)=>sh('box',k,.6,.55,.02,x,y,.09,0,0,(i%3-1)*.06)));
const plant=()=>grp(sh('taper','#d9dfe2',.8,.7,.8,0,.35,0,PI),sh('ico','#4f9140',1.1,1.3,1.1,0,1.2,0),sh('ico','#62a64b',.8,.9,.8,.25,1.7,.1));
const post=()=>grp(sh('cyl','#8d949b',.5,.08,.5,0,.04,0),sh('cyl','#c9a23a',.1,1,.1,0,.5,0));
const checkout=()=>grp(sh('box','#00573f',4.4,.95,1.3,0,.48,0),sh('box','#2b3135',3,.06,1,-.6,.98,0),sh('box','#e9edf0',1.2,.08,1.2,1.5,.98,0),register().translateX(1.5).translateY(1));
const baskets=()=>grp(...[0,1,2,3].map(i=>sh('box',i%2?'#d4261f':'#e8453c',1.1,.22,.75,0,.14+i*.2,0)),sh('box','#333',1.1,.06,.06,0,1,0));

/* ---------- lantai ---------- */
const ft={};function floorMat(type,a,b,w,d){const k=type+a+b;const base=ft[k]??=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle=a;x.fillRect(0,0,128,128);x.fillStyle=b;if(type=='tile'){x.fillRect(0,0,64,64);x.fillRect(64,64,64,64)}else if(type=='wood'){for(let i=0;i<4;i++){x.globalAlpha=i%2?.5:.25;x.fillRect(0,i*32,128,32);x.globalAlpha=.8;x.fillRect(0,i*32,128,1.5);x.fillRect((i*53)%128,i*32,1.5,32)}}else{x.globalAlpha=.35;for(let i=0;i<260;i++)x.fillRect(Math.random()*128,Math.random()*128,2,2)}return c})();
 const t=new T.CanvasTexture(base);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(w/4,d/4);t.colorSpace=T.SRGBColorSpace;return new T.MeshLambertMaterial({map:t})}

/* ---------- pembangun ---------- */
const H=3.5;
class Builder{
 constructor(key,o){Object.assign(this,{key,w:o.w,d:o.d,dx:o.dx,st:new T.Group(),boxes:[],objs:[],spots:{},wins:[],own:[]});this.scene=new T.Scene();this.scene.background=new T.Color('#141c1a');
  const f=this.floor(0,0,o.w,o.d,...o.floor);void f;this.walls=[];const{w,d,dx}=this,c=o.wall,c2=o.trim;
  const side=(n,segs,nx,nz)=>{const full=new T.Group(),low=new T.Group();for(const[x,z,a,b]of segs){full.add(sh('box',c,a,H,b,x,H/2,z),sh('box',c2,a+.06,.9,b+.06,x,.45,z),sh('box','#ffffff',a+.08,.12,b+.08,x,.95,z));low.add(sh('box',c2,a,.35,b,x,.17,z));this.boxes.push({x,z,hw:a/2,hd:b/2,h:0})}this.scene.add(full,low);this.walls.push({n,full,low,nx,nz,x:nx?-nx*w/2:0,z:nz?-nz*d/2:0})};
  side('n',[[0,-d/2-.15,w+.6,.3]],0,1);side('w',[[-w/2-.15,0,.3,d]],1,0);side('e',[[w/2+.15,0,.3,d]],-1,0);
  const g=1.25,L=dx-g+w/2,R=w/2-dx-g;side('s',[[-w/2+L/2,d/2+.15,L,.3],[w/2-R/2,d/2+.15,R,.3]],0,-1);
  this.boxes.push({x:dx,z:d/2+.9,hw:g,hd:.3,h:0});
  this.st.add(sh('box','#3a4a44',2.2,.05,1.3,dx,.03,d/2-.9));const s=W.sign('PINTU KELUAR',{w:2.6,bg:'#1f9d55'});s.position.set(dx,2.9,d/2);this.scene.add(s);for(const q of[-g,g])this.st.add(sh('box','#6b4a30',.18,2.6,.4,dx+q,1.3,d/2+.15));
  this.obj('exit',dx,d/2-.7,'Keluar','exit',null,1.9,-.3)}
 floor(x,z,w,d,type,a,b,y=0){const m=new T.Mesh(new T.BoxGeometry(w,.2,d),floorMat(type,a,b,w,d));m.position.set(x,y-.1,z);m.receiveShadow=true;this.scene.add(m);this.own.push(m);return m}
 // tambah objek; kotak tabrakan dihitung otomatis dari ukurannya
 add(o,x,z,ry=0,{y=0,s,solid=1,pad=0}={}){o.position.set(x,y,z);o.rotation.y=ry;if(s)o.scale.setScalar(s);this.st.add(o);if(solid){o.updateMatrixWorld(true);const b=new T.Box3().setFromObject(o);this.boxes.push({x:(b.min.x+b.max.x)/2,z:(b.min.z+b.max.z)/2,hw:(b.max.x-b.min.x)/2-pad,hd:(b.max.z-b.min.z)/2-pad,h:Math.min(2.2,b.max.y)})}return o}
 it(n,x,z,ry=0,o={}){return this.add(P(n),x,z,ry,o)}
 wall(x1,z1,x2,z2,h=1.45,c='#efe9dc'){const w=Math.abs(x2-x1)||.22,d=Math.abs(z2-z1)||.22,x=(x1+x2)/2,z=(z1+z2)/2;this.st.add(sh('box',c,w,h,d,x,h/2,z),sh('box','#b98a55',w+.06,.1,d+.06,x,h+.03,z));this.boxes.push({x,z,hw:w/2,hd:d/2,h})}
 win(side,p,w=2.4){const m=new T.MeshBasicMaterial({color:'#bfe6fb'});this.wins.push(m);const g=grp(sh('box','#ffffff',w+.3,1.8,.12,0,2.1,0),sh('box','#ffffff',.1,1.6,.2,0,2.1,.02),sh('box','#b98a55',w+.5,.12,.4,0,1.18,.1));const gl=new T.Mesh(new T.PlaneGeometry(w,1.5),m);gl.position.set(0,2.1,.075);g.add(gl);const{w:W_,d:D}=this;const q={n:[p,-D/2+.02,0],w:[-W_/2+.02,p,PI/2],e:[W_/2-.02,p,-PI/2],s:[p,D/2-.02,PI]}[side];g.position.set(q[0],0,q[1]);g.rotation.y=q[2];this.walls.find(a=>a.n==side).full.add(g)}
 hang(side,o,p,y=0){const{w:W_,d:D}=this,q={n:[p,-D/2+.08,0],w:[-W_/2+.08,p,PI/2],e:[W_/2-.08,p,-PI/2]}[side];o.position.set(q[0],y,q[1]);o.rotation.y=q[2];this.walls.find(a=>a.n==side).full.add(o)}
 obj(id,x,z,label,act,arg=null,r=1.9,pri=0){this.objs.push({id,x,z,label,act,arg,r,pri})}
 spot(id,x,z,ry=0,anim='Idle',y=0){this.spots[id]={id,x,z,ry,anim,y}}
 tag(t,x,z,y=2.3,w=2.2){const s=W.sign(t,{w});s.position.set(x,y,z);this.scene.add(s)}
 // meja dan kursi kafe
 table(x,z,id){this.it('table_round_A_small',x,z,0,{pad:.25});this.it('chair_A',x-1.4,z,PI/2,{pad:.1});this.it('chair_A',x+1.4,z,-PI/2,{pad:.1});this.spot(id+'a',x-1.4,z,PI/2,'Sit_Chair_Idle');this.spot(id+'b',x+1.4,z,-PI/2,'Sit_Chair_Idle')}
 done(){const{scene,w,d}=this;scene.add(W.bake(this.st));
  const hemi=new T.HemisphereLight('#fff7ea','#a98f73',1.55),sun=new T.DirectionalLight('#fff3dc',1.5);sun.position.set(-7,16,9);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-w/2-2,right:w/2+2,top:d/2+4,bottom:-d/2-4,near:1,far:44});sun.shadow.normalBias=.04;scene.add(hemi,sun);const lamps=[-w/4,w/4].map(x=>{const p=new T.PointLight('#ffce8a',0,w*.75,1.4);p.position.set(x,3.2,-1);scene.add(p);return p});
  const grid=new Grid(w,d,this.boxes),door={x:this.dx,z:d/2-.9};
  const signs=[];scene.traverse(o=>{if(o.isSprite)signs.push(o)});
  return{key:this.key,signs,scene,boxes:this.boxes,objs:this.objs,spots:this.spots,w,d,door,grid,
   time(h){const k=W.skyAt(h);for(const m of this.wins)m.color.copy(k.bot).lerp(k.top,.35);hemi.intensity=1.55-.5*k.n;sun.intensity=1.5-1.1*k.n;hemi.color.set('#fff7ea').lerp(new T.Color('#ffd9a6'),k.n*.6);lamps.forEach(p=>p.intensity=26*k.n)},wins:this.wins,
   cut:cam=>{for(const q of this.walls){const inside=(cam.position.x-q.x)*q.nx+(cam.position.z-q.z)*q.nz>.2;q.full.visible=inside;q.low.visible=!inside}},
   dispose:()=>{W.dispose(scene);for(const m of this.own){m.material.map.dispose();m.material.dispose()}for(const m of this.wins)m.dispose();lamps.forEach(p=>p.dispose());sun.dispose()}}}}

/* ---------- navigasi NPC di dalam ruang ---------- */
class Grid{constructor(w,d,boxes,c=.5){this.c=c;this.nx=Math.floor(w/c);this.nz=Math.floor(d/c);this.ox=-w/2;this.oz=-d/2;this.b=new Uint8Array(this.nx*this.nz);const pad=.4;for(let j=0;j<this.nz;j++)for(let i=0;i<this.nx;i++){const x=this.ox+(i+.5)*c,z=this.oz+(j+.5)*c;if(boxes.some(q=>Math.abs(x-q.x)<q.hw+pad&&Math.abs(z-q.z)<q.hd+pad))this.b[j*this.nx+i]=1}}
 cell(x,z){const i=Math.min(this.nx-1,Math.max(0,Math.floor((x-this.ox)/this.c))),j=Math.min(this.nz-1,Math.max(0,Math.floor((z-this.oz)/this.c)));return j*this.nx+i}
 pt(k){return{x:this.ox+(k%this.nx+.5)*this.c,z:this.oz+((k/this.nx|0)+.5)*this.c}}
 free(x,z){let k=this.cell(x,z);if(!this.b[k])return k;let bd=1e9,bk=k;for(let n=0;n<this.b.length;n++)if(!this.b[n]){const p=this.pt(n),d=Math.hypot(p.x-x,p.z-z);if(d<bd){bd=d;bk=n}}return bk}
 los(a,b){const n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.2);for(let i=1;i<n;i++)if(this.b[this.cell(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n)])return false;return true}
 path(a,b){const s=this.free(a.x,a.z),e=this.free(b.x,b.z),prev=new Int32Array(this.b.length).fill(-1),q=[s];prev[s]=s;for(let h=0;h<q.length&&prev[e]<0;h++){const k=q[h],i=k%this.nx,j=k/this.nx|0;for(const[di,dj]of[[1,0],[-1,0],[0,1],[0,-1]]){const I=i+di,J=j+dj;if(I<0||J<0||I>=this.nx||J>=this.nz)continue;const n=J*this.nx+I;if(!this.b[n]&&prev[n]<0){prev[n]=k;q.push(n)}}}
  if(prev[e]<0)return null;const raw=[];for(let k=e;k!=s;k=prev[k])raw.push(this.pt(k));raw.push(this.pt(s));raw.reverse();const out=[raw[0]];let i=0;while(i<raw.length-1){let j=raw.length-1;while(j>i+1&&!this.los(raw[i],raw[j]))j--;out.push(raw[j]);i=j}return out}}

/* ---------- registry templat ---------- */
export const INTERIORS={
hostel:{n:'Hostel',o:{w:26,d:18,dx:-1.5,floor:['wood','#c99a66','#8f6238'],wall:'#f3ead6',trim:'#2d7f86'},build(b){
 b.floor(-8.5,4,9,10,'tile','#eaf1f3','#bcd5dc',.02);b.floor(9,-4.5,8,9,'tile','#f3ead6','#d9c39b',.02);b.floor(9,4.5,8,9,'carpet','#7d6a93','#5f4e75',.02);
 b.wall(-4,-9,-4,-5.2);b.wall(-4,-2.6,-4,1.5);b.wall(-4,4,-4,9);b.wall(-13,-1,-4,-1);b.wall(-8.6,4.5,-8.6,9);b.wall(5,-9,5,-6.4);b.wall(5,-4,5,.9);b.wall(5,3.1,5,9);b.wall(5,0,13,0);
 // asrama: tiga ranjang susun
 for(const x of[-11.8,-9.3,-6.8]){b.it('bed_single_A',x,-7.2);b.it('bed_single_A',x,-7.2,0,{y:1.62,solid:0});for(const a of[-.75,.75])for(const c of[-1.42,1.42])b.add(sh('box','#2c3338',.12,2.3,.12),x+a,-7.2+c,0,{y:1.15,solid:0})}
 b.it('cabinet_medium',-11.4,-1.75,PI);b.it('cabinet_medium',-9.2,-1.75,PI);b.it('rug_oval_A',-8.6,-3.8,0,{solid:0});
 b.obj('bed',-9.3,-5.1,'Ranjangmu','bed','dorm');b.spot('bed1',-11.8,-7.1,0,'Lie_Idle',.55);b.spot('bed2',-6.8,-7.1,0,'Lie_Idle',.55);
 // laundry dan kamar mandi
 b.add(washer(),-12.1,.9,PI/2);b.add(washer(),-12.1,2.7,PI/2);b.obj('wash',-10.6,1.8,'Cuci baju ($4)','laundry');b.spot('wash',-10.5,2.9,-PI/2,'Interact');
 b.add(shower(),-11.8,7.7);b.add(shower(),-9.8,7.7);b.obj('shower',-10.8,5.9,'Mandi','shower');b.add(toilet(),-7.4,8.2,PI);b.add(toilet(),-5.4,8.2,PI);b.it('kitchencounter_sink',-5.2,.2,0,{s:.85});
 // ruang bersama
 b.it('rug_rectangle_stripes_A',-1.6,-5.2,0,{solid:0,s:1.3});b.it('couch_pillows',-1.6,-7.8);b.it('table_low',-1.6,-5.4);b.it('armchair',1.5,-5.4,-PI/2);b.it('lamp_standing',1.2,-8);b.add(plant(),4.2,.2);b.it('cabinet_small_decorated',4.3,-8.2);
 b.hang('n',board(),3.1);b.obj('board',3.1,-7.6,'Papan pengumuman','hostelBoard',null,1.8);b.obj('sofa',-1.6,-4,'Duduk dan menunggu','wait',null,1.5,-.2);
 b.spot('c1',-2.4,-7.7,0,'Sit_Chair_Idle');b.spot('c2',-.9,-7.7,0,'Sit_Chair_Idle');b.spot('c3',1.5,-5.4,-PI/2,'Sit_Chair_Idle');b.spot('c4',3,-6.9,PI);b.spot('c5',-3,-1.4,.6);b.spot('x1',-7.2,-3.4,PI*.6);b.spot('x2',-11.6,5,PI/2);
 // resepsionis
 b.it('kitchencounter_straight_A',2.4,5,-PI/2);b.it('kitchencounter_straight_A',2.4,7,-PI/2);b.add(pc(),2.7,6.6,PI/2+.2,{y:1,solid:0});b.tag('RESEPSIONIS',2.6,6,2.9,2.8);b.spot('desk',4.1,6,-PI/2);b.obj('desk',.7,6,'Resepsionis','reception',null,2);
 // dapur
 b.it('kitchencounter_sink',6.2,-7.9);b.it('stove_multi',8.25,-7.9);b.it('kitchencounter_straight_A',10.2,-7.9);b.it('fridge_A',12,-7.9,0,{s:.9});b.it('pot_A_stew',8.2,-7.6,0,{y:1.2,solid:0});b.it('dishrack_plates',10.2,-7.9,0,{y:1,solid:0});for(const x of[6.2,10.2])b.it('kitchencabinet',x,-9,0,{solid:0});b.it('extractorhood',8.25,-9,0,{solid:0});
 b.it('table_medium_long',9.4,-3,0);for(const x of[8.6,10.2]){b.it('chair_A',x,-4.7,0,{pad:.1});b.it('chair_A',x,-1.35,PI,{pad:.1})}b.it('food_stew',9.4,-3,0,{y:1,solid:0,s:.8});
 b.obj('cook',8.2,-6,'Masak','cook');b.spot('k1',8.6,-4.7,0,'Sit_Chair_Idle');b.spot('k2',10.2,-1.35,PI,'Sit_Chair_Idle');b.spot('stove',6.3,-6,PI,'Interact');
 // kamar privat
 b.it('bed_double_A',10.9,2);b.it('lamp_standing',8.4,1);b.it('cabinet_medium_decorated',12.3,6,-PI/2);b.it('rug_rectangle_A',8.9,5.6,0,{solid:0});b.it('armchair',6.6,7.6,PI*.75);b.obj('pbed',10.6,4.4,'Ranjang kamar privat','bed','studio');
 b.win('n',-9.3);b.win('n',-1.6);b.win('n',9.4);b.win('e',4.5);b.win('w',-4);b.tag('ASRAMA',-8.5,-3.2,2.4,1.9);b.tag('DAPUR',9.4,-5.4,2.6,1.7);b.tag('LAUNDRY',-10.6,.6,2.5,1.8)}},

share:{n:'Share House',o:{w:22,d:16,dx:-5,floor:['wood','#b98552','#7b5230'],wall:'#eef1ea',trim:'#c9762b'},build(b){
 b.floor(-4.25,-4,13.5,8,'tile','#f2efe6','#cfd9d0',.02);b.floor(6.75,.4,8.5,4.8,'tile','#eaf1f3','#bcd5dc',.02);b.floor(6.75,-5,8.5,6,'carpet','#7f94a8','#5e7389',.02);b.floor(6.75,5.4,8.5,5.2,'carpet','#a8927f','#86705e',.02);
 b.wall(-11,0,-6.6,0);b.wall(2.5,-8,2.5,-6);b.wall(2.5,-3.8,2.5,-.6);b.wall(2.5,1.4,2.5,4.4);b.wall(2.5,6.6,2.5,8);b.wall(2.5,-2,11,-2);b.wall(2.5,2.8,11,2.8);
 b.add(tv(),-8.7,.6);b.it('rug_rectangle_stripes_A',-8.7,4.2,0,{solid:0,s:1.3});b.it('table_low',-8.7,4.2);b.it('couch_pillows',-8.7,7,PI);b.it('armchair',-2.2,6.4,-PI*.7);b.it('lamp_standing',-.2,7.2);b.add(plant(),1.6,7.2);b.it('cabinet_medium_decorated',-.2,.4);
 b.obj('sofa',-8.7,5.6,'Duduk dan menunggu','wait',null,1.5);b.spot('s1',-9.4,6.95,PI,'Sit_Chair_Idle');b.spot('s2',-7.9,6.95,PI,'Sit_Chair_Idle');b.spot('s3',-2.2,6.4,-PI*.7,'Sit_Chair_Idle');b.spot('s4',-4,2.2,-.5);
 b.it('kitchencounter_sink',-9.9,-6.95);b.it('stove_multi',-7.85,-6.95);b.it('kitchencounter_straight_A',-5.8,-6.95);b.it('fridge_A',-3.7,-6.95,0,{s:.92});for(const x of[-9.9,-5.8])b.it('kitchencabinet',x,-8,0,{solid:0});b.it('extractorhood',-7.85,-8,0,{solid:0});b.it('dishrack_plates',-5.8,-6.95,0,{y:1,solid:0});
 b.obj('cook',-7.8,-5,'Masak','cook');b.obj('dishes',-9.9,-5,'Cuci piring dan bersih-bersih','clean');b.spot('stove',-5.9,-5,PI,'Interact');b.spot('sink',-9.9,-5,PI,'Interact');
 b.it('table_medium_long',-.9,-3.8);for(const x of[-1.7,-.1]){b.it('f_chair_B',x,-5.4,0,{pad:.1});b.it('f_chair_B',x,-2.2,PI,{pad:.1})}b.it('food_dinner',-.9,-3.8,0,{y:1,solid:0,s:.8});b.spot('d1',-1.7,-5.4,0,'Sit_Chair_Idle');b.spot('d2',-.1,-2.2,PI,'Sit_Chair_Idle');
 b.hang('n',board('#e9e2cf'),.6);b.obj('lease',.6,-6.6,'Papan rumah: sewa dan jadwal piket','lease',null,1.7);
 b.it('bed_double_A',9.2,-6.4);b.it('table_medium',4.5,-7,0,{s:.9});b.add(pc(),4.5,-7.2,0,{y:.9,solid:0});b.it('f_chair_B',4.5,-5.3,PI,{pad:.1});b.it('rug_oval_A',6.4,-4.2,0,{solid:0});b.it('cabinet_small_decorated',6.7,-7.4);b.obj('bed',8.6,-4.1,'Kamarmu','bed','share');
 b.add(washer(),3.6,-1.2);b.add(shower(),9.9,-.9);b.add(toilet(),7.9,-1.4);b.it('kitchencounter_sink',5.7,-.95,0,{s:.85});b.obj('wash',3.8,.5,'Cuci baju','laundry');b.obj('shower',9.6,.9,'Mandi','shower');
 b.it('bed_single_A',9.8,4.5);b.it('cabinet_medium',6,3.4);b.it('rug_oval_A',6.2,5.8,0,{solid:0});b.it('lamp_table',6,3.4,0,{y:1,solid:0});b.spot('bed2',9.8,4.6,0,'Lie_Idle',.55);b.spot('room2',6.3,5.8,.4);
 b.win('n',-7.8);b.win('n',9);b.win('w',4);b.win('e',-5);b.win('e',5.4);b.tag('KAMARMU',6.4,-3,2.3,2);b.tag('DAPUR',-7.8,-3.2,2.6,1.7)}},

cafe:{n:'Kafe & Pub',o:{w:20,d:14,dx:-5,floor:['wood','#a8764a','#6f4728'],wall:'#f1dfc4',trim:'#274b45'},build(b){
 b.floor(5,-4.7,10,4.6,'tile','#eef1f2','#c3cdd1',.02);b.wall(-.1,-7,-.1,-2.4,1.45,'#274b45');
 for(const x of[1,3,5,7])b.it('kitchencounter_straight_A',x,-1.4);b.add(pastry(),1,-1.2,0,{y:1,solid:0});b.add(register(),3,-1.2,PI,{y:1,solid:0});b.add(coffeeMc(),5.1,-1.5,0,{y:1,solid:0});b.add(W.cup(),6.7,-1.1,0,{y:1,solid:0,s:.4});b.add(W.cup(),7.3,-1.3,0,{y:1,solid:0,s:.4});
 b.it('oven',2.2,-5.8,0,{s:.95});b.it('stove_multi',4.4,-5.8);b.it('kitchencounter_sink',6.6,-5.95);b.it('fridge_A',8.8,-5.8,0,{s:.95});b.it('extractorhood',4.4,-7,0,{solid:0});b.it('pan_A',4.4,-5.5,.5,{y:1.2,solid:0});b.it('kitchencabinet',6.6,-7,0,{solid:0});
 b.spot('bar',4.1,-3.1,0);b.spot('bar2',6.2,-3.1,0,'Interact');b.spot('kit',4.4,-3.9,PI,'Interact');b.obj('order',3,.5,'Pesan di kasir','order',null,1.8);b.obj('staff',9,-1.2,'Area staf','staff',null,1.6);
 b.table(-7.6,-4.4,'t1');b.table(-3.2,-4.4,'t2');b.table(-7.6,-.6,'t3');b.table(.2,3.8,'t4');b.table(4.6,3.8,'t5');b.table(8,4.6,'t6');b.it('food_burger',4.6,3.8,0,{y:1,solid:0,s:.7});b.add(W.cup(),-3.2,-4.4,0,{y:1,solid:0,s:.4});b.add(plant(),-9,-6.1);b.add(plant(),9.2,6.2);
 b.hang('w',board(),3.2);b.obj('events',-8.8,3.2,'Papan acara','events',null,1.8);b.hang('n',P('pictureframe_large_A',1.4),-7.6,2.4);b.hang('n',P('pictureframe_large_B',1.4),-3.2,2.4);b.spot('st1',-8,1.8,-PI/2);b.spot('st2',1.6,1.1,PI);
 b.win('w',-3);b.win('e',3.4);b.win('n',-5.4,1.6);b.tag('KAFE & PUB',4,-2.4,3.1,3)}},

market:{n:'Supermarket',o:{w:22,d:16,dx:-7,floor:['tile','#f4f6f4','#e0e6e2'],wall:'#f7f7f2',trim:'#00573f'},build(b){
 const G=[['#e8452c','#ffcd00','#f2efe6'],['#3fb6d8','#ffffff','#e9a23b'],['#7a3fa0','#d4261f','#ffcd00']];[-3.6,.6,4.8].forEach((x,i)=>b.add(gondola(6,G[i]),x,-2));
 [-7.4,-5.2,.2,2.4].forEach(x=>b.it('fridge_A',x,-6.9,0,{s:.95}));b.it('crate_tomatoes',-9.8,-3.2,0);b.it('crate_lettuce',-9.8,-1,0);b.it('crate_carrots',-9.8,1.2,0);b.it('crate_buns',9.8,-5,0);b.it('crate_cheese',9.8,-2.8,0);b.it('crate_steak',5,-6.8,0);
 b.add(checkout(),3.4,4.4);b.add(checkout(),8.6,4.4);b.add(baskets(),-4,6.6);b.add(register(),8.8,4.4,0,{y:1,solid:0});b.spot('till',3.9,5.9,PI);
 const o=(k,x,z,r)=>b.obj('p_'+k,x,z,'Lihat '+PRODUCTS[k][0].toLowerCase(),'shelf',k,r||1.7);o('veg',-8.2,-1);o('pantry',-2.4,-2);o('snack',1.8,-1);o('phone',6,-2);o('dairy',-6.3,-5);o('protein',2.6,-5.2);
 b.obj('pay',3.4,3,'Kasir: bayar belanjaan','checkout',null,1.9);b.spot('a1',-1.6,-.4,-PI/2,'Interact');b.spot('a2',6.1,.6,-PI/2,'Interact');b.spot('a3',-6,-4.8,PI);b.spot('a4',-8.2,.8,-PI/2,'Interact');b.spot('x1',3,.4,-PI/2,'Interact');b.spot('x2',8,-4,PI/2,'Interact');
 b.win('w',4.4);b.win('e',2);b.tag('SUSU',-6.3,-6,3,1.5);b.tag('PROTEIN',2,-6,3,1.8);b.tag('SAYUR',-9.8,-1,2.3,1.6);b.tag('MI & PASTA',-3.6,-2,2.7,2.1);b.tag('CAMILAN',.6,-2,2.7,1.9);b.tag('SIM & HP',4.8,-2,2.7,1.9);b.tag('KASIR',3.4,4.4,2.9,1.7)}},

agency:{n:'Agensi Kerja',o:{w:18,d:12,dx:0,floor:['carpet','#8b98a3','#6c7984'],wall:'#eef2f4',trim:'#34576f'},build(b){
 b.wall(1.2,-6,1.2,-1,1.45,'#cfe3ee');b.wall(1.2,-1,3.2,-1,1.45,'#cfe3ee');b.wall(5.4,-1,9,-1,1.45,'#cfe3ee');
 b.hang('w',board('#dfe8ee'),1.2);b.obj('jobs',-7.8,1.2,'Papan lowongan','jobBoard',null,1.9);
 b.it('table_medium',-5,-3.4);b.add(pc(),-5.4,-3.5,PI,{y:1,solid:0});b.it('f_chair_A_wood',-5,-5,0,{pad:.1});b.it('f_chair_A_wood',-5,-1.8,PI,{pad:.1});b.spot('rec',-5,-5,0,'Sit_Chair_Idle');b.spot('client',-5,-1.8,PI,'Sit_Chair_Idle');b.obj('recruiter',-3.3,-2.4,'Meja rekruter','recruiter',null,1.8);
 b.it('table_medium',6.2,-3.6);b.it('f_chair_A_wood',6.2,-5.2,0,{pad:.1});b.it('f_chair_A_wood',6.2,-2,PI,{pad:.1});b.spot('iv',6.2,-5.2,0,'Sit_Chair_Idle');b.obj('interview',4.6,-2.4,'Ruang interview','interview',null,1.7);b.it('book_set',5.8,-3.6,0,{y:1.25,solid:0});
 b.it('kitchencounter_straight_A',6,3,-PI/2);b.spot('front',7.8,3,-PI/2);b.obj('front',4.3,3,'Resepsionis agensi','agencyFront',null,1.7);for(const x of[-6.6,-5.2,-3.8])b.it('f_chair_B',x,5.2,PI,{pad:.1});b.spot('w1',-5.2,5.2,PI,'Sit_Chair_Idle');b.spot('w2',-2,1.6,-1);b.spot('x1',-3.8,5.2,PI,'Sit_Chair_Idle');b.add(plant(),-8.2,5);b.add(plant(),8.2,5.2);b.it('cabinet_medium',-8,-5.2);
 b.win('n',-5);b.win('n',5.4);b.win('e',3);b.tag('LOWONGAN',-8,1.2,3.3,2.2);b.tag('INTERVIEW',6.2,-2.6,2.7,2.1)}},

bank:{n:'Bank',o:{w:18,d:12,dx:0,floor:['tile','#e9e4d8','#d3ccbb'],wall:'#f4f1e8',trim:'#00573f'},build(b){
 for(const x of[-5.6,-3.6,-1.6])b.it('kitchencounter_straight_A',x,-2.6);b.add(sh('box','#cfe6ef',6,.06,.06),-3.6,-2.1,0,{y:2.1,solid:0});for(const x of[-6.5,-4.6,-2.6,-.7])b.add(sh('box','#8d949b',.08,1.2,.08),x,-2.1,0,{y:1.55,solid:0});b.add(pc(),-3.6,-2.8,PI,{y:1,solid:0});b.wall(-.6,-6,-.6,-3.6,1.45,'#00573f');b.wall(-9,-2.6,-6.6,-2.6,1.45,'#00573f');
 b.spot('teller',-3.6,-4.1,0);b.obj('teller',-3.6,-.8,'Teller: TFN dan rekening','teller',null,1.8);
 b.add(atm(),-8.4,1.4,PI/2);b.add(atm(),-8.4,3.4,PI/2);b.obj('atm',-7,2.4,'ATM','atm',null,1.7);b.tag('ATM',-8.3,2.4,3.1,1.3);
 b.it('table_medium',5.4,-2.8);b.add(pc(),5.9,-2.9,PI,{y:1,solid:0});b.it('f_chair_A_wood',5.4,-4.4,0,{pad:.1});b.it('f_chair_A_wood',5.4,-1.2,PI,{pad:.1});b.obj('advice',3.6,-1.8,'Meja layanan nasabah','advice',null,1.7);b.spot('adv',5.4,-4.4,0,'Sit_Chair_Idle');
 for(const x of[-5,-2.2])for(const z of[.8,2.4])b.add(post(),x,z);b.it('couch',5.6,4.9,PI);b.it('table_low',5.6,2.6);b.add(plant(),8.2,-5);b.add(plant(),-8.1,5.2);b.spot('w1',5,4.85,PI,'Sit_Chair_Idle');b.spot('w2',-3.6,1.4,PI);b.win('n',5.4);b.win('e',2.5);b.hang('n',P('pictureframe_large_A',1.3),2.4,2.4)}},
};
export function buildInterior(key){const t=INTERIORS[key],b=new Builder(key,t.o);t.build(b);const r=b.done();r.n=t.n;return r}
