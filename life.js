// Penghubung: jam harian, interior, dialog NPC, aktivitas, jurnal. Semua efek lewat status S yang sama dengan game.js.
import * as W from './world.js';
import {PLACES,JOBS,CERTS,RULES,HOMES} from './data.js';
import {DOORS,INTERIORS,PRODUCTS,buildInterior} from './interiors.js';
import {InteractionManager,Bus} from './interactions.js';
import {NPCManager,CAST,LEVELS,levelOf,rec,relate,remember,weeklyDrift,profile} from './npc.js';
import * as ST from './story.js';
const{V,inp}=W,DAYS=['Senin','Selasa','Rabu','Kamis','Jumat','Sabtu','Minggu'],MIN_PER_SEC=1.2;

export function makeLife(G){
const{$,esc,aud,cl,pick,shuf,btn}=G,S=()=>G.S,live=()=>!!G.S&&!G.S.free,hour=()=>live()?S().min/60:10;
const bus=new Bus(),inter=new InteractionManager($('#use'),$('#uset')),npc=new NPCManager(()=>live()?S():TITLE,hour);
const TITLE={week:0,day:0,city:'sydney',base:'sydney',flags:{},npc:{},prom:null};
let int=null,tv=null,hero=null,dlg=null,busy=null,basket=[],town=null,snapCam=1,walkV=0,acc=0,doorK=null,chapQ=[],leaving=false;
const hhmm=m=>{m=Math.floor(m)%1440;return String(m/60|0).padStart(2,'0')+'.'+String(m%60|0).padStart(2,'0')},today=()=>S().week+'.'+S().day,dayNo=()=>S().week*7+S().day;

/* ---------- API untuk cerita ---------- */
let cur=null;
const A={chg:o=>G.chg(o),
 rel(id,n,note,cap=true){const e=relate(S(),id,n,cap),p=profile(S(),id);if(note)remember(S(),id,n>=0?'plus':'minus',note);if(e.up)G.toast(`${p?.n}: sekarang ${e.up}`,'ok');else if(e.down)G.toast(`Hubungan dengan ${p?.n} merenggang`);return e},
 relNow(n,note){if(cur)A.rel(cur.id,n,note,false)},
 conflict(id,note){const r=rec(S(),id);r.conflict=dayNo()+1;A.rel(id,-14,note,false);bus.emit('conflict',id)},conflictNow(note){if(cur)A.conflict(cur.id,note)},
 dec(k,v,t){S().dec[k]=v;S().hist.push({w:S().week,t})},
 reward(r={}){const{rel,...o}=r;if(Object.keys(o).length)G.chg(o);for(const k in rel)if(S().npc[k]?.met)A.rel(k,rel[k],null,false)},
 started(q){G.toast((q.type=='main'?'Cerita baru: ':'Quest baru: ')+q.t)},
 finished(q){G.ok();S().hist.push({w:S().week,t:'Selesai: '+q.t});G.toast((q.type=='hidden'?'Rahasia terungkap: ':'Selesai: ')+q.t,'ok')},
 failed(q){G.bad();S().hist.push({w:S().week,t:'Gagal: '+q.t});G.toast('Quest gagal: '+q.t)}};
const quests=new ST.QuestManager(S,A);
bus.on('*',(v,k)=>{if(!live())return;quests.event(k);const s=S(),D=s.dayc,w=s.wk;D[k]=(D[k]||0)+1;if(k=='cook')w.cook++;if(k=='english')w.en++;if(k=='talk'&&!w.who.includes(v))w.who.push(v);if(s.daily)for(const d of s.daily)if(!d.ok&&d.k==k){d.ok=1;const r=ST.DAILY.find(x=>x[0]==k);A.reward(r[2]);G.toast('Aktivitas harian selesai: '+r[1],'ok')}G.save()});
function rollDaily(){const s=S();s.dayc={};s.daily=shuf(ST.DAILY.filter(d=>d[0]!='clean'||s.home?.id=='share')).slice(0,3).map(d=>({k:d[0],ok:0}))}

/* ---------- waktu ---------- */
function advance(m){const s=S();s.min+=m;s.hunger=cl(s.hunger-m*.055);if(s.hunger<=0){s.energy=cl(s.energy-m*.04);s.mood=cl(s.mood-m*.02)}}
function skipTo(m){const d=Math.max(0,m-S().min);advance(d);npc.sync();refresh();setLight();G.hud();G.save()}
function promCheck(){const s=S(),p=s.prom;if(p&&(p.week*7+p.day)<dayNo()){s.prom=null;const r=rec(s,p.npc);r.conflict=r.rel>=40?dayNo():0;A.rel(p.npc,-12,'Kamu tidak datang: '+p.t,false);G.toast(`Kamu lupa janji dengan ${profile(s,p.npc)?.n||CAST[p.npc]?.n}`)}}
async function nextDay(how){const s=S(),h=s.home&&HOMES.find(x=>x.id==s.home.id);s.day++;s.min=450;const hungry=s.hunger<=5;s.energy=cl(s.energy+(how=='bed'&&h?8+h.rest*.45:5)*(hungry?.35:1));if(hungry)s.mood=cl(s.mood-6);s.mood=cl(s.mood+(how=='bed'?2:-5));s.hunger=cl(s.hunger-22);let r=null;
 if(s.day>=7){s.day=0;r=G.calc(null,{daily:1})}promCheck();rollDaily();quests.tick();npc.sync();refresh();setLight();G.hud();G.save();return r}
let wasHungry=0;const hungryNote=()=>wasHungry;
async function sleep(){wasHungry=S().hunger<=5;closeDlg();let r;await G.fade(async()=>{r=await nextDay('bed');if(hero){hero.play('Idle')}},DAYS[(S().day+1)%7]);if(r)G.slip(r,'Tagihan mingguan');else G.toast('Selamat pagi. '+(hungryNote()?'Perutmu kosong, tidurmu tidak nyenyak.':S().energy<30?'Kamu masih lelah.':'Badan terasa lebih segar.'))}
async function passOut(){if(leaving)return;leaving=true;let r;await G.fade(async()=>{r=await nextDay('late');if(!int){G.enterTown('home')}},'Kamu tertidur di mana saja');leaving=false;if(r)G.slip(r,'Tagihan mingguan');else G.toast('Begadang bikin tidurmu tidak nyenyak. Pulang sebelum pukul 02.00.')}
function setLight(){if(!live()){town?.time?.(10);return}if(town)town.time(hour());int?.time(hour())}
function clock(dt){if(!live()||blocked())return;advance(dt*MIN_PER_SEC);acc+=dt;if(acc>.5){acc=0;setLight();quests.tick();G.hud();if(Math.random()<.05)G.save()}if(S().min>=26*60)passOut();else popup()}
const panelOn=()=>$('#panel').classList.contains('on');
const blocked=()=>panelOn()||!!dlg||!!busy||leaving||$('#fade').classList.contains('on')||!$('#chap').hidden;

/* ---------- kartu bab & keputusan ---------- */
function popup(){const s=S(),ch=ST.chapterAt(s.week);if(ch>s.ch||!s.seen.ch1){s.seen.ch1=1;s.ch=ch;showChapter(ch);return}const c=ST.CARDS.find(c=>!s.seenScene[c.id]&&c.if(s));if(c&&s.min<780){s.seenScene[c.id]=1;card(c)}}
function showChapter(n){const c=ST.CHAPTERS[n-1],el=$('#chap');$('#chap b').textContent='Bab '+n;$('#chap h2').textContent=c.t;$('#chap p').textContent=c.s;el.hidden=false;G.snd(330,.5,'sine',.05,660);$('#chapgo').focus();$('#chapgo').onclick=()=>{el.hidden=true;G.save()}}
function card(c){G.open(c.t,`<p class="q" style="font-weight:600">${c.x}</p><div class="opts">${c.opts.map((o,i)=>btn('o:'+i,o.l)).join('')}</div>`,{o(i){const o=c.opts[i];o.do(S(),A);quests.tick();G.hud();G.open(c.t,`<p>${o.re}</p>${btn('x','Lanjut','go')}`,{x:G.close},{lock:1})}},{lock:1})}

/* ---------- pintu ---------- */
function openNow(k){const d=DOORS[k],h=hour()%24;if(d.wk&&S().day>=5)return false;return!d.open||h>=d.open[0]&&h<d.open[1]}
const doorLabel=k=>{const d=DOORS[k],n=W.POI[k].n;return openNow(k)?'Masuk '+n:`${n} tutup${d.wk&&S().day>=5?', buka Senin':', buka '+hhmm(d.open[0]*60)}`};
async function enter(k){if(int||leaving)return;if(!openNow(k)){G.bad();return G.toast(doorLabel(k)+'. Kamu bisa menunggu di sofa hostel atau share house.')}leaving=true;const d=DOORS[k];await G.fade(()=>{tv=G.getView();tv.keep=1;doorK=k;int=buildInterior(d.key);hero=new W.Actor(S().char,1);hero.o.position.set(int.door.x,0,int.door.z-1.4);hero.o.rotation.y=Math.PI;int.scene.add(hero.o);inp.yaw=0;inp.pitch=.82;snapCam=1;walkV=0;npc.setInterior(int);refresh();setLight();G.setView({scene:int.scene,update:upInt,hit:keys});$('#drive').hidden=true},INTERIORS[d.key].n);leaving=false;S().seen['in:'+d.key+':'+S().city]=1;advance(2);bus.emit('enter:'+d.key)}
// kembali ke scene kota tanpa animasi; dipakai juga oleh game.js saat kota dibangun ulang
function drop(){if(!int)return;const v=tv,i=int;npc.setInterior(null);int=null;hero=null;tv=null;basket=[];drawBasket();closeDlg();busy=null;$('#busy').hidden=true;G.setView(v);v.keep=0;i.dispose();refresh();setLight();G.resume()}
async function exit(){if(leaving)return;leaving=true;if(basket.length)G.toast('Belanjaan yang belum dibayar kamu kembalikan.');const p=W.POI[doorK];await G.fade(()=>{drop();G.placeHero(p.x,p.z,Math.abs(p.x)>30?(p.x<0?Math.PI/2:-Math.PI/2):0)},PLACES[S().city].n);leaving=false;G.hud()}
function keys(k){if(dlg){const n=+k-1;if(dlg.opts[n]&&!dlg.opts[n].dis)choose(n);else if(k=='escape'&&dlg.esc)closeDlg();return}if(blocked())return;if(k=='e'||k=='enter')use()}
function use(){if(blocked()||!inter.cur)return;G.snd(560,.07);(hero||G.hero()).play('Idle');inter.use()}

/* ---------- daftar interaksi ---------- */
function npcItems(){return npc.list.map(e=>({id:e.id,pos:()=>e,r:int?2.1:3,pri:.45,label:()=>`Bicara dengan ${S().npc[e.id]?.met?e.c.n:e.c.staff?e.c.job.toLowerCase():'orang ini'}`,off:()=>!e.act||e.st=='enter'||int?.spots[e.spot]?.anim=='Lie_Idle',act:()=>talk(e)})).concat((int?npc.guests:[]).map(e=>({id:'guest',pos:()=>e,r:1.8,pri:.1,label:'Sapa',act(){G.toast(pick(HI));if(!daily('hi')){S().did.hi=today();G.chg({mood:1})}}})))}
const HI=['"Hey! Love your jacket."','"Morning! Busy today, hey?"','"Sorry, on a call."','"How ya going?"','"First week? You\'ll be right."']
function refresh(){if(!live()){inter.set([]);return}if(int)inter.set([...int.objs.map(o=>({id:o.id,pos:()=>o,r:o.r,pri:o.pri,label:()=>labelOf(o),act:()=>ACT[o.act]?.(o.arg,o)})),...npcItems()]);
 else inter.set([...Object.keys(W.POI).map(k=>({id:k,pos:()=>W.POI[k],r:3.6,label:()=>DOORS[k]?doorLabel(k):W.POI[k].n,act:()=>DOORS[k]?enter(k):G.places[k]()})),...npcItems()])}
const labelOf=o=>o.act=='bed'&&S().home?.id!=o.arg?'Ranjang orang lain':o.act=='interview'&&!S().pend?'Ruang interview (kosong)':o.act=='checkout'&&basket.length?`Bayar ${aud(total())}`:o.label;

/* ---------- interior: gerak & kamera ---------- */
function upInt(dt){if(!int)return;const p=hero.o.position,fz=blocked()||document.body.dataset.mode!='town';const[x,y]=fz?[0,0]:W.axis(),c=Math.cos(inp.yaw),s=Math.sin(inp.yaw),dx=x*c+y*s,dz=-x*s+y*c,l=Math.hypot(dx,dz);walkV+=((l>.05?l:0)*6.6-walkV)*Math.min(1,dt*12);
 if(l>.05){let d=Math.atan2(dx,dz)-hero.o.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));hero.o.rotation.y+=d*Math.min(1,dt*13)}
 if(walkV>.1){p.x+=Math.sin(hero.o.rotation.y)*walkV*dt;p.z+=Math.cos(hero.o.rotation.y)*walkV*dt;W.collide(p,.42,int.boxes);W.collide(p,.42,npc.visible().filter(e=>e.y==null||e.y<.2).map(e=>({x:e.x,z:e.z,hw:.12,hd:.12})))}
 if(busy){busy.t+=dt;$('#busyf').style.width=cl(busy.t/busy.T*100)+'%';if(busy.t>=busy.T){const b=busy;busy=null;$('#busy').hidden=true;hero.play('Idle');b.cb()}}
 else if(!dlg||walkV>.1)hero.play(walkV>4.6?'Running_A':walkV>.5?'Walking_A':'Idle');
 hero.update(dt);npc.player.copy(p);npc.update(dt);clock(dt);if(!int)return;inter.update(p,!blocked());
 if(dlg&&cur)dlgCam(dt);else{const port=innerWidth<innerHeight,D=(port?15:12.5)*inp.zoom,pi=Math.max(.5,inp.pitch);const tx=p.x*.84,tz=p.z*.84;aim(V(tx+Math.sin(inp.yaw)*Math.cos(pi)*D,1.2+Math.sin(pi)*D,tz+Math.cos(inp.yaw)*Math.cos(pi)*D),V(tx,1.1,tz),dt,9)}
 for(const s of int.signs)s.visible=!dlg;int.cut(G.cam)}
const look=V();function aim(pos,to,dt,k){const a=snapCam?1:1-Math.exp(-dt*k);if(snapCam)look.copy(to);snapCam=0;G.cam.position.lerp(pos,a);look.lerp(to,Math.min(1,a*1.5));G.cam.lookAt(look)}
// kamera dua orang saat dialog
function dlgCam(dt){const h=(hero||G.hero()).o.position,n=cur,mx=(h.x+n.x)/2,mz=(h.z+n.z)/2,k=int?1:.8;let px=-(n.z-h.z),pz=n.x-h.x;const l=Math.hypot(px,pz)||1;px/=l;pz/=l;if(pz<0){px=-px;pz=-pz}const port=innerWidth<innerHeight,D=(port?8.4:6.8)*k,o=V(mx,1.7*k,mz),d=V(px,.5,pz).normalize(),t=Math.max(2.4,W.clearDist(o,d,D,int?[]:town.boxes)*.94);aim(o.clone().addScaledVector(d,t),V(mx,(port?.7:1.05)*k,mz),dt,5)}

/* ---------- kota: dipanggil dari upTown ---------- */
function townTick(dt,p,car,fz){if(!town)return;npc.player.copy(p);npc.update(dt);if(!live()){setLight();return}clock(dt);if(int)return;inter.update(p,!fz&&!blocked(),car?1.45:1);const tr=quests.tracked()?.q.at;for(const k in town.marks){const y=k==tr;const m=town.marks[k];if(m.userData.y!==y){m.userData.y=y;const c=y||k=='photo'?'#ffcd00':'#ffffff';m.children[0].material.color.set(c);m.children[1].material.color.set(c);m.children[1].material.opacity=y?.42:.2}}}
function townCam(dt){if(!dlg||!cur||int)return false;dlgCam(dt);return true}

/* ---------- dialog ---------- */
function show(o){dlg=o;const e=cur,r=e&&S().npc[e.id],d=$('#dlg');d.hidden=false;document.body.classList.add('talking');$('#dname').textContent=o.name||e?.c.n||'';$('#drole').textContent=o.role??(e?e.c.job+(e.c.from&&!e.c.staff?', '+e.c.from:''):'');$('#drel').hidden=!r;if(r){$('#drel').textContent=r.conflict?'Sedang bertengkar':LEVELS[levelOf(r.rel)][1];$('#drel').className='tag '+(r.conflict?'no':levelOf(r.rel)>1?'ok':'')}
 $('#den').textContent=o.say?.[0]||'';$('#did').textContent=o.say?.[1]||'';$('#dopt').innerHTML=o.opts.map((x,i)=>`<button class="b ${x.hl?'go':''}" data-i="${i}" ${x.dis?'disabled':''}>${i<9?`<kbd>${i+1}</kbd>`:''}${esc(x.l)}</button>`).join('');$('#dopt').querySelectorAll('button').forEach(b=>b.onclick=()=>choose(+b.dataset.i));$('#dopt').scrollTop=0}
function choose(i){const o=dlg?.opts[i];if(!o||o.dis)return;G.snd(520,.05);o.fn()}
function closeDlg(){if(cur){cur.talk=0;cur=null}dlg=null;$('#dlg').hidden=true;document.body.classList.remove('talking');snapCam=0;if(live()){quests.tick();G.hud()}}
// dialog singkat tanpa NPC (objek)
function ask(name,text,opts,role=''){cur=null;show({name,role,say:[text,''],opts:[...opts,{l:'Tutup',fn:closeDlg}],esc:1})}
function talk(e){const s=S(),h=(hero||G.hero()).o;cur=e;e.talk=1;e.face=Math.atan2(h.position.x-e.x,h.position.z-e.z);h.rotation.y=Math.atan2(e.x-h.position.x,e.z-h.position.z);const r=rec(s,e.id);
 if(!r.met){const sc=ST.SCENES.find(x=>x.meet&&(x.npc==e.id||x.npc=='staff'&&e.c.staff));r.met={w:s.week,d:s.day,c:s.city};remember(s,e.id,'met','Bertemu di '+PLACES[s.city].n);bus.emit('talk',e.id);return sc?scene(sc):menu()}
 bus.emit('talk',e.id);r.talks++;menu(greet(e,r))}
function greet(e,r){const s=S(),l=levelOf(r.rel),gap=s.week-(r.last?.w??s.week),last=[...r.log].reverse().find(x=>x.k!='met'&&x.note),n=s.name;if(r.conflict)return["...Oh. It's you.","...Oh. Kamu."];if(e.c.staff)return l>0?[`Back again, ${n}! What can I do for you?`,`Balik lagi, ${n}! Ada yang bisa kubantu?`]:["Hi there. How can I help?","Halo. Ada yang bisa dibantu?"];
 if(r.mood<35)return["Not my best day, sorry.","Maaf, hariku lagi kurang bagus."];if(gap>=3)return[`${n}! It's been weeks. I thought you'd flown home.`,`${n}! Sudah berminggu-minggu. Kukira kamu sudah pulang.`];
 if(last&&l>=1&&last.k=='plus'&&Math.random()<.65)return[`Hey ${n}. I still remember last time.`,`Hai ${n}. Aku masih ingat: ${last.note.charAt(0).toLowerCase()+last.note.slice(1)}.`];
 return[[`Hey, ${n}, right?`,`Hai, ${n}, kan?`],[`Hey ${n}! How's it going?`,`Hai ${n}! Apa kabar?`],[`${n}! Perfect timing.`,`${n}! Pas banget datangnya.`],[`There's my favourite person.`,`Ini dia orang favoritku.`]][l]}
const roleIs=(e,x)=>x.npc==e.id||x.npc==e.c.role;
function scene(sc){show({say:sc.say,opts:sc.opts.map(o=>({l:o.l,dis:o.if&&!o.if(S()),fn(){S().seenScene[sc.id]=1;o.do(S(),A);quests.tick();G.hud();G.save();show({say:o.re,opts:[{l:'Lanjut ngobrol',fn:()=>menu()},{l:'Sampai nanti',fn:closeDlg}],esc:1})}}))})}
function menu(say){const s=S(),e=cur,r=rec(s,e.id),c=e.c,o=[],main=!c.staff;say??=["So, what's up?","Jadi, ada apa?"];
 const p=s.prom;if(p&&p.npc==e.id&&p.week==s.week&&p.day==s.day&&p.city==s.city&&hour()>=p.from-.6&&hour()<p.to)o.push({l:'Jalani rencana: '+p.t.toLowerCase(),hl:1,fn:()=>keep(p)});
 if(r.conflict){o.push({l:'Minta maaf',hl:1,fn:sorry});if(s.inv.choc>0)o.push({l:'Beri biskuit cokelat sebagai tanda damai',fn:gift});o.push({l:'Pergi',fn:closeDlg});return show({say,opts:o,esc:1})}
 for(const x of ST.SCENES)if(!x.meet&&roleIs(e,x)&&!s.seenScene[x.id]&&x.if(s))o.push({l:x.label,hl:1,fn:()=>scene(x)});
 const f={recep:['Check-in atau urusan kamar',()=>{closeDlg();ACT.reception()}],cash:[basket.length?`Bayar belanjaan ${aud(total())}`:'Bayar belanjaan',()=>{closeDlg();ACT.checkout()}],recr:['Lihat lowongan',()=>{closeDlg();G.places.jobs()}],tell:['Urus rekening dan TFN',()=>{closeDlg();G.places.bank()}]}[c.role];if(f)o.push({l:f[0],hl:1,fn:f[1]});
 o.push({l:'Ngobrol santai',fn:small});o.push({l:'Minta saran',fn:advice});if(main||c.role=='mate')o.push({l:'Latihan bahasa Inggris',dis:r.en==today(),fn:english});
 if(main)o.push({l:'Tanya info lowongan',fn:jobInfo});if(main&&r.rel>=15)o.push({l:s.prom?'Ajak kegiatan (sudah ada janji)':'Ajak kegiatan',dis:!!s.prom,fn:invite});
 if(s.inv.choc>0)o.push({l:'Beri biskuit cokelat',dis:r.gift==s.week,fn:gift});
 if(e.id=='alex'&&s.home?.id=='share'&&s.flags.alexHome=='share'&&!s.flags.split)o.push({l:'Ajak patungan sewa',fn(){if(r.rel<40)return show({say:["Let me get sorted first, yeah?","Biar aku beres-beres dulu, ya?"],opts:back()});s.flags.split=1;A.rel('alex',4,'Sepakat patungan sewa',false);show({say:["Deal. Fifteen percent off your half if I get the good shelf.","Setuju. Bagianmu turun lima belas persen asal rak bagus buatku."],opts:back()})}});
 o.push({l:'Pergi',fn:closeDlg});show({say,opts:o,esc:1})}
const back=()=>[{l:'Lanjut ngobrol',fn:()=>menu()},{l:'Pergi',fn:closeDlg}];
function small(){const r=rec(S(),cur.id),c=cur.c,ks=[...new Set([...shuf(Object.keys(ST.TOPICS)).slice(0,3),pick(c.likes)])].slice(0,4);show({say:["Go on, then. What's on your mind?","Ayo, lagi mikirin apa?"],opts:[...shuf(ks).map(k=>({l:ST.TOPICS[k][0],fn(){if(r.day!=today()){r.topics=[];}const seen=r.topics.includes(k)&&r.day==today(),like=c.likes.includes(k),no=c.dislikes.includes(k);const e=A.rel(cur.id,seen?0:like?4:no?0:2);rec(S(),cur.id).topics.push(k);if(like&&!seen)remember(S(),cur.id,'plus','Ngobrol soal '+ST.TOPICS[k][0].toLowerCase());void e;G.chg({mood:seen?0:like?3:1});advance(12);show({say:seen?ST.REPLY.rep[0]:no?ST.REPLY.no[0]:Math.random()<.45?pick(like?ST.REPLY.like:ST.REPLY.ok):pick(ST.TOPICS[k][1]),opts:[{l:'Ganti topik',fn:small},...back()]})}})),{l:'Kembali',fn:()=>menu()}]})}
function advice(){const s=S(),q=quests.tracked(),L=[];if(s.tfn==0)L.push(["Get your tax file number first. Forty-five percent tax is no joke.","Urus TFN dulu. Pajak 45 persen itu bukan lelucon."]);if(!s.home)L.push(["You need a bed. Daily rooms will eat your savings.","Kamu butuh kamar. Kamar harian bakal menghabiskan tabunganmu."]);if(s.energy<30)L.push(["Mate, you look wrecked. Go to bed.","Kamu kelihatan hancur. Tidur sana."]);if(s.hunger<35)L.push(["Eat something. Groceries are cheaper than cafes.","Makan dulu. Belanja sendiri lebih murah dari kafe."]);if(!s.job)L.push(["Check the job board in the morning. The agency shuts at five.","Cek papan lowongan pagi-pagi. Agensi tutup jam lima."]);if(s.week>=10&&s.spec<RULES.specDays&&!PLACES[s.city].area.length)L.push([`Work here doesn't count for your second visa. Go regional.`,`Kerja di ${PLACES[s.city].n} tidak dihitung untuk visa kedua. Pergi ke regional.`]);if(s.money>4000&&s.sav<500)L.push(["Put some of that in savings before it disappears.","Simpan sebagian di tabungan sebelum hilang."]);if(q)L.push(["One thing at a time.",`Satu-satu saja. Sekarang fokus: ${q.o.t.charAt(0).toLowerCase()+q.o.t.slice(1)}.`]);if(!L.length)L.push(["You're doing better than you think.","Kamu lebih baik dari yang kamu kira."]);A.rel(cur.id,1);advance(6);show({say:pick(L.slice(0,3)),opts:back()})}
function english(){const r=rec(S(),cur.id),[q,a,why]=pick(ST.ENGLISH);show({say:[q,'Pilih balasan yang paling pas.'],opts:shuf(a.map((t,i)=>({l:t,fn(){const g=i==0;r.en=today();advance(15);G.chg(g?{en:S().en>75?1:2,mood:3}:{en:1,mood:-1});if(g)G.ok();else G.bad();A.rel(cur.id,g?3:1,g?'Latihan bahasa Inggris bersama':null);bus.emit('english');show({say:[g?"Nice! You sounded like a local.":"Ha, not quite. Good try though.",why],opts:back()})}})))})}
function jobInfo(){const s=S(),L=PLACES[s.city].jobs.map(k=>[k,JOBS[k]]).filter(([k,j])=>!j.cash&&k!=s.job?.id);const good=L.filter(([,j])=>j.req.every(c=>s.certs[c])&&(!j.car||s.car)&&s.en>=j.en);const[k,j]=pick(good.length?good:L);advance(6);if(good.length){(s.flags.ref??={})[k]=s.week;return show({say:[`They need someone for ${j.t}. Tell them I sent you.`,`Ada lowongan ${j.t}, ${G.rt(j)} per jam. Pakai namanya saat interview minggu ini, peluangmu naik.`],opts:back()})}const m=j.req.filter(c=>!s.certs[c]).map(c=>CERTS[c].t);show({say:[`${j.t} is hiring, but you're not ready yet.`,`${j.t} sedang buka, tapi kamu masih butuh ${[...m,j.car&&!s.car?'mobil':'',s.en<j.en?'bahasa Inggris '+j.en:''].filter(Boolean).join(', ')}.`],opts:back()})}
function invite(){const s=S(),h=hour(),e=cur;show({say:["I'm free-ish. What do you have in mind?","Aku agak senggang. Mau ngapain?"],opts:[...ST.INVITES.map(v=>{const tm=h>v.to-1;return{l:`${v.l}, ${tm?'besok':'hari ini'} ${hhmm(v.from*60)}${v.cost?` (${aud(v.cost)})`:''}`,fn(){const r=rec(s,e.id),okk=Math.random()<.35+r.rel/90+(e.c.social||.5)*.2-(r.mood<40?.3:0);advance(4);if(!okk){A.rel(e.id,1);return show({say:["Ah, can't. Rain check?","Aduh, nggak bisa. Lain kali?"],opts:back()})}let d=s.day+(tm?1:0),w=s.week;if(d>6){d=0;w++}s.prom={npc:e.id,k:v.k,t:v.l,place:v.place,spot:v.spot,from:v.from,to:v.to,day:d,week:w,city:s.city};remember(s,e.id,'plan','Janjian: '+v.l);G.save();show({say:["Done. Don't be late!",`Jadi. ${tm?'Besok':'Hari ini'} ${hhmm(v.from*60)} sampai ${hhmm(v.to*60)} di ${{cafe:'kafe',photo:'landmark',hostel:'dapur hostel'}[v.place]}. Jangan telat!`],opts:back()})}}}),{l:'Nggak jadi',fn:()=>menu()}]})}
async function keep(p){const s=S(),v=ST.INVITES.find(x=>x.k==p.k),e=cur;if(s.money<v.cost)return show({say:["You're broke? My shout next time, then.","Uangmu nggak cukup? Lain kali aku traktir."],opts:back()});if(v.meal&&s.inv.meal<1)return show({say:["No ingredients? Grab something from the supermarket, quick!","Bahannya belum ada? Ke supermarket dulu, cepat!"],opts:back()});s.prom=null;if(v.meal)s.inv.meal--;s.hunger=cl(s.hunger+(v.cost||v.meal?55:0));G.chg({...v.fx,money:-v.cost});A.rel(e.id,v.rel,v.l+' bersama',false);const r=rec(s,e.id);r.conflict=0;bus.emit('prom',e.id);closeDlg();await G.fade(()=>{skipTo(Math.min(25*60,s.min+110))},v.l);G.toast(v.done,'ok')}
function gift(){const s=S(),r=rec(s,cur.id),pea=r.conflict;s.inv.choc--;r.gift=s.week;if(pea){r.conflict=0;A.rel(cur.id,7,'Berdamai lewat biskuit cokelat',false)}else A.rel(cur.id,7,'Memberi biskuit cokelat',false);G.chg({mood:4});show({say:pea?["...Fine. These are my favourite. We're okay.","...Ya sudah. Ini favoritku. Kita baikan."]:["For me? You didn't have to!","Buatku? Nggak usah repot-repot!"],opts:back()})}
function sorry(){const s=S(),r=rec(s,cur.id),L=[['Aku salah. Seharusnya aku tidak begitu, dan aku mau memperbaikinya.',1],['Maaf kalau kamu tersinggung.',0],['Kan kamu juga salah.',-1]];show({say:["Say it, then.","Ya sudah, bilang."],opts:shuf(L).map(([l,g])=>({l,fn(){advance(8);if(g>0&&dayNo()+1>r.conflict){r.conflict=0;A.rel(cur.id,9,'Kalian berbaikan',false);bus.emit('makeup',cur.id);return show({say:["Thanks. That means a lot. Let's move on.","Makasih. Itu berarti banget. Kita lanjut."],opts:back()})}if(g>0)return show({say:["I need a day. But thanks.","Aku butuh sehari. Tapi makasih."],opts:[{l:'Baik, besok aku ke sini lagi',fn:closeDlg}]});A.rel(cur.id,g<0?-5:0,g<0?'Permintaan maaf yang buruk':null,false);show({say:["That's not really an apology.","Itu bukan permintaan maaf."],opts:[{l:'Pergi',fn:closeDlg}]})}}))})}

/* ---------- aktivitas ---------- */
function doing(label,T,anim,cb){$('#busyt').textContent=label;$('#busyf').style.width='0';$('#busy').hidden=false;busy={t:0,T,cb};hero.play(anim)}
const daily=k=>S().did[k]==today();
const total=()=>basket.reduce((a,b)=>a+b[2],0);
function drawBasket(){const b=$('#basket');b.hidden=!int||int.key!='market';if(!b.hidden){const s=S(),sp=s.wk.paid;b.innerHTML=`<b>Keranjang ${aud(total())}</b>${basket.length?`<ul>${basket.map(x=>`<li>${x[1]} <span>$${x[2].toFixed(2).replace('.',',')}</span></li>`).join('')}</ul>`:'<p>Masih kosong</p>'}<small>Belanja minggu ini ${aud(sp)} dari anggaran $60. Bahan di rumah: ${s.inv.meal} porsi</small>`}}
const ACT={
 exit,reception(){G.places.home(['dorm','studio'])},hostelBoard(){S().flags.board=1;G.places.home(['share','scam'])},lease(){G.places.home(['share'])},
 bed(k){const s=S();if(s.home?.id!=k){G.bad();return G.toast(k=='share'?'Ini kamar orang lain. Sewa dulu lewat papan rumah.':'Ranjang ini belum kamu sewa. Tanya resepsionis.')}const h=hour();ask('Ranjangmu',h<18?'Masih siang. Mau istirahat?':'Waktunya tidur?',[{l:'Tidur sampai besok pagi',hl:1,fn:sleep},{l:'Tidur siang 2 jam',dis:daily('nap')||h>=21,async fn(){closeDlg();s.did.nap=today();await G.fade(()=>{G.chg({energy:9});skipTo(s.min+120)},'Dua jam kemudian')}}])},
 cook(){const s=S();if(s.inv.meal<1){G.bad();return G.toast('Tidak ada bahan. Beli di supermarket dulu.')}if(s.home?.id!=(int.key=='share'?'share':'dorm')&&!(int.key=='hostel'&&s.home?.id=='studio')){G.bad();return G.toast('Dapur ini hanya untuk penghuni.')}doing('Memasak',3.4,'Interact',()=>{s.inv.meal--;s.hunger=cl(s.hunger+48);G.chg({energy:6,mood:3});advance(40);G.ok();G.toast(`Kenyang. Sisa bahan ${s.inv.meal} porsi.`);bus.emit('cook')})},
 laundry(){const s=S(),c=int.key=='hostel'?4:0;if(s.flags.clean==s.week)return G.toast('Bajumu masih bersih minggu ini.');if(s.money<c)return G.toast('Uangmu tidak cukup.');doing('Mencuci baju',3,'Interact',()=>{s.flags.clean=s.week;G.chg({money:-c,mood:4});advance(50);G.ok();G.toast('Baju bersih. Peluang interview minggu ini naik.');bus.emit('laundry')})},
 shower(){if(daily('shower'))return G.toast('Kamu sudah mandi hari ini.');doing('Mandi',2.2,'Idle',()=>{S().did.shower=today();G.chg({mood:3,energy:3});advance(20);bus.emit('shower')})},
 clean(){if(daily('clean'))return G.toast('Dapur sudah bersih.');doing('Mencuci piring',3,'Interact',()=>{S().did.clean=today();G.chg({energy:-4,mood:4});advance(30);const m=npc.list.find(e=>e.c.role=='mate');if(m&&S().npc[m.id]?.met)A.rel(m.id,3,'Membersihkan dapur');G.ok();bus.emit('clean')})},
 wait(){const s=S(),o=[540,720,900,1080,1200,1320].filter(m=>m>s.min+20).slice(0,5);if(!o.length)return G.toast('Sudah malam. Lebih baik tidur.');ask('Duduk santai','Tunggu sampai jam berapa?',o.map(m=>({l:hhmm(m),async fn(){closeDlg();await G.fade(()=>{G.chg({energy:Math.min(6,(m-s.min)/60)});skipTo(m)},hhmm(m))}})))},
 order(){const s=S(),h=hour(),M=[['Flat white',s.flags.freeCoffee?0:5.5,{mood:4,energy:5},4],['Smashed avo di roti',19,{mood:6,energy:4},42],['Burger dan chips',17,{mood:5,energy:4},55],...(h>=17?[['Parmi dan satu schooner',32,{mood:10,energy:4,en:1},65]]:[])];const b=npc.get('mia')?.place=='cafe';ask('Kasir',b?'"What can I get you?" Mia menunggu di balik konter.':'"Hi, what can I get you?"',M.map(([t,c,f,hg])=>({l:`${t}, ${c?'$'+c.toFixed(2).replace('.',','):'gratis dari Mia'}`,dis:s.money<c,fn(){closeDlg();if(!c)s.flags.freeCoffee=0;doing(t,2,'Use_Item',()=>{s.hunger=cl(s.hunger+hg);G.chg({...f,money:-c});advance(25);G.ok();bus.emit('order')})}})))},
 staff(){const s=S(),K=['barista','kitchen','bar'].filter(k=>PLACES[s.city].jobs.includes(k));if(s.job&&K.includes(s.job.id))return ask('Area staf',`Shift ${JOBS[s.job.id].t} minggu ini siap dimulai.`,[{l:'Mulai shift minggu ini',hl:1,dis:s.energy<18,fn(){closeDlg();G.shift(s.job.id)}}]);ask('Area staf','Kafe ini sedang mencari orang.',K.map(k=>{const j=JOBS[k],m=j.req.filter(c=>!s.certs[c]).map(c=>CERTS[c].t),bl=s.block[k]>s.week;return{l:`Lamar ${j.t}, ${G.rt(j)} per jam${m.length?' (butuh '+m.join(', ')+')':s.en<j.en?' (Inggris '+j.en+')':bl?' (minggu depan)':''}`,dis:!!m.length||s.en<j.en||bl,fn(){closeDlg();G.interview(k)}}}))},
 events(){G.places.social()},
 shelf(k){const[n,L]=PRODUCTS[k];ask(n,L.some(p=>p[3].meal)?'Bandingkan harga per porsi sebelum memilih.':'Mau ambil yang mana?',L.map(p=>{const m=p[3].meal;return{l:`${p[1]}, $${p[2].toFixed(2).replace('.',',')}${m?` · ${m} porsi, $${(p[2]/m).toFixed(2).replace('.',',')} per porsi`:''}`,fn(){basket.push(p);G.snd(700,.06);closeDlg();hero.cur='';hero.play('Interact',1);drawBasket()}}}))},
 checkout(){const s=S();if(!basket.length)return G.toast('Keranjangmu masih kosong. Ambil barang dari rak.');const t=total();ask('Kasir',`Totalnya ${'$'+t.toFixed(2).replace('.',',')}. Saldo kamu ${aud(s.money)}.`,[{l:'Bayar',hl:1,dis:s.money<t,fn(){closeDlg();let m=0;for(const p of basket)for(const q in p[3]){s.inv[q]=(s.inv[q]||0)+p[3][q];if(q=='meal')m+=p[3][q]}s.wk.paid+=t;G.chg({money:-t});G.cash();advance(12);basket=[];drawBasket();bus.emit('shop');if(m>=5&&t<16)bus.emit('thrift');G.toast(m?`Dapat ${m} porsi bahan makanan. Tagihan makan mingguanmu ikut turun.`:'Terima kasih sudah belanja.')}},{l:'Kosongkan keranjang',fn(){basket=[];drawBasket();closeDlg()}}])},
 jobBoard(){G.places.jobs()},recruiter(){G.places.jobs()},
 interview(){const s=S();if(!s.pend)return G.toast('Lamar dulu lewat papan lowongan.');const k=s.pend;s.pend=null;G.interview(k)},
 agencyFront(){ask('Resepsionis agensi','"Lihat papan di sebelah kiri, pilih lowongan, lalu tunggu dipanggil ke ruang interview."',[])},
 teller(){G.places.bank()},
 advice(){const s=S();ask('Meja layanan nasabah',`Tabungan berbunga 4% per tahun, dihitung tiap minggu. Saldo tabunganmu ${aud(s.sav)}. Minggu ini kamu sudah menghabiskan ${aud(s.wk.paid)} untuk belanja.`,[])},
 atm(){const s=S();const draw=()=>G.open('ATM',`<dl class="rows big"><dt>Saldo harian</dt><dd>${aud(s.money)}</dd><dt>Tabungan</dt><dd>${aud(s.sav)}</dd></dl><h3>Setor ke tabungan</h3><div class="seg">${[100,200,500,1000].map(n=>btn('in:'+n,aud(n),'',s.money<n)).join('')}</div><h3>Tarik dari tabungan</h3><div class="seg">${[100,200,500,1000].map(n=>btn('out:'+n,aud(n),'',s.sav<n)).join('')}</div><p class="note">Sewa dan belanja memakai saldo harian. Tabungan dihitung di akhir permainan.</p>`,{in(n){n=+n;s.sav+=n;s.wk.saved+=n;G.chg({money:-n});G.cash();quests.tick();draw()},out(n){n=+n;s.sav-=n;s.wk.saved-=n;G.chg({money:n});draw()}});if(s.tfn==0)return G.toast('Buka rekening dulu di teller.');draw()},
};

/* ---------- jurnal ---------- */
function journal(tab='q'){const s=S(),q=quests,T=[['q','Quest'],['r','Relasi'],['h','Riwayat']];const row=x=>`<article class="qst ${x.type}"><h3>${x.t}</h3><p>${x.d}</p><ul class="goals">${x.obj.map((o,i)=>`<li class="${q.okObj(x,i)?'ok':''}">${o.t}${q.progress(x,i)}</li>`).join('')}</ul><p class="meta">${x.giver?'Dari: '+x.giver+' · ':''}Hadiah: ${Object.entries(x.rw).map(([k,v])=>k=='rel'?'hubungan':({money:'$'+v,energy:'energi '+v,mood:'mood '+v,en:'Inggris '+v})[k]).join(', ')}</p>${q.tracked()?.q.id==x.id?tag('Sedang dilacak','ok'):btn('t:'+x.id,'Lacak')}</article>`;
 const main=q.active().filter(x=>x.type=='main'),side=q.active().filter(x=>x.type!='main'),wk=ST.WEEKLY[s.week%ST.WEEKLY.length];
 const B={q:()=>`<p class="meta">Bab ${s.ch}: ${ST.CHAPTERS[s.ch-1].t}</p>${main.map(row).join('')||'<p>Tidak ada cerita utama yang aktif.</p>'}${side.length?'<h3>Sampingan</h3>'+side.map(row).join(''):''}<h3>Hari ini</h3><ul class="goals">${(s.daily||[]).map(d=>`<li class="${d.ok?'ok':''}">${ST.DAILY.find(x=>x[0]==d.k)[1]}</li>`).join('')}</ul><h3>Tantangan minggu ini</h3><ul class="goals"><li class="${wk[1](s)?'ok':''}">${wk[0]}</li></ul>`,
 r:()=>{const L=Object.entries(s.npc).filter(([,r])=>r.met).sort((a,b)=>b[1].rel-a[1].rel);return(s.prom?`<p class="warn">Janji: ${s.prom.t} dengan ${CAST[s.prom.npc].n}, ${DAYS[s.prom.day]} ${hhmm(s.prom.from*60)}.</p>`:'')+(L.map(([id,r])=>{const p=CAST[id]||profile(s,id);if(!p)return'';const e=npc.get(id);return`<article class="qst"><h3>${p.n}, ${p.job}</h3><div class="bar"><span>${LEVELS[levelOf(r.rel)][1].split(' ')[0]}</span><i style="background:#d8cba6"><b style="width:${r.rel}%;background:#00573f"></b></i></div><p>${CAST[id]?'Sifat: '+p.trait+'. ':''}${e?'Sekarang '+e.doing+'.':'Sedang di kota lain.'}</p>${r.conflict?tag('Sedang bertengkar','no'):''}${r.log.filter(x=>x.note).slice(-3).reverse().map(x=>`<p class="meta">Minggu ${x.w+1}: ${x.note}</p>`).join('')}</article>`}).join('')||'<p>Kamu belum kenal siapa pun. Coba ruang bersama di hostel.</p>')},
 h:()=>`<ul class="goals">${[...s.hist].reverse().map(x=>`<li>Minggu ${x.w+1}: ${esc(x.t)}</li>`).join('')||'<li>Belum ada cerita.</li>'}</ul><h3>Gedung yang pernah dimasuki</h3><p>${Object.keys(s.seen).filter(k=>k.startsWith('in:')).map(k=>{const[,a,c]=k.split(':');return INTERIORS[a].n+' '+PLACES[c].n}).join(', ')||'belum ada'}</p>`};
 G.open('Jurnal',`<div class="seg">${T.map(([k,t])=>btn('tab:'+k,t,k==tab?'on':'')).join('')}</div>${B[tab]()}`,{tab:journal,t(id){s.track=id;G.save();G.hud();journal('q')}})}
const tag=(t,c='')=>`<span class="tag ${c}">${t}</span>`;

/* ---------- kait dari game.js ---------- */
return{bus,quests,journal,npc,enter,exit,drop,talk,use,keys,dlgOn:()=>!!dlg,inside:()=>int,hero:()=>hero,blocked,skipTo,nextDay,A,ACT,townTick,townCam,hhmm,
 start(){const s=S();ST.migrate(s);if(!s.daily)rollDaily();quests.tick()},
 setTown(t){drop();town=t;closeDlg();$('#basket').hidden=true;if(live())TITLE.city=S().city;else TITLE.city=TITLE.base=t.pid;npc.setTown(t);npc.sync();refresh();setLight()},
 // faktor jam kerja: satu hari bebas, sesudahnya jam shift berkurang
 hours:()=>[1,1,.8,.6,.4,.2,.2][S().day]??1,
 food(base){const s=S(),n=Math.min(7,s.inv.meal);s.inv.meal-=n;return Math.max(base*.25,base-n*9)},
 rent:r=>S().flags.split&&S().home?.id=='share'?Math.round(r*.85):r,
 pay:g=>S().flags.letter?1.06*g:g,
 hire(k){const s=S();return(s.flags.ref?.[k]>=s.week-1?.35:0)+(s.flags.clean==s.week?.1:0)+(s.flags.jackRef&&JOBS[k].kind=='farm'?.5:0)},
 apply(k){if(int?.key!='agency')return false;S().pend=k;G.close();G.toast('Rekruter memanggilmu ke ruang interview di sebelah kanan.','ok');return true},
 onWeek(r,perf){const s=S(),w=ST.WEEKLY[(s.week-1)%ST.WEEKLY.length];if(perf!=null)s.wk.perf=Math.max(s.wk.perf,perf);if(w[1](s)){const{rel,...o}=w[2];for(const k in o)k=='money'?(s.money+=o[k],r.lines.push(['Bonus tantangan mingguan',o[k]])):s[k]=cl(s[k]+o[k]);r.notes.push('Tantangan mingguan selesai: '+w[0]+'.');void rel}s.sav*=1+.04/52;s.wk={perf:0,who:[],cook:0,saved:0,en:0,paid:0};weeklyDrift(s);
  if(r.days&&s.spec>=28&&!s.flags.pay){s.flags.pay=1;r.notes.push('Ada yang aneh di payslip: jamnya lebih sedikit dari catatanmu.')}
  if(perf!=null){s.day=0;s.min=510;s.hunger=75;rollDaily();const j=r.job;if(j&&j.kind=='farm'&&perf>=.75)quests.event('farm75')}promCheck();quests.tick()},
 stamp(first){if(first)bus.emit('stamp');bus.emit('photo');if(hour()>=22||hour()<5)bus.emit('nightphoto');advance(10);npc.sync()},
 goal(){const t=quests.tracked();return t?`<b>${t.q.t}</b> ${t.o.t}${quests.progress(t.q,Math.max(0,t.i))}`:`<b>Jalani harimu</b> ${!S().job?'Cari pekerjaan di agensi':S().energy<25?'Istirahat dulu, energimu tipis':'Kerja minggu ini, atau temui temanmu'}`},
 clockText:()=>`${DAYS[S().day]} ${hhmm(S().min)} · Minggu ${Math.min(S().week+1,52)}/52`,
 ending(tot,broke){const s=S(),e=ST.endings(s,tot,broke);return{...e,epi:ST.epilogue(s)}},drawBasket}}
