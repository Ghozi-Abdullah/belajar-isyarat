# Jemari

Situs untuk belajar bahasa isyarat Indonesia dari nol, lewat tiga peraga 3D bergaya figur koleksi yang bisa diputar, diperlambat, dan dilihat dari samping.

**Buka:** https://ghozi-abdullah.github.io/belajar-isyarat/

![Sampul Jemari](assets/img/sampul.jpg)

## Isinya

- **Lima jari, lima level.** Tangan kanan berisi jalur BISINDO (35 pelajaran), tangan kiri jalur SIBI (24 pelajaran). Jari terisi warna seiring pelajaran selesai.
- **170 peragaan bergerak**: 26 huruf, angka 1 sampai 10, nama hari, dan 51 kata BISINDO, ditambah abjad, angka, dan 40 kata SIBI. Tiap isyarat punya penjelasan per langkah, cara mengingat, dan rincian bentuk tangan.
- **Delapan jenis latihan**: menebak arti, memilih isyarat, memasangkan, mengurutkan gerak, membaca ejaan, memahami kalimat, menyusun kalimat, dan bercermin dengan kamera.
- **Ulangan berjarak** supaya isyarat yang sering keliru muncul lebih sering.
- **Kamus** dengan pencarian, dan halaman **Eja** yang mengeja nama apa pun lalu bisa dibagikan lewat tautan.
- **Tiga peraga**: Raka (laki-laki), Naya (perempuan, berhijab), dan Lila (perempuan), dengan empat warna kulit dan lima warna rambut atau kerudung. Rambutnya dibentuk helai demi helai, lipatan bajunya berasal dari simulasi kain, dan matanya seperti kaca yang ikut bergeser saat peraga diputar. Ujung jarinya bisa diwarnai supaya gerak tiap jari mudah diikuti.
- Mode kidal, dan bisa dipakai tanpa internet setelah dibuka sekali (dengan peraga yang pernah dipilih).

Progres disimpan di perangkat pengguna. Tidak ada akun, dan gambar kamera tidak direkam atau dikirim.

## Teknologi

HTML, CSS, dan JavaScript murni tanpa framework. Peraga digambar langsung dengan WebGL2: kerangka tangan 20 sendi, dan lengan memakai inverse kinematics dua ruas. Cahaya studio dan rincian kainnya (rajutan, jahitan, lipatan) dihitung lebih dulu dengan pelacak sinar, lalu disimpan sebagai satu gambar per peraga. Tidak ada proses build.

Supaya ringan di ponsel:

- Tiap peraga hanya 0,4 sampai 0,5 MB dan cuma diunduh saat dipilih. Selagi menunggu, fotonya tampil lebih dulu.
- Kepala dan badan disimpan sebagai lapisan. Selama berisyarat, yang digambar ulang hanya tangan, lengan, dan bayangannya.
- Gambar diperbarui 60 kali sedetik hanya saat tangan bergerak, dan berhenti saat tidak ada yang berubah, tidak terlihat, atau halaman lama ditinggal.
- Kalau perangkatnya kewalahan, ketajaman gambar turun sendiri dan pilihan itu diingat.

| Folder | Isi |
|---|---|
| `js/mesin/` | penggambar WebGL, tokoh, kerangka tangan, dan pemutar gerak |
| `js/data/` | bentuk tangan, naskah gerak tiap isyarat, dan kurikulum |
| `js/layar/` | beranda, pelajaran, kamus, eja, latihan, profil |
| `assets/tokoh/` | bentuk 3D ketiga peraga dan tangannya |
| `alat/tokoh/` | skrip yang memahat ketiga peraga itu |

## Menjalankan di komputer sendiri

```bash
python -m http.server 8000
```

Lalu buka `http://localhost:8000`. Membuka `index.html` langsung tidak jalan karena situs memakai modul JavaScript.

## Menambah isyarat

Satu isyarat ditulis di `js/data/kata.js` sebagai langkah dan pose kunci:

```js
{ id: 'terima-kasih', kata: 'Terima kasih', tema: 'sapa', sumber: 'wl', ingat: 'Ucapan keluar dari dagu.', langkah: [
  ['Tempelkan ujung jari di dagu.', [{ R: 'datar u2i b dagu+-1,1,1 @ujung', h: 0.25, m: 'senyum' }]],
  ['Ayunkan tangan ke depan.',      [{ R: 'datar ui2f2 b2u tengah+-7,7,3', d: 0.6, h: 0.3 }]],
] }
```

Urutannya: bentuk tangan, arah jari, arah telapak, tempat, lalu bagian tangan yang menyentuh. `R` tangan kanan, `L` tangan kiri, `d` lama gerak, `h` lama tahan, `m` ekspresi.

## Memahat ulang peraga

Raka, Naya, dan Lila dibuat dari nol dengan Python, bukan diunduh. Skripnya ada di `alat/tokoh/`:

| Skrip | Tugas |
|---|---|
| `wajah.py`, `rambut.py`, `anggota.py` | kepala, mata, rambut, tangan, sepatu |
| `raka_baju.py`, `naya_baju.py`, `lila_baju.py` | baju dari pola, dijatuhkan dengan simulasi kain Blender |
| `adegan.py`, `potret.py` | merakit figur dan memotretnya di studio |
| `siap.py`, `ringan.py`, `lengan.py`, `atlas.py` | versi ringan untuk situs, lengkap dengan cahayanya |
| `padatkan.mjs` | langkah terakhir: menyederhanakan jaring dan memadatkan berkasnya |
| `tangan.py`, `kemas_tangan.py`, `tempat.py` | tangan bertulang, dan titik sentuh tangan ke wajah dan badan |

```bash
pip install numpy scipy scikit-image fast-simplification embreex bpy opencv-python pillow
sh alat/tokoh/bangun.sh            # ketiga peraga, sekitar setengah jam, perlu memori 8 GB, compiler C, dan Node.js
sh alat/tokoh/bangun.sh naya       # satu peraga saja
```

Warna kulit, rambut, dan kerudung diatur di `js/mesin/orang.js`, sedangkan warna baju ada di skrip bajunya. Kalau letak lampunya diubah, jalankan `python alat/tokoh/cahaya.py` dan salin dua baris angkanya ke `js/mesin/gambar.js`, supaya tangan dan lengan memakai cahaya yang sama.

## Sumber gerak dan batasannya

Animasi disusun ulang dari rekaman, foto, dan uraian berikut. Berkas aslinya tidak ada di repositori ini.

- WL-BISINDO, Kindy dkk., BINUS 2025, varian Banten, CC BY-NC 4.0. [DOI](https://doi.org/10.1016/j.procs.2025.08.277)
- Dataset abjad BISINDO, Indah Siradjuddin, Universitas Trunojoyo Madura, CC BY 4.0. [Mendeley Data](https://data.mendeley.com/datasets/p7j5jrsbbb)
- Dataset angka dan hari BISINDO, Tito Sugiharto. [Mendeley Data](https://data.mendeley.com/datasets/f33k9w86wr)
- [Signesia](https://github.com/nahdazahirah/SignLanguage), [BisiGo](https://github.com/Sull1van-bit/BisiGo), [SIBI-Recognition](https://github.com/AJustiago/SIBI-Recognition), dan [Bahasa-Isyarat](https://github.com/Dings707/Bahasa-Isyarat)
- Uraian Kamus SIBI yang dikutip blog [Lokernia](https://lokernia.wordpress.com/tag/sistem-isyarat-bahasa-indonesia/)

Karena sebagian sumbernya berlisensi nonkomersial, jangan pakai data geraknya untuk tujuan komersial.

Gerakannya disederhanakan dan belum diperiksa penutur Tuli. Ragam BISINDO juga berbeda antar daerah. Pakai Jemari sebagai pengantar, lalu belajarlah langsung dari teman Tuli atau komunitas setempat.

Font: Gabarito dan Atkinson Hyperlegible Next, keduanya SIL Open Font License 1.1.
