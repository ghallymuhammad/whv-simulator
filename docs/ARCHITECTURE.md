# Arsitektur: cerita, NPC hidup, dan interior

Dokumen ini menjelaskan branch `feature/living-world-story-interiors`.

## Modul

| File | Tanggung jawab |
|---|---|
| `game.js` | Loop, layar, ekonomi mingguan (`calc`), panel, minigame, kontrol kota |
| `life.js` | Penghubung. Jam harian, masuk dan keluar gedung, dialog, aktivitas, jurnal, serta kait ke `game.js` |
| `story.js` | Data bab, quest, adegan dialog, kartu keputusan, ending. Juga `QuestManager` dan migrasi save |
| `npc.js` | Profil, jadwal, relasi, ingatan, rute di kota. `NPCManager` menggerakkan semua orang |
| `interiors.js` | Registry templat, `Builder` ruang, pencahayaan, tabrakan, grid navigasi |
| `interactions.js` | `InteractionManager` (prompt E) dan `Bus` peristiwa |
| `world.js` | Mesin 3D, kota, langit per jam, `collide`, `clearDist`, karakter |

Aliran datanya satu arah: aktivitas mengubah `S` lewat `chg()` dan memancarkan peristiwa di `Bus`. Quest, tugas harian, dan tantangan mingguan mendengarkan peristiwa itu.

## Waktu dan ekonomi

- Satu detik nyata = 1,2 menit permainan. Jam berhenti saat panel, dialog, atau aktivitas terbuka.
- Shift tetap mewakili satu minggu kerja. Sesudahnya, minggu baru mulai Senin 08.30.
- Tidur memajukan hari. Setelah tujuh hari tanpa shift, tagihan mingguan berjalan lewat `calc()` yang sama.
- Mulai kerja terlambat (Rabu dan seterusnya) mengurangi jam shift minggu itu.
- Bahan makanan dari supermarket menurunkan tagihan makan mingguan. Maksimal 7 porsi per minggu.
- Begadang lewat pukul 02.00 memaksa pemain tidur dengan pemulihan rendah.

## Menambah isi

**Karakter:** tambah satu entri di `CAST` (`npc.js`). Isi kota, jadwal hari kerja `wk`, dan akhir pekan `we`. Format jadwal: `[jam, tempat, titik, keterangan]`.

**Adegan dialog:** tambah objek di `SCENES` (`story.js`) dengan `npc`, `if(S)`, `say`, dan `opts`. Pilihan mengubah status lewat `do(S, A)`.

**Quest:** tambah objek di `QUESTS`. Objektif berupa kondisi `ok(S)` atau hitungan peristiwa `{ev, n}`.

**Interior:** tulis fungsi templat di `INTERIORS`, lalu daftarkan pintunya di `DOORS`. Tabrakan dan grid navigasi NPC dihitung otomatis dari ukuran furnitur.

**Kota:** semua kota memakai denah jalan yang sama, jadi gedung, staf, dan warga otomatis tersedia. Karakter utama Mia, Alex, dan Sofia tinggal di kota pendaratan pemain (`S.base`). Jack juga ada di semua kota regional.

## Save

- Kunci localStorage tetap `whvsim1`. Versi sekarang `v: 2`.
- `migrate()` menambahkan field baru tanpa mengubah data lama. Bab mengikuti minggu, dan cerita utama dari bab sebelumnya ditandai selesai.
- Field baru: `base, day, min, hunger, sav, inv, npc, q, flags, dec, hist, seen, seenScene, prom, ch, daily, wk, dayc, track`.
- Save v2 tidak bisa dibuka oleh versi di `main`.

## Hasil pengujian (20 Desember 2026)

Diuji otomatis di Chrome headless dengan render software, ukuran 1280×760 dan 390×800 layar sentuh.

| Uji | Hasil |
|---|---|
| Bab 1 di Adelaide: hostel, bank, supermarket, kafe, agensi, interview | Lulus lewat prompt E dan klik dialog |
| 12 kota × 6 gedung, masuk lalu keluar | 72 dari 72 tanpa error |
| Jadwal NPC pada 9 jam berbeda | Berpindah sesuai jadwal |
| NPC berjalan di kota | 35.090 sampel, 0 di dalam gedung |
| NPC berjalan di kafe | 0 menembus perabot |
| Janji ditepati, janji dilanggar, konflik, berbaikan | Lulus |
| Tidur 7 hari sampai tagihan mingguan | Lulus |
| Mobil, 5.000 langkah acak | 0 tembus gedung. Kamera menyentuh gedung pada 3 langkah |
| Karier 52 minggu dengan empat karakter utama | Empat bab dan 15 dari 16 quest utama selesai, sampai ending |
| Enam ending dengan tujuh status buatan | Sesuai harapan |
| Save v1 minggu 18 | Uang, rumah, dan hari kerja utuh. Masuk Bab 3 |
| Memori, 16 kali masuk gedung | Geometri tetap 82, tekstur 72 sampai 79 |
| Regresi shift, simulator forklift dan First Aid, peta, road trip, latihan | Lulus |

## Batasan yang diketahui

- Belum diuji di HP fisik, Safari, atau GPU nyata. Performa di perangkat lama belum diketahui.
- Pada karier otomatis, quest "Piring siapa ini?", "Iklan yang terlalu murah", "Baju bersih", dan "Dapur internasional" tidak diselesaikan karena skrip tidak memicunya. "Darurat susu oat" berakhir gagal karena skrip langsung menjalani minggu kerja.
- Pemain cepat bisa menyelesaikan quest utama Bab 1 dalam satu atau dua hari permainan.
- Interior di semua kota memakai tata ruang yang sama.
- Warga umum masih bisa berdekatan atau sedikit bertumpuk saat berpapasan.
- Gaya visual tetap low-poly. Semi-realistic membutuhkan penggantian seluruh aset.
