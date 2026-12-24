// Kata SIBI. Gerak disusun dari uraian Kamus SIBI dengan penjelasan ditulis ulang.
import { ulang, lingkar } from '../mesin/gerak.js';
const dua = (t, x = {}) => ({ R: t, L: t, ...x });
const k = (id, kata, tema, ingat, langkah, x = {}) => ({ id: 's-' + id, kata, jenis: 'kata', sistem: 'sibi', tema, sumber: 'kamus', ingat, langkah, ...x });
const S = Math.sin, C = Math.cos;

export const KATA_SIBI = [
  // Keluarga
  k('ayah', 'Ayah', 'keluarga', 'Seperti merapikan kumis.', [
    ['Bentuk huruf A. Tempelkan ujung jempol di tengah atas bibir.', [{ R: 'jempol fi ib mulut+0,2.6,0.8 @jempol', h: 0.15 }]],
    ['Usap ke kiri, kembali ke tengah, lalu usap ke kanan.', [{ R: 'jempol fi ib mulut+4,2.2,0.4 @jempol', d: 0.32 }, { R: 'jempol fi ib mulut+0,2.6,0.8 @jempol', d: 0.26 }, { R: 'jempol fi ib mulut+-4,2.2,0.4 @jempol', d: 0.32, h: 0.3 }]]]),
  k('ibu', 'Ibu', 'keluarga', 'Letaknya di daun telinga, tempat anting.', [
    ['Bentuk huruf U dengan tangan kanan.', [{ R: 'U u2i i2b telinga+-5,-4,5 @ujung2', h: 0.08 }]],
    ['Sentuhkan ujung kedua jari ke daun telinga kanan.', [{ R: 'U u2i i2b telinga+-0.4,-2.6,1 @ujung2', d: 0.32, h: 0.45, m: 'senyum' }]]]),
  k('kakak', 'Kakak', 'keluarga', 'Tangan naik: lebih tinggi, lebih tua.', [
    ['Datarkan telapak ke bawah di samping badan.', [{ R: 'datar f2i d samping+6,-12,4', h: 0.12 }]],
    ['Naikkan sampai setinggi bahu.', [{ R: 'datar f2i d samping+6,5,4', d: 0.5, h: 0.4 }]]], { pitch: 0.2 }),
  k('adik', 'Adik', 'keluarga', 'Kebalikan kakak: tangan turun.', [
    ['Datarkan telapak ke bawah setinggi dada.', [{ R: 'datar f2i d samping+6,2,4', h: 0.12 }]],
    ['Turunkan lurus ke bawah.', [{ R: 'datar f2i d samping+6,-14,4', d: 0.5, h: 0.4 }]]], { pitch: 0.2 }),
  k('anak', 'Anak', 'keluarga', 'Seperti mengusap kepala anak kecil.', [
    ['Datarkan telapak ke bawah di depan badan.', [{ R: 'datar f2i d netral+6,-9,0', h: 0.12 }]],
    ['Gerakkan melengkung ke kanan atas.', [{ R: 'datar f2i d samping+1,-1,2', d: 0.5, a: [0, 6, 0], h: 0.4, m: 'senyum' }]]], { pitch: 0.2 }),
  k('kakek', 'Kakek', 'keluarga', 'Ujung jari di jakun.', [
    ['Bentuk huruf K dengan telapak menghadap ke kiri.', [{ R: 'K u2i i2d netral+6,8,-6', h: 0.08 }]],
    ['Tempelkan ujung jari tengah di jakun.', [{ R: 'K u2ib i2d leher+-0.6,1,0.8 @tengah', d: 0.36, h: 0.5 }]]]),
  k('nenek', 'Nenek', 'keluarga', 'Seperti menelusuri sanggul di belakang telinga.', [
    ['Bentuk huruf N di belakang telinga kanan.', [{ R: 'N u2i i2f telinga+-3,3,-1 @telapak', h: 0.12 }]],
    ['Turunkan sambil digoyangkan.', [{ R: 'N u2i i2f telinga+-5,-1,0 @telapak', d: 0.22 }, { R: 'N u2i i2f telinga+-2.6,-5,1 @telapak', d: 0.22 }, { R: 'N u2i i2f telinga+-5,-9,2 @telapak', d: 0.24, h: 0.3 }]]]),
  k('paman', 'Paman', 'keluarga', 'Mulai dari pelipis, turun bergelombang.', [
    ['Bentuk huruf K di pelipis kanan.', [{ R: 'K u2i i2f pelipis+-2,-2,2 @ruasTelunjuk', h: 0.12 }]],
    ['Turunkan sambil digoyangkan.', [{ R: 'K u2i i2f pelipis+-5,-6,3 @ruasTelunjuk', d: 0.22 }, { R: 'K u2i i2f pelipis+-2,-10,3 @ruasTelunjuk', d: 0.22 }, { R: 'K u2i i2f pelipis+-5,-14,4 @ruasTelunjuk', d: 0.24, h: 0.3 }]]]),
  k('bibi', 'Bibi', 'keluarga', 'Mirip paman, tapi mulai dari pipi.', [
    ['Bentuk huruf B, tempelkan jempol di pipi kanan.', [{ R: 'datar u2o f2i pipi+-3.6,0,-1 @jempol', h: 0.12 }]],
    ['Tarik ke bawah sambil digoyangkan.', [{ R: 'datar u2o f2i pipi+-6,-4,1 @jempol', d: 0.22 }, { R: 'datar u2o f2i pipi+-3.4,-8,1 @jempol', d: 0.22 }, { R: 'datar u2o f2i pipi+-6,-12,3 @jempol', d: 0.24, h: 0.3 }]]]),
  k('keluarga', 'Keluarga', 'keluarga', 'Dua orang bertambah jadi satu lingkaran.', [
    ['Bentuk huruf U dengan kedua tangan, berdampingan, telapak ke depan.', [dua('U u f tengah+-5,3,-6', { h: 0.12 })]],
    ['Gerakkan melingkar ke depan sampai kedua telapak menghadap dirimu.', [dua('U u o tengah+-14,3,1', { d: 0.34, e: 'rata' }), dua('U u b tengah+-5,3,8', { d: 0.36, h: 0.4, e: 'rata' })]]]),

  // Pekerjaan
  k('guru', 'Guru', 'kerja', 'Dua huruf G bertumpuk.', [
    ['Bentuk huruf G dengan kedua tangan, telapak menghadap dirimu.', [{ R: 'G i b tengah+0,9,0', L: 'G i b tengah+0,-6,0', h: 0.1 }]],
    ['Tumpuk tangan kanan di atas tangan kiri.', [{ R: 'G i b tengah+0,3.4,0', L: 'G i b tengah+0,-6,0', d: 0.34, h: 0.5 }]]]),
  k('murid', 'Murid', 'kerja', 'Mengambil ilmu dari buku lalu menyimpannya di kepala.', [
    ['Letakkan telapak kanan di atas telapak kiri yang terbuka.', [{ L: 'datar f2i u tengah+-5,-6,0', R: 'datar f2i d lain:telapak+0,1.2,0 @telapak', h: 0.15 }]],
    ['Angkat tangan kanan ke dahi sambil menguncupkan jari.', [{ R: 'kuncup u3i i3b dahiKanan+0,0,1.2 @kuncup', d: 0.62, h: 0.4 }]]], { pitch: 0.2 }),
  k('dokter', 'Dokter', 'kerja', 'Memeriksa denyut nadi di pergelangan.', [
    ['Buka telapak kiri ke atas. Bentuk huruf D dengan tangan kanan.', [{ L: 'datar f2i u tengah+-5,-8,0', R: 'D u if lain:tumit+0,8,0 @tumit', h: 0.1 }]],
    ['Letakkan tangan kanan tegak di pergelangan kiri.', [{ R: 'D u if lain:tumit+0,1.6,-1 @tumit', d: 0.34, h: 0.5 }]]], { pitch: 0.2 }),
  k('polisi', 'Polisi', 'kerja', 'Letak lencana di dada kiri.', [
    ['Bentuk huruf L dengan tangan kanan.', [{ R: 'L ui b dadaKiri+-3,3,7 @telapak', h: 0.08 }]],
    ['Tempelkan di dada kiri atas.', [{ R: 'L ui b dadaKiri+0,3,1.2 @telapak', d: 0.32, h: 0.5, m: 'tegas' }]]]),
  k('tentara', 'Tentara', 'kerja', 'Seperti memegang senapan di depan badan.', [
    ['Kepalkan kedua tangan di depan badan.', [{ R: 'S if ib tengah+0,-9,0', L: 'S if ib tengah+0,8,0', h: 0.1, m: 'tegas' }]],
    ['Tempatkan kepalan kanan di bawah kepalan kiri, tahan dengan tegap.', [{ R: 'S if ib tengah+0,-6,0', L: 'S if ib tengah+0,5,0', d: 0.32, h: 0.5, m: 'tegas' }]]]),
  k('pilot', 'Pilot', 'kerja', 'Memegang kemudi pesawat.', [
    ['Bentuk huruf O dengan kedua tangan, saling berhadapan.', [dua('O f2u i tengah+-10,2,-4', { h: 0.12 })]],
    ['Gerakkan bersama ke depan dan ke belakang.', ulang(2, dua('O f2u i tengah+-10,1,5', { d: 0.34 }), dua('O f2u i tengah+-10,2,-4', { d: 0.34 }))]], { pitch: 0.22 }),
  k('pegawai', 'Pegawai', 'kerja', 'Huruf P mengetuk pergelangan.', [
    ['Kepalkan tangan kiri mendatar. Bentuk huruf P dengan tangan kanan.', [{ L: 'S i d tengah+3,-13,-2', R: 'K i2d d2b lain:pergelangan+-2,7,2 @tengah', h: 0.1 }]],
    ['Tempelkan ujung jari tengah di pergelangan kiri.', [{ R: 'K i2d d2b lain:pergelangan+0,0,0 @tengah', d: 0.3, h: 0.5 }]]]),
  k('buruh', 'Buruh', 'kerja', 'Mengangkat beban ke samping.', [
    ['Kepalkan tangan kanan seperti huruf A, telapak menghadap ke kiri.', [{ R: 'A f2u i netral+7,-8,0', h: 0.12 }]],
    ['Ayunkan melengkung ke kanan atas.', [{ R: 'A f2u i samping+2,5,2', d: 0.5, a: [0, 5, 3], h: 0.4 }]]]),

  // Tempat
  k('sekolah', 'Sekolah', 'tempat', 'Tepuk tangan guru memanggil murid.', [
    ['Buka telapak kiri ke atas, telapak kanan di atasnya.', [{ L: 'datar f2i u tengah+-5,-6,0', R: 'datar f2i d lain:telapak+0,8,0 @telapak', h: 0.1 }]],
    ['Tepukkan dua kali.', [{ R: 'datar f2i d lain:telapak+0,1.2,0 @telapak', d: 0.2, h: 0.05 }, { R: 'datar f2i d lain:telapak+0,7,0 @telapak', d: 0.2 }, { R: 'datar f2i d lain:telapak+0,1.2,0 @telapak', d: 0.2, h: 0.35 }]]], { pitch: 0.24 }),
  k('rumah', 'Rumah', 'tempat', 'Atap, lalu dinding lurus ke bawah.', [
    ['Pertemukan ujung jari kedua tangan membentuk atap.', [dua('datar ui i2d tengah+-0.8,16,0 @ujung', { h: 0.15 })]],
    ['Turunkan mengikuti atap, lalu lurus ke bawah seperti dinding.', [dua('datar ui i2d tengah+-11,6,0 @ujung', { d: 0.36, e: 'rata' }), dua('datar u i tengah+-12,-2,0', { d: 0.24, e: 'rata' }), dua('datar u i tengah+-12,-11,0', { d: 0.34, h: 0.35 })]]]),
  k('kelas', 'Kelas', 'tempat', 'Satu ruangan berisi satu kelompok.', [
    ['Bentuk huruf L dengan kedua tangan, ujung jempol bertemu.', [dua('L u f tengah+-0.8,2,-6 @jempol', { h: 0.15 })]],
    ['Gerakkan melingkar ke depan sampai telapak menghadap dirimu.', [dua('L u o tengah+-15,4,0', { d: 0.36, e: 'rata' }), dua('L u b tengah+-6,4,8', { d: 0.36, h: 0.4, e: 'rata' })]]]),
  k('taman', 'Taman', 'tempat', 'Bunga yang berputar di atas tanah.', [
    ['Buka telapak kiri ke atas. Letakkan huruf Y di atasnya.', [{ L: 'datar f2i u tengah+-5,-8,0', R: 'Y u b lain:telapak+0,1,0 @tumit', h: 0.15 }]],
    ['Putar tangan kanan sampai telapaknya menghadap ke depan.', [{ R: 'Y u i lain:telapak+0,1,0 @tumit', d: 0.3, e: 'rata' }, { R: 'Y u f lain:telapak+0,1,0 @tumit', d: 0.3, h: 0.4, e: 'rata', m: 'senyum' }]]], { pitch: 0.18 }),
  k('kebun', 'Kebun', 'tempat', 'Menggambar pagar kebun.', [
    ['Kepalkan kedua tangan seperti huruf A, saling berhadapan.', [dua('A u i tengah+-5,5,-4', { h: 0.12 })]],
    ['Gerakkan melingkar ke luar sampai kedua telapak menghadap ke depan.', [dua('A u i2f tengah+-13,2,2', { d: 0.34, e: 'rata' }), dua('A u f tengah+-8,-4,6', { d: 0.36, h: 0.4, e: 'rata' })]]]),
  k('pasar', 'Pasar', 'tempat', 'Menggosok jari seperti menghitung uang.', [
    ['Bentuk huruf O dengan kedua tangan di depan badan.', [dua('O f2u u2b tengah+-10,-1,-3', { h: 0.1 })]],
    ['Maju mundur sambil jempol mengusap ujung jari.', ulang(2, dua('kuncup f2u u2b tengah+-10,-2,3', { d: 0.3 }), dua('O f2u u2b tengah+-10,-1,-3', { d: 0.3 }))]], { pitch: 0.26 }),
  k('kolam', 'Kolam', 'tempat', 'Batas kolam, lalu airnya.', [
    ['Bentuk huruf L dengan kedua tangan sebagai tepi kolam.', [dua('L f2i d tengah+-3,0,0 @jempol', { h: 0.3 })]],
    ['Datarkan telapak kanan ke bawah dan gerak-gerakkan jarinya.', [{ R: 'datar f2i d tengah+-6,1,2', L: '-', d: 0.4 }, { R: 'santai f2i d tengah+-3,0,2', d: 0.2 }, { R: 'datar f2i d tengah+0,1,2', d: 0.2 }, { R: 'santai f2i d tengah+3,0,2', d: 0.2, h: 0.25 }]]], { pitch: 0.24 }),
  k('bank', 'Bank', 'tempat', 'Tangan kanan melindungi simpanan.', [
    ['Tegakkan kepalan kiri di depan badan.', [{ L: 'A u b tengah+-2,1,-2', R: 'datar u2i b lain:punggung+-5,1,7 @telapak', h: 0.1 }]],
    ['Tempelkan telapak kanan di punggung tangan kiri.', [{ R: 'datar u2i b lain:punggung+0,0,0.6 @telapak', d: 0.32, h: 0.5 }]]]),
  k('tempat', 'Tempat', 'tempat', 'Menggambar batas sebuah area.', [
    ['Bentuk huruf T dengan kedua tangan, buku telunjuk bertemu.', [dua('T f2u d2f tengah+-1.2,2,-6 @ruasTelunjuk', { h: 0.12 })]],
    ['Gerakkan melingkar ke depan sampai kedua tangan berjauhan.', [dua('T f2u d2f tengah+-10,2,-2 @ruasTelunjuk', { d: 0.34, e: 'rata' }), dua('T f2u d2f tengah+-9,1,6 @ruasTelunjuk', { d: 0.32, h: 0.4, e: 'rata' })]]], { pitch: 0.24 }),

  // Perasaan
  k('senang', 'Senang', 'rasa', 'Rasa hangat naik di dada.', [
    ['Tempelkan telapak kanan di dada.', [{ R: 'datar i2u b dada+-1,-2,1 @telapak', h: 0.1, m: 'senyum' }]],
    ['Usap ke atas dua kali.', [{ R: 'datar i2u b dada+-2,5,1.2 @telapak', d: 0.26, m: 'senyum' }, { R: 'datar i2u b dada+-1,-2,4 @telapak', d: 0.24, m: 'senyum' }, { R: 'datar i2u b dada+-1,-2,1 @telapak', d: 0.12, m: 'senyum' }, { R: 'datar i2u b dada+-2,5,1.2 @telapak', d: 0.26, h: 0.3, m: 'senyum' }]]]),
  k('bahagia', 'Bahagia', 'rasa', 'Sama dengan senang, tapi memakai dua tangan.', [
    ['Tempelkan kedua telapak di dada.', [dua('datar i2u b dada+-9,-3,1 @telapak', { h: 0.1, m: 'senyum' })]],
    ['Usap ke atas dua kali.', [dua('datar i2u b dada+-10,4,1.2 @telapak', { d: 0.26, m: 'senyum' }), dua('datar i2u b dada+-9,-3,4 @telapak', { d: 0.24, m: 'senyum' }), dua('datar i2u b dada+-9,-3,1 @telapak', { d: 0.12, m: 'senyum' }), dua('datar i2u b dada+-10,4,1.2 @telapak', { d: 0.26, h: 0.35, m: 'senyum' })]]]),
  k('gembira', 'Gembira', 'rasa', 'Mirip tepuk tangan Tuli: tangan bergetar di udara.', [
    ['Angkat kedua tangan terbuka di samping wajah.', [dua('lima u f samping+-3,10,4 @tumit', { h: 0.1, m: 'senyum' })]],
    ['Goyangkan kedua tangan.', ulang(3, dua('lima u4i f4i samping+-3,10,4 @tumit', { d: 0.17, m: 'senyum' }), dua('lima u3o f3o samping+-3,10,4 @tumit', { d: 0.17, m: 'senyum' }))]]),
  k('sedih', 'Sedih', 'rasa', 'Air mata turun, kepala ikut menunduk.', [
    ['Tempelkan ujung jari kedua tangan di pipi.', [dua('datar u b pipi+-1,1,1 @ujung', { h: 0.15, m: 'sedih' })]],
    ['Turunkan perlahan sambil menunduk, telapak berakhir ke atas.', [dua('datar u b pipi+-1,-9,5 @ujung', { d: 0.55, m: 'sedih', k: [10, 0, 0] }), dua('lima f2i u tengah+-10,-7,0', { d: 0.5, h: 0.4, m: 'sedih', k: [15, 0, 0] })]]]),
  k('marah', 'Marah', 'rasa', 'Gerakannya cepat dan kaku. Wajah wajib ikut marah.', [
    ['Lengkungkan jari kedua tangan di depan dada.', [dua('cakar i2u b dada+-3,1,2 @ujung', { h: 0.18, m: 'marah' })]],
    ['Tarik ke samping dengan cepat dan kaku.', [dua('cakar i2u b dada+-13,3,7 @ujung', { d: 0.22, h: 0.55, m: 'marah', k: [5, 0, 0] })]]]),
  k('takut', 'Takut', 'rasa', 'Dua kelingking gemetar.', [
    ['Bentuk huruf I dengan kedua tangan di depan dada.', [dua('I i2u b tengah+-6,3,-7', { h: 0.1, m: 'takut' })]],
    ['Gerakkan naik turun bergantian.', ulang(2, { R: 'I i2u b tengah+-6,7,-7', L: 'I i2u b tengah+-6,-1,-7', d: 0.24, m: 'takut' }, { R: 'I i2u b tengah+-6,-1,-7', L: 'I i2u b tengah+-6,7,-7', d: 0.24, m: 'takut' })]]),
  k('kecewa', 'Kecewa', 'rasa', 'Harapan yang jatuh.', [
    ['Bentuk huruf K di depan dada.', [{ R: 'K u f tengah+-8,6,-2', h: 0.18, m: 'sedih' }]],
    ['Jatuhkan sambil mendatarkan telapak ke bawah.', [{ R: 'datar f2i d tengah+-7,-9,0', d: 0.42, h: 0.45, m: 'sedih', k: [9, 0, 0] }]]]),
  k('bingung', 'Bingung', 'rasa', 'Pikiran berputar di kepala.', [
    ['Tempelkan tangan kanan di dahi kanan.', [{ R: 'datar u2i i2f dahiKanan+-3,1,1 @telunjuk', h: 0.15, m: 'kerut' }]],
    ['Putar pergelangan ke arah kiri atas.', [{ R: 'datar i3u b2d dahiKanan+5,7,3 @telunjuk', d: 0.42, h: 0.4, m: 'kerut', k: [0, 0, 7] }]]]),

  // Imbuhan
  k('baca', 'Baca', 'imbuhan', 'Dua jari jadi mata yang menelusuri halaman.', [
    ['Buka telapak kiri seperti buku. Arahkan huruf V ke telapak itu.', [{ L: 'datar u2o ib tengah+-6,2,0', R: 'V i d2b lain:tengah+-3,-2,2 @ujung2', h: 0.12 }]],
    ['Turunkan huruf V menelusuri telapak.', [{ R: 'V i d2b lain:telapak+-3,-3,2 @ujung2', d: 0.5, h: 0.35 }]]]),
  k('ber', 'ber-', 'imbuhan', 'SIBI punya isyarat khusus untuk imbuhan. BISINDO tidak memakainya.', [
    ['Buka telapak kiri menghadap ke kanan.', [{ L: 'datar u i tengah+-3,2,0', R: 'B u f lain:telapak+-8,0,0 @telapak', h: 0.1 }]],
    ['Tempelkan huruf B dari tangan kanan ke telapak itu.', [{ R: 'B u i lain:telapak+0,0,0 @telapak', d: 0.34, h: 0.5 }]]]),
  k('an', '-an', 'imbuhan', 'Dipakai setelah isyarat kata dasar.', [
    ['Bentuk huruf A di depan badan.', [{ R: 'A u f tengah+-5,2,0', h: 0.12 }]],
    ['Geser ke kanan.', [{ R: 'A u f tengah+-16,2,0', d: 0.4, h: 0.4 }]]]),
  k('kah', '-kah', 'imbuhan', 'Penanda pertanyaan. Alis ikut naik.', [
    ['Bentuk huruf H di depan badan.', [{ R: 'U u2i b tengah+-8,3,0', h: 0.12, m: 'yakin' }]],
    ['Putar pergelangan ke kanan bawah.', [{ R: 'U f2d d2o tengah+-13,-2,2', d: 0.4, h: 0.4, m: 'yakin' }]]]),
  k('nya', '-nya', 'imbuhan', 'Gabungan huruf N dan I dalam satu tangan.', [
    ['Lipat telunjuk dan jari tengah di atas jempol, tegakkan kelingking.', [{ R: 'NI u f tengah+-8,3,0', h: 0.15 }]],
    ['Putar pergelangan ke kanan.', [{ R: 'NI u2o o2f tengah+-13,3,0', d: 0.38, h: 0.4 }]]]),
];
