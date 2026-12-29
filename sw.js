// Pekerja layanan: membuat situs bisa dibuka tanpa sinyal dan lebih cepat pada kunjungan berikutnya.
// Halaman dan kodenya mengutamakan jaringan supaya pembaruan langsung terasa. Berkas besar yang namanya berversi diambil sekali, lalu dibaca dari simpanan.
const SIMPANAN = 'jemari-6', BESAR = 'jemari-besar', TETAP = /\/assets\/(tokoh\/\w+\.v\d+\.(bin|webp)|fonts\/[\w-]+\.woff2)$/;
const INTI = ['./', 'index.html', 'manifest.webmanifest', 'assets/css/gaya.css', 'assets/img/ikon.svg', 'assets/img/figur-raka.webp', 'assets/img/figur-naya.webp', 'assets/img/figur-lila.webp',
  'js/utama.js', 'js/komponen.js', 'js/simpan.js', 'js/soal.js', 'js/data/bentuk.js', 'js/data/huruf.js', 'js/data/kata.js', 'js/data/sibi.js', 'js/data/katalog.js', 'js/data/kurikulum.js', 'js/data/tempat.js',
  'js/mesin/mat.js', 'js/mesin/tangan.js', 'js/mesin/gambar.js', 'js/mesin/orang.js', 'js/mesin/gerak.js', 'js/mesin/panggung.js',
  'js/layar/beranda.js', 'js/layar/pelajaran.js', 'js/layar/kamus.js', 'js/layar/eja.js', 'js/layar/latihan.js', 'js/layar/profil.js', 'js/layar/tentang.js'];
// Berkas besar yang masih dipakai. Peraga tidak diunduh semuanya: hanya yang tampil, dan halaman mengabarkan alamatnya lewat pesan
const HURUF = ['assets/fonts/gabarito.woff2', 'assets/fonts/atkinson-next.woff2', 'assets/tokoh/tangan.v3.bin'], PERAGA = ['raka', 'naya', 'lila'].flatMap((n) => [`assets/tokoh/${n}.v3.bin`, `assets/tokoh/${n}.v3.webp`]);
const penuh = (u) => new URL(u, self.registration.scope).href;

async function taruh(daftar) { const c = await caches.open(BESAR); await Promise.all(daftar.map(async (u) => { if (!(await c.match(u))) await c.add(u); })); }
self.addEventListener('install', (e) => { e.waitUntil(Promise.all([caches.open(SIMPANAN).then((c) => c.addAll(INTI.map((u) => new Request(u, { cache: 'no-cache' })))), taruh(HURUF.map(penuh))]).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil((async () => {
  for (const n of await caches.keys()) if (n !== SIMPANAN && n !== BESAR) await caches.delete(n);
  const c = await caches.open(BESAR), masih = new Set([...HURUF, ...PERAGA].map(penuh)); for (const r of await c.keys()) if (!masih.has(r.url)) await c.delete(r);
  await self.clients.claim();
})()); });
self.addEventListener('message', (e) => { const u = (e.data?.simpan || []).filter((x) => TETAP.test(x) && x.startsWith(self.registration.scope)); if (u.length) e.waitUntil(taruh(u).catch(() => {})); });

self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(TETAP.test(u.pathname) ? simpananDulu(e) : jaringanDulu(e));
});
async function simpananDulu(e) {
  const c = await caches.open(BESAR), ada = await c.match(e.request); if (ada) return ada;
  const r = await fetch(e.request); if (r.ok) { const s = r.clone(); e.waitUntil(c.put(e.request, s)); } return r;
}
async function jaringanDulu(e) {
  const c = await caches.open(SIMPANAN);
  try { const r = await fetch(e.request); if (r.ok) { const s = r.clone(); e.waitUntil(c.put(e.request, s)); } return r; }
  catch (g) { const r = await c.match(e.request, { ignoreSearch: true }) || (e.request.mode === 'navigate' ? await c.match('index.html') : null); if (r) return r; throw g; }
}
