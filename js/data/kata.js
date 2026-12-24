// Kata BISINDO. Tiap langkah = [penjelasan, [pose kunci...]].
// Cara membaca pose ada di mesin/gerak.js.
import { ulang, lingkar } from '../mesin/gerak.js';

const S = Math.sin, C = Math.cos, f1 = (v) => v.toFixed(2);

export const KATA_BISINDO = [
  // ---------- Kenalan ----------
  { id: 'halo', kata: 'Halo', tema: 'sapa', sumber: 'signesia', ingat: 'Persis melambai ke teman dari jauh.', langkah: [
    ['Angkat tangan terbuka di samping wajah, telapak ke depan.', [{ R: 'lima u f samping+-3,12,4 @tumit', h: 0.15, m: 'senyum' }]],
    ['Lambaikan ke kiri dan ke kanan.', ulang(2, { R: 'lima u3i f samping+-3,12,4 @tumit', d: 0.28 }, { R: 'lima u2o f samping+-3,12,4 @tumit', d: 0.32 })],
  ] },
  { id: 'apa-kabar', pitch: 0.3, kata: 'Apa kabar', tema: 'sapa', sumber: 'signesia', ingat: 'Bertanya “apa” dulu, lalu “kabar” dari pikiran dan dada.', langkah: [
    ['Buka kedua telapak ke atas di depan badan, geser sedikit ke luar.', [{ R: 'lima f2i u tengah+-9,-4,0', L: 'lima f2i u tengah+-9,-4,0', m: 'yakin' }, { R: 'lima f2i u tengah+-15,-3,0', L: 'lima f2i u tengah+-15,-3,0', h: 0.2, m: 'yakin' }]],
    ['Tangan kanan ke pelipis, tangan kiri menempel di dada.', [{ R: 'datar i2u d2b pelipis+-1,1,2 @ujung', L: 'lima i2u b dada+1,-1,1 @telapak', m: 'yakin', d: 0.55, h: 0.1 }]],
    ['Ayunkan tangan kanan sedikit ke depan.', [{ R: 'datar i2u d2b pelipis+-6,0,8 @ujung', m: 'yakin', k: [6, 0, 0], h: 0.3 }]],
  ] },
  { id: 'terima-kasih', kata: 'Terima kasih', tema: 'sapa', sumber: 'wl', ingat: 'Ucapan keluar dari dagu, lalu dikirim ke lawan bicara.', langkah: [
    ['Tempelkan ujung jari di dagu, telapak menghadap dirimu.', [{ R: 'datar u2i b dagu+-1,1,1 @ujung', h: 0.25, m: 'senyum' }]],
    ['Ayunkan tangan ke depan dan ke bawah sambil mengangguk kecil.', [{ R: 'datar ui2f2 b2u tengah+-7,7,3', d: 0.6, h: 0.3, m: 'senyum', k: [8, 0, 0] }]],
  ] },
  { id: 'sama-sama', pitch: 0.18, kata: 'Sama-sama', tema: 'sapa', sumber: 'bisigo', foto: true, ingat: 'Jempol dan kelingking seperti menghubungkan dua orang.', langkah: [
    ['Buka jempol dan kelingking, jari lain dilipat. Telapak menghadap ke bawah.', [{ R: 'Y u2f f2d tengah+-13,0,0', h: 0.15, m: 'senyum' }]],
    ['Geser ke kiri dan ke kanan.', ulang(2, { R: 'Y u2f f2d tengah+-3,0,0', d: 0.36, m: 'senyum' }, { R: 'Y u2f f2d tengah+-13,0,0', d: 0.36, m: 'senyum' })],
  ] },
  { id: 'maaf', kata: 'Maaf', tema: 'sapa', sumber: 'wl', ingat: 'Wajah ikut menyesal. Tanpa ekspresi, artinya kurang terasa.', langkah: [
    ['Pertemukan ujung jempol dan telunjuk, tiga jari lain tegak, di dekat pipi.', [{ R: 'F u3i i2f telinga+0,-1,8 @jepit', h: 0.1, m: 'maaf' }]],
    ['Sentuhkan pelan ke pipi, dua kali.', ulang(2, { R: 'F u3i i2f pipi+-3.4,0.6,-0.8 @jepit', d: 0.28, h: 0.08, m: 'maaf', k: [6, 0, 4] }, { R: 'F u3i i2f pipi+-6,1,0.6 @jepit', d: 0.26, m: 'maaf', k: [6, 0, 4] })],
  ] },
  { id: 'ya', kata: 'Ya', tema: 'sapa', sumber: 'signesia', ingat: 'Bentuknya sama dengan huruf Y pada SIBI.', langkah: [
    ['Buka jempol dan kelingking, telapak ke depan.', [{ R: 'Y u f netral+0,4,0 @tumit', h: 0.15, m: 'senyum' }]],
    ['Goyangkan pergelangan ke kiri dan ke kanan.', ulang(2, { R: 'Y u2i f netral+0,4,0 @tumit', d: 0.28, m: 'senyum', k: [6, 0, 0] }, { R: 'Y u2o f netral+0,4,0 @tumit', d: 0.3, m: 'senyum' })],
  ] },
  { id: 'tidak', kata: 'Tidak', tema: 'sapa', sumber: 'signesia', ingat: 'Seperti menolak tawaran dengan sopan. Kepala ikut menggeleng.', langkah: [
    ['Angkat telapak terbuka menghadap ke depan.', [{ R: 'lima u f netral+0,8,2', h: 0.15, m: 'tegas' }]],
    ['Geser ke kiri dan ke kanan sambil menggeleng.', ulang(2, { R: 'lima u3i f netral+6,8,2', d: 0.32, m: 'tegas', k: [0, 12, 0] }, { R: 'lima u3o f netral+-3,8,2', d: 0.32, m: 'tegas', k: [0, -12, 0] })],
  ] },
  { id: 'nama', kata: 'Nama', tema: 'sapa', sumber: 'signesia', ingat: 'Seperti menempelkan label nama di telapak.', langkah: [
    ['Buka telapak kiri. Tangan kanan membentuk celah kecil dari jempol dan telunjuk.', [{ L: 'lima o2f fu tengah+-10,0,0', R: 'Ckecil i b lain:telapak+-6,3,5 @jepit', h: 0.1 }]],
    ['Tempelkan celah itu di telapak kiri, lalu geser ke arah jari.', [{ R: 'Ckecil i b lain:telapak+-1,0,1 @jepit', d: 0.3, h: 0.12 }, { R: 'Ckecil i b lain:telapak+0,2,5 @jepit', d: 0.2 }, { R: 'Ckecil i b lain:ruasTengah+-1,-1,1 @jepit', d: 0.3, h: 0.25 }]],
  ] },

  // ---------- Orang ----------
  { id: 'saya', kata: 'Saya', tema: 'orang', sumber: 'wl', ingat: 'Tunjuk dirimu sendiri dengan telapak, bukan dengan telunjuk.', langkah: [
    ['Arahkan telapak ke dada bagian atas.', [{ R: 'datar i2u b dada+-3,8,6 @ujung', h: 0.05 }]],
    ['Tepuk pelan dua kali dengan ujung jari.', [{ R: 'datar i2u b dada+0,7,0.8 @ujung', d: 0.25, h: 0.08 }, { R: 'datar i2u b dada+-1,8,4 @ujung', d: 0.2 }, { R: 'datar i2u b dada+0,6,0.8 @ujung', d: 0.22, h: 0.3 }]],
  ] },
  { id: 'kamu', pitch: 0.2, kata: 'Kamu', tema: 'orang', sumber: 'bisigo', foto: true, ingat: 'Menunjuk lawan bicara itu wajar dalam bahasa isyarat.', langkah: [
    ['Luruskan telunjuk, telapak menghadap ke bawah.', [{ R: 'telunjuk f2u d netral+5,3,-6', h: 0.05 }]],
    ['Arahkan ke orang yang kamu ajak bicara.', [{ R: 'telunjuk f d netral+7,5,6', d: 0.35, h: 0.35 }]],
  ] },
  { id: 'dia', kata: 'Dia', tema: 'orang', sumber: 'bisigo', foto: true, ingat: 'Kalau orangnya tidak ada, tunjuk satu titik di samping dan pakai titik itu terus.', langkah: [
    ['Luruskan telunjuk di depan bahu.', [{ R: 'telunjuk f2u d netral+0,4,-4', h: 0.05 }]],
    ['Tunjuk ke samping, ke arah orang yang dibicarakan.', [{ R: 'telunjuk o2f d samping+2,6,2', d: 0.4, h: 0.35, k: [0, -14, 0] }]],
  ] },
  { id: 'siapa', kata: 'Siapa', tema: 'tanya', sumber: 'wl', ingat: 'Pose berpikir: “siapa, ya?” Alis berkerut.', langkah: [
    ['Kepalkan tangan dengan jempol ke atas, ujung jempol di dagu.', [{ R: 'jempol fi ib dagu+0,-1.6,0.6 @jempol', h: 0.25, m: 'tanya' }]],
    ['Turunkan kepalan ke depan leher, jempol tetap tegak.', [{ R: 'jempol f2i i tengah+-5,-2,0', d: 0.45, h: 0.3, m: 'tanya', k: [4, 0, 4] }]],
  ] },
  { id: 'teman', kata: 'Teman', tema: 'orang', sumber: 'wl', ingat: 'Dua telunjuk yang saling mengait, seperti dua orang yang akrab.', langkah: [
    ['Tekuk kedua telunjuk. Tangan kiri di atas, tangan kanan di bawah.', [{ R: 'X i2f u tengah+-5,2,0 @ruasTelunjuk', L: 'X i2f d tengah+-5,7,0 @ruasTelunjuk', h: 0.05, m: 'senyum' }]],
    ['Kaitkan kedua telunjuk, dua kali.', [{ R: 'X i2f u tengah+0,3.6,0.5 @ruasTelunjuk', L: 'X i2f d tengah+0,5.6,-0.5 @ruasTelunjuk', d: 0.3, h: 0.12, m: 'senyum' }, { R: 'X i2f u tengah+-4,2.4,0 @ruasTelunjuk', L: 'X i2f d tengah+-4,6.6,0 @ruasTelunjuk', d: 0.24, m: 'senyum' }, { R: 'X i2f u tengah+0,3.6,0.5 @ruasTelunjuk', L: 'X i2f d tengah+0,5.6,-0.5 @ruasTelunjuk', d: 0.26, h: 0.3, m: 'senyum' }]],
  ] },
  { id: 'keluarga', kata: 'Keluarga', tema: 'orang', sumber: 'wl', ingat: 'Lingkaran itu mengumpulkan semua anggota keluarga.', langkah: [
    ['Angkat lengan di samping bahu, telapak menghadap ke bawah.', [{ R: 'datar of d samping+-2,12,2 @tumit', h: 0.1, sR: [0.4, -1, -0.1] }]],
    ['Putar tangan membentuk lingkaran mendatar.', [...lingkar(1, 1.1, (a) => { const x = C(a), z = S(a); return { R: `datar ${x >= 0 ? 'o' : 'i'}${f1(Math.abs(x) * 1.1 + 0.01)}f${f1(0.75 + 0.55 * z)} d samping+${f1(2 - 4 * x)},12,${f1(1 + 4 * z)} @tumit`, sR: [0.4, -1, -0.1] }; }), { R: 'datar fi d samping+3,11,5 @tumit', d: 0.35, h: 0.3, sR: [0.4, -1, -0.1] }]],
  ] },
  { id: 'perempuan', kata: 'Perempuan', tema: 'orang', sumber: 'bisigo', foto: true, ingat: 'Seperti memegang anting.', langkah: [
    ['Jepit daun telinga dengan jempol dan telunjuk.', [{ R: 'jepit u2i i2b telinga+-0.4,-2.4,1.6 @jepit', h: 0.2 }]],
    ['Tarik pelan ke bawah, dua kali.', ulang(2, { R: 'jepit u2i i2b telinga+-0.6,-4,1.8 @jepit', d: 0.24 }, { R: 'jepit u2i i2b telinga+-0.4,-2.4,1.6 @jepit', d: 0.24, h: 0.05 })],
  ] },
  { id: 'laki-laki', kata: 'Laki-laki', tema: 'orang', sumber: 'bisigo', foto: true, ingat: 'Seperti memegang pinggir peci atau topi.', langkah: [
    ['Tempelkan ujung jari di dahi kanan, telapak miring ke bawah.', [{ R: 'datar i2u d2f dahiKanan+0,0.5,0.9 @ujung', h: 0.2 }]],
    ['Gerakkan sedikit ke depan.', [{ R: 'datar i2u d2f dahiKanan+-2,0,6 @ujung', d: 0.4, h: 0.3 }]],
  ] },
  { id: 'tuli', kata: 'Tuli', tema: 'orang', sumber: 'wl', ingat: 'Telunjuk menunjuk telinga. Tulis Tuli dengan T besar untuk menyebut identitas budayanya.', langkah: [
    ['Arahkan telunjuk ke telinga, telapak menghadap ke atas.', [{ R: 'telunjuk i2u u2b telinga+-3,0,0.5 @telunjuk', h: 0.12 }]],
    ['Sentuh telinga sambil memutar pergelangan sampai telapak menghadap ke bawah.', [{ R: 'telunjuk i2u d2f telinga+-0.6,-0.5,0.8 @telunjuk', d: 0.42, h: 0.4 }]],
  ] },
  { id: 'dengar', kata: 'Dengar', tema: 'orang', sumber: 'wl', ingat: 'Bunyi masuk lewat telinga, lalu tangan terbuka ke luar.', langkah: [
    ['Tekuk telunjuk di dekat telinga.', [{ R: 'X u2i i2f telinga+-2,0,2 @telunjuk', h: 0.2 }]],
    ['Gerakkan tangan ke samping sambil meluruskan telunjuk.', [{ R: 'telunjuk u3o i2b telinga+-13,3,5 @telunjuk', d: 0.42, h: 0.35 }]],
  ] },

  // ---------- Kata tanya ----------
  { id: 'apa', pitch: 0.3, kata: 'Apa', tema: 'tanya', sumber: 'wl', ingat: 'Telapak terbuka seperti menunggu jawaban ditaruh di sana.', langkah: [
    ['Angkat tangan terbuka di samping badan, telapak ke depan.', [{ R: 'lima u f samping+3,4,4', h: 0.08, m: 'tanya' }]],
    ['Balik telapak sampai menghadap ke atas.', [{ R: 'lima u2i b samping+4,6,2', d: 0.3, m: 'tanya' }, { R: 'lima f u samping+3,2,8', d: 0.36, h: 0.35, m: 'tanya', k: [4, 0, 5] }]],
  ] },
  { id: 'di-mana', pitch: 0.3, kata: 'Di mana', tema: 'tanya', sumber: 'wl', ingat: 'Telapak bergeser seperti mencari letaknya.', langkah: [
    ['Buka telapak ke atas di depan dada kanan.', [{ R: 'lima f2i u netral+2,1,0', h: 0.12, m: 'tanya' }]],
    ['Goyangkan ke kiri dan ke kanan.', [...ulang(2, { R: 'lima f2i u netral+7,1,0', d: 0.24, m: 'tanya', k: [3, 0, 5] }, { R: 'lima f2i u netral+0,1,0', d: 0.26, m: 'tanya', k: [3, 0, 5] })]],
  ] },
  { id: 'kapan', kata: 'Kapan', tema: 'tanya', sumber: 'wl', ingat: 'Jari kuncup, mekar, lalu kuncup lagi, seperti menunggu waktu berbunga.', langkah: [
    ['Kuncupkan semua ujung jari, arahkan ke atas di depan bahu.', [{ R: 'kuncup uf2 u2b netral+3,7,-9 @tumit', h: 0.18, m: 'tanya' }]],
    ['Buka jari, lalu kuncupkan lagi.', [{ R: 'lima u3f b3u netral+3,5,-9 @tumit', d: 0.28, h: 0.08, m: 'tanya' }, { R: 'kuncup uf2 u2b netral+3,7,-9 @tumit', d: 0.28, h: 0.3, m: 'tanya', k: [4, 0, 5] }]],
  ] },
  { id: 'mengapa', kata: 'Mengapa', tema: 'tanya', sumber: 'wl', ingat: 'Alasan ada di kepala, lalu tangan memintanya keluar.', langkah: [
    ['Tempelkan ujung jari di dahi kanan.', [{ R: 'datar u2i b2i dahiKanan+0,0,0.9 @ujung', h: 0.2, m: 'tanya' }]],
    ['Ayunkan tangan ke samping kepala, telapak menghadap dirimu.', [{ R: 'datar u3o i2b samping+-2,22,3', d: 0.45, h: 0.35, m: 'tanya', k: [0, 0, 5] }]],
  ] },
  { id: 'bagaimana', pitch: 0.3, kata: 'Bagaimana', tema: 'tanya', sumber: 'wl', ingat: 'Dua tangan bergantian membolak-balik kemungkinan.', langkah: [
    ['Angkat kedua tangan terbuka, telapak menghadap dirimu.', [{ R: 'lima u2i b tengah+-11,5,0', L: 'lima u2i b tengah+-11,5,0', h: 0.08, m: 'tanya' }]],
    ['Balikkan telapak ke atas secara bergantian, kiri lalu kanan.', [{ R: 'lima u2i b tengah+-11,5,0', L: 'lima f2i u tengah+-12,-1,2', d: 0.32, m: 'tanya' }, { R: 'lima f2i u tengah+-12,-1,2', L: 'lima u2i b tengah+-11,5,0', d: 0.36, m: 'tanya' }, { R: 'lima u2i b tengah+-11,5,0', L: 'lima f2i u tengah+-12,-1,2', d: 0.36, h: 0.25, m: 'tanya', k: [3, 0, 5] }]],
  ] },

  // ---------- Kegiatan ----------
  { id: 'makan', kata: 'Makan', tema: 'giat', sumber: 'wl', ingat: 'Menyuap nasi dengan tangan.', langkah: [
    ['Kuncupkan jari di samping mulut.', [{ R: 'kuncup u3i i3d mulut+-7,0,4 @kuncup', h: 0.05, m: 'makan' }]],
    ['Dekatkan ke mulut dua kali, seperti menyuap.', ulang(2, { R: 'kuncup u3i i3d mulut+-0.8,-0.4,1.4 @kuncup', d: 0.27, h: 0.06, m: 'makan' }, { R: 'kuncup u3i i3d mulut+-5,0,3.4 @kuncup', d: 0.26, m: 'makan' })],
  ] },
  { id: 'minum', kata: 'Minum', tema: 'giat', sumber: 'signesia', ingat: 'Memegang gelas lalu memiringkannya.', langkah: [
    ['Bentuk tangan seperti memegang gelas di depan mulut.', [{ R: 'gelas u i netral+4,14,-4 @jepit', h: 0.15 }]],
    ['Miringkan ke arah mulut, kepala sedikit mendongak.', [{ R: 'gelas u2i i2d mulut+-1.6,0.4,2.4 @jepit', d: 0.5, h: 0.4, m: 'makan', k: [-12, 0, 0] }]],
  ] },
  { id: 'air', kata: 'Air', tema: 'giat', sumber: 'wl', ingat: 'Tangan meniru permukaan air yang beriak.', langkah: [
    ['Rentangkan telapak menghadap ke bawah di depan dada.', [{ R: 'datar i2u d tengah+-9,7,0', h: 0.05, m: 'senyum' }]],
    ['Geser mendatar sambil naik turun kecil, seperti riak air.', [{ R: 'datar i3d d tengah+-5,3,0', d: 0.28, m: 'senyum' }, { R: 'datar i3u d tengah+-1,5,0', d: 0.24, m: 'senyum' }, { R: 'datar i3d d tengah+3,2.5,0', d: 0.24, m: 'senyum' }, { R: 'datar i d tengah+6,4,0', d: 0.26, h: 0.25, m: 'senyum' }]],
  ] },
  { id: 'tidur', kata: 'Tidur', tema: 'giat', sumber: 'signesia', ingat: 'Dua telapak jadi bantal.', langkah: [
    ['Rapatkan kedua telapak di depan dada.', [{ L: 'datar u i tengah+0.6,5,0 @telapak', R: 'datar u i lain:telapak+0,0,0 @telapak', h: 0.08 }]],
    ['Bawa ke samping pipi, miringkan kepala, dan pejamkan mata.', [{ L: 'datar u2i i2f pipi+17,-5,2 @punggung', R: 'datar u2o i2b lain:telapak+0,0,0 @telapak', d: 0.6, h: 0.7, m: 'tidur', k: [6, 0, 17] }]],
  ] },
  { id: 'belajar', kata: 'Belajar', tema: 'giat', sumber: 'wl', ingat: 'Telunjuk mengetuk kepala: ilmunya masuk ke sana.', langkah: [
    ['Arahkan telunjuk ke dahi kanan.', [{ R: 'telunjuk i2u d2f dahiKanan+0,1,0.9 @telunjuk', h: 0.15 }]],
    ['Tekuk telunjuk lalu luruskan lagi menyentuh dahi, dua kali.', ulang(2, { R: 'X i2u d2f dahiKanan+-3,1,2 @telunjuk', d: 0.26 }, { R: 'telunjuk i2u d2f dahiKanan+0,1,0.9 @telunjuk', d: 0.26, h: 0.08 })],
  ] },
  { id: 'ingat', kata: 'Ingat', tema: 'giat', sumber: 'wl', ingat: 'Seperti memutar kunci di pelipis supaya ingatan terbuka.', langkah: [
    ['Tekuk telunjuk di pelipis, telapak menghadap ke depan.', [{ R: 'X u2i f2i pelipis+-1,1,1 @sikuTelunjuk', h: 0.15 }]],
    ['Putar pergelangan sampai ujung telunjuk menunjuk pelipis.', [{ R: 'X i2u d2b pelipis+-0.8,0,1 @sikuTelunjuk', d: 0.42, h: 0.4 }]],
  ] },
  { id: 'cari', pitch: 0.25, kata: 'Cari', tema: 'giat', sumber: 'wl', ingat: 'Tangan menyisir sambil mata ikut mencari.', langkah: [
    ['Tekuk telunjuk di depan dada kanan, telapak menghadap ke bawah.', [{ R: 'X f2i d netral+3,6,0', h: 0.08, m: 'kerut' }]],
    ['Putar tangan mendatar, dua putaran kecil.', lingkar(2, 0.7, (a) => ({ R: `X f2i d netral+${f1(3 + 4.5 * S(a))},6,${f1(-4 + 4 * C(a))}`, m: 'kerut' }))],
  ] },
  { id: 'datang', kata: 'Datang', tema: 'giat', sumber: 'wl', ingat: 'Dari jauh menuju badanmu.', langkah: [
    ['Angkat tangan jauh di samping, telapak menghadap ke dalam.', [{ R: 'datar u2o i samping+-7,14,4', h: 0.1 }]],
    ['Ayunkan melengkung sampai di depan dada.', [{ R: 'datar i2d b2d tengah+-3,2,-4', d: 0.6, a: [0, 7, 4], h: 0.35 }]],
  ] },
  { id: 'berangkat', kata: 'Berangkat', tema: 'giat', sumber: 'wl', ingat: 'Tangan pergi sambil pamit.', langkah: [
    ['Mulai dari pinggang, telapak menghadap ke belakang.', [{ R: 'datar d b pinggang+-2,4,6', h: 0.08 }]],
    ['Naikkan ke samping kepala sampai telapak menghadap ke depan.', [{ R: 'datar u f samping+4,24,2', d: 0.6, a: [-3, 0, 6], h: 0.35 }]],
  ] },
  { id: 'lagi', kata: 'Lagi', tema: 'giat', sumber: 'wl', ingat: 'Dua jari menekuk dua kali, artinya diulang.', langkah: [
    ['Luruskan telunjuk dan jari tengah, telapak ke depan.', [{ R: 'V u f netral+1,6,0 @tumit', h: 0.15 }]],
    ['Tekuk dan luruskan kedua jari itu dua kali.', ulang(2, { R: 'Vtekuk u f netral+1,6,0 @tumit', d: 0.24, h: 0.05 }, { R: 'V u f netral+1,6,0 @tumit', d: 0.24, h: 0.05 })],
  ] },
  { id: 'motor', pitch: 0.22, kata: 'Motor', tema: 'giat', sumber: 'wl', ingat: 'Pegang setang, lalu tarik gas.', langkah: [
    ['Kepalkan kedua tangan di depan dada, seperti memegang setang.', [{ R: 'S f d tengah+-11,5,2', L: 'S f d tengah+-11,5,2', h: 0.12 }]],
    ['Putar pergelangan tangan kanan ke atas dan ke bawah.', ulang(2, { R: 'S f2u d2f tengah+-11,5,2', d: 0.26 }, { R: 'S f2d d2b tengah+-11,5,2', d: 0.26 })],
  ] },
  { id: 'menulis', pitch: 0.42, kata: 'Menulis', tema: 'giat', sumber: 'bisigo', foto: true, ingat: 'Telapak kiri jadi kertas, tangan kanan jadi pena.', langkah: [
    ['Buka telapak kiri ke atas. Jepit pena bayangan dengan tangan kanan.', [{ L: 'datar f2i u tengah+-8,-3,0', R: 'jepit f2d d2i lain:telapak+-3,1.4,-3 @jepit', h: 0.1 }]],
    ['Gerakkan pena di atas telapak kiri.', [{ R: 'jepit f2d d2i lain:telapak+-1,1.6,-1 @jepit', d: 0.2 }, { R: 'jepit f2d d2i lain:telapak+0,1.2,2 @jepit', d: 0.2 }, { R: 'jepit f2d d2i lain:telapak+1.5,1.6,1 @jepit', d: 0.18 }, { R: 'jepit f2d d2i lain:telapak+2.4,1.2,4 @jepit', d: 0.2 }, { R: 'jepit f2d d2i lain:telapak+4,1.4,4 @jepit', d: 0.2, h: 0.25 }]],
  ] },
  { id: 'rumah', kata: 'Rumah', tema: 'giat', sumber: 'wl', ingat: 'Atap dulu, lalu dindingnya.', langkah: [
    ['Pertemukan ujung jari kedua tangan membentuk atap.', [{ R: 'datar ui i2d tengah+-0.8,17,0 @ujung', L: 'datar ui i2d tengah+-0.8,17,0 @ujung', h: 0.25 }]],
    ['Pisahkan kedua tangan ke samping dan ke bawah.', [{ R: 'datar u2i i tengah+-12,9,0 @ujung', L: 'datar u2i i tengah+-12,9,0 @ujung', d: 0.5, h: 0.35 }]],
  ] },
  { id: 'mau', pitch: 0.3, kata: 'Mau', tema: 'giat', sumber: 'bisigo', foto: true, ingat: 'Menarik sesuatu yang diinginkan ke arah diri.', langkah: [
    ['Buka tangan seperti cakar, telapak ke atas, di depan badan.', [{ R: 'cakar f2i u2b tengah+-6,-1,6', h: 0.12, m: 'yakin' }]],
    ['Tarik ke arah dada.', [{ R: 'cakar f2i u2b tengah+-5,1,-5', d: 0.42, h: 0.35, m: 'senyum' }]],
  ] },
  { id: 'betul', kata: 'Betul', tema: 'sapa', sumber: 'bisigo', foto: true, ingat: 'Acungan jempol. Bisa juga berarti bagus.', langkah: [
    ['Kepalkan tangan dengan jempol tegak.', [{ R: 'jempol f2i i netral+4,2,-2', h: 0.08, m: 'senyum' }]],
    ['Dorong sedikit ke depan.', [{ R: 'jempol f2i i netral+4,4,5', d: 0.35, h: 0.4, m: 'senyum', k: [7, 0, 0] }]],
  ] },
  { id: 'cinta', kata: 'Cinta', tema: 'orang', sumber: 'bisigo', foto: true, ingat: 'Dua tangan membentuk hati.', langkah: [
    ['Lengkungkan jari kedua tangan, telapak saling berhadapan.', [{ R: 'hati u2i i2d tengah+-5,8,0 @telunjuk', L: 'hati u2i i2d tengah+-5,8,0 @telunjuk', h: 0.08, m: 'senyum' }]],
    ['Pertemukan ujung telunjuk dan ujung jempol.', [{ R: 'hati u2i i2d tengah+-1.0,8,0 @telunjuk', L: 'hati u2i i2d tengah+-1.0,8,0 @telunjuk', d: 0.4, h: 0.5, m: 'senyum' }]],
  ] },
  { id: 'kuat', kata: 'Kuat', tema: 'orang', sumber: 'bisigo', foto: true, ingat: 'Pose memamerkan otot lengan.', langkah: [
    ['Angkat lengan ke samping dengan tangan mengepal.', [{ R: 'S u i samping+-6,9,0 @tumit', h: 0.12, m: 'tegas', sR: [1, -0.7, 0] }]],
    ['Tarik kepalan ke arah kepala dengan mantap.', [{ R: 'S u3i i3d samping+-4,14,-2 @tumit', d: 0.4, h: 0.45, m: 'tegas', sR: [1, -0.55, 0] }]],
  ] },

  // ---------- Waktu ----------
  { id: 'waktu', kata: 'Waktu', tema: 'waktu', sumber: 'bisigo', foto: true, ingat: 'Mengetuk jam tangan.', langkah: [
    ['Kepalkan tangan kiri mendatar di depan badan.', [{ L: 'S i d tengah+3,-14,-2', R: 'telunjuk i2d d2i lain:pergelangan+-2,7,2 @telunjuk', h: 0.08 }]],
    ['Ketuk pergelangan kiri dengan telunjuk, dua kali.', [{ R: 'telunjuk i2d d2i lain:pergelangan+0,0,0 @telunjuk', d: 0.25, h: 0.06 }, { R: 'telunjuk i2d d2i lain:pergelangan+0,4,1 @telunjuk', d: 0.2 }, { R: 'telunjuk i2d d2i lain:pergelangan+0,0,0 @telunjuk', d: 0.22, h: 0.3 }]],
  ] },
  { id: 'hari', kata: 'Hari', tema: 'waktu', sumber: 'wl', ingat: 'Lengan meniru matahari yang bergerak dari satu sisi ke sisi lain.', langkah: [
    ['Tegakkan lengan kanan di samping, telapak terbuka.', [{ R: 'datar u3o fi samping+-7,16,2', h: 0.12 }]],
    ['Ayunkan melewati depan wajah sampai mendatar di depan dada.', [{ R: 'datar i2d d tengah+2,1,-2', d: 0.65, a: [0, 9, 5], h: 0.35 }]],
  ] },
  { id: 'hari-ini', kata: 'Hari ini', tema: 'waktu', sumber: 'signesia', ingat: 'Isyarat hari, lalu tunjuk tempatmu berdiri: sekarang, di sini.', langkah: [
    ['Isyaratkan “hari”: ayunkan lengan sampai mendatar.', [{ R: 'datar u3o fi samping+-7,16,2', h: 0.1 }, { R: 'datar i2d d tengah+2,1,-2', d: 0.6, a: [0, 9, 5], h: 0.15 }]],
    ['Tunjuk ke bawah dengan kedua telunjuk, dua kali.', [{ R: 'telunjuk d b tengah+-9,3,0', L: 'telunjuk d b tengah+-9,3,0', d: 0.45 }, { R: 'telunjuk d b tengah+-9,-3,0', L: 'telunjuk d b tengah+-9,-3,0', d: 0.24 }, { R: 'telunjuk d b tengah+-9,2,0', L: 'telunjuk d b tengah+-9,2,0', d: 0.22 }, { R: 'telunjuk d b tengah+-9,-3,0', L: 'telunjuk d b tengah+-9,-3,0', d: 0.24, h: 0.3 }]],
  ] },
  { id: 'pagi', kata: 'Pagi', tema: 'waktu', sumber: 'wl', ingat: 'Matahari baru muncul: tangan masih rendah di sisi kiri.', langkah: [
    ['Mulai dengan tangan mendatar di depan perut.', [{ R: 'datar i d tengah+0,-10,-4', h: 0.08, m: 'senyum' }]],
    ['Naikkan sampai ujung jari berada di depan bahu kiri.', [{ R: 'datar i2u d2b bahuLain+-2,5,6 @ujung', d: 0.55, h: 0.35, m: 'senyum' }]],
  ] },
  { id: 'siang', kata: 'Siang', tema: 'waktu', sumber: 'wl', ingat: 'Matahari tepat di atas: tangan tegak lurus.', langkah: [
    ['Mulai dari sisi kiri dagu, jari menunjuk ke kiri.', [{ R: 'datar i2u d2b tengah+2,16,-3', h: 0.1 }]],
    ['Tegakkan tangan di depan sisi kanan wajah.', [{ R: 'datar u i tengah+-9,22,-1', d: 0.5, h: 0.4 }]],
  ] },
  { id: 'sore', kata: 'Sore', tema: 'waktu', sumber: 'wl', ingat: 'Matahari turun ke sisi kanan.', langkah: [
    ['Mulai dengan tangan tegak di depan wajah.', [{ R: 'datar u i tengah+-9,22,-1', h: 0.12 }]],
    ['Geser ke kanan sambil melipat jari ke depan.', [{ R: 'lurusBuku u i2f samping+-1,17,2', d: 0.5, h: 0.4 }]],
  ] },
  { id: 'malam', kata: 'Malam', tema: 'waktu', sumber: 'wl', ingat: 'Langit ditutup: tangan terbuka lalu turun menutup.', langkah: [
    ['Angkat tangan terbuka di samping kepala.', [{ R: 'lima u2o f samping+-1,22,3', h: 0.12 }]],
    ['Ayunkan ke kiri melewati wajah dan tutup jari sampai mendatar.', [{ R: 'datar i2d d tengah+5,5,-3', d: 0.62, a: [0, 4, 5], h: 0.4, m: 'tutup' }]],
  ] },

  // ---------- Warna ----------
  { id: 'merah', kata: 'Merah', tema: 'warna', sumber: 'wl', ingat: 'Merah seperti bibir.', langkah: [
    ['Tempelkan telunjuk di sudut kiri bibir.', [{ R: 'telunjuk u2i b mulut+3.4,-0.6,0.9 @telunjuk', h: 0.12 }]],
    ['Usap bibir ke arah kanan.', [{ R: 'telunjuk u2i b mulut+-3.4,-0.6,0.9 @telunjuk', d: 0.4, h: 0.35 }]],
  ] },
  { id: 'kuning', kata: 'Kuning', tema: 'warna', sumber: 'wl', ingat: 'Sisi tangan menyentuh rahang kiri.', langkah: [
    ['Datarkan tangan dan bawa ke rahang kiri.', [{ R: 'datar i2u d2b mulut+9,-9,5 @sisiTelunjuk', h: 0.08 }]],
    ['Sentuhkan sisi telunjuk ke rahang, dua kali.', ulang(2, { R: 'datar i2u d2b mulut+7,-3,-1 @sisiTelunjuk', d: 0.26, h: 0.08 }, { R: 'datar i2u d2b mulut+8,-6,2 @sisiTelunjuk', d: 0.24 })],
  ] },
  { id: 'hijau', kata: 'Hijau', tema: 'warna', sumber: 'wl', ingat: 'Kepalan mengetuk sisi atas dahi.', langkah: [
    ['Kepalkan tangan di atas pelipis kanan.', [{ R: 'A u2i i2b pelipis+-5,5,3 @jempol', h: 0.08 }]],
    ['Ketukkan sisi jempol ke dahi, dua kali.', ulang(2, { R: 'A u2i i2b pelipis+0.6,3,1.6 @jempol', d: 0.26, h: 0.07 }, { R: 'A u2i i2b pelipis+-3,4,3 @jempol', d: 0.24 })],
  ] },
  { id: 'hitam', kata: 'Hitam', tema: 'warna', sumber: 'wl', ingat: 'Hitam seperti rambut.', langkah: [
    ['Sentuh rambut di pelipis dengan ujung jari.', [{ R: 'datar u2i i2b pelipis+-0.8,2,0.5 @ujung', h: 0.18 }]],
    ['Turunkan tangan ke depan bahu sambil mengepal.', [{ R: 'S u i2b samping+5,3,3', d: 0.48, h: 0.35 }]],
  ] },
];
