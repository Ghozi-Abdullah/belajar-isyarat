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
- **Tiga peraga**: Raka (laki-laki), Naya (perempuan, berhijab), dan Lila (perempuan), dengan empat warna kulit dan lima warna rambut atau kerudung. Rambutnya dibentuk helai demi helai, bajunya punya tekstur rajut, rib, dan katun, dan ujung jarinya bisa diwarnai supaya gerak tiap jari mudah diikuti.
- Mode kidal, dan bisa dipakai tanpa internet setelah dibuka sekali.

Progres disimpan di perangkat pengguna. Tidak ada akun, dan gambar kamera tidak direkam atau dikirim.

## Teknologi

HTML, CSS, dan JavaScript murni tanpa framework. Peraga digambar langsung dengan WebGL2: kerangka tangan 20 sendi, lengan memakai inverse kinematics dua ruas, dan tekstur kain dihitung langsung di kartu grafis. Cahaya studionya dihitung lebih dulu dengan pelacak sinar lalu disimpan di tiap titik bentuknya, jadi tetap ringan di ponsel. Tidak ada proses build.

| Folder | Isi |
|---|---|
| `js/mesin/` | penggambar WebGL, tokoh, kerangka tangan, dan pemutar gerak |
| `js/data/` | bentuk tangan, naskah gerak tiap isyarat, dan kurikulum |
| `js/layar/` | beranda, pelajaran, kamus, eja, latihan, profil |
| `assets/tokoh/` | bentuk 3D ketiga peraga dan tangannya |
| `alat/tokoh/` | skrip Python yang memahat ketiga peraga itu |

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

Raka, Naya, dan Lila dibuat dari nol dengan Python, bukan diunduh. Bentuknya ditulis sebagai rumus di `alat/tokoh/tokoh.py` (kepala, rambut, baju) dan `alat/tokoh/tangan.py`, lalu diberi cahaya studio oleh `alat/tokoh/cahaya.py` memakai Cycles, pelacak sinar milik Blender. Hasilnya dikemas menjadi berkas kecil yang dibaca situs.

```bash
pip install numpy scipy scikit-image fast-simplification embreex bpy
python alat/tokoh/kemas.py raka naya lila tangan   # beberapa menit, tidak perlu kartu grafis
python alat/tokoh/tempat.py                        # memperbarui titik sentuh tangan ke wajah dan badan
```

Warna kulit, rambut, kerudung, dan baju tidak ikut dipahat. Semuanya diatur di `js/mesin/orang.js`. Kalau letak lampunya diubah, jalankan `python alat/tokoh/cahaya.py` dan salin dua baris angkanya ke `js/mesin/gambar.js`, supaya tangan dan lengan memakai cahaya yang sama.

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
