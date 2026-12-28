// Luring sederhana: utamakan jaringan supaya pembaruan langsung terasa, pakai simpanan saat tidak ada sinyal.
const SIMPANAN = 'jemari-5';
const INTI = ['./', 'index.html', 'assets/css/gaya.css', 'assets/fonts/gabarito.woff2', 'assets/fonts/atkinson-next.woff2', 'assets/img/ikon.svg',
  'js/utama.js', 'js/komponen.js', 'js/simpan.js', 'js/soal.js', 'js/data/bentuk.js', 'js/data/huruf.js', 'js/data/kata.js', 'js/data/sibi.js', 'js/data/katalog.js', 'js/data/kurikulum.js', 'js/data/tempat.js',
  'js/mesin/mat.js', 'js/mesin/tangan.js', 'js/mesin/gambar.js', 'js/mesin/orang.js', 'js/mesin/gerak.js', 'js/mesin/panggung.js', 'assets/tokoh/tangan.bin', 'assets/tokoh/raka.bin', 'assets/tokoh/naya.bin', 'assets/tokoh/lila.bin', 'assets/img/figur-raka.webp', 'assets/img/figur-naya.webp', 'assets/img/figur-lila.webp',
  'js/layar/beranda.js', 'js/layar/pelajaran.js', 'js/layar/kamus.js', 'js/layar/eja.js', 'js/layar/latihan.js', 'js/layar/profil.js', 'js/layar/tentang.js'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(SIMPANAN).then((c) => c.addAll(INTI)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n !== SIMPANAN).map((n) => caches.delete(n)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then((r) => { if (r.ok) { const s = r.clone(); caches.open(SIMPANAN).then((c) => c.put(e.request, s)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match('index.html'))));
});
