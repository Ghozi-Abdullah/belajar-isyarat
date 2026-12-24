// Semua isyarat dalam satu tempat, plus keterangan yang dirakit otomatis dari pose.
import { KATA_BISINDO } from './kata.js';
import { KATA_SIBI } from './sibi.js';
import { HURUF_BISINDO, HURUF_SIBI, ANGKA_BISINDO, ANGKA_SIBI, HARI_BISINDO } from './huruf.js';
import { urai } from '../mesin/gerak.js';

export const SUMBER = {
  wl: { nama: 'WL-BISINDO', ket: 'Kindy, Leonali, Lucky (BINUS, 2025), varian Banten', url: 'https://doi.org/10.1016/j.procs.2025.08.277', lisensi: 'CC BY-NC 4.0' },
  utm: { nama: 'Dataset abjad BISINDO', ket: 'Indah Siradjuddin, Universitas Trunojoyo Madura', url: 'https://data.mendeley.com/datasets/p7j5jrsbbb', lisensi: 'CC BY 4.0' },
  tito: { nama: 'Dataset angka dan hari BISINDO', ket: 'Tito Sugiharto', url: 'https://data.mendeley.com/datasets/f33k9w86wr', lisensi: 'lihat halaman dataset' },
  signesia: { nama: 'Signesia', ket: 'Klip peraga proyek Signesia', url: 'https://github.com/nahdazahirah/SignLanguage', lisensi: 'MIT' },
  bisigo: { nama: 'BisiGo', ket: 'Foto berlabel proyek BisiGo', url: 'https://github.com/Sull1van-bit/BisiGo', lisensi: 'lihat repositori' },
  sibi: { nama: 'Foto acuan abjad dan angka SIBI', ket: 'Proyek Bahasa-Isyarat dan SIBI-Recognition', url: 'https://github.com/AJustiago/SIBI-Recognition', lisensi: 'MIT' },
  kamus: { nama: 'Uraian Kamus SIBI', ket: 'Uraian gerak dari kamus yang dikutip blog Lokernia, ditulis ulang', url: 'https://lokernia.wordpress.com/tag/sistem-isyarat-bahasa-indonesia/', lisensi: 'rujukan' },
};
export const TEMA = {
  huruf: 'Huruf', angka: 'Angka', hari: 'Hari', sapa: 'Sapaan', orang: 'Orang', tanya: 'Kata tanya', giat: 'Kegiatan', waktu: 'Waktu', warna: 'Warna',
  keluarga: 'Keluarga', kerja: 'Pekerjaan', tempat: 'Tempat', rasa: 'Perasaan', imbuhan: 'Imbuhan',
};
const kb = KATA_BISINDO.map((x) => ({ jenis: 'kata', sistem: 'bisindo', ...x }));
export const ISYARAT = [...HURUF_BISINDO, ...ANGKA_BISINDO, ...HARI_BISINDO, ...kb, ...HURUF_SIBI, ...ANGKA_SIBI, ...KATA_SIBI];
export const PETA = new Map(ISYARAT.map((x) => [x.id, x]));
export const HURUF = { bisindo: new Map([...HURUF_BISINDO, ...ANGKA_BISINDO].map((x) => [x.kata, x])), sibi: new Map([...HURUF_SIBI, ...ANGKA_SIBI].map((x) => [x.kata, x])) };
export const judul = (x) => (x.jenis === 'huruf' ? 'Huruf ' + x.kata : x.jenis === 'angka' ? 'Angka ' + x.kata : x.kata);

const BENTUK_NAMA = {
  santai: 'Tangan santai', datar: 'Telapak datar, jari rapat', B: 'Empat jari rapat, jempol terlipat', lima: 'Telapak terbuka, jari renggang', empat: 'Empat jari tegak, jempol terlipat',
  A: 'Kepalan, jempol di samping', S: 'Kepalan, jempol di depan', telunjuk: 'Telunjuk lurus, jari lain dilipat', V: 'Telunjuk dan jari tengah renggang', Vtekuk: 'Dua jari menekuk', U: 'Telunjuk dan jari tengah rapat', W: 'Tiga jari renggang',
  tiga: 'Jempol, telunjuk, dan jari tengah', empatBuka: 'Semua jari kecuali kelingking', L: 'Telunjuk dan jempol membentuk siku', jempol: 'Kepalan, jempol tegak', C: 'Semua jari melengkung', O: 'Ujung jari bertemu jempol, membulat', Olubang: 'Ujung jari bertemu jempol, membulat',
  kuncup: 'Semua ujung jari menguncup', F: 'Telunjuk bertemu jempol, tiga jari tegak', jepit: 'Telunjuk dan jempol menjepit', D: 'Telunjuk tegak, jari lain bertemu jempol', E: 'Jari meringkuk ke jempol', I: 'Kelingking tegak', Y: 'Jempol dan kelingking terbuka', R: 'Dua jari menyilang', K: 'Dua jari dengan jempol di tengah',
  X: 'Telunjuk menekuk seperti kait', T: 'Jempol di antara dua jari', N: 'Jempol di bawah dua jari', M: 'Jempol di bawah tiga jari', G: 'Telunjuk dan jempol sejajar', Gs: 'Telunjuk dan jempol sejajar', cakar: 'Jari melengkung seperti cakar', gelas: 'Seperti memegang gelas', hati: 'Jari melengkung, jempol ke bawah',
  Cdua: 'Telunjuk dan jempol melengkung', Ckecil: 'Celah kecil telunjuk dan jempol', H2: 'Telunjuk tegak, jari tengah mendatar', Rb: 'Telunjuk tegak, jari tengah bertemu jempol', Vjempol: 'Telunjuk dan jempol bercabang', Udua: 'Telunjuk dan jempol sejajar tegak', enamS: 'Jempol menyentuh kelingking', tujuhS: 'Jempol menyentuh jari manis', delapanS: 'Jempol menyentuh jari tengah', lurusBuku: 'Jari ditekuk di pangkalnya', NI: 'Gabungan huruf N dan I',
};
const TEMPAT_NAMA = { dahi: 'dahi', dahiKanan: 'dahi kanan', pelipis: 'pelipis', telinga: 'telinga', pipi: 'pipi', hidung: 'hidung', mulut: 'mulut', dagu: 'dagu', leher: 'leher', bahu: 'bahu', bahuLain: 'bahu seberang', dada: 'dada', dadaKanan: 'dada kanan', dadaKiri: 'dada kiri', perut: 'perut', pinggang: 'pinggang', netral: 'depan bahu', tengah: 'depan dada', samping: 'samping badan', diam: 'samping badan' };
const ARAH_NAMA = { u: 'atas', d: 'bawah', i: 'dalam', o: 'luar', f: 'depan', b: 'dirimu' };
const MUKA_NAMA = { biasa: 'Tenang, tatap lawan bicara', senyum: 'Senyum', tanya: 'Alis berkerut, wajah bertanya', yakin: 'Alis naik, mata terbuka', maaf: 'Menyesal', sedih: 'Sedih', marah: 'Marah', takut: 'Takut', tegas: 'Tegas', makan: 'Mulut sedikit terbuka', kerut: 'Dahi berkerut', tidur: 'Mata terpejam', tutup: 'Mata terpejam sejenak' };
const besar = (s) => s[0].toUpperCase() + s.slice(1);
const arahUtama = (k) => { let m = '', w = 0; for (const q of k.matchAll(/([udiofb])(\d*\.?\d*)/g)) { const v = q[2] ? +q[2] : 1; if (v > w) { w = v; m = q[1]; } } return ARAH_NAMA[m]; };

// Lima unsur isyarat: bentuk, lokasi, arah telapak, tangan yang dipakai, ekspresi
export function unsur(x) {
  const K = x.langkah.flatMap(([, k]) => k), R = K.filter((k) => k.R && k.R !== '-').map((k) => urai(k.R)), L = K.filter((k) => k.L && k.L !== '-').map((k) => urai(k.L));
  const unik = (a) => [...new Set(a.filter(Boolean))];
  const bentuk = unik(R.map((h) => BENTUK_NAMA[h.bentuk])).slice(0, 2), bl = unik(L.map((h) => BENTUK_NAMA[h.bentuk])).slice(0, 1);
  const lokasi = unik(R.map((h) => (h.tempat.startsWith('lain:') ? 'tangan kiri' : TEMPAT_NAMA[h.tempat]))).slice(0, 2);
  const telapak = unik(R.map((h) => arahUtama(h.n))).slice(0, 2);
  const muka = MUKA_NAMA[K.map((k) => k.m).filter((m) => m && m !== 'biasa').pop() || 'biasa'];
  return [
    ['Bentuk tangan', bentuk.join(', lalu ').replace(/, lalu (.)/, (_, c) => ', lalu ' + c.toLowerCase()) + (bl.length && bl[0] !== bentuk[0] ? `. Tangan kiri: ${bl[0].toLowerCase()}` : '')],
    ['Lokasi', besar(lokasi.join(', lalu '))], ['Arah telapak', 'Ke ' + telapak.join(', lalu ke ').replace('ke dirimu', 'menghadap dirimu')],
    ['Tangan', L.length ? 'Dua tangan' : 'Satu tangan'], ['Ekspresi', muka],
  ].map(([a, b]) => [a, b.replace('Ke dirimu', 'Menghadap dirimu')]);
}
