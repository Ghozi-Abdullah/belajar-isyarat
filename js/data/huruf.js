// Abjad dan angka. Pose BISINDO disusun dari rekaman dan landmark dataset terbuka, SIBI dari foto acuan abjad.
import { ulang } from '../mesin/gerak.js';
const p = (R, L, x = {}) => [{ R, L: L || '-', h: 0.9, ...x }];

const B = {
  A: ['Bentuk huruf L dengan kedua tangan, telapak ke depan. Pertemukan ujung telunjuk di atas dan ujung jempol di bawah.', 'Segitiga di antara tangan mirip huruf A.',
    p('L u2i f tengah+-1,15,0 @telunjuk', 'L u2i f tengah+-1,15,0 @telunjuk')],
  B: ['Tegakkan telunjuk kiri. Tempelkan telunjuk, jari tengah, dan jari manis kanan mendatar ke telunjuk itu.', 'Satu garis tegak dengan garis-garis mendatar, seperti rangka huruf B.',
    p('W i b2d lain:ruasTelunjuk+-1.2,0.4,0 @tengah', 'telunjuk u if tengah+-2,8,0 @ruasTelunjuk')],
  C: ['Lengkungkan telunjuk dan jempol kanan, jari lain dilipat.', 'Lengkungannya langsung membentuk huruf C.', p('Cdua ui i2f netral+3,5,0')],
  D: ['Tegakkan telunjuk kanan. Lengkungkan telunjuk dan jempol kiri sampai menyentuh ujung dan pangkal telunjuk kanan.', 'Garis tegak ditutup lengkungan besar.',
    p('telunjuk u i tengah+-5,8,0 @ruasTelunjuk', 'Cdua u2i i2f lain:telunjuk+-1,-0.6,0 @telunjuk')],
  E: ['Rentangkan telunjuk, jari tengah, dan jari manis ke samping di depan dada, telapak menghadap dirimu.', 'Tiga garis mendatar huruf E.', p('W i b tengah+-2,2,0')],
  F: ['Tegakkan telunjuk kiri. Letakkan telunjuk dan jari tengah kanan mendatar di atas ujungnya.', 'Huruf F punya dua garis mendatar, jadi dua jari.',
    p('V i b lain:telunjuk+0,1.1,0 @ruasTengah', 'telunjuk u if tengah+-2,6,0 @telunjuk')],
  G: ['Kepalkan kedua tangan. Tumpuk kepalan kanan di atas kepalan kiri.', 'Dua kepalan yang bertumpuk.', p('S if ib tengah+0,5,0', 'S if ib tengah+0,-5.2,0')],
  H: ['Tegakkan kedua telunjuk. Rentangkan jari tengah kanan sampai menyentuh telunjuk kiri.', 'Jari tengah jadi garis penghubung huruf H.',
    p('H2 u i lain:ruasTelunjuk+-1.2,0,0 @tengah', 'telunjuk u i tengah+-5,8,0 @ruasTelunjuk')],
  I: ['Tegakkan kelingking kanan, jari lain dilipat.', 'Kelingking paling ramping, seperti huruf i.', p('I u f netral+3,6,0')],
  J: ['Tegakkan kelingking, lalu gambar huruf J di udara: turun, melengkung ke kiri, dan naik sedikit.', 'Kelingkingmu jadi pensilnya.',
    [{ R: 'I u2i f netral+2,16,0', L: '-', h: 0.12 }, { R: 'I di b tengah+-6,-3,0', d: 0.6, e: 'rata' }, { R: 'I u3i b tengah+3,2,0', d: 0.45, h: 0.6 }]],
  K: ['Tegakkan telunjuk kanan. Tekuk telunjuk kiri dan tempelkan ruas tengahnya ke telunjuk kanan.', 'Telunjuk yang menekuk jadi dua kaki huruf K.',
    p('telunjuk u i tengah+-6,-1,0 @ruasTelunjuk', 'X id2 od lain:ruasTelunjuk+-1.2,0.6,0 @sikuTelunjuk')],
  L: ['Tegakkan telunjuk dan rentangkan jempol, telapak ke depan.', 'Bagi yang melihat dari depan, bentuknya persis huruf L.', p('L u f netral+3,6,0')],
  M: ['Buka telapak kiri ke depan. Tempelkan telunjuk, jari tengah, dan jari manis kanan di telapak itu.', 'M punya tiga kaki, jadi tiga jari.', p('W ui b lain:telapak+0,0,1.4 @tengah', 'lima u f tengah+-3,6,-3')],
  N: ['Buka telapak kiri ke depan. Tempelkan telunjuk dan jari tengah kanan di telapak itu.', 'N punya dua kaki, jadi dua jari.', p('V ui b lain:telapak+0,0,1.4 @ujung2', 'lima u f tengah+-3,6,-3')],
  O: ['Pertemukan ujung jempol dengan ujung jari lain sampai membentuk lingkaran.', 'Lubangnya bulat seperti huruf O.', p('O ui if netral+4,6,0')],
  P: ['Tegakkan telunjuk kanan. Tempelkan lengkungan kecil telunjuk dan jempol kiri di bagian atasnya.', 'Mirip D, tapi lengkungannya kecil dan hanya di atas.',
    p('telunjuk u i tengah+-5,8,0 @ruasTelunjuk', 'Ckecil u2i i2f lain:telunjuk+-1,-0.6,0 @telunjuk')],
  Q: ['Buat lingkaran dengan tangan kiri. Tempelkan ujung telunjuk kanan di bagian bawahnya.', 'Huruf O yang diberi ekor.', p('telunjuk u2i ib lain:jempol+-0.4,-1.6,0.6 @telunjuk', 'O ui if tengah+-6,9,0')],
  R: ['Tegakkan telunjuk. Tekuk jari tengah ke depan sampai bertemu ujung jempol.', 'Telunjuk jadi tiang, jari tengah dan jempol jadi lengkung huruf R.', p('Rb u i2f netral+3,6,0')],
  S: ['Buat dua lengkungan berlawanan arah. Jempol kanan bertemu telunjuk kiri di tengah.', 'Dua huruf C yang disambung.', p('Cdua ui i2f tengah+-6,13,0', 'Cdua ui i2f lain:jempol+-1,-0.4,0 @telunjuk')],
  T: ['Tegakkan telunjuk kiri. Letakkan telunjuk kanan mendatar di atas ujungnya.', 'Tiang dan atap huruf T.', p('telunjuk i b lain:telunjuk+0,1.2,0 @ruasTelunjuk', 'telunjuk u if tengah+-3,7,0 @telunjuk')],
  U: ['Tegakkan telunjuk dan jempol sejajar, jari lain dilipat.', 'Celah di antara keduanya membentuk huruf U.', p('Udua u f netral+3,6,0')],
  V: ['Tegakkan telunjuk dan jari tengah, renggangkan.', 'Sama dengan tanda damai.', p('V u f netral+3,6,0')],
  W: ['Buka telunjuk dan jempol kedua tangan. Pertemukan kedua ujung jempol di tengah.', 'Dua huruf V yang bersebelahan.', p('L u2o f tengah+-0.8,6,0 @jempol', 'L u2o f tengah+-0.8,6,0 @jempol')],
  X: ['Silangkan kedua telunjuk di depan dada.', 'Tanda silang.', p('telunjuk ui fd tengah+0,9,1.2 @ruasTelunjuk', 'telunjuk ui fd tengah+0,9,-1.2 @ruasTelunjuk')],
  Y: ['Buka telunjuk dan jempol kiri membentuk cabang. Tempelkan telunjuk kanan di pangkalnya.', 'Cabang di atas, batang di bawah.', p('telunjuk u b lain:tumit+0,-0.4,1.2 @telunjuk', 'Vjempol u2i b tengah+-2,0,-3')],
  Z: ['Tegakkan lengan bawah di samping, lalu tekuk pergelangan sampai jari menunjuk ke luar.', 'Tangan, lengan bawah, dan lengan atas membentuk zigzag.', p('datar o d samping+0,17,0 @tumit', '-', { sR: [0.12, -1, 0.1] })],
};
const S = {
  A: ['Kepalkan tangan, jempol menempel tegak di samping telunjuk.', 'Kepalan sederhana dengan jempol di samping.', p('A u f netral+3,6,0')],
  B: ['Tegakkan empat jari rapat, lipat jempol di depan telapak.', 'Empat jari berdiri seperti papan.', p('B u f netral+3,6,0')],
  C: ['Lengkungkan semua jari dan jempol membentuk huruf C.', 'Seperti memegang gelas besar.', p('C u i2f netral+3,6,0')],
  D: ['Tegakkan telunjuk. Pertemukan jari lain dengan jempol.', 'Lingkaran kecil dengan tiang di atasnya.', p('D u if netral+3,6,0')],
  E: ['Tekuk semua jari sampai ujungnya mendekati jempol yang terlipat.', 'Jari meringkuk, telapak tetap ke depan.', p('E u f netral+3,6,0')],
  F: ['Pertemukan ujung telunjuk dan jempol, tiga jari lain tegak.', 'Mirip tanda oke.', p('F u f netral+3,6,0')],
  G: ['Luruskan telunjuk dan jempol sejajar, mengarah ke samping.', 'Seperti menunjukkan ukuran sesuatu yang tipis.', p('Gs u i netral+0,6,0')],
  H: ['Luruskan telunjuk dan jari tengah rapat, mengarah ke samping, telapak menghadap dirimu.', 'Huruf U yang direbahkan.', p('U i b tengah+-6,8,0')],
  I: ['Tegakkan kelingking, jari lain mengepal.', 'Sama dengan I pada BISINDO.', p('I u f netral+3,6,0')],
  J: ['Mulai dari huruf I, lalu gambar kait huruf J di udara.', 'Kelingking jadi pensilnya.', [{ R: 'I u f netral+2,10,0', L: '-', h: 0.15 }, { R: 'I u2i f2i netral+3,1,0', d: 0.4, e: 'rata' }, { R: 'I u3i b netral+9,2,0', d: 0.45, h: 0.6 }]],
  K: ['Tegakkan telunjuk, condongkan jari tengah ke depan, dan selipkan jempol di antaranya.', 'Jempol menyangga jari tengah.', p('K u f netral+3,6,0')],
  L: ['Tegakkan telunjuk dan rentangkan jempol.', 'Sama dengan L pada BISINDO.', p('L u f netral+3,6,0')],
  M: ['Selipkan jempol di bawah tiga jari: telunjuk, tengah, dan manis.', 'Tiga jari untuk tiga kaki huruf M.', p('M u f netral+3,6,0')],
  N: ['Selipkan jempol di bawah dua jari: telunjuk dan tengah.', 'Dua jari untuk dua kaki huruf N.', p('N u f netral+3,6,0')],
  O: ['Pertemukan semua ujung jari dengan ujung jempol.', 'Lingkaran penuh.', p('O ui if netral+4,6,0')],
  P: ['Bentuk huruf K, lalu arahkan jarinya ke bawah.', 'K yang menunduk.', p('K f2d d2i netral+3,10,0')],
  Q: ['Bentuk huruf G, lalu arahkan telunjuk dan jempol ke bawah.', 'G yang menunduk.', p('Gs i2f d netral+2,12,0')],
  R: ['Silangkan jari tengah di depan telunjuk.', 'Seperti menyilangkan jari untuk mengharap keberuntungan.', p('R u f netral+3,6,0')],
  S: ['Kepalkan tangan, jempol melintang di depan jari.', 'Bedanya dengan A: jempolnya di depan.', p('S u f netral+3,6,0')],
  T: ['Kepalkan tangan, selipkan jempol di antara telunjuk dan jari tengah.', 'Satu jari di atas jempol.', p('T u f netral+3,6,0')],
  U: ['Tegakkan telunjuk dan jari tengah rapat.', 'Dua jari berdampingan.', p('U u f netral+3,6,0')],
  V: ['Tegakkan telunjuk dan jari tengah, renggangkan.', 'Sama dengan V pada BISINDO.', p('V u f netral+3,6,0')],
  W: ['Tegakkan telunjuk, jari tengah, dan jari manis, renggangkan.', 'Tiga jari membentuk dua lembah huruf W.', p('W u f netral+3,6,0')],
  X: ['Tekuk telunjuk seperti kait, jari lain mengepal.', 'Seperti kait pancing.', p('X u if netral+3,6,0')],
  Y: ['Buka jempol dan kelingking, tiga jari lain dilipat.', 'Sama dengan isyarat “ya” pada BISINDO.', p('Y u f netral+3,6,0')],
  Z: ['Tegakkan telunjuk, lalu gambar huruf Z di udara.', 'Telunjuk jadi pensilnya.', [{ R: 'telunjuk u f netral+-1,14,2 @telunjuk', L: '-', h: 0.12 }, { R: 'telunjuk u f netral+11,14,2 @telunjuk', d: 0.3, e: 'rata' }, { R: 'telunjuk u f netral+0,4,2 @telunjuk', d: 0.34, e: 'rata' }, { R: 'telunjuk u f netral+12,4,2 @telunjuk', d: 0.3, h: 0.6 }]],
};
const buat = (d, sistem) => Object.entries(d).map(([h, [teks, ingat, k]]) => ({ id: (sistem === 'bisindo' ? 'hb-' : 'hs-') + h.toLowerCase(), kata: h, jenis: 'huruf', sistem, tema: 'huruf', langkah: [[teks, k]], ingat, sumber: sistem === 'bisindo' ? 'utm' : 'sibi' }));
export const HURUF_BISINDO = buat(B, 'bisindo');
export const HURUF_SIBI = buat(S, 'sibi');

// ---------- Angka ----------
const lima = 'lima u f netral+-3,2,0';
const NB = [
  ['1', 'Tegakkan telunjuk.', 'telunjuk u f netral+3,3,0'], ['2', 'Tegakkan telunjuk dan jari tengah.', 'V u f netral+3,3,0'],
  ['3', 'Tegakkan telunjuk, jari tengah, dan jari manis. Jempol menahan kelingking.', 'W u f netral+3,3,0'],
  ['4', 'Tegakkan empat jari, lipat jempol ke telapak.', 'empat u f netral+3,3,0'], ['5', 'Buka kelima jari.', 'lima u f netral+3,3,0'],
  ['6', 'Tangan kiri lima, tangan kanan jempol.', 'jempol f2i i netral+-3,2,0', lima], ['7', 'Tangan kiri lima, tangan kanan jempol dan telunjuk.', 'L u f netral+-3,2,0', lima],
  ['8', 'Tangan kiri lima, tangan kanan jempol, telunjuk, dan jari tengah.', 'tiga u f netral+-3,2,0', lima],
  ['9', 'Tangan kiri lima, tangan kanan semua jari kecuali kelingking.', 'empatBuka u f netral+-3,2,0', lima], ['10', 'Buka kesepuluh jari.', lima, lima],
];
const NS = [
  ['1', 'Tegakkan telunjuk.', 'telunjuk u f netral+3,6,0'], ['2', 'Tegakkan telunjuk dan jari tengah.', 'V u f netral+3,6,0'], ['3', 'Buka jempol, telunjuk, dan jari tengah.', 'tiga u f netral+3,6,0'],
  ['4', 'Tegakkan empat jari, lipat jempol ke telapak.', 'empat u f netral+3,6,0'], ['5', 'Buka kelima jari.', 'lima u f netral+3,6,0'],
  ['6', 'Sentuhkan jempol ke kelingking, jari lain tegak.', 'enamS u f netral+3,6,0'], ['7', 'Sentuhkan jempol ke jari manis, jari lain tegak.', 'tujuhS u f netral+3,6,0'],
  ['8', 'Sentuhkan jempol ke jari tengah, jari lain tegak.', 'delapanS u f netral+3,6,0'], ['9', 'Sentuhkan jempol ke telunjuk, jari lain tegak.', 'F u f netral+3,6,0'],
  ['10', 'Kepalkan tangan dengan jempol tegak.', 'jempol f2i i netral+4,4,0'],
];
const ingatB = { 1: 'Hitung mulai dari telunjuk, bukan jempol.', 6: 'Lima ditambah satu.', 7: 'Lima ditambah dua.', 8: 'Lima ditambah tiga.', 9: 'Lima ditambah empat.', 10: 'Lima ditambah lima.' };
const ingatS = { 3: 'Beda dari BISINDO: di sini jempol ikut dihitung.', 6: 'Enam sampai sembilan cukup satu tangan. Jempol berpindah dari kelingking ke telunjuk.', 7: 'Jempol pindah satu jari dari angka enam.', 8: 'Jempol ada di jari terpanjang.', 9: 'Bentuknya sama dengan huruf F.' };
export const ANGKA_BISINDO = NB.map(([n, t, R, L]) => ({ id: 'ab-' + n, kata: n, jenis: 'angka', sistem: 'bisindo', tema: 'angka', sumber: 'tito', langkah: [[t, p(R, L)]], ingat: ingatB[n] || 'Telapak menghadap ke depan supaya mudah dibaca.' }));
export const ANGKA_SIBI = NS.map(([n, t, R]) => ({ id: 'as-' + n, kata: n, jenis: 'angka', sistem: 'sibi', tema: 'angka', sumber: 'sibi', langkah: [[t, p(R)]], ingat: ingatS[n] || 'Telapak menghadap ke depan supaya mudah dibaca.' }));

// ---------- Nama hari BISINDO: disingkat dengan huruf ----------
const putar = (a) => ({ R: `Rb ${a ? 'u' : 'i2u'} ${a ? 'i' : 'd2i'} tengah+${a ? -12 : -9},6,0`, L: `Rb ${a ? 'u' : 'i2u'} ${a ? 'i' : 'd2i'} tengah+${a ? -12 : -9},6,0` });
export const HARI_BISINDO = [
  ['senin', 'Senin', 'Huruf S lalu N: SeNin.', [
    ['Bentuk huruf S dengan dua lengkungan.', [{ R: 'Cdua ui i2f tengah+-6,13,0', L: 'Cdua ui i2f lain:jempol+-1,-0.4,0 @telunjuk', h: 0.35 }]],
    ['Lanjutkan dengan huruf N: ketukkan dua jari kanan ke telapak kiri, dua kali.', [{ R: 'V ui b lain:telapak+-4,-1,6 @ujung2', L: 'lima u f tengah+-5,5,-3', d: 0.4 }, { R: 'V ui b lain:telapak+0,0,1.4 @ujung2', d: 0.24, h: 0.06 }, { R: 'V ui b lain:telapak+-3,-1,5 @ujung2', d: 0.22 }, { R: 'V ui b lain:telapak+0,0,1.4 @ujung2', d: 0.24, h: 0.3 }]]]],
  ['selasa', 'Selasa', 'Huruf L dua kali, bergantian naik turun.', [
    ['Bentuk huruf L dengan kedua tangan.', [{ R: 'L u f tengah+-11,4,0', L: 'L u f tengah+-11,4,0', h: 0.15 }]],
    ['Gerakkan bergantian: satu naik, satu turun.', [{ R: 'L u f tengah+-12,-3,0', L: 'L u f tengah+-12,10,0', d: 0.38 }, { R: 'L u f tengah+-12,10,0', L: 'L u f tengah+-12,-3,0', d: 0.45 }, { R: 'L u f tengah+-12,-3,0', L: 'L u f tengah+-12,10,0', d: 0.45, h: 0.25 }]]]],
  ['rabu', 'Rabu', 'Huruf R dengan dua tangan.', [
    ['Bentuk huruf R dengan kedua tangan.', [{ ...putar(1), h: 0.15 }]],
    ['Putar kedua pergelangan ke dalam lalu kembali, dua kali.', [{ ...putar(0), d: 0.34 }, { ...putar(1), d: 0.34 }, { ...putar(0), d: 0.34 }, { ...putar(1), d: 0.34, h: 0.25 }]]]],
  ['kamis', 'Kamis', 'Huruf K yang diketukkan.', [
    ['Tegakkan telunjuk kiri. Tekuk telunjuk kanan di sebelahnya.', [{ L: 'telunjuk u if tengah+-5,3,0 @ruasTelunjuk', R: 'X id2 od lain:ruasTelunjuk+-7,1,0 @sikuTelunjuk', h: 0.1 }]],
    ['Ketukkan telunjuk kanan ke telunjuk kiri, dua kali.', [{ R: 'X id2 od lain:ruasTelunjuk+-1.2,0.6,0 @sikuTelunjuk', d: 0.26, h: 0.06 }, { R: 'X id2 od lain:ruasTelunjuk+-5,1,0 @sikuTelunjuk', d: 0.22 }, { R: 'X id2 od lain:ruasTelunjuk+-1.2,0.6,0 @sikuTelunjuk', d: 0.24, h: 0.3 }]]]],
  ['jumat', 'Jumat', 'Huruf J dengan kelingking.', [
    ['Tegakkan kelingking di depan bahu kanan.', [{ R: 'I u f netral+2,12,0', h: 0.12 }]],
    ['Gambar huruf J kecil di udara.', [{ R: 'I i2d b netral+6,3,0', d: 0.45, e: 'rata' }, { R: 'I u3i b netral+13,5,0', d: 0.42, h: 0.4 }]]]],
  ['sabtu', 'Sabtu', 'Telunjuk kanan menyentuh dua ujung lengkungan kiri.', [
    ['Lengkungkan telunjuk dan jempol kiri. Arahkan telunjuk kanan ke celahnya.', [{ L: 'Cdua i2u f2i tengah+-9,4,0', R: 'telunjuk i b lain:jepit+-1.5,0,0 @telunjuk', h: 0.12 }]],
    ['Gerakkan telunjuk kanan naik ke telunjuk kiri lalu kembali, dua kali.', ulang(2, { R: 'telunjuk i b lain:telunjuk+-1,0,0 @telunjuk', d: 0.28, h: 0.08 }, { R: 'telunjuk i b lain:jepit+-1.5,0,0 @telunjuk', d: 0.28 })]]],
  ['minggu', 'Minggu', 'Huruf M lalu G: MinGGu.', [
    ['Bentuk huruf M: tiga jari kanan di telapak kiri.', [{ R: 'W ui b lain:telapak+-3,-1,5 @tengah', L: 'lima u f tengah+-5,5,-3' }, { R: 'W ui b lain:telapak+0,0,1.4 @tengah', d: 0.24, h: 0.22 }]],
    ['Lanjutkan dengan huruf G: ketukkan kepalan kanan di atas kepalan kiri.', [{ R: 'S if ib tengah+0,9,0', L: 'S if ib tengah+0,-5.2,0', d: 0.42 }, { R: 'S if ib tengah+0,5,0', d: 0.2, h: 0.08 }, { R: 'S if ib tengah+0,8,0', d: 0.18 }, { R: 'S if ib tengah+0,5,0', d: 0.2, h: 0.3 }]]]],
].map(([id, kata, ingat, langkah]) => ({ id, kata, jenis: 'hari', sistem: 'bisindo', tema: 'hari', sumber: 'tito', ingat, langkah }));
