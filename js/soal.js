// Meracik langkah sebuah pelajaran: perkenalan, lalu berbagai jenis latihan.
import { PETA, ISYARAT, HURUF, judul } from './data/katalog.js';
import { sebelumnya, PETA_KALIMAT, KALIMAT } from './data/kurikulum.js';
export const kocok = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const ambil = (a, n) => kocok(a).slice(0, n);
const unik = (a) => [...new Set(a)];

// Pengecoh: dari jenis yang sama supaya pilihannya masuk akal
function pengecoh(id, n, dekat = []) {
  const x = PETA.get(id); const layak = (y) => y && y.id !== id && y.sistem === x.sistem && y.kata !== x.kata;
  const a = unik(dekat).map((i) => PETA.get(i)).filter((y) => layak(y) && y.jenis === x.jenis);
  const b = ISYARAT.filter((y) => layak(y) && y.jenis === x.jenis && y.tema === x.tema), c = ISYARAT.filter((y) => layak(y) && y.jenis === x.jenis), d = ISYARAT.filter(layak);
  const out = []; for (const kel of [kocok(a), kocok(b), kocok(c), kocok(d)]) for (const y of kel) if (out.length < n && !out.includes(y.id)) out.push(y.id);
  return out;
}
export const arti = (id, dekat) => ({ jenis: 'arti', id, opsi: kocok([id, ...pengecoh(id, 3, dekat)]) });
export const pilih = (id, dekat, n = 3) => ({ jenis: 'pilih', id, opsi: kocok([id, ...pengecoh(id, n - 1, dekat)]) });
export const pasang = (ids) => ({ jenis: 'pasang', ids: ambil(unik(ids), 4) });
export const urut = (id) => ({ jenis: 'urut', id, opsi: kocok(PETA.get(id).langkah.map((_, i) => i)) });
export function eja(kata, daftar, sistem) { const n = kata.length; const lain = kocok(daftar.filter((w) => w !== kata)).sort((a, b) => Math.abs(a.length - n) - Math.abs(b.length - n)).slice(0, 3); return { jenis: 'eja', kata, sistem, opsi: kocok([kata, ...lain]) }; }
export const susun = (kid) => { const k = PETA_KALIMAT.get(kid); const lain = ambil(unik(KALIMAT.flatMap((q) => q.glos)).filter((g) => !k.glos.includes(g)), k.glos.length > 3 ? 1 : 2); return { jenis: 'susun', kid, opsi: kocok([...k.glos, ...lain]) }; };
export const maksud = (kid, semua) => ({ jenis: 'maksud', kid, opsi: kocok([kid, ...ambil(semua.filter((x) => x !== kid), 3)]) });

export function racik(p) {
  const L = [], sis = p.level.sistem, lama = sebelumnya(p);
  if (p.kalimat) {
    const K = p.kalimat, semua = KALIMAT.map((k) => k.id);
    if (p.ujian) { for (const [i, k] of ambil(K, 10).entries()) L.push(i % 2 ? susun(k) : maksud(k, semua)); return L; }
    K.forEach((k, i) => { L.push({ jenis: 'kenalKalimat', kid: k }); L.push(i % 2 ? susun(k) : maksud(k, semua)); });
    K.forEach((k, i) => L.push(i % 2 ? maksud(k, semua) : susun(k))); L.push({ jenis: 'tiru', kid: K[0] }); return L;
  }
  if (p.ujian) {
    const pakai = ambil(p.isi, 12);
    pakai.forEach((id, i) => L.push(i % 3 === 1 ? pilih(id, p.isi, 4) : arti(id, p.isi)));
    if (pakai.length >= 4) L.splice(6, 0, pasang(pakai)); return L;
  }
  const I = p.isi, dekat = [...I, ...lama.slice(-8)];
  I.forEach((id, i) => { L.push({ jenis: 'kenal', id }); if (i % 2 === 1 || i === I.length - 1) { const q = I[Math.max(0, i - 1)]; L.push(arti(i % 2 ? q : id, dekat)); if (i % 2) L.push(pilih(id, dekat)); } });
  if (I.length >= 3) L.push(pasang(I.length >= 4 ? I : [...I, ...ambil(lama, 4 - I.length)]));
  const berlangkah = I.filter((id) => PETA.get(id).langkah.length >= 2); if (berlangkah.length && PETA.get(berlangkah[0]).langkah.length >= 2) L.push(urut(ambil(berlangkah, 1)[0]));
  if (lama.length >= 4) for (const id of ambil(lama, 2)) L.push(Math.random() < 0.5 ? arti(id, dekat) : pilih(id, dekat));
  if (p.eja) { const daftar = unik([...p.eja, ...['BUNGA', 'MOBIL', 'SAPI', 'RUMAH', 'MEJA', 'KAPAL']]); for (const w of ambil(p.eja, I.length ? 2 : 5)) L.push(eja(w, daftar, sis)); }
  if (I.length) { const t = ambil(I, 1)[0]; L.push({ jenis: 'tiru', id: t }); for (const id of ambil(I, Math.min(3, I.length))) L.push(Math.random() < 0.55 ? pilih(id, dekat, 4) : arti(id, dekat)); }
  else L.push({ jenis: 'ejaSendiri' });
  return L;
}
export function racikUlang(ids, n = 10) {
  const pakai = ids.slice(0, n), L = pakai.map((id, i) => (i % 2 ? pilih(id, ids) : arti(id, ids)));
  if (pakai.length >= 4) L.push(pasang(pakai)); return L;
}
export const kataEja = (n = 6) => ambil(['SATE', 'PADANG', 'BATIK', 'KOPI', 'WAYANG', 'JAMU', 'RENDANG', 'BECAK', 'ANGKLUNG', 'KOMODO', 'BALI', 'MEDAN', 'PAPUA', 'SOTO', 'GAMELAN', 'KERIS'], n);
export { judul, HURUF };
