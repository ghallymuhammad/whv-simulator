// Cerita: bab, quest, adegan dialog, keputusan, aktivitas harian, tantangan mingguan, dan ending.
// Semua berupa data. Mesin quest ada di bagian bawah (class QuestManager).
import {PLACES,JOBS,RULES} from './data.js';
import {rec,levelOf,CAST} from './npc.js';

export const CHAPTERS=[
 {w:0,t:'Pertama Mendarat',s:'Koper, jet lag, dan daftar hal yang harus diurus. Cari kasur dulu, baru yang lain.'},
 {w:4,t:'Mulai Menapak',s:'Kamu sudah hafal jalan ke supermarket. Sekarang soal gaji, teman sekamar, dan rasa betah.'},
 {w:12,t:'Perjalanan Regional',s:'Hitungan 120 hari dimulai di luar kota besar. Bangun lebih pagi, langit lebih luas.'},
 {w:30,t:'Lebih dari Sekadar Visa',s:'Sisa visa makin pendek. Yang kamu bawa pulang bukan cuma uang.'}];
export const chapterAt=w=>CHAPTERS.filter(c=>w>=c.w).length;

const friends=(S,l=2)=>Object.values(S.npc).filter(r=>levelOf(r.rel)>=l).length;
const met=(S,id)=>!!S.npc[id]?.met,rel=(S,id)=>S.npc[id]?.rel||0,done=(S,q)=>S.q[q]?.s=='done',act=(S,q)=>S.q[q]?.s=='active';
const wealth=S=>S.money+S.sav,regJob=S=>S.job&&!JOBS[S.job.id].cash&&PLACES[S.city].area.includes(JOBS[S.job.id].kind);
export const helpers={friends,met,rel,done,act,wealth,regJob};

/* ---------- QUEST ----------
 type: main | side | npc | hidden. at: titik di kota untuk penanda.
 obj: {t, ok(S)} untuk kondisi, {t, ev, n} untuk menghitung peristiwa. auto: mulai sendiri saat pre terpenuhi. */
export const QUESTS=[
 {id:'m1',type:'main',ch:1,t:'Kasur pertama',d:'Cari hostel dan check-in sebelum malam.',at:'home',giver:'Terminal',pre:()=>true,obj:[{t:'Masuk ke hostel',ev:'enter:hostel',n:1},{t:'Sewa tempat tidur di resepsionis',ok:S=>!!S.home}],rw:{mood:8}},
 {id:'m2',type:'main',ch:1,t:'Orang pertama yang kamu kenal',d:'Ada orang dari Skotlandia di hostel yang sepertinya tahu segalanya.',at:'home',giver:'Alex',pre:S=>done(S,'m1'),obj:[{t:'Kenalan dengan Alex',ok:S=>met(S,'alex')}],rw:{mood:5,rel:{alex:4}}},
 {id:'m3',type:'main',ch:1,t:'Urusan administrasi',d:'Tanpa TFN pajakmu 45%. Tanpa nomor lokal, tidak ada yang bisa meneleponmu.',at:'bank',giver:'Alex',pre:S=>done(S,'m1'),obj:[{t:'Buka rekening dan daftar TFN di bank',ok:S=>S.tfn>0},{t:'Beli SIM card di supermarket',ok:S=>S.inv.sim>0}],rw:{mood:5,en:1}},
 {id:'m4',type:'main',ch:1,t:'Flat white, please',d:'Latihan bahasa Inggris paling murah adalah memesan kopi.',at:'cafe',giver:'Mia',pre:S=>done(S,'m1'),obj:[{t:'Pesan sesuatu di kafe',ev:'order',n:1},{t:'Kenalan dengan Mia',ok:S=>met(S,'mia')},{t:'Latihan bahasa Inggris sekali',ev:'english',n:1}],rw:{en:3,rel:{mia:4}}},
 {id:'m5',type:'main',ch:1,t:'Pekerjaan pertama',d:'Lihat papan lowongan di agensi, lalu hadapi interview.',at:'jobs',giver:'Rekruter',pre:S=>S.tfn>0&&!!S.home,obj:[{t:'Masuk ke agensi kerja',ev:'enter:agency',n:1},{t:'Dapatkan pekerjaan',ok:S=>!!S.job||S.worked>0}],rw:{mood:12}},
 {id:'m6',type:'main',ch:1,t:'Gaji pertama',d:'Uang masuk itu mudah hilang. Sisihkan sebagian.',at:'work',giver:'Kamu sendiri',pre:S=>done(S,'m5'),obj:[{t:'Selesaikan 2 minggu kerja',ok:S=>S.worked>=2},{t:'Simpan $500 di tabungan (ATM bank)',ok:S=>S.sav>=500}],rw:{mood:8}},
 {id:'m7',type:'main',ch:2,t:'Rumah yang sebenarnya',d:'Alex menemukan kamar kosong di share house. Putuskan kamu tinggal di mana.',at:'share',giver:'Alex',pre:S=>S.week>=4&&met(S,'alex'),obj:[{t:'Bicarakan dengan Alex',ok:S=>!!S.dec.house},{t:'Jalankan keputusanmu',ok:S=>S.dec.house=='hostel'||S.home?.id=='share'}],rw:{mood:8}},
 {id:'m8',type:'main',ch:2,t:'Piring siapa ini?',d:'Ada yang tidak pernah mencuci piring. Suasana rumah mulai dingin.',at:'share',giver:'Teman serumah',pre:S=>done(S,'m7')&&S.week>=5,obj:[{t:'Selesaikan masalah piring kotor',ok:S=>!!S.dec.dish}],rw:{en:2}},
 {id:'m9',type:'main',ch:2,t:'Suara yang lebih percaya diri',d:'Kamu mulai bercanda dalam bahasa Inggris, dan orang benar-benar tertawa.',at:'cafe',giver:'Mia',pre:S=>S.week>=4&&done(S,'m4'),obj:[{t:'Bahasa Inggris 55 atau lebih',ok:S=>S.en>=55},{t:'Punya satu teman (level Friend)',ok:S=>friends(S)>=1}],rw:{mood:12,en:2}},
 {id:'m10',type:'main',ch:3,t:'Kartu nama dari Jack',d:'Seorang supervisor kebun mencari pekerja. Ia sering ada di agensi pada jam kantor.',at:'jobs',giver:'Jack',pre:S=>S.week>=10,obj:[{t:'Bicara dengan Jack soal kerja regional',ok:S=>!!S.dec.regional},{t:'Mulai kerja yang dihitung untuk visa kedua',ok:S=>S.spec>0}],rw:{mood:8,rel:{jack:4}}},
 {id:'m11',type:'main',ch:3,t:'Separuh jalan',d:'Simpan semua payslip. Setiap hari dihitung.',at:'work',giver:'Jack',pre:S=>S.spec>0,obj:[{t:'Kumpulkan 60 hari kerja regional',ok:S=>S.spec>=60}],rw:{mood:10}},
 {id:'m12',type:'main',ch:3,t:'Payslip yang aneh',d:'Jam di payslip lebih sedikit dari jam yang kamu catat.',at:'work',giver:'Kamu sendiri',pre:S=>!!S.flags.pay,obj:[{t:'Putuskan apa yang kamu lakukan',ok:S=>!!S.dec.pay}],rw:{en:1}},
 {id:'m13',type:'main',ch:3,t:'Seratus dua puluh',d:'Angka yang kamu kejar sejak mendarat.',at:'work',giver:'Jack',pre:S=>done(S,'m11'),obj:[{t:`Kumpulkan ${RULES.specDays} hari kerja regional`,ok:S=>S.spec>=RULES.specDays}],fail:S=>S.week>=51&&S.spec<RULES.specDays,rw:{mood:20}},
 {id:'m14',type:'main',ch:4,t:'Setelah ini ke mana?',d:'Orang-orang mulai bertanya apa rencanamu. Kamu juga.',at:'photo',giver:'Kamu sendiri',pre:S=>S.week>=30,obj:[{t:'Tentukan arahmu setelah visa ini',ok:S=>!!S.dec.future}],rw:{mood:6}},
 {id:'m15',type:'main',ch:4,t:'Perjalanan terakhir',d:'Satu tempat lagi sebelum pulang. Foto landmark di kota yang belum pernah kamu kunjungi.',at:'travel',giver:'Sofia',pre:S=>S.week>=32&&!!S.dec.future,obj:[{t:'Dapatkan cap kota baru',ev:'stamp',n:1}],fail:S=>S.week>=51&&!S.q.m15?.c?.[0],rw:{mood:15}},
 {id:'m16',type:'main',ch:4,t:'Malam perpisahan',d:'Kumpul sekali lagi dengan orang yang membuat tahun ini berarti.',at:'cafe',giver:'Teman-temanmu',pre:S=>S.week>=46,obj:[{t:'Ajak seorang teman kumpul malam dan tepati',ev:'prom',n:1}],rw:{mood:15}},
 // sampingan dan quest karakter
 {id:'s_share',type:'side',ch:1,t:'Iklan yang terlalu murah',d:'Alex memberi alamat share house. Lihat papan rumahnya, dan bandingkan dengan iklan di hostel.',at:'share',giver:'Alex',pre:S=>S.flags.shareTip,obj:[{t:'Inspeksi share house',ev:'enter:share',n:1}],rw:{en:1,rel:{alex:4}}},
 {id:'s_loan',type:'npc',ch:2,t:'Utang teman',d:'Alex meminjam $200. Katanya tiga minggu.',at:'home',giver:'Alex',pre:S=>!!S.flags.loan,obj:[{t:'Selesaikan soal pinjaman dengan Alex',ok:S=>!!S.dec.loan}],rw:{mood:4}},
 {id:'s_oat',type:'npc',ch:1,t:'Darurat susu oat',d:'Mia kehabisan susu oat sebelum jam sibuk. Beli di supermarket dan antar ke kafe.',at:'social',giver:'Mia',pre:S=>S.flags.oat,obj:[{t:'Beli susu oat',ok:S=>S.inv.oat>0||S.flags.oatGiven},{t:'Serahkan ke Mia hari ini atau besok',ok:S=>!!S.flags.oatGiven}],fail:S=>S.flags.oat&&!S.flags.oatGiven&&(S.week*7+S.day)>S.flags.oat+1,onFail:(S,A)=>A.rel('mia',-5,'Susu oat tidak pernah datang'),rw:{money:15,rel:{mia:10}}},
 {id:'s_trial',type:'npc',ch:3,t:'Minggu percobaan',d:'Jack ingin melihat kamu bekerja, bukan mendengar kamu bercerita.',at:'work',giver:'Jack',pre:S=>S.flags.trial,obj:[{t:'Performa 75% atau lebih di kerja kebun',ev:'farm75',n:1}],rw:{rel:{jack:12},money:50}},
 {id:'s_route',type:'npc',ch:2,t:'Tiga foto untuk Sofia',d:'Sofia sedang membuat zine perjalanan. Ia butuh foto dari tiga kota.',at:'photo',giver:'Sofia',pre:S=>S.flags.route,obj:[{t:'Punya cap dari 3 kota',ok:S=>Object.keys(S.stamps).length>=3}],rw:{rel:{sofia:14},mood:10}},
 {id:'s_wash',type:'side',ch:1,t:'Baju bersih',d:'Kemeja interview terakhirmu bau rendang.',at:'home',giver:'Resepsionis',pre:S=>S.week>=1&&!!S.home,obj:[{t:'Cuci baju di laundry',ev:'laundry',n:1}],rw:{mood:4}},
 {id:'s_cook',type:'side',ch:2,t:'Dapur internasional',d:'Masak lima kali. Dompet dan teman sekamarmu akan berterima kasih.',at:'home',giver:'Kamu sendiri',pre:S=>S.week>=2,obj:[{t:'Masak 5 kali',ev:'cook',n:5}],rw:{mood:8,energy:5}},
 // tersembunyi: baru terlihat saat selesai
 {id:'h_night',type:'hidden',ch:1,t:'Lampu kota',d:'Kamu berdiri di depan landmark saat semua orang tidur.',at:'photo',giver:'',pre:()=>true,obj:[{t:'Foto landmark setelah pukul 22.00',ev:'nightphoto',n:1}],rw:{mood:14}},
 {id:'h_all',type:'hidden',ch:1,t:'Meja yang penuh',d:'Mia, Alex, Jack, dan Sofia. Empat orang asing yang sekarang menyimpan nomormu.',at:'cafe',giver:'',pre:()=>true,obj:[{t:'Semua karakter utama jadi Friend',ok:S=>Object.keys(CAST).every(k=>levelOf(rel(S,k))>=2)}],rw:{mood:20,en:4}},
 {id:'h_shop',type:'hidden',ch:1,t:'Pemburu harga',d:'Lima porsi makan dengan satu kali belanja di bawah $16.',at:'social',giver:'',pre:()=>true,obj:[{t:'Belanja hemat',ev:'thrift',n:1}],rw:{mood:6,money:10}},
];

/* ---------- ADEGAN DIALOG ----------
 npc: id karakter atau peran staf. say dan re: [Inggris, Indonesia]. Muncul sekali kecuali rep:1. */
export const SCENES=[
 {id:'a_meet',npc:'alex',meet:1,say:["Oh, a new face! I'm Alex. Glasgow. That bunk by the window? Broken. Don't ask.","Oh, wajah baru! Aku Alex, dari Glasgow. Ranjang dekat jendela itu? Rusak. Jangan tanya."],opts:[
  {l:'Hi Alex! I just landed. Any tips?',re:["Bank first, TFN second, SIM card third. Coffee whenever.","Bank dulu, TFN kedua, SIM card ketiga. Kopi kapan saja."],do:(S,A)=>A.rel('alex',5,'Minta tips di hari pertama')},
  {l:'Hai. Aku masih capek.',re:["Fair. Sleep. I'll be here, being useless.","Wajar. Tidur saja. Aku di sini, tidak berguna seperti biasa."],do:(S,A)=>A.rel('alex',3,'Kenalan singkat')}]},
 {id:'a_tip',npc:'alex',if:S=>act(S,'m3')||done(S,'m3')||S.week>=1,label:'Tanya soal tempat tinggal murah',say:["See the board? That 'luxury room for $120'? Fake. There's a real share house across from the cafe. Go look before you pay anyone.","Lihat papan itu? 'Kamar mewah $120' itu palsu. Ada share house asli di seberang kafe. Lihat dulu sebelum bayar siapa pun."],opts:[
  {l:'Makasih, aku cek ke sana.',re:["Tell them Alex sent you. Actually, don't.","Bilang Alex yang kirim. Eh, jangan deh."],do:(S,A)=>{S.flags.shareTip=1;S.scamWarn=1;A.rel('alex',3,'Memberi info share house')}}]},
 {id:'a_money',npc:'alex',if:S=>S.week>=3&&rel(S,'alex')>=15,label:'Alex kelihatan gelisah',say:["Listen... my pay's late and rent's due. Could you lend me two hundred? Three weeks, I swear.","Dengar... gajiku telat dan sewa jatuh tempo. Bisa pinjam dua ratus? Tiga minggu, sumpah."],opts:[
  {l:'Pinjamkan $200',if:S=>S.money>=200,re:["You're a legend. Seriously. Three weeks.","Kamu legenda. Serius. Tiga minggu."],do:(S,A)=>{S.money-=200;S.flags.loan=S.week+1;A.dec('loanGive','yes','Meminjami Alex $200');A.rel('alex',9,'Kamu meminjaminya $200',false)}},
  {l:'Bantu dia cari kerja di agensi',re:["Huh. That's... actually better. Come with me?","Hm. Itu... malah lebih baik. Temani aku?"],do:(S,A)=>{S.flags.alexJob=1;A.dec('loanGive','job','Membantu Alex mencari kerja');A.rel('alex',6,'Kamu membantunya mencari kerja',false);A.chg({energy:-6,en:1})}},
  {l:'Maaf, aku juga pas-pasan',re:["Nah, it's fine. Forget I asked.","Nggak apa-apa. Lupakan saja."],do:(S,A)=>{A.dec('loanGive','no','Menolak meminjami Alex');A.rel('alex',-4,'Kamu menolak meminjaminya')}}]},
 {id:'a_repay',npc:'alex',if:S=>S.flags.loan&&S.week+1>=S.flags.loan+3&&!S.dec.loan&&rel(S,'alex')>=35,label:'Soal uang yang dipinjam',say:["Here. Two hundred, plus twenty for not making it weird.","Ini. Dua ratus, tambah dua puluh karena kamu nggak bikin canggung."],opts:[{l:'Terima uangnya',re:["Now we're square. Drinks?","Sekarang lunas. Minum?"],do:(S,A)=>{A.chg({money:220});A.dec('loan','paid','Alex melunasi utangnya');A.rel('alex',6,'Melunasi utang',false)}}]},
 {id:'a_dodge',npc:'alex',if:S=>S.flags.loan&&S.week+1>=S.flags.loan+3&&!S.dec.loan&&rel(S,'alex')<35,label:'Soal uang yang dipinjam',say:["Yeah, about that... this month's been rough.","Iya, soal itu... bulan ini berat."],opts:[
  {l:'Tagih dengan tenang, boleh dicicil',re:["Okay. Here's one-twenty. I'm sorry, mate.","Oke. Ini seratus dua puluh. Maaf ya."],do:(S,A)=>{A.chg({money:120,en:1});A.dec('loan','part','Alex membayar sebagian');A.rel('alex',3,'Menagih dengan tenang',false)}},
  {l:'Marah di depan semua orang',re:["Wow. Right in front of everyone. Cheers.","Wow. Di depan semua orang. Makasih."],do:(S,A)=>{A.dec('loan','fight','Bertengkar soal utang');A.conflict('alex','Kamu mempermalukannya soal utang')}},
  {l:'Relakan saja',re:["You don't have to... thank you. Really.","Kamu nggak harus... makasih. Sungguh."],do:(S,A)=>{A.dec('loan','gift','Merelakan utang Alex');A.rel('alex',12,'Kamu merelakan utangnya',false)}}]},
 {id:'a_house',npc:'alex',if:S=>act(S,'m7')&&!S.dec.house,label:'Bicarakan kamar di share house',say:["Two rooms are free across from the cafe. Split the bills with me? Or stay here and keep smelling socks.","Ada dua kamar kosong di seberang kafe. Patungan denganku? Atau tetap di sini mencium bau kaus kaki."],opts:[
  {l:'Ayo pindah bareng',re:["Yes! I call the bigger shelf in the fridge.","Yes! Rak kulkas yang besar punyaku."],do:(S,A)=>{S.flags.alexHome='share';A.dec('house','alex','Pindah ke share house bersama Alex');A.rel('alex',9,'Pindah rumah bersama',false)}},
  {l:'Aku pindah sendiri saja',re:["Ouch. But I get it.","Aduh. Tapi aku paham."],do:(S,A)=>{A.dec('house','solo','Pindah ke share house tanpa Alex');A.rel('alex',-3,'Kamu memilih pindah sendiri')}},
  {l:'Aku betah di hostel',re:["Ha! Sock solidarity. Respect.","Ha! Solidaritas kaus kaki. Salut."],do:(S,A)=>{A.dec('house','hostel','Tetap tinggal di hostel');A.rel('alex',4,'Tetap di hostel bersamanya')}}]},
 ...[['mate',S=>S.home?.id=='share'],['alex',S=>S.home?.id!='share']].map(([npc,c])=>({id:'dish_'+npc,npc,if:S=>act(S,'m8')&&!S.dec.dish&&c(S),label:'Soal piring kotor',say:["Those plates? Not mine. I think. Maybe two of them.","Piring itu? Bukan punyaku. Kayaknya. Mungkin dua."],opts:[
  {l:'Ajak bikin jadwal piket bersama',re:["A roster? Fine. But you draw it.","Jadwal? Oke. Tapi kamu yang bikin."],do:(S,A)=>{A.dec('dish','talk','Membuat jadwal piket');A.relNow(8,'Membuat jadwal piket bersama');A.chg({en:2,mood:6})}},
  {l:'Cuci semuanya diam-diam',re:["Oh. They're clean. Magic.","Oh. Sudah bersih. Ajaib."],do:(S,A)=>{A.dec('dish','quiet','Mencuci semua piring sendiri');A.relNow(3,'Mencuci piringnya');A.chg({energy:-10,mood:-4})}},
  {l:'Tempel catatan sarkastis di kulkas',re:["'The sink is not a museum'? Really?","'Wastafel bukan museum'? Serius?"],do:(S,A)=>{A.dec('dish','note','Menempel catatan sarkastis');A.conflictNow('Catatan sarkastis di kulkas');A.chg({mood:3})}}]})),
 {id:'mi_meet',npc:'mia',meet:1,say:["Hi, welcome in! I'm Mia. First time? You've got that 'what is a flat white' look.","Hai, selamat datang! Aku Mia. Pertama kali? Mukamu seperti bertanya 'flat white itu apa'."],opts:[
  {l:'Yes! Teach me how to order properly?',re:["Love that. Small, medium, large. Milk type. Name. Easy.","Suka semangatmu. Ukuran, jenis susu, nama. Gampang."],do:(S,A)=>A.rel('mia',6,'Minta diajari cara memesan')},
  {l:'Kopi di kampungku lebih enak',re:["Oh, fighting words! Bring me some, then.","Wah, nantang! Bawakan aku, dong."],do:(S,A)=>A.rel('mia',4,'Bercanda soal kopi Indonesia')}]},
 {id:'mi_oat',npc:'mia',if:S=>rel(S,'mia')>=12&&!S.flags.oat,label:'Mia terlihat panik',say:["We're out of oat milk and the lunch rush hates me already. Could you grab some? I'll pay you back.","Susu oat habis dan jam sibuk siang sudah membenciku. Bisa belikan? Nanti kuganti."],opts:[
  {l:'Siap, aku ke supermarket',re:["Hero. Today or tomorrow morning, yeah?","Pahlawan. Hari ini atau besok pagi, ya?"],do:(S,A)=>{S.flags.oat=S.week*7+S.day;A.rel('mia',2,'Berjanji membelikan susu oat')}},
  {l:'Maaf, aku harus pergi',re:["No stress. I'll tell them soy is trendy.","Santai. Aku bilang saja kedelai lagi tren."],do:(S,A)=>{S.flags.oat=0;S.flags.oatNo=1}}]},
 {id:'mi_oat2',npc:'mia',if:S=>act(S,'s_oat')&&S.inv.oat>0,label:'Serahkan susu oat',say:["You actually did it! Okay, next flat white is on me.","Kamu beneran beli! Oke, flat white berikutnya aku yang bayar."],opts:[{l:'Sama-sama!',re:["See? You're a local already.","Tuh kan? Kamu sudah seperti orang sini."],do:(S,A)=>{S.inv.oat--;S.flags.oatGiven=1;S.flags.freeCoffee=1}}]},
 {id:'mi_bbq',npc:'mia',if:S=>S.week>=8&&rel(S,'mia')>=40,label:'Mia mengundangmu',say:["My family's doing a barbie on Sunday. Mum wants to meet 'the rendang person'.","Keluargaku bikin barbie hari Minggu. Ibu mau ketemu 'orang rendang' itu."],opts:[
  {l:'Aku datang, bawa rendang!',if:S=>S.inv.meal>=2,re:["Mum cried. Good crying. She wants the recipe.","Ibu menangis. Menangis senang. Dia minta resepnya."],do:(S,A)=>{S.inv.meal-=2;A.chg({mood:22,en:3});A.rel('mia',10,'Makan bersama keluarganya',false)}},
  {l:'Aku datang, tapi tangan kosong',re:["Just bring yourself. And sunscreen.","Bawa diri saja. Dan sunscreen."],do:(S,A)=>{A.chg({mood:15,en:2});A.rel('mia',6,'Makan bersama keluarganya',false)}}]},
 {id:'mi_future',npc:'mia',if:S=>S.week>=33&&rel(S,'mia')>=40,label:'Mia bertanya soal rencanamu',say:["So... are you leaving me with these customers forever?","Jadi... kamu bakal ninggalin aku dengan pelanggan-pelanggan ini selamanya?"],opts:[
  {l:'Aku mau coba visa kedua',re:["Good. Your job here isn't finished.","Bagus. Urusanmu di sini belum selesai."],do:(S,A)=>{A.dec('future','stay','Ingin lanjut dengan visa berikutnya');A.rel('mia',5,'Cerita soal masa depan')}},
  {l:'Aku akan pulang, tapi bukan selamanya',re:["Then I'm visiting. I want that coffee.","Kalau begitu aku yang berkunjung. Aku mau kopi itu."],do:(S,A)=>{A.dec('future','home','Pulang ke Indonesia dengan bekal baru');A.rel('mia',5,'Cerita soal masa depan')}}]},
 {id:'j_meet',npc:'jack',meet:1,say:["Jack. I run a crew out of town. You afraid of early mornings?","Jack. Aku memimpin tim kerja di luar kota. Kamu takut bangun pagi?"],opts:[
  {l:'No, sir. When do you start?',re:["Five-thirty. And it's Jack, not sir.","Setengah enam. Dan panggil Jack, bukan sir."],do:(S,A)=>A.rel('jack',6,'Tidak takut bangun pagi')},
  {l:'Tergantung bayarannya',re:["Straight answer. Award rate, payslip every week.","Jawaban jujur. Upah sesuai award, payslip tiap minggu."],do:(S,A)=>A.rel('jack',4,'Bertanya jujur soal upah')}]},
 {id:'j_offer',npc:'jack',if:S=>S.week>=10&&!S.dec.regional,label:'Tanya kerja yang dihitung untuk visa kedua',say:["You need 120 days, right? I've got rows of vines and not enough hands. Turn up on time and I'll vouch for you.","Kamu butuh 120 hari, kan? Aku punya barisan anggur dan kurang orang. Datang tepat waktu, aku jadi referensimu."],opts:[
  {l:'Saya ambil. Tolong jadi referensi saya.',re:["Done. Use my name at any farm job.","Beres. Pakai namaku di lowongan kebun mana pun."],do:(S,A)=>{S.flags.jackRef=1;S.flags.trial=1;A.dec('regional','jack','Menerima tawaran Jack');A.rel('jack',6,'Menerima tawarannya',false)}},
  {l:'Saya mau cari di hospitality regional',re:["Up north, then. Cairns, Broome, Darwin. Counts there, not here.","Berarti ke utara. Cairns, Broome, Darwin. Di sana dihitung, di sini tidak."],do:(S,A)=>{A.dec('regional','hosp','Mencari kerja hospitality regional');A.rel('jack',2,'Jujur soal pilihanmu');A.chg({en:1})}},
  {l:'Belum yakin saya butuh visa kedua',re:["Honest. Door's open till it isn't.","Jujur. Pintu terbuka sampai tertutup."],do:(S,A)=>A.dec('regional','wait','Belum yakin soal visa kedua')}]},
 {id:'j_letter',npc:'jack',if:S=>done(S,'s_trial')&&rel(S,'jack')>=40&&!S.flags.letter,label:'Minta surat rekomendasi',say:["Never late. Never whinged. Here, signed and everything.","Tidak pernah telat, tidak pernah mengeluh. Ini, lengkap dengan tanda tangan."],opts:[{l:'Terima kasih, Jack.',re:["Don't thank me. You did the rows.","Jangan berterima kasih. Kamu yang mengerjakan barisannya."],do:(S,A)=>{S.flags.letter=1;A.rel('jack',6,'Menulis surat rekomendasi',false);A.chg({mood:10})}}]},
 {id:'so_meet',npc:'sofia',meet:1,say:["Wait, don't move. The light is perfect. ...Got it! I'm Sofia. You looked very lost and very cinematic.","Tunggu, jangan bergerak. Cahayanya pas. ...Dapat! Aku Sofia. Kamu kelihatan sangat tersesat dan sangat sinematik."],opts:[
  {l:'Can I see the photo?',re:["Only if you tell me where you're from.","Boleh, asal ceritakan kamu dari mana."],do:(S,A)=>A.rel('sofia',6,'Melihat hasil fotonya')},
  {l:'Aku memang tersesat.',re:["Best way to see a city.","Cara terbaik melihat kota."],do:(S,A)=>A.rel('sofia',5,'Mengaku tersesat')}]},
 {id:'so_route',npc:'sofia',if:S=>rel(S,'sofia')>=15&&!S.flags.route,label:'Lihat peta perjalanan Sofia',say:["I'm making a zine: three cities, three strangers' photos. Want to be one of my strangers?","Aku bikin zine: tiga kota, foto dari tiga orang asing. Mau jadi salah satu orang asingku?"],opts:[{l:'Mau! Aku kumpulkan fotonya.',re:["Landmarks at golden hour, please. No thumbs in frame.","Landmark saat sore keemasan, ya. Jangan ada jempol."],do:(S,A)=>{S.flags.route=1;A.rel('sofia',4,'Ikut proyek zine')}},{l:'Nanti saja',re:["Okay. The zine waits. I don't.","Oke. Zine-nya menunggu. Aku tidak."],do:(S,A)=>{S.flags.routeNo=1}}]},
 {id:'so_last',npc:'sofia',if:S=>S.week>=30&&!S.dec.future,label:'Sofia bertanya soal masa depanmu',say:["Visa ends, then what? Please don't say 'office'.","Visa habis, lalu apa? Tolong jangan bilang 'kantor'."],opts:[
  {l:'Keliling dulu sebelum memutuskan',re:["That IS a decision. A great one.","Itu juga keputusan. Yang hebat."],do:(S,A)=>{A.dec('future','roam','Menghabiskan sisa visa dengan berkeliling');A.rel('sofia',7,'Memilih berkeliling',false)}},
  {l:'Lanjut visa kedua',re:["Then we meet again. I'll bring the zine.","Berarti kita ketemu lagi. Kubawakan zine-nya."],do:(S,A)=>{A.dec('future','stay','Ingin lanjut dengan visa berikutnya');A.rel('sofia',4,'Cerita soal masa depan')}},
  {l:'Pulang dan bangun sesuatu',re:["Send me the address. I'm terrible at staying away.","Kirim alamatnya. Aku payah dalam menjauh."],do:(S,A)=>{A.dec('future','home','Pulang ke Indonesia dengan bekal baru');A.rel('sofia',4,'Cerita soal masa depan')}}]},
 {id:'st_meet',npc:'staff',meet:1,say:["G'day! Let me know if you need a hand.","Halo! Bilang saja kalau butuh bantuan."],opts:[{l:'Thanks! I\'m new here.',re:["Aren't we all. Welcome.","Semua juga pernah. Selamat datang."],do:(S,A)=>A.relNow(4,'Berkenalan')}]},
];

/* ---------- KARTU KEPUTUSAN: muncul di pagi hari tanpa NPC ---------- */
export const CARDS=[
 {id:'c_pay',if:S=>act(S,'m12')&&!S.dec.pay,t:'Payslip yang aneh',x:'Catatanmu 36 jam. Payslip-nya 30 jam. Selisihnya dua ratus dolar lebih, dan ini bukan pertama kali.',opts:[
  {l:'Tanya supervisor dengan bukti catatan jam',re:'Supervisor memeriksa, minta maaf, dan memperbaiki payslip. Kamu belajar mencatat jam itu penting.',do:(S,A)=>{A.dec('pay','talk','Bertanya dengan bukti');A.chg({money:210,en:3,mood:6})}},
  {l:'Lapor ke Fair Work Ombudsman',re:'Prosesnya dua minggu. Selisihnya dibayar penuh, dan tiga pekerja lain ikut berani bicara.',do:(S,A)=>{A.dec('pay','fairwork','Melapor ke Fair Work');A.chg({money:260,en:2,energy:-6});if(S.npc.jack?.met)A.rel('jack',5,'Berani melapor soal upah',false)}},
  {l:'Diam saja, takut kehilangan kerja',re:'Tidak ada yang berubah. Uangnya tidak kembali, dan rasanya mengganjal.',do:(S,A)=>{A.dec('pay','silent','Diam soal payslip');A.chg({mood:-14})}}]},
 {id:'c_future',if:S=>S.week>=36&&!S.dec.future,t:'Telepon dari rumah',x:'"Jadi pulangnya kapan, Nak?" Pertanyaan sederhana yang tidak bisa kamu jawab dengan cepat.',opts:[
  {l:'"Aku mau coba visa kedua, Bu."',re:'Hening sebentar. Lalu: "Yang penting makan yang bener."',do:(S,A)=>A.dec('future','stay','Ingin lanjut dengan visa berikutnya')},
  {l:'"Setelah visanya habis. Aku punya rencana."',re:'Kamu bisa mendengar ibumu tersenyum.',do:(S,A)=>A.dec('future','home','Pulang ke Indonesia dengan bekal baru')},
  {l:'"Aku mau keliling dulu."',re:'"Kirim fotonya ya. Yang banyak."',do:(S,A)=>A.dec('future','roam','Menghabiskan sisa visa dengan berkeliling')}]},
 {id:'c_home',if:S=>S.week>=15&&S.mood<45,t:'Malam yang panjang',x:'Tiba-tiba semuanya terasa jauh. Bau masakan rumah, suara motor di gang, orang yang mengerti leluconmu.',opts:[
  {l:'Telepon keluarga sampai tengah malam',re:'Matamu bengkak, tapi dadamu lebih ringan.',do:(S,A)=>{A.chg({mood:14,energy:-6})}},
  {l:'Ketuk pintu teman',re:'Tidak banyak bicara. Cuma teh dan duduk bersama. Cukup.',do:(S,A)=>{const k=Object.keys(S.npc).filter(i=>S.npc[i].rel>=40)[0];if(k){A.rel(k,6,'Menemanimu di malam yang berat',false);A.chg({mood:20})}else A.chg({mood:4})}}]},
];

/* ---------- OBROLAN ---------- */
export const TOPICS={
 kopi:['Kopi',[["People here judge you by your coffee order. I'm not joking.","Orang sini menilaimu dari pesanan kopimu. Aku serius."],["Never say 'just normal coffee'. There is no normal.","Jangan bilang 'kopi biasa'. Tidak ada yang biasa."]]],
 makanan:['Makanan',[["You put chilli on EVERYTHING? Respect.","Kamu kasih cabai di SEMUA makanan? Salut."],["Have you tried a meat pie from the servo? Life-changing. Or ending.","Sudah coba meat pie dari pom bensin? Mengubah hidup. Atau mengakhirinya."]]],
 kampung:['Kampung halaman',[["So seventeen thousand islands, and you came to this one?","Jadi ada tujuh belas ribu pulau, dan kamu malah ke yang ini?"],["What do you miss the most? Besides your mum's cooking.","Apa yang paling kamu rindukan? Selain masakan ibumu."]]],
 perjalanan:['Perjalanan',[["The best road trips start with a bad idea and a full tank.","Road trip terbaik dimulai dari ide buruk dan tangki penuh."],["Drive at dusk and you'll meet a roo. Not in a nice way.","Menyetir saat senja berarti ketemu kanguru. Bukan dengan cara menyenangkan."]]],
 kerja:['Kerjaan',[["Write down your hours. Every shift. Trust me.","Catat jam kerjamu. Setiap shift. Percaya aku."],["A good boss gives you a payslip without being asked.","Bos yang baik memberi payslip tanpa diminta."]]],
 olahraga:['Olahraga',[["Which footy team do you follow? Careful, there's a wrong answer.","Kamu dukung tim footy mana? Hati-hati, ada jawaban yang salah."],["Cricket? It's simple. It takes five days and then it rains.","Kriket? Sederhana. Lima hari, lalu hujan."]]],
 alam:['Alam dan hewan',[["Swooping season. Draw eyes on the back of your hat.","Musim magpie menyambar. Gambar mata di belakang topimu."],["If a spider's big, it's fine. It's the small ones.","Kalau laba-labanya besar, aman. Yang kecil itu masalah."]]],
 uang:['Biaya hidup',[["Rent went up again. The house did not get better.","Sewa naik lagi. Rumahnya tidak jadi lebih bagus."],["Shop after six. Half the bakery's marked down.","Belanja setelah jam enam. Separuh roti diskon."]]],
};
export const REPLY={like:[["Ha! Finally, someone gets it.","Ha! Akhirnya ada yang paham."],["I could talk about this all day.","Aku bisa ngobrolin ini seharian."]],ok:[["Yeah, true that.","Iya, benar juga."],["Huh. Never thought of it like that.","Hm. Nggak pernah kepikiran begitu."]],no:[["Mm. Can we talk about something else?","Mm. Bisa ganti topik?"]],rep:[["You already told me that one, mate.","Yang itu sudah kamu ceritakan."]]};
// latihan bahasa Inggris: [ucapan NPC, jawaban (pertama benar), penjelasan]
export const ENGLISH=[
 ["How ya going?",["Good thanks, you?","I'm going to the market.","By bus."],"Artinya 'apa kabar', bukan 'naik apa'."],
 ["Wanna grab some brekkie this arvo?",["Brekkie in the afternoon? You mean a late one!","Who is Brekkie?","No, I already have a car."],"Brekkie = breakfast, arvo = afternoon."],
 ["Bring a plate on Sunday, yeah?",["Sure, I'll cook something to share.","I'll bring an empty plate.","How many plates do you need to buy?"],"'Bring a plate' artinya bawa makanan untuk berbagi."],
 ["I'm flat out today, sorry.",["No worries, talk when you're free.","You should stand up.","Is the tyre broken?"],"Flat out = sangat sibuk."],
 ["She'll be right!",["Okay, I'll try not to worry.","Who is she?","No, she is wrong."],"Artinya 'semua akan baik-baik saja'."],
 ["Can you shout me a coffee?",["Sure, my treat. Flat white?","COFFEE!","Why should I yell?"],"Shout = mentraktir."],
 ["That's heaps good, hey.",["Yeah, I really like it too.","Hey yourself.","How many heaps?"],"Heaps = sangat. Khas South Australia."],
 ["Are you keen?",["Yeah, I'm in. What time?","No, I'm Indonesian.","My name is not Keen."],"Keen = berminat."],
 ["Reckon it'll rain?",["Looks like it. I'd take a jacket.","I don't reckon you.","Rain is a person?"],"Reckon = pikir atau rasa."],
 ["Yeah, nah, I'm good.",["All right, maybe next time.","Yes or no?","Great, let's go then!"],"'Yeah, nah' biasanya berarti tidak, dengan sopan."],
 ["Could you give me a hand with this?",["Of course. Which end do I lift?","Left or right hand?","No, I need both."],"Give a hand = membantu."],
 ["No dramas, we'll sort it out.",["Thanks, I appreciate it.","I don't watch dramas.","What is the story?"],"No dramas = tidak masalah."],
];
export const INVITES=[
 {k:'cafe',l:'Makan malam di pub',place:'cafe',spot:'t4b',me:{x:.2,z:5.4},from:18,to:21.5,cost:32,fx:{mood:16,energy:4,en:2},rel:9,done:'Kalian makan parmi dan tertawa terlalu keras.'},
 {k:'photo',l:'Jalan sore ke landmark',place:'photo',spot:'p2',from:15,to:18.5,cost:0,fx:{mood:13,energy:-4},rel:8,done:'Kalian duduk sampai langit berubah warna.'},
 {k:'hostel',l:'Masak bareng di hostel',place:'hostel',spot:'k2',from:18,to:21.5,cost:0,meal:1,fx:{mood:14,energy:6},rel:9,done:'Dapur penuh asap, tapi semua piring kosong.'},
];

/* ---------- HARIAN & MINGGUAN ---------- */
export const DAILY=[['cook','Masak satu kali',{energy:4,mood:3}],['talk','Ngobrol dengan seseorang',{mood:5}],['english','Latihan bahasa Inggris',{en:2}],['clean','Bersih-bersih rumah',{mood:5}],['order','Beli sesuatu di kafe',{mood:5}],['shower','Mandi sebelum keluar',{mood:3}],['photo','Ambil foto landmark',{mood:5}],['shop','Belanja bahan makanan',{mood:3,energy:2}]];
export const WEEKLY=[['Kerja dengan performa 85% atau lebih',S=>S.wk.perf>=.85,{money:60}],['Ngobrol dengan 3 orang berbeda',S=>S.wk.who.length>=3,{mood:12}],['Masak 3 kali',S=>S.wk.cook>=3,{energy:10,mood:4}],['Setor $200 ke tabungan',S=>S.wk.saved>=200,{mood:10}],['Latihan bahasa Inggris 3 kali',S=>S.wk.en>=3,{en:3}]];

/* ---------- ENDING ---------- */
const c01=v=>Math.max(0,Math.min(1,v));
export function endings(S,tot,broke){const f=friends(S),st=Object.keys(S.stamps).length,cf=friends(S,3),v2=S.spec>=RULES.specDays,qd=Object.values(S.q).filter(q=>q.s=='done').length;
 const E=[
  {k:'fin',t:'Financial Success',s:'Tabungan yang Bicara',v:.55*c01(tot/24000)+.25*c01(S.worked/34)+.2*c01(S.sav/8000),ok:tot>=12000,x:'Kamu pulang dengan angka di rekening yang dulu cuma ada di catatan. Setiap dolar punya cerita: shift pagi, mi instan, dan kata "nanti saja" yang kamu ucapkan pada banyak hal.'},
  {k:'visa',t:'Visa Achievement',s:'Seratus Dua Puluh Hari',v:.6*c01(S.spec/RULES.specDays)+.2*c01(S.mood/80)+.2*(S.dec.pay=='silent'?.2:S.dec.regional&&S.dec.regional!='wait'?1:.6),ok:v2,x:'Semua payslip tersusun rapi di satu map. Kamu tahu bau tanah basah jam lima pagi, dan kamu tahu kamu sanggup.'},
  {k:'adv',t:'Australian Adventure',s:'Peta yang Penuh Coretan',v:.6*c01(st/7)+.2*c01(rel(S,'sofia')/60)+.2*c01(S.mood/80)+(S.dec.future=='roam'?.08:0),ok:st>=4,x:'Kamu tidak ingat semua nama motelnya, tapi kamu ingat warna langit di setiap kota. Zine Sofia memuat satu fotomu di halaman tengah.'},
  {k:'grow',t:'Personal Growth',s:'Orang yang Berbeda',v:.4*c01((S.en-35)/45)+.4*c01((f+cf)/5)+.2*c01(qd/14),ok:S.en>=60&&f>=2,x:'Kamu datang takut salah ucap. Kamu pulang dengan lelucon dalam dua bahasa dan orang-orang yang akan mengirimimu pesan saat ulang tahun.'},
  {k:'new',t:'New Beginning',s:'Pintu Berikutnya',v:(v2?.5:0)+.2*c01(S.en/65)+.15*c01(f/2)+.15*c01(tot/10000)+(S.dec.future=='stay'?.1:0),ok:v2&&S.dec.future=='stay'&&tot>=5000,x:'Ini bukan akhir. Kamu mendaftar, menunggu undangan, dan sudah tahu tempat tidur mana di hostel yang rusak.'}];
 const sv={k:'surv',t:'Survival Ending',s:'Masih Berdiri',v:0,x:broke?'Uangnya habis lebih cepat dari visanya. Kamu pulang lebih awal, dengan koper yang lebih ringan dan pelajaran yang mahal. Kamu tetap pernah mencoba.':'Tidak semua target tercapai. Tapi kamu bertahan setahun di negara orang, dan itu tidak pernah kecil.'};
 const L=E.filter(e=>e.ok&&e.v>=.5).sort((a,b)=>b.v-a.v);return{best:broke||!L.length?sv:L[0],all:[...E,sv],also:broke?[]:L.slice(1)}}
export function epilogue(S){const o=[];for(const id in CAST){const r=S.npc[id];if(!r?.met)continue;const l=levelOf(r.rel),n=CAST[id].n;o.push(r.conflict?`${n} tidak datang ke bandara. Kamu masih menyimpan pesan yang tidak pernah terkirim.`:[`${n} mungkin lupa namamu. Kamu tidak lupa namanya.`,`${n} melambaikan tangan dari jauh. Kenalan yang baik.`,`${n} mengantarmu dan berpura-pura matanya kemasukan debu.`,`${n} memelukmu lama sekali, lalu bilang, "This isn't goodbye, yeah?"`][l])}return o}

/* ---------- MESIN QUEST ---------- */
export class QuestManager{
 constructor(getS,api){this.S=getS;this.A=api}
 def(id){return QUESTS.find(q=>q.id==id)}
 state(id){return this.S().q[id]?.s||'locked'}
 // peristiwa menambah penghitung objektif yang cocok
 event(k,n=1){const S=this.S();for(const q of QUESTS){const r=S.q[q.id];if(q.type=='hidden'&&!r&&q.pre(S))S.q[q.id]={s:'active',c:{},w:S.week};const x=S.q[q.id];if(x?.s!='active')continue;q.obj.forEach((o,i)=>{if(o.ev==k)x.c[i]=Math.min(o.n,(x.c[i]||0)+n)})}this.tick()}
 okObj(q,i){const S=this.S(),o=q.obj[i],r=S.q[q.id];return o.ok?!!o.ok(S):(r?.c[i]||0)>=o.n}
 tick(){const S=this.S(),ch=chapterAt(S.week);let moved=true,guard=0;while(moved&&guard++<6){moved=false;for(const q of QUESTS){let r=S.q[q.id];if(!r){if(q.ch<=ch&&q.pre(S)){r=S.q[q.id]={s:'active',c:{},w:S.week};moved=true;if(q.type!='hidden')this.A.started(q)}else continue}
   if(r.s!='active')continue;if(q.obj.every((_,i)=>this.okObj(q,i))){r.s='done';r.e=S.week;moved=true;this.A.reward(q.rw);this.A.finished(q)}else if(q.fail?.(S)){r.s='failed';r.e=S.week;moved=true;q.onFail?.(S,this.A);this.A.failed(q)}}}}
 active(){const S=this.S();return QUESTS.filter(q=>q.type!='hidden'&&S.q[q.id]?.s=='active')}
 tracked(){const S=this.S(),a=this.active();const p=a.find(q=>q.id==S.track)||a.find(q=>q.type=='main'&&!(q.id=='m13'||q.id=='m11'))||a[0];if(!p)return null;const i=p.obj.findIndex((_,j)=>!this.okObj(p,j));return{q:p,o:p.obj[Math.max(0,i)],i}}
 progress(q,i){const o=q.obj[i];return o.ev&&o.n>1?` (${this.S().q[q.id]?.c[i]||0}/${o.n})`:''}
}

/* ---------- SAVE: versi & migrasi ---------- */
export const SAVE_V=2;
export function migrate(S){if((S.v||1)>=SAVE_V)return S;const old=S.week>0||S.worked>0;
 const def={base:S.city,day:0,min:510,hunger:80,sav:0,inv:{meal:0,oat:0,choc:0,sim:0,snack:0},npc:{},q:{},flags:{},dec:{},hist:[],seen:{},seenScene:{},prom:null,ch:1,daily:null,wk:{perf:0,who:[],cook:0,saved:0,en:0,paid:0},dayc:{}};
 for(const k in def)S[k]??=def[k];S.v=SAVE_V;
 // Save lama: bab mengikuti minggu, quest bab sebelumnya dianggap selesai agar cerita lanjut dari posisi sekarang
 if(old){S.migrated=1;S.ch=chapterAt(S.week);S.inv.sim=1;for(const q of QUESTS)if(q.type=='main'&&q.ch<S.ch)S.q[q.id]={s:'done',c:{},w:S.week,e:S.week,old:1};if(S.ch>2)S.dec.house??=S.home?.id=='share'?'solo':'hostel';S.hist.push({w:S.week,t:'Cerita dimulai dari save lama'})}
 return S}

