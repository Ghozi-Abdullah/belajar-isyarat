// Titik masuk: menu, perutean lewat hash, dan pergantian layar.
import { h, ikon, lambang } from './komponen.js';
import { D, beruntun, saatBerubah } from './simpan.js';
import { aturGaya, siapkan } from './mesin/panggung.js';
import { beranda } from './layar/beranda.js';
import { pelajaran } from './layar/pelajaran.js';
import { kamus } from './layar/kamus.js';
import { eja } from './layar/eja.js';
import { latihan } from './layar/latihan.js';
import { profil } from './layar/profil.js';
import { tentang } from './layar/tentang.js';

const RUTE = [
  [/^\/?$/, () => ({ nama: 'belajar', f: beranda, q: {} })], [/^\/level\/(\w+)$/, (m) => ({ nama: 'belajar', f: beranda, q: { level: m[1] } })], [/^\/pelajaran\/([\w-]+)$/, (m) => ({ nama: 'pelajaran', f: pelajaran, q: { id: m[1] } })],
  [/^\/kamus(?:\/([\w-]+))?$/, (m) => ({ nama: 'kamus', f: kamus, q: { id: m[1] } })], [/^\/eja(?:\/(bisindo|sibi)\/(.+))?$/, (m) => ({ nama: 'eja', f: eja, q: { sistem: m[1], kata: m[2] && decodeURIComponent(m[2]) } })],
  [/^\/latihan(?:\/(\w+))?$/, (m) => ({ nama: 'latihan', f: latihan, q: { mode: m[1] } })], [/^\/profil$/, () => ({ nama: 'profil', f: profil, q: {} })], [/^\/tentang$/, () => ({ nama: 'tentang', f: tentang, q: {} })],
];
const MENU = [['belajar', '#/', 'Belajar', 'tangan'], ['latihan', '#/latihan', 'Latihan', 'latihan'], ['kamus', '#/kamus', 'Kamus', 'kamus'], ['eja', '#/eja', 'Eja', 'eja'], ['profil', '#/profil', 'Profil', 'profil']];
const isi = document.getElementById('isi'), menu = document.getElementById('menu');
const status = h('p.atas__status', {}); const atas = document.getElementById('atas'); atas.append(h('a.merek', { href: '#/', 'aria-label': 'Jemari, ke beranda' }, lambang(), h('span', {}, 'Jemari')), status);
const perbarui = () => status.replaceChildren(ikon('api'), h('span', {}, h('strong', {}, String(beruntun())), ' hari'), h('span', {}, h('strong', {}, String(D().xp)), ' XP')); perbarui(); saatBerubah(perbarui);
menu.append(h('a.merek.merek--rel', { href: '#/', 'aria-label': 'Jemari, ke beranda' }, lambang()), ...MENU.map(([n, u, t, i]) => h('a.menu__butir', { href: u, 'data-n': n }, ikon(i), h('span', {}, t))));

aturGaya({ tokoh: D().atur.tokoh, kulit: D().atur.kulit, kidal: D().atur.kidal, kepala: D().atur.kepala || {}, jari: D().atur.jari });
let kini = null, pertama = true;
function arahkan() {
  const jalur = location.hash.replace(/^#/, ''); let r = null; for (const [re, f] of RUTE) { const m = jalur.match(re); if (m) { r = f(m); break; } }
  if (!r) { location.replace('#/'); return; }
  if (kini && kini.nama === r.nama && kini.layar.ganti?.(r.q)) return;
  const ganti = () => {
    kini?.layar.lepas(); const layar = r.f(r.q); if (!layar) { location.replace('#/'); return; }
    kini = { nama: r.nama, layar }; isi.replaceChildren(layar.el); document.body.classList.toggle('polos', !!layar.polos); document.title = `${layar.judul} | Jemari`;
    for (const a of menu.querySelectorAll('[data-n]')) a.dataset.n === r.nama ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
    if (!pertama) scrollTo(0, 0); if (r.q.level) document.querySelector('.peta')?.scrollIntoView({ block: 'start' });
  };
  const fokus = () => { if (!pertama) (isi.querySelector('h1[tabindex]') || isi).focus({ preventScroll: true }); pertama = false; };
  if (!document.startViewTransition || pertama || matchMedia('(prefers-reduced-motion: reduce)').matches) { ganti(); fokus(); return; }
  const vt = document.startViewTransition(ganti); vt.ready.catch(() => {}); vt.finished.catch(() => {}).finally(fokus);
}
addEventListener('hashchange', arahkan); arahkan();
// Penyimpanan untuk dibuka tanpa sinyal disiapkan sesudah peraga tampil, supaya tidak berebut jaringan
if ('serviceWorker' in navigator && location.protocol === 'https:') siapkan().then(() => setTimeout(async () => {
  try { await navigator.serviceWorker.register('sw.js'); (await navigator.serviceWorker.ready).active?.postMessage({ simpan: performance.getEntriesByType('resource').map((e) => e.name) }); } catch { /* tetap jalan tanpa simpanan */ }
}, 1200));
