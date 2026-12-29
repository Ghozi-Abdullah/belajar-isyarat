// Pembantu kecil untuk membuat elemen, ikon, dan panggung lengkap dengan tombolnya.
import { Panggung, siapkan, gagal, gaya, aturGaya, fotoPeraga, fotoTersimpan, warnaBawaan } from './mesin/panggung.js';
import { aturLain, D } from './simpan.js';

export function h(tag, sifat = {}, ...anak) {
  const [nama, ...kelas] = tag.split('.'); const e = document.createElement(nama || 'div'); if (kelas.length) e.className = kelas.join(' ');
  for (const [k, v] of Object.entries(sifat || {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'html') e.innerHTML = v; else if (k === 'gaya') for (const [a, b] of Object.entries(v)) e.style.setProperty(a, b); else if (k in e && typeof v !== 'string') e[k] = v; else e.setAttribute(k, v === true ? '' : v);
  }
  for (const a of anak.flat(9)) if (a !== null && a !== undefined && a !== false) e.append(a.nodeType ? a : String(a));
  return e;
}
const IK = {
  main: '<path d="M7 4.5v15a1 1 0 0 0 1.5.86l12-7.5a1 1 0 0 0 0-1.72l-12-7.5A1 1 0 0 0 7 4.5z" fill="currentColor"/>',
  jeda: '<rect x="5.5" y="4" width="4.6" height="16" rx="1.6" fill="currentColor"/><rect x="13.9" y="4" width="4.6" height="16" rx="1.6" fill="currentColor"/>',
  ulang: '<path d="M4.5 12a7.5 7.5 0 1 0 2.4-5.5"/><path d="M4 4v4.4h4.4"/>', tutup: '<path d="M5.5 5.5l13 13M18.5 5.5l-13 13"/>', centang: '<path d="M4.5 12.8l5 5L19.8 6.8"/>', silang: '<path d="M6 6l12 12M18 6L6 18"/>',
  cermin: '<path d="M12 3v18"/><path d="M8.5 7L3.5 17h5zM15.5 7l5 10h-5z"/>', kanan: '<path d="M9 5l7 7-7 7"/>', kiri: '<path d="M15 5l-7 7 7 7"/>', depan: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/>',
  tangan: '<path d="M7 12.5V6.2a1.6 1.6 0 0 1 3.2 0M10.2 11V4.4a1.6 1.6 0 0 1 3.2 0V11M13.4 11V5.6a1.6 1.6 0 0 1 3.2 0v7M16.6 12.6V8.4a1.5 1.5 0 0 1 3 0v6.1c0 4-2.7 6.8-6.6 6.8-3 0-4.6-1.1-6.2-3.5L4.2 14a1.6 1.6 0 0 1 2.5-2z"/>',
  latihan: '<path d="M4.5 12a7.5 7.5 0 0 1 13-5.1M19.5 12a7.5 7.5 0 0 1-13 5.1"/><path d="M17.8 3.2v4h-4M6.2 20.8v-4h4"/>', kamus: '<path d="M4.5 5.2c2.6-1 5.2-.8 7.5.8 2.3-1.6 4.9-1.8 7.5-.8v13.3c-2.6-1-5.2-.8-7.5.8-2.3-1.6-4.9-1.8-7.5-.8z"/><path d="M12 6v13.3"/>',
  eja: '<path d="M4 17.5L8.6 6h.9L14 17.5M5.6 13.7h6.8"/><path d="M17.5 9.5v8M15.8 19.8h3.4M17.5 6v.2"/>', profil: '<circle cx="12" cy="12" r="8.6"/><path d="M8.6 14.2c.9 1.3 2 1.9 3.4 1.9s2.5-.6 3.4-1.9"/><path d="M9 9.6v.6M15 9.6v.6"/>',
  kunci: '<rect x="5" y="10.5" width="14" height="10" rx="3"/><path d="M8.2 10.5V8a3.8 3.8 0 0 1 7.6 0v2.5"/>', kamera: '<rect x="3" y="6.5" width="13" height="11" rx="3"/><path d="M16 10.4l5-2.7v8.6l-5-2.7"/>', cari: '<circle cx="10.8" cy="10.8" r="6.3"/><path d="M15.6 15.6l4.6 4.6"/>',
  bintang: '<path d="M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z" fill="currentColor" stroke-linejoin="round"/>', tautan: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3A4 4 0 0 0 13 5.300l-1.2 1.200M14 10a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 18.700l1.2-1.2"/>',
  api: '<path d="M12 21c-3.9 0-6.5-2.5-6.5-6 0-3 1.9-4.6 3.1-6.3.9-1.3 1.3-2.7 1.1-4.7 3 1 4.6 3.2 4.9 5.7.8-.4 1.3-1.1 1.5-2 1.5 1.7 2.4 4 2.4 6.7 0 4-2.6 6.6-6.5 6.600z"/>', keluar: '<path d="M14 5h5v5M19 5l-8 8M18 14v5H5V6h5"/>', lambat: '<circle cx="12" cy="13" r="7.5"/><path d="M12 13l3.2-2.600M12 5.500V3M9.5 3h5"/>',
};
export const ikon = (n, kelas = '') => { const s = h('span.ikon' + (kelas ? '.' + kelas : ''), { 'aria-hidden': 'true', html: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${IK[n] || ''}</svg>` }); return s; };
export const tombol = (teks, onclick, kelas = '', x = {}) => h('button.tombol' + (kelas ? '.' + kelas : ''), { type: 'button', onclick, ...x }, teks);
export const tautan = (teks, href, kelas = 'tombol', x = {}) => h('a.' + kelas, { href, ...x }, teks);

// Lambang Jemari: lima batang jari berwarna
export const lambang = () => h('span.lambang', { 'aria-hidden': 'true', html: '<svg viewBox="0 0 40 40"><g stroke-linecap="round" stroke-width="5.6" fill="none"><path d="M7.5 25.500L11 29" stroke="#FF5A5F"/><path d="M13.7 11.500V24" stroke="#FFB400"/><path d="M20.3 7V23" stroke="#18B56B"/><path d="M26.9 10V24" stroke="#2F7BFF"/><path d="M33.2 16V26" stroke="#8B5CF6"/></g><path d="M11 28.500c1.8 4.6 5.3 7 10.6 7 6.3 0 10.3-3.3 11.5-8.5" fill="none" stroke="#241B4B" stroke-width="3.4" stroke-linecap="round"/></svg>' });

// Panggung lengkap: kanvas + bilah alat. Kembalian: { el, p, atur, lepas }
export function panggungUI(isyarat, { label = '', kendali = true, geser = true, langkahan = true, saat = null, ...opsi } = {}) {
  const kv = h('canvas.panggung__kanvas', { role: 'img', 'aria-label': label || (isyarat ? `Peragaan isyarat ${isyarat.kata}` : 'Peragaan isyarat'), tabindex: geser ? '0' : null });
  const memuat = h('p.panggung__muat', {}, 'Menyiapkan peraga…'); const el = h('div.panggung', {}, kv, memuat);
  const b = {}; const bilah = h('div.panggung__alat', { role: 'group', 'aria-label': 'Kendali animasi' });
  const tk = (n, ik, teks, f, x = {}) => { b[n] = h('button.alat', { type: 'button', 'aria-label': teks, title: teks, onclick: f, ...x }, typeof ik === 'string' && !IK[ik] ? h('span.alat__teks', {}, ik) : ikon(ik)); return b[n]; };
  let lamaMain = null;
  const p = new Panggung(kv, { isyarat, geser, sisaBawah: kendali ? 62 : 0, ...opsi, saatWaktu: (i) => { if (b.main && i.main !== lamaMain) { lamaMain = i.main; b.main.replaceChildren(ikon(i.main ? 'jeda' : 'main')); b.main.setAttribute('aria-label', i.main ? 'Jeda' : 'Putar'); b.main.title = i.main ? 'Jeda' : 'Putar'; } saat?.(i); } });
  if (kendali) {
    bilah.append(tk('main', 'jeda', 'Jeda', () => (p.main ? p.jeda() : p.putar())), tk('lambat', '0,5×', 'Putar lambat', () => { const l = p.kecepatan === 1; p.kecepatan = l ? 0.5 : 1; b.lambat.setAttribute('aria-pressed', l); }, { 'aria-pressed': String(p.kecepatan !== 1) }));
    if (langkahan) bilah.append(tk('sebelum', 'kiri', 'Langkah sebelumnya', () => p.keLangkah(Math.max(0, langkahKini() - 1))), tk('sesudah', 'kanan', 'Langkah berikutnya', () => p.keLangkah((langkahKini() + 1) % p.gerak.langkah.length)));
    bilah.append(tk('cermin', 'cermin', 'Balik kiri dan kanan', () => { aturLain({ kidal: !D().atur.kidal }); b.cermin.setAttribute('aria-pressed', D().atur.kidal); }, { 'aria-pressed': String(!!gaya.kidal) }));
    el.append(bilah); if (b.sebelum && isyarat) b.sebelum.hidden = b.sesudah.hidden = isyarat.langkah.length < 2; if (isyarat) p.kabari(true);      // tombolnya mengikuti keadaan awal, misalnya peraga yang mulai dalam keadaan diam
  }
  const langkahKini = () => (p.satuLangkah >= 0 ? p.satuLangkah : Math.max(0, p.gerak.langkahPada(p.t)));
  siapkan().then((ok) => { if (ok) memuat.remove(); else memuat.textContent = gagal === 'jaringan' ? 'Peraga belum bisa diambil. Periksa sambungan internetmu, lalu muat ulang halaman ini.' : 'Perangkat ini belum mendukung animasi 3D. Penjelasan langkahnya tetap bisa kamu ikuti.'; });
  // Hemat daya: berhenti menggambar saat peramban melewatkan elemen ini
  el.addEventListener('contentvisibilityautostatechange', (e) => { p.terlihat = !e.skipped; if (!e.skipped) p.segarkan(false); });
  return { el, p, atur: (x, o) => { p.atur(x, o); kv.setAttribute('aria-label', `Peragaan isyarat ${x.kata}`); const n = x.langkah.length > 1; if (b.sebelum) b.sebelum.hidden = b.sesudah.hidden = !n; }, lepas: () => p.lepas() };
}
// Foto figur seorang peraga. Berkas siap pakai dulu, lalu diganti foto baru bila warnanya sudah diubah pengguna.
export function fotoFigur(n) {
  const asli = `assets/img/figur-${n}.webp`, el = h('img', { src: asli, alt: '', width: 400, height: 600, fetchpriority: 'low', decoding: 'async' }); let ke = 0;
  const segarkan = async () => { const k = ++ke; if (warnaBawaan(n)) { if (el.getAttribute('src') !== asli) el.src = asli; return; } const u = fotoTersimpan(n) || await fotoPeraga(n); if (u && k === ke) el.src = u; };
  segarkan(); return { el, segarkan };
}
// Mengganti peraga. Kalau berkasnya gagal diambil, kembali ke peraga sebelumnya.
export async function gantiPeraga(n, kanvas) {
  const lama = D().atur.tokoh; aturLain({ tokoh: n });
  if (!(await aturGaya({ tokoh: n }))) { if (D().atur.tokoh === n) { aturLain({ tokoh: lama }); aturGaya({ tokoh: lama }); } kabar('Peraga itu belum bisa diambil. Coba lagi saat ada sinyal.'); return false; }
  if (kanvas && !matchMedia('(prefers-reduced-motion: reduce)').matches) kanvas.animate([{ transform: 'translateY(7%) scale(.95)' }, { transform: 'translateY(-1.5%) scale(1.012)', offset: 0.6 }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.3,.7,.3,1)' });
  return true;
}
// Potret kecil: pose dengan panah gerak, bergerak saat disentuh atau disorot
export function potret(isyarat, { label = true, hidup = false } = {}) {
  const kv = h('canvas.potret', { role: 'img', 'aria-label': label ? `Isyarat ${isyarat.kata}` : 'Isyarat' });
  const p = new Panggung(kv, { isyarat, mini: true, potret: !hidup, main: hidup, min: 48, isi: 0.93, fps: 30, jejak: true });
  return { el: kv, p, hidupkan: () => { p.potret = false; p.t = 0; p.main = true; p.segarkan(false); }, matikan: () => { p.main = false; p.potret = true; p.t = p.waktuPotret(); p.segarkan(false); }, lepas: () => p.lepas() };
}
export const lima = ['jempol', 'telunjuk', 'tengah', 'manis', 'kelingking'];
export const getar = (p) => { try { navigator.vibrate?.(p); } catch { /* abaikan */ } };
let toastEl; export function kabar(t) { toastEl ??= document.body.appendChild(h('div.kabar', { role: 'status' })); toastEl.textContent = t; toastEl.classList.add('tampil'); clearTimeout(toastEl.w); toastEl.w = setTimeout(() => toastEl.classList.remove('tampil'), 2600); }
