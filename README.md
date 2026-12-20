# WHV Simulator Australia

Game simulasi 3D tentang hidup dengan Work and Holiday Visa (subclass 462) di Australia. Pemain punya 52 minggu untuk mencari kos, mengambil sertifikasi, bekerja, membeli mobil, dan mengumpulkan 120 hari kerja regional.

![Kota 3D](docs/images/town.jpg)

- 12 kota dan daerah regional, 17 pekerjaan, 4 karakter
- 7 simulator praktik: White Card, RSA, First Aid, forklift, barista, Food Handler, Traffic Control
- 68 soal latihan dengan pembahasan, bisa dipakai tanpa memulai karier
- Berjalan di browser laptop dan HP, tanpa instalasi

## Menjalankan

Tidak ada proses build. Game perlu dibuka lewat server lokal, karena browser memblokir modul dari `file://`.

```bash
python3 -m http.server 8000
```

Buka <http://localhost:8000>. Three.js dan font dimuat dari CDN, jadi perlu internet.

## Struktur

| File | Isi |
|---|---|
| `index.html` | Tampilan, gaya, dan layar |
| `data.js` | Kota, pekerjaan, harga, aturan, soal, event |
| `game.js` | Status, ekonomi mingguan, panel, minigame kerja, road trip |
| `sims.js` | Simulator White Card, First Aid, dan forklift |
| `world.js` | Mesin 3D: kota, peta, karakter, hewan, kamera |
| `*.gltf.json`, `*.png` | Model dan tekstur |
| `docs/` | Game design document (PDF) |
| `tools/` | Skrip untuk merakit ulang aset 3D dan peta |

## Mengubah isi

Hampir semua perubahan cukup di `data.js`. Untuk menambah soal, tulis pertanyaan, tiga jawaban dengan yang benar di urutan pertama, lalu pembahasannya. Game mengacak urutannya sendiri.

## Deploy

Semua file statis, jadi bisa langsung dipasang di Cloudflare Pages atau GitHub Pages. Kosongkan build command dan pakai folder utama sebagai output.

## Catatan

Aturan visa, pajak, dan upah minimum mengikuti sumber resmi per Desember 2026. Sewa, harga kursus, harga mobil, dan upah tiap pekerjaan adalah perkiraan. Soal latihan bukan soal ujian resmi. Cek [Home Affairs](https://immi.homeaffairs.gov.au) sebelum mengambil keputusan nyata.

Lihat [CREDITS.md](CREDITS.md) untuk lisensi aset.
