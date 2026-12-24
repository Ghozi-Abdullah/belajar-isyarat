// Latihan: ulangan berjarak, kata yang sering keliru, dan membaca ejaan.
import { h, tautan, ikon } from '../komponen.js';
import { D, jatuhTempo, kataSulit, dikenal, kuat } from '../simpan.js';
import { racikUlang, kocok, eja as soalEja, kataEja } from '../soal.js';
import { sesi } from './pelajaran.js';
import { PETA } from '../data/katalog.js';

const ada = (a) => a.filter((i) => PETA.has(i));
export function latihan({ mode } = {}) {
  if (mode === 'harian') { const a = ada(jatuhTempo()), b = kocok(ada(dikenal())).filter((x) => !a.includes(x)); const ids = [...a, ...b].slice(0, 10); if (ids.length >= 3) return sesi({ daftar: racikUlang(ids), jari: 'tengah', nama: 'Ulangan harian', kembali: '#/latihan' }); }
  if (mode === 'sulit') { const ids = ada(kataSulit()).slice(0, 10); if (ids.length >= 3) return sesi({ daftar: racikUlang(ids), jari: 'jempol', nama: 'Yang sering keliru', kembali: '#/latihan' }); }
  if (mode === 'eja') { const K = kataEja(8); return sesi({ daftar: K.slice(0, 6).map((k) => soalEja(k, K, D().sistem)), jari: 'manis', nama: 'Membaca ejaan', kembali: '#/latihan' }); }
  if (mode === 'cermin') { const ids = kocok(ada(dikenal())).slice(0, 5); if (ids.length) return sesi({ daftar: ids.map((id) => ({ jenis: 'tiru', id })), jari: 'kelingking', nama: 'Bercermin', kembali: '#/latihan' }); }
  const tempo = ada(jatuhTempo()).length, kenal = ada(dikenal()).length, sulit = ada(kataSulit()).length;
  const kartu = (jari, judul, teks, mode2, boleh, syarat, ik) => h('li.lat.' + jari + (boleh ? '' : '.lat--tutup'), {}, h('span.lat__ikon', {}, ikon(ik)), h('div', {}, h('h2', {}, judul), h('p', {}, boleh ? teks : syarat)), boleh ? tautan('Mulai', '#/latihan/' + mode2, 'tombol', { 'aria-label': `Mulai ${judul.toLowerCase()}` }) : null);
  const el = h('div.halaman.kelingking', {}, h('header.kepala-hal', {}, h('div.wadah', {}, h('h1.judul-besar', { tabindex: '-1' }, 'Latihan'), h('p.pengantar', {}, kenal ? `Kamu sudah mengenal ${kenal} isyarat, ${kuat()} di antaranya sudah kuat di ingatan.` : 'Latihan terbuka setelah kamu mengenal beberapa isyarat.'), kenal ? null : tautan('Mulai pelajaran pertama', '#/pelajaran/b1-1', 'tombol'))),
    h('div.wadah', {}, h('ul.lat-daftar', {},
      kartu('tengah', 'Ulangan harian', tempo ? `${tempo} isyarat waktunya diulang. Isyarat yang sudah kuat muncul makin jarang.` : 'Tidak ada yang mendesak. Kamu tetap bisa mengulang secara acak.', 'harian', kenal >= 3, 'Selesaikan satu pelajaran dulu supaya ada yang bisa diulang.', 'latihan'),
      kartu('jempol', 'Yang sering keliru', `${sulit} isyarat pernah kamu jawab salah.`, 'sulit', sulit >= 3, 'Muncul kalau ada tiga isyarat atau lebih yang sering keliru.', 'silang'),
      kartu('manis', 'Membaca ejaan', 'Peraga mengeja satu kata, kamu menebaknya. Enam soal.', 'eja', true, '', 'eja'),
      kartu('telunjuk', 'Bercermin', 'Peragakan lima isyarat acak sambil melihat dirimu di kamera.', 'cermin', kenal >= 1, 'Kenali satu isyarat dulu.', 'kamera'))));
  return { el, judul: 'Latihan', lepas() {} };
}
