// NPC: profil, jadwal harian, perjalanan di kota dan di dalam gedung, relasi, serta ingatan.
// Menambah karakter: tambah satu entri di CAST. Jadwal: [jamMulai, tempat, titik atau daftar titik, keterangan].
import * as W from './world.js';
import {PLACES} from './data.js';
import {DOOR_OF} from './interiors.js';
const{V}=W;
const cl=(v,a=0,b=100)=>Math.min(b,Math.max(a,v));

export const LEVELS=[[0,'Stranger'],[15,'Acquaintance'],[40,'Friend'],[75,'Close Friend']];
export const levelOf=r=>LEVELS.filter(l=>r>=l[0]).length-1;
const reg=Object.keys(PLACES).filter(k=>PLACES[k].reg);
const TOUR=['melbourne','huon','mildura','yulara','cairns','broome','darwin','perth'];
const hash=s=>[...s].reduce((a,c)=>a*31+c.charCodeAt(0)|0,7)>>>0;

// cities(S): kota tempat NPC berada minggu ini
export const CAST={
 mia:{n:'Mia',job:'Barista',from:'Adelaide',model:'rogue',hue:350,sat:.5,wear:'apron',trait:'hangat, cerewet soal kopi, cepat tersinggung kalau diabaikan',likes:['kopi','makanan','kampung'],dislikes:['uang'],social:.8,cities:S=>[S.base],
  wk:[[0,'away','','pulang ke rumahnya'],[6.5,'cafe','bar','menyiapkan kafe'],[12,'cafe',['t5b','st2'],'istirahat makan siang'],[12.7,'cafe','bar','bekerja di kafe'],[16,'market',['a4','a2'],'belanja'],[17.2,'photo','p1','jalan sore'],[18.5,'cafe','t4a','nongkrong di pub'],[21.5,'away','','pulang dan istirahat']],
  we:[[0,'away','','pulang ke rumahnya'],[8.5,'market','a4','belanja mingguan'],[10,'photo','p1','lari pagi'],[11.5,'cafe','t2a','sarapan telat'],[15,'hostel','c4','main ke hostel'],[18,'cafe','t4a','live music di pub'],[22,'away','','pulang ke rumahnya']]},
 alex:{n:'Alex',job:'Backpacker, kerja serabutan',from:'Skotlandia',model:'knight',hue:215,sat:.5,wear:'beanie',trait:'lucu, berantakan, gengsi kalau soal uang',likes:['perjalanan','olahraga','makanan'],dislikes:['kerja'],social:.9,cities:S=>[S.base],
  home:S=>S.flags.alexHome=='share'?'share':'hostel',
  wk:[[0,'@home','bed','tidur'],[8,'@home','k','sarapan'],[9.5,'agency',['w1','client'],'mencari kerja'],[11.5,'cafe','t1a','menghemat satu kopi untuk dua jam'],[14,'photo','p2','latihan skateboard'],[16.5,'@home','c','rebahan di ruang bersama'],[18.5,'@home','stove','memasak mi'],[19.5,'@home','c','main kartu'],[23,'@home','bed','tidur']],
  we:[[0,'@home','bed','tidur'],[10,'@home','c','bangun siang'],[12,'cafe','t1a','brunch'],[14.5,'photo','p2','main di luar'],[18,'cafe','t4b','nonton bola di pub'],[22.5,'@home','bed','tidur']]},
 jack:{n:'Jack',job:'Farm Supervisor',from:'Riverland',model:'barbarian',hue:28,sat:.45,wear:'sun',trait:'blak-blakan, adil, menghargai orang yang datang tepat waktu',likes:['kerja','alam','olahraga'],dislikes:['kopi'],social:.5,cities:S=>[S.base,...reg],
  wk:[[0,'away','','di kebun'],[8.5,'agency',['client','w2'],'mencari pekerja di agensi'],[12,'cafe','t5a','makan siang'],[13.5,'agency','w2','wawancara calon pekerja'],[16,'market','a1','beli perlengkapan'],[17.5,'cafe','t5a','satu bir sebelum pulang'],[19.5,'away','','kembali ke kebun']],
  we:[[0,'away','','di kebun'],[11,'market','a1','belanja untuk pekerja'],[12.5,'cafe','t5a','makan siang keluarga'],[15,'away','','kembali ke kebun']]},
 sofia:{n:'Sofia',job:'Backpacker, fotografer lepas',from:'Argentina',model:'rogue',hue:45,sat:.75,wear:'pack',trait:'spontan, penasaran, tidak suka rencana yang dibatalkan',likes:['perjalanan','alam','kampung'],dislikes:['kerja'],social:1,cities:S=>[S.week<14||S.flags.sofiaStay?S.base:TOUR[Math.floor((S.week-14)/4)%TOUR.length]],
  wk:[[0,'hostel','bed2','tidur'],[7,'photo','p3','memotret pagi'],[9,'hostel','k2','sarapan'],[10.5,'cafe','t6a','mengedit foto'],[14,'photo','p3','memotret'],[16.5,'hostel','c1','merencanakan rute'],[19,'cafe','t6a','ketemu orang baru'],[22,'hostel','c1','baca buku'],[23.2,'hostel','bed2','tidur']],
  we:[[0,'hostel','bed2','tidur'],[7.5,'photo','p3','memotret pagi'],[10,'market','a3','beli bekal'],[11.5,'hostel','c3','ngobrol di common area'],[15,'photo','p3','memotret'],[18,'cafe','t6a','live music'],[23,'hostel','bed2','tidur']]},
};
// staf: satu set per kota, nama berbeda tiap kota
const NM=['Grace','Chloe','Ruby','Isla','Hannah','Zoe'],NM2=['Tom','Liam','Ethan','Noah','Harry','Oscar'],NM3=['Priya','Ben','Amir','Linh','Marco','Yuki'];
const STAFF={
 recep:{job:'Resepsionis hostel',at:'hostel',model:'mage',hue:180,sat:.4,wear:'',names:NM,wk:[[0,'away','','libur'],[6,'hostel','desk','menjaga resepsionis'],[23.5,'away','','pulang']]},
 bari:{job:'Barista',at:'cafe',model:'knight',hue:20,sat:.4,wear:'apron',names:NM3,wk:[[0,'away','','pulang'],[6.6,'cafe','bar2','membuat kopi'],[22.4,'away','','pulang']]},
 cash:{job:'Kasir supermarket',at:'market',model:'knight',hue:150,sat:.5,wear:'cap',names:NM2,wk:[[0,'away','','libur'],[6.8,'market','till','menjaga kasir'],[22.2,'away','','pulang']]},
 recr:{job:'Rekruter',at:'agency',model:'rogue',hue:210,sat:.35,wear:'tie',names:NM2,wk:[[0,'away','','libur'],[8.2,'agency','rec','menyeleksi lamaran'],[17.2,'away','','pulang']],we:[[0,'away','','libur']]},
 tell:{job:'Teller bank',at:'bank',model:'mage',hue:220,sat:.35,wear:'tie',names:NM,wk:[[0,'away','','libur'],[8.2,'bank','teller','melayani nasabah'],[16.7,'away','','pulang']],we:[[0,'away','','libur']]},
 mate:{job:'Teman serumah',at:'share',model:'barbarian',hue:130,sat:.4,wear:'',names:NM3,wk:[[0,'share','bed2','tidur'],[7.5,'share','d1','sarapan'],[9,'away','','kerja di gudang'],[17.5,'share','s1','menonton TV'],[19,'share','stove','memasak'],[20,'share','s2','main gim'],[23,'share','bed2','tidur']],we:[[0,'share','bed2','tidur'],[9.5,'share','s1','menonton TV'],[12,'market','a2','belanja'],[14,'share','d2','makan siang'],[16,'photo','p2','jogging'],[18,'share','s2','main gim'],[23.5,'share','bed2','tidur']]},
};
const SPOTMAP={hostel:{bed:'bed1',k:'k1',c:'c2',stove:'stove'},share:{bed:'room2',k:'d2',c:['s2','s3'],stove:'stove'}};
// titik berdiri di luar ruangan, dekat landmark
export const OUT={p1:{x:-4,z:-38.6,ry:-1},p2:{x:4.6,z:-38.4,ry:.6},p3:{x:1.6,z:-40.4,ry:3.1}};

export function castFor(S){const out=[];for(const id in CAST){const c=CAST[id];if(c.cities(S).includes(S.city))out.push({id,...c})}
 for(const r in STAFF){const s=STAFF[r];out.push({id:r+'_'+S.city,role:r,staff:1,n:s.names[hash(S.city+r)%s.names.length],from:PLACES[S.city].n,trait:'ramah dan sibuk',likes:['kopi','makanan'],dislikes:[],social:.4,...s})}return out}
export const profile=(S,id)=>CAST[id]?{id,...CAST[id]}:castFor(S).find(c=>c.id==id);

/* ---------- relasi & ingatan ---------- */
export const rec=(S,id)=>S.npc[id]??={rel:0,met:null,mood:70,energy:80,talks:0,gain:0,day:'',topics:[],log:[],conflict:0,last:null};
const dayKey=S=>S.week+'.'+S.day;
export function remember(S,id,k,note){const r=rec(S,id);r.log.push({w:S.week,d:S.day,k,note});if(r.log.length>14)r.log.shift();r.last={w:S.week,d:S.day,k}}
// Kenaikan dari obrolan dibatasi per hari; quest dan janji memakai cap=false
export function relate(S,id,n,cap=true){const r=rec(S,id);if(r.day!=dayKey(S)){r.day=dayKey(S);r.gain=0;r.topics=[]}const before=levelOf(r.rel);if(n>0&&cap){n=Math.min(n,9-r.gain);if(n<=0)return{n:0};r.gain+=n}if(n>0&&r.conflict)n*=.4;r.rel=cl(r.rel+n);r.mood=cl(r.mood+(n>0?3:n*1.5));const after=levelOf(r.rel);return{n,up:after>before?LEVELS[after][1]:null,down:after<before?LEVELS[after][1]:null}}
export function weeklyDrift(S){for(const id in S.npc){const r=S.npc[id];if(!r.met)continue;const gap=S.week-(r.last?.w??S.week);if(gap>=3&&r.rel>15)r.rel=Math.max(15,r.rel-2);r.mood=cl(r.mood+(70-r.mood)*.3);r.energy=80}}

/* ---------- jadwal ---------- */
export function planAt(S,c,h){const p=S.prom;if(p&&p.npc==c.id&&p.week==S.week&&p.day==S.day&&p.city==S.city&&h>=p.from-.6&&h<p.to)return{place:p.place,spot:p.spot,doing:'menunggumu',prom:1};
 if(c.role=='recr'&&S.pend&&h<19)return{place:'agency',spot:'iv',doing:'menunggumu di ruang interview'};
 const t=(S.day>=5&&c.we)||c.wk;let e=t[0];for(const x of t)if(h>=x[0])e=x;let place=e[1]=='@home'?c.home(S):e[1],spot=e[2];if(e[1]=='@home')spot=SPOTMAP[place][spot]||spot;if(Array.isArray(spot))spot=spot[hash(c.id+S.week+S.day)%spot.length];return{place,spot,doing:e[3]}}

/* ---------- rute di trotoar kota ---------- */
const LN=[-37.2,-25.4,-4.6,4.6,25.4,37.2];
export function doorPoint(place){const k=DOOR_OF[place];if(k){const p=W.POI[k];return{x:p.x,z:p.z}}const o=W.POI[place=='away'?'travel':place];return o?{x:o.x,z:o.z}:{x:0,z:-38}}
const near=v=>LN.reduce((a,b)=>Math.abs(b-v)<Math.abs(a-v)?b:a);
// Semua garis trotoar lurus dari ujung ke ujung, jadi rute cukup lewat satu atau dua tikungan
export function townPath(a,b){const pr=p=>{const lx=near(p.x),lz=near(p.z);return Math.abs(lx-p.x)<Math.abs(lz-p.z)?{v:1,x:lx,z:p.z}:{v:0,x:p.x,z:lz}};const A=pr(a),B=pr(b),o=[a,A];
 if(A.v!=B.v)o.push(A.v?{x:A.x,z:B.z}:{x:B.x,z:A.z});
 else if(A.v?A.x!=B.x:A.z!=B.z){const c=A.v?'z':'x',m=LN.reduce((p,q)=>Math.abs(A[c]-q)+Math.abs(B[c]-q)<Math.abs(A[c]-p)+Math.abs(B[c]-p)?q:p);o.push(A.v?{x:A.x,z:m}:{x:m,z:A.z},A.v?{x:B.x,z:m}:{x:m,z:B.z})}
 o.push(B,b);return o.filter((p,i)=>!i||Math.hypot(p.x-o[i-1].x,p.z-o[i-1].z)>.05)}

/* ---------- manajer: menggerakkan semua orang ---------- */
// gerak sepanjang rute; hasil true bila sudah sampai
function follow(e,dt,v,stop){if(!e.path||e.i>=e.path.length)return true;if(stop){e.act?.play('Idle');return false}const t=e.path[e.i],dx=t.x-e.x,dz=t.z-e.z,d=Math.hypot(dx,dz),s=v*dt;if(d<=s){e.x=t.x;e.z=t.z;e.i++}else{e.x+=dx/d*s;e.z+=dz/d*s;e.ry=Math.atan2(dx,dz)}if(e.act)e.act.play('Walking_A');return e.i>=e.path.length}
const turn=(o,ry,dt)=>{let d=ry-o.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));o.rotation.y+=d*Math.min(1,dt*8)};

// pengunjung latar per gedung: [titik, model, warna, jam mulai, jam selesai]
const GUESTS={cafe:[['t2b','knight',25,8,21],['t3a','rogue_hooded',280,10,19],['t3b','mage',340,10,19]],market:[['x1','rogue',190,8,20],['x2','mage',60,10,21]],hostel:[['x1','rogue',270,7,23]],bank:[['w1','barbarian',10,9,16],['w2','rogue_hooded',30,9,16]],agency:[['x1','mage',110,9,16.5]]};
export class NPCManager{
 constructor(getS,getH){this.S=getS;this.H=getH;this.list=[];this.crowd=[];this.town=null;this.int=null;this.player=V()}
 actor(c,scale){const a=new W.Actor(c.model,scale,c.hue,c.sat);if(c.wear)a.wear(c.wear);return a}
 // penempatan instan: dipakai saat masuk kota, tidur, atau melompati waktu
 sync(){const S=this.S(),h=this.H();for(const e of this.list){e.act?.remove();}this.list=castFor(S).map(c=>{const pl=planAt(S,c,h),p=doorPoint(pl.place);return{c,id:c.id,place:pl.place,spot:pl.spot,doing:pl.doing,x:p.x,z:p.z,ry:0,st:'in',act:null}});this.show()}
 setTown(t){this.town=t;this.clearCrowd();if(t)this.makeCrowd()}
 setInterior(i){for(const e of this.list){e.act?.remove();e.act=null}this.int=i;for(const g of this.guests||[])g.act.remove();this.guests=[];if(i){const h=this.H();for(const[sp,m,hue,a,b]of GUESTS[i.key]||[]){const s=i.spots[sp];if(!s||h<a||h>=b)continue;const act=new W.Actor(m,1,hue,.45);act.o.position.set(s.x,s.y,s.z);act.o.rotation.y=s.ry;act.play(s.anim);i.scene.add(act.o);this.guests.push({act,x:s.x,z:s.z,ry:s.ry})}}this.show()}
 isOut(e){return e.st=='walk'||OUT[e.spot]&&e.place=='photo'}
 // pasang atau lepas aktor sesuai tempat yang sedang dilihat pemain
 show(){for(const e of this.list){const inT=!this.int&&this.town&&this.isOut(e),inI=this.int&&e.place==this.int.key&&e.st!='walk';if(inT&&!e.act){e.act=this.actor(e.c,.8);this.town.scene.add(e.act.o);if(e.st=='in'){const o=OUT[e.spot];e.x=o.x;e.z=o.z;e.ry=o.ry}}
   else if(inI&&!e.act){e.act=this.actor(e.c,1);this.int.scene.add(e.act.o);if(e.st!='enter')this.sit(e)}
   else if(!inT&&!inI&&e.act){e.act.remove();e.act=null}}
  const free=this.list.filter(e=>e.act);this.town&&(this.town.people=[...free.filter(()=>!this.int),...this.crowd.filter(c=>c.wait<=0)])}
 sit(e){const s=this.int.spots[e.spot]||{x:this.int.door.x,z:this.int.door.z-2,ry:0,anim:'Idle',y:0};e.x=s.x;e.z=s.z;e.ry=s.ry;e.y=s.y;e.st='in';e.act.o.position.set(s.x,s.y,s.z);e.act.o.rotation.y=s.ry;e.act.play(s.anim)}
 get(id){return this.list.find(e=>e.id==id)}
 visible(){return this.list.filter(e=>e.act)}
 update(dt){for(const g of this.guests||[])g.act.update(dt);const S=this.S(),h=this.H(),P=this.player;let ch=false;
  for(const e of this.list){const pl=planAt(S,e.c,h),talk=e.talk;
   if(!talk&&e.st=='in'&&(pl.place!=e.place||pl.spot!=e.spot)){const moving=pl.place!=e.place;e.next=pl;
    if(this.int&&e.act){const to=moving?this.int.door:(this.int.spots[pl.spot]||this.int.door);e.path=this.int.grid.path(e,to)||[to];e.i=0;e.y=0;e.st=moving?'leave':'shift'}
    else if(moving){this.go(e,pl);ch=true}else{e.spot=pl.spot;e.doing=pl.doing;if(e.act&&!this.int){e.path=[OUT[pl.spot]||e];e.i=0;e.st='walk'}}}
   const gap=Math.hypot(P.x-e.x,P.z-e.z),ahead=gap<1.5&&e.act&&(P.x-e.x)*Math.sin(e.ry)+(P.z-e.z)*Math.cos(e.ry)>.2;
   if(e.st=='leave'&&follow(e,dt,2.6,ahead||talk)){this.go(e,e.next);ch=true}
   else if(e.st=='shift'&&follow(e,dt,2.4,ahead||talk)){e.spot=e.next.spot;e.doing=e.next.doing;this.sit(e)}
   else if(e.st=='enter'&&follow(e,dt,2.6,ahead||talk))this.sit(e);
   else if(e.st=='walk'&&follow(e,dt,3,ahead||talk)){const o=OUT[e.spot];e.st='in';ch=true;if(e.place=='photo'&&o&&!this.int){e.x=o.x;e.z=o.z;e.ry=o.ry;e.act?.play('Idle')}
     else if(this.int&&e.place==this.int.key){e.x=this.int.door.x;e.z=this.int.door.z;const s=this.int.spots[e.spot]||this.int.door;e.path=this.int.grid.path(e,s)||[s];e.i=0;e.st='enter'}}
   if(e.act){const o=e.act.o;if(e.st!='in'){o.position.set(e.x,this.int?0:.1,e.z);turn(o,talk?e.face:e.ry,dt)}else{if(talk){turn(o,e.face,dt)}else turn(o,e.ry,dt);if(!this.int)o.position.set(e.x,.1,e.z)}if(talk&&e.st!='in')e.act.play('Idle');e.act.update(dt)}}
  if(!this.int&&this.town){this.moveCrowd(dt,h);ch=true}if(ch)this.show()}
 go(e,pl){const from=e.act&&!this.int?e:doorPoint(e.place);e.act?.remove();e.act=null;e.x=from.x;e.z=from.z;e.path=townPath(from,pl.place=='photo'?OUT[pl.spot]||doorPoint('photo'):doorPoint(pl.place));e.i=0;e.place=pl.place;e.spot=pl.spot;e.doing=pl.doing;e.st='walk'}
 // warga umum: masing-masing punya tujuan (gedung), bukan berjalan acak
 makeCrowd(){const big=PLACES[this.town.pid].big,K=[['rogue',300],['mage',20],['barbarian',260],['knight',95],['rogue_hooded',330],['mage',120],['rogue',200],['knight',340]];for(let i=0;i<(big?8:4);i++){const a=new W.Actor(K[i][0],.8,K[i][1],.45);this.town.scene.add(a.o);const p=this.errand();const c={act:a,x:p.x,z:p.z,ry:0,wait:i*1.4,v:2.2+(i%3)*.4,i:0,path:null,rank:i};this.next(c,p);const k=Math.random();if(c.path.length>1){const j=1+Math.floor(k*(c.path.length-1));c.x=(c.path[j-1].x+c.path[j].x)/2;c.z=(c.path[j-1].z+c.path[j].z)/2;c.i=j}this.crowd.push(c)}}
 clearCrowd(){for(const c of this.crowd)c.act.remove();this.crowd=[]}
 errand(){const h=this.H();const L=h<9?['home','share','cafe','work','travel','jobs']:h<17?['bank','social','cafe','jobs','train','work','cars','travel']:h<22?['social','cafe','home','share','photo','travel']:['home','share','travel'];return W.POI[W.pick(L)]}
 next(c,from){let t=this.errand(),n=0;while(Math.hypot(t.x-from.x,t.z-from.z)<8&&n++<9)t=this.errand();c.path=townPath({x:from.x,z:from.z},{x:t.x,z:t.z});c.i=0}
 moveCrowd(dt,h){const max=h<6||h>=23?2:h<8||h>=20?5:99,P=this.player;for(const c of this.crowd){const o=c.act.o;if(c.wait>0||c.rank>=max){c.wait-=dt;o.visible=false;if(c.wait<=0&&c.rank<max){o.visible=true;this.next(c,c)}continue}o.visible=true;
   const fx=Math.sin(c.ry),fz=Math.cos(c.ry),ah=(q,r)=>{const dx=q.x-c.x,dz=q.z-c.z;return Math.hypot(dx,dz)<r&&dx*fx+dz*fz>.15};const stop=ah(P,1.7)||this.crowd.some(q=>q!=c&&q.wait<=0&&q.rank<c.rank&&ah(q,1.3))||this.town.cars.some(k=>k.w>.3&&ah(k.o.position,3.4));c.hold=stop?(c.hold||0)+dt:0;
   if(follow(c,dt,c.v,stop&&c.hold<5)){c.wait=5+Math.random()*9}o.position.set(c.x,.1,c.z);turn(o,c.ry,dt);c.act.update(dt)}}
}
