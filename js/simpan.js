// Progres disimpan di perangkat pengguna (localStorage). Tidak ada data yang dikirim ke mana pun.
const KUNCI = 'jemari-v1';
const kosong = () => ({ xp: 0, hari: {}, selesai: {}, kartu: {}, nama: '', sistem: 'bisindo', kenal: false, atur: { tokoh: 'raka', kulit: 'kuning', kepala: {}, jari: false, kidal: false, target: 40, bukaSemua: false } });
let data = kosong();
try { const d = JSON.parse(localStorage.getItem(KUNCI) || 'null'); if (d) data = { ...kosong(), ...d, atur: { ...kosong().atur, ...(d.atur || {}) } }; } catch { /* penyimpanan diblokir: tetap jalan tanpa menyimpan */ }
const pendengar = new Set();
export const saatBerubah = (f) => { pendengar.add(f); return () => pendengar.delete(f); };
export function simpan() { try { localStorage.setItem(KUNCI, JSON.stringify(data)); } catch { /* abaikan */ } for (const f of pendengar) f(data); }
export const D = () => data;
export const aturLain = (x) => { Object.assign(data.atur, x); simpan(); };
export const setel = (x) => { Object.assign(data, x); simpan(); };
export const hapusSemua = () => { data = kosong(); simpan(); };

const tgl = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const hariIni = () => data.hari[tgl()] || 0;
export function tambahXP(n) { data.xp += n; const t = tgl(); data.hari[t] = (data.hari[t] || 0) + n; simpan(); }
export function beruntun() { let n = 0; const d = new Date(); if (!data.hari[tgl(d)]) d.setDate(d.getDate() - 1); while (data.hari[tgl(d)]) { n++; d.setDate(d.getDate() - 1); } return n; }
export function tujuhHari() { return Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return { nama: ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'][d.getDay()], xp: data.hari[tgl(d)] || 0, kini: i === 6 }; }); }

// ---------- Pelajaran ----------
export const bintang = (id) => data.selesai[id] || 0;
export function selesaikan(id, b) { data.selesai[id] = Math.max(b, data.selesai[id] || 0); simpan(); }
export const kemajuan = (l) => l.pelajaran.filter((p) => bintang(p.id)).length;
export function terbuka(p) { if (data.atur.bukaSemua || bintang(p.id) || p.urut === 0) return true; return !!bintang(p.level.pelajaran[p.urut - 1].id); }
export const berikut = (l) => l.pelajaran.find((p) => !bintang(p.id)) || null;

// ---------- Kartu ulang (kotak Leitner) ----------
const JARAK = [0, 1, 2, 4, 8, 16];   // hari
export function nilai(id, benar) {
  const k = data.kartu[id] || { k: 0, b: 0, s: 0, j: 0 };
  if (benar) { k.b++; k.k = Math.min(5, k.k + 1); } else { k.s++; k.k = Math.max(1, k.k - 2); }
  k.j = Date.now() + JARAK[k.k] * 864e5 - 36e5 * 6; data.kartu[id] = k; simpan();
}
export const jatuhTempo = () => Object.entries(data.kartu).filter(([, k]) => k.j <= Date.now()).sort((a, b) => a[1].j - b[1].j).map(([id]) => id);
export const kataSulit = () => Object.entries(data.kartu).filter(([, k]) => k.s > 0 && k.s >= k.b * 0.5).sort((a, b) => b[1].s - a[1].s).map(([id]) => id);
export const dikenal = () => Object.keys(data.kartu);
export const kuat = () => Object.values(data.kartu).filter((k) => k.k >= 3).length;
