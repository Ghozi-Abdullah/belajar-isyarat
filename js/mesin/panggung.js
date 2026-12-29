// Panggung = satu kanvas berisi tokoh yang berisyarat. Semua panggung berbagi satu penggambar WebGL.
import { Gambar, bukaPaket } from './gambar.js';
import { TOKOH, KULIT, KOTAK_MUKA, KEPALA_AWAL, warnaKepala, susun, lukisMuka, lukisAlis, pakaiTokoh, JEMARI, MUKA } from './orang.js';
import { Gerak } from './gerak.js';
import { m4v, clamp, kamera } from './mat.js';

export const gaya = { tokoh: 'raka', kulit: 'kuning', kidal: false, kepala: {} };
export function aturGaya(x) {
  Object.assign(gaya, x); if (!TOKOH[gaya.tokoh]) gaya.tokoh = 'raka'; for (const p of hidup) p.segarkan();
  // Peraga lama tetap tampil sampai berkas peraga baru selesai diambil
  return g && !g.paket.has(gaya.tokoh) ? muatTokoh(gaya.tokoh).then(() => { for (const p of hidup) p.segarkan(); return true; }, () => false) : Promise.resolve(true);
}
let terakhir = null;
const yangSiap = () => { if (g?.paket.has(gaya.tokoh)) terakhir = gaya.tokoh; return terakhir || gaya.tokoh; };

const hidup = new Set();
export let gagal = '';
let g = null, siap = null, kvMuka = null, kvAlis = null;
const tenang = matchMedia('(prefers-reduced-motion: reduce)');

const alamatPeraga = (n) => new URL(`../../assets/tokoh/${n}.v3.bin`, import.meta.url).href;      // v3 = susunan berkasnya; naikkan kalau susunannya berubah, supaya simpanan lama tidak terbaca (ada juga di index.html dan sw.js)
const berkas = new Map();   // paket yang sudah dibuka, dipakai lagi bila konteks grafis sempat hilang
const ambil = (n) => { if (!berkas.has(n)) { const p = bukaPaket(alamatPeraga(n), window.__awal?.[n]); if (window.__awal) delete window.__awal[n]; berkas.set(n, p); p.catch(() => berkas.delete(n)); } return berkas.get(n); };
const muatTokoh = async (n) => { const q = await ambil(n); if (!g.paket.has(n)) await g.tambahPaket(n, q); if (n !== 'tangan') { urutanPakai = [n, ...urutanPakai.filter((x) => x !== n)]; for (const x of urutanPakai.slice(2)) if (x !== gaya.tokoh && x !== terakhir) { g.hapusPaket(x); urutanPakai = urutanPakai.filter((y) => y !== x); } } };
let urutanPakai = [];   // paling banyak dua peraga menetap di memori grafis
const buatGambar = () => { g = new Gambar(); g.saatPulih = async () => { const n = [...g.paket.keys()]; try { buatGambar(); await Promise.all([g.siap(), ...n.map(muatTokoh)]); for (const p of hidup) p.segarkan(); } catch { /* tetap menampilkan gambar terakhir */ } }; };
// Menyiapkan WebGL dan mengambil tokoh sekali saja. Mengembalikan false bila gagal; sebabnya ada di gagal ('perangkat' atau 'jaringan').
export function siapkan() {
  siap ??= (async () => {
    for (const n of ['tangan', gaya.tokoh]) ambil(n).catch(() => {});      // berkasnya diambil sambil program grafis disusun
    let program; try { buatGambar(); program = g.siap(); } catch { gagal = 'perangkat'; g = null; return false; }
    program.catch(() => {});
    kvMuka = document.createElement('canvas'); kvMuka.width = Math.min(innerWidth, innerHeight) < 600 ? 520 : 728; kvMuka.height = Math.round(kvMuka.width * KOTAK_MUKA[3] / KOTAK_MUKA[2]); kvAlis = document.createElement('canvas'); kvAlis.width = kvMuka.width / 2; kvAlis.height = kvMuka.height / 2;
    try { await Promise.all([muatTokoh('tangan'), muatTokoh(gaya.tokoh).catch(() => muatTokoh('raka'))]); } catch (e) { gagal = e?.message === 'gambar' ? 'perangkat' : 'jaringan'; g = null; return false; }
    try { await program; return true; } catch { gagal = 'perangkat'; g = null; return false; }
  })();
  return siap;
}

function pasangMuka(m, kedip, gy) {
  const tk = TOKOH[gy.tokoh], kl = KULIT[gy.kulit], w = warnaKepala(gy.tokoh, gy), k = [m.alis, m.mata, m.mulut, m.pipi, kedip].flat().map((v) => Math.round(v * 40)).join() + gy.tokoh + gy.kulit + w[0];
  g.wajah(k, () => { lukisMuka(kvMuka, m, kedip, tk, kl); lukisAlis(kvAlis, m, tk, kl, w[3]); return [kvMuka, kvAlis]; });
}

// Bayangan lembut di lantai, digambar di belakang figur
export function bayangLantai(c, vp, W, H) {
  const F = (p) => { const q = m4v(vp, p); return [(q[0] + 1) * .5 * W, (1 - q[1]) * .5 * H]; }, [x, y] = F([0, -31.7, 1.5]), [xr] = F([15.5, -31.7, 1.5]), [, yd] = F([0, -31.7, 11]), rx = Math.abs(xr - x) || 1, ry = Math.max(rx * .13, Math.abs(yd - y) * 1.1); if (y - ry > H) return;
  c.save(); c.translate(x, y); c.scale(1, ry / rx); const g = c.createRadialGradient(0, 0, 0, 0, 0, rx); for (const [q, a] of [[0, .34], [.45, .27], [.7, .13], [.88, .04], [1, 0]]) g.addColorStop(q, `rgba(58,42,58,${a})`); c.fillStyle = g; c.beginPath(); c.arc(0, 0, rx, 0, 7); c.fill(); c.restore();
}

// ---------- Irama gambar ----------
// Tiap panggung menyebut kapan ia perlu digambar lagi: tiap bingkai saat tangan bergerak, beberapa kali sedetik saat jejaknya memudar atau rambutnya berayun, atau tidak sama sekali.
// Saat tangan berhenti, bernapas cukup dengan menggeser kanvasnya satu dua piksel, tanpa menggambar ulang.
const LELAP = 240000;      // sesudah empat menit tanpa sentuhan, peraga dijeda; ia jalan lagi begitu halaman dipakai
let rafId = 0, jamId = 0, dipakai = performance.now(), lelap = false;
function putaran(w) {
  rafId = 0; if (w - dipakai > LELAP) { lelap = true; for (const p of hidup) if (p.main) { p.tidur = true; p.main = false; p.kabari(true); } return; }
  let lagi = Infinity; const mulai = performance.now();
  for (const p of hidup) if (p.terlihat && !document.hidden) { if (p.potret && performance.now() - mulai > 7) { lagi = 0; continue; } lagi = Math.min(lagi, p.detak(w)); }      // gambar kecil dicicil supaya halaman tetap lancar digulir
  if (rafId || lagi === Infinity) return; if (lagi < 30) rafId = requestAnimationFrame(putaran); else { clearTimeout(jamId); jamId = setTimeout(() => { jamId = 0; rafId ||= requestAnimationFrame(putaran); }, lagi - 14); }
}
const bangunkan = () => { clearTimeout(jamId); jamId = 0; if (!lelap) rafId ||= requestAnimationFrame(putaran); };
const tersentuh = (e) => { dipakai = performance.now(); if (lelap) { lelap = false; for (const p of hidup) if (p.tidur) { p.tidur = false; p.main = true; p.mulaiLagi(); } } else if (e.type !== 'visibilitychange') return; bangunkan(); };
for (const e of ['pointerdown', 'pointermove', 'keydown', 'wheel', 'scroll']) addEventListener(e, tersentuh, { passive: true, capture: true }); document.addEventListener('visibilitychange', tersentuh);

// ---------- Mutu menyesuaikan perangkat ----------
// Yang diturunkan ketajamannya dulu, lalu bingkai per detiknya. Hasilnya diingat, jadi kunjungan berikutnya langsung lancar.
const INGAT = 'jemari-mutu', mutu = { dpr: 2, fps: 60 };
try { const m = JSON.parse(localStorage.getItem(INGAT)); if (m && Date.now() - m.waktu < 2592e5) { mutu.dpr = Math.min(2, Math.max(1, +m.dpr || 2)); mutu.fps = m.fps === 30 ? 30 : 60; } } catch { /* penyimpanan dimatikan */ }
const simpanMutu = () => { try { localStorage.setItem(INGAT, JSON.stringify({ ...mutu, waktu: Date.now() })); } catch { /* tidak apa-apa */ } };
let contoh = mutu.fps === 30 ? null : [], lamaContoh = 0, coba = null, mulaiGambar = 0;      // contoh = null: pengukuran selesai
/** Dipanggil dengan jarak antarbingkai (ms) selama tangan bergerak. Detik-detik pertama dilewati karena halaman masih sibuk memuat. */
function nilaiLaju(ms, dprKini) {
  if (performance.now() - (mulaiGambar ||= performance.now()) < 1500) return;
  contoh.push(ms); lamaContoh += ms; if (contoh.length < 12 || (contoh.length < 40 && lamaContoh < 700)) return; const m = contoh.sort((a, b) => a - b)[contoh.length >> 1]; contoh = []; lamaContoh = 0;
  if (coba) { if (m > coba.ms * .88) { mutu.dpr = coba.dpr; mutu.fps = 30; coba = contoh = null; simpanMutu(); ukurSemua(); return; } coba = null; simpanMutu(); }      // kalau tidak membaik, penyebabnya bukan ketajaman
  if (m < 24) return; if (dprKini > 1.05) { coba = { ms: m, dpr: mutu.dpr }; mutu.dpr = Math.max(1, dprKini * Math.min(.85, Math.max(.6, Math.sqrt(20 / m)))); ukurSemua(); } else { mutu.fps = 30; contoh = null; simpanMutu(); }
}
const ukurSemua = () => { for (const p of hidup) p.ukuran(p.W, p.H); };

const pantau = new IntersectionObserver((es) => { for (const e of es) { const p = e.target.__panggung; if (p) { p.terlihat = e.isIntersecting; if (e.isIntersecting && !(p.potret && p.sudah)) p.kotor = true; if (!e.isIntersecting) p.lepasLapisan(); } } bangunkan(); }, { rootMargin: '120px' });
const ukur = new ResizeObserver((es) => { for (const e of es) { const p = e.target.__panggung; if (p) p.ukuran(e.contentRect.width, e.contentRect.height); } bangunkan(); });

const JARI = { jempol: 'jempol', telunjuk: 'telunjuk', tengah: 'tengah', manis: 'manis', kelingking: 'kelingking', bantalJempol: 'jempol' };

export class Panggung {
  constructor(kanvas, { isyarat = null, mini = false, main = true, ulang = true, jejak = true, geser = false, isi, min, fps = 60, saatWaktu = null, sambung = null, panah = true, potret = false, kecepatan = 1, sisaBawah = 0 } = {}) {
    Object.assign(this, { kanvas, mini, ulang, jejak, isi, min, fps, saatWaktu, panah, potret, kecepatan, sisaBawah });
    this.c = kanvas.getContext('2d'); this.t = 0; this.main = main && !potret && !(tenang.matches && !this.sisaBawah); this.yaw = 0; this.pitchPlus = 0; this.terlihat = false; this.kotor = true;
    this.W = 0; this.H = 0; this.satuLangkah = -1; this.w0 = 0; this.kedipLagi = 2 + Math.random() * 3; this.fase = Math.random() * 6; this.lebarAyun = 0; this.diam = 0;
    kanvas.__panggung = this; pantau.observe(kanvas); ukur.observe(kanvas); hidup.add(this);
    if (geser) this.pasangGeser();
    if (isyarat) this.atur(isyarat);
    if (!g?.bisa && !mini) this.fotoDulu();
    siapkan().then((ok) => { this.siap = ok; if (ok) kanvas.toggleAttribute('data-siap', true); this.kotor = true; bangunkan(); });
  }
  /** Selama berkas 3D diambil, foto peraganya (beberapa puluh KB) dipasang di tempat dan ukuran yang sama. Pose awalnya memang berdiri santai. */
  async fotoDulu() {
    const n = gaya.tokoh, u = warnaBawaan(n) ? new URL(`../../assets/img/figur-${n}.webp`, import.meta.url).href : fotoTersimpan(n); if (!u) return; const im = new Image(); im.fetchPriority = 'high'; im.src = u; try { await im.decode(); } catch { return; }
    const pasang = () => {
      if (this.siap || !hidup.has(this)) return; const k = this.kanvas, W = k.width, H = k.height; if (!this.W || !this.gerak) { requestAnimationFrame(pasang); return; }
      const titik = (vp, w, h, p) => { const q = m4v(vp, p); return [(q[0] + 1) * .5 * w, (1 - q[1]) * .5 * h]; }, A = [0, 34, 0], B = [0, -18, 0], f = kamera(KAMERA_FOTO, im.width / im.height).vp, s = kamera(this.kameraKini(), W / H).vp, [ax, ay] = titik(f, im.width, im.height, A), [, by] = titik(f, im.width, im.height, B), [cx, cy] = titik(s, W, H, A), [, dy] = titik(s, W, H, B), z = (dy - cy) / (by - ay);
      const c = this.c; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H); if (gaya.kidal) c.setTransform(-1, 0, 0, 1, W, 0); c.imageSmoothingQuality = 'high'; c.drawImage(im, cx - ax * z, cy - ay * z, im.width * z, im.height * z); k.parentElement?.classList.add('panggung--foto'); k.toggleAttribute('data-siap', true);
    }; pasang();
  }
  lepas() { hidup.delete(this); pantau.unobserve(this.kanvas); ukur.unobserve(this.kanvas); this.kanvas.__panggung = null; this.lepasLapisan(); }
  lepasLapisan() { if (this.lapis) { this.lapis.g?.hapusLapisan(this.lapis); this.lapis = null; } }
  atur(isyarat, { main = this.main, t = 0 } = {}) {
    this.isyarat = isyarat; pakaiTokoh(yangSiap()); this.gerak = new Gerak(isyarat, { ekor: this.ulang }); this.t = t; this.satuLangkah = -1; this.w0 = 0; this.tadi = false; this.cam = null; this.main = main && !this.potret;
    if (this.potret) this.t = this.waktuPotret();
    this.kabari(true); this.segarkan(false);
  }
  waktuPotret() { const L = this.gerak.langkah; return L.length > 1 ? L[0].akhir - 0.01 : this.gerak.inti - 0.1; }
  segarkan(bangunUlang = true) { if (bangunUlang && this.isyarat) { pakaiTokoh(yangSiap()); this.gerak = new Gerak(this.isyarat, { ekor: this.ulang }); this.cam = null; } this.kotor = true; this.sudah = false; bangunkan(); }
  ukuran(w, h) {
    this.W = w; this.H = h; this.dpr = Math.min(this.mini ? 1.6 : 2, Math.max(1.5, devicePixelRatio || 1), mutu.dpr, Math.sqrt(1.8e6 / Math.max(1, w * h)));
    const W = Math.round(w * this.dpr), H = Math.round(h * this.dpr); if (W && H && (this.kanvas.width !== W || this.kanvas.height !== H)) { this.kanvas.width = W; this.kanvas.height = H; this.kotor = true; this.sudah = false; this.cam = null; bangunkan(); }
  }

  putar() { this.tidur = false; if (this.satuLangkah >= 0) this.satuLangkah = -1; if (this.t >= this.akhir() - 0.02) this.t = 0; this.main = true; this.mulaiLagi(); }
  mulaiLagi() { this.w0 = 0; this.tadi = false; this.kotor = true; this.kabari(true); bangunkan(); }
  jeda() { this.tidur = false; this.main = false; this.kotor = true; this.kabari(true); bangunkan(); }
  // Putar satu langkah saja lalu berhenti di akhirnya
  keLangkah(i) { const L = this.gerak.langkah[i]; if (!L) return; this.satuLangkah = i; this.t = L.mulai; this.main = true; this.mulaiLagi(); }
  akhir() { return this.satuLangkah >= 0 ? this.gerak.langkah[this.satuLangkah].akhir : this.gerak.lama; }
  kabari(paksa) { const l = this.gerak ? this.gerak.langkahPada(Math.min(this.t, this.gerak.lama - 0.001)) : 0; if (this.saatWaktu && (paksa || l !== this.lLama)) { this.lLama = l; this.saatWaktu({ langkah: this.satuLangkah >= 0 ? this.satuLangkah : l, main: this.main, t: this.t }); } }

  pasangGeser() {
    const k = this.kanvas; let x0 = 0, y0 = 0, a0 = 0, b0 = 0, on = false; k.style.touchAction = 'pan-y'; k.style.cursor = 'grab';
    k.addEventListener('pointerdown', (e) => { on = true; x0 = e.clientX; y0 = e.clientY; a0 = this.yaw; b0 = this.pitchPlus; k.setPointerCapture(e.pointerId); k.style.cursor = 'grabbing'; });
    k.addEventListener('pointermove', (e) => { if (!on) return; const s = gaya.kidal ? -1 : 1; this.yaw = clamp(a0 - ((e.clientX - x0) / Math.max(200, this.W)) * 2.6 * s, -1.5, 1.5); if (e.pointerType === 'mouse') this.pitchPlus = clamp(b0 + ((e.clientY - y0) / 300) * 0.8, -0.2, 0.7); this.cam = null; this.kotor = true; bangunkan(); });
    const usai = () => { on = false; k.style.cursor = 'grab'; }; k.addEventListener('pointerup', usai); k.addEventListener('pointercancel', usai);
    k.addEventListener('dblclick', () => this.hadap(0));
    k.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { this.hadap(this.yaw + (e.key === 'ArrowLeft' ? -0.25 : 0.25)); e.preventDefault(); } });
  }
  hadap(y) { this.yaw = clamp(y, -1.5, 1.5); if (y === 0) this.pitchPlus = 0; this.cam = null; this.kotor = true; bangunkan(); }

  /** Memajukan waktu dan menggambar kalau sudah waktunya. Mengembalikan berapa milidetik lagi perlu dipanggil. */
  detak(w) {
    if (!this.gerak || !this.W || !this.siap || !g || g.hilang) return Infinity;
    if (!this.kotor && w < this.lagi - 4) return this.lagi - w;
    const d = Math.min(.25, Math.max(0, (w - (this.w0 || w)) / 1000)), lama = w - this.w0, tenangSaja = this.potret || tenang.matches; this.w0 = w;
    if (this.main) {
      this.t += d * this.kecepatan;
      if (this.t >= this.akhir()) {
        if (this.satuLangkah >= 0) { this.t = this.akhir() - 0.001; this.main = false; this.kabari(true); }
        else if (this.ulang) this.t %= this.gerak.lama; else { this.t = this.gerak.lama - 0.001; this.main = false; this.kabari(true); this.saatSelesai?.(); }
      }
      this.kabari();
    }
    const seg = this.gerak.cariSeg(this.t), bergerak = this.main && !seg.diam, baruBerhenti = this.tadi && !bergerak; this.diam = bergerak ? 0 : baruBerhenti ? 0 : (this.diam || 0) + d;
    this.kedipLagi -= d; let kedip = 1; if (!tenangSaja) { if (this.kedipLagi < 0) this.kedipLagi = 2.4 + Math.random() * 3.2; if (this.kedipLagi < 0.14) kedip = 0.1; }
    // Rambut panjang berayun sesudah bergerak, lalu tenang lagi kalau dibiarkan diam
    let berayun = false; if (!bergerak && !tenangSaja && TOKOH[yangSiap()].panjang) { const tuju = this.diam < 2.5 ? 1 : 0; this.lebarAyun += (tuju - this.lebarAyun) * (1 - Math.exp(-d / (tuju ? .5 : 2.2))); berayun = this.lebarAyun > .03; if (!berayun) this.lebarAyun = 0; this.fase += d * 1.7; }
    const memudar = this.jejak && this.main && !bergerak && this.diam < .5;
    if (bergerak && this.tadi && !this.mini && this.kecepatan === 1 && contoh && lama < 300) nilaiLaju(lama, this.dpr);
    if (this.kotor || bergerak || baruBerhenti || memudar || berayun || kedip !== this.kedipKini) { this.gambar(tenangSaja ? 0 : Math.sin(this.fase) * this.lebarAyun, kedip, bergerak && !this.kotor ? w : 0); this.kedipKini = kedip; this.sudah = true; }
    this.kotor = false; this.tadi = bergerak; if (!tenangSaja) this.bernapas(bergerak); else if (!this.main) return Infinity;
    // Kapan perlu dipanggil lagi
    let jeda; if (bergerak) jeda = 1000 / Math.min(this.fps, mutu.fps);
    else { jeda = memudar || berayun ? (mutu.fps === 30 ? 100 : 1000 / 15) : 200; if (this.main) jeda = Math.min(jeda, Math.max(1, (seg.t1 - this.t) / this.kecepatan * 1000)); if (!tenangSaja) jeda = Math.min(jeda, Math.max(40, (this.kedipLagi > .14 ? this.kedipLagi - .13 : this.kedipLagi) * 1000)); }
    this.lagi = w + jeda; return jeda;
  }
  // Naik turun paling banyak sepertiga sentimeter, dalam langkah satu piksel layar. Mulai dari nol, jadi tidak ada lompatan
  bernapas(bergerak) {
    const px = Math.round(devicePixelRatio || 1); let n; if (bergerak) n = Math.max(0, (this.turun || 0) - 1); else n = Math.round((1 - Math.cos(this.diam * 1.7)) * .17 * this.H / (this.cam?.tinggi || 60) * px);
    if (n !== this.turun) { this.turun = n; this.kanvas.style.translate = n ? `0 ${n / px}px` : ''; }
  }

  kameraKini() {
    if (!this.cam) { const a = this.W / this.H; const p = this.isyarat.pitch ?? 0.07; this.cam = this.gerak.bingkai(a, { yaw: this.yaw, pitch: p + this.pitchPlus, bawah: Math.min(0.3, this.sisaBawah / this.H), ...(this.min ? { min: this.min } : {}), ...(this.isi ? { isi: this.isi } : {}) }); }
    return this.cam;
  }
  /** w > 0: sedang bergerak. Kepala dan ekspresi cukup diperbarui 30 kali sedetik; tangannya tetap tiap bingkai. */
  gambar(goyang, kedip, w = 0) {
    const { kanvas: k, c } = this, W = k.width, H = k.height; if (!W || !H) return;
    const pose = this.gerak.pose(this.t); if (w && this.pegang && w - this.pegang.w < 30) { pose.kepala = this.pegang.kepala; pose.muka = this.pegang.muka; kedip = this.pegang.kedip; } else this.pegang = { w, kepala: pose.kepala, muka: pose.muka, kedip };
    const m = this.mukaPaksa || pose.muka, siapa = yangSiap(), gy = siapa === gaya.tokoh ? gaya : { ...gaya, tokoh: siapa }; pose.goyang = goyang; pasangMuka(m, kedip, gy);
    if (!this.potret) { this.lapis = g.lapisan(W, H, this.lapis); this.lapis.milik = true; } else this.lepasLapisan();
    const cam = this.kameraKini(), r = g.render(susun(pose, gy), cam, W, H, this.lapis);
    if (!r) return;
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H);
    if (gaya.kidal) c.setTransform(-1, 0, 0, 1, W, 0);
    bayangLantai(c, r.vp, W, H); c.drawImage(r.kv, 0, r.sy, W, H, 0, 0, W, H);
    if (this.jejak) {
      const keLayar = (p) => { const q = m4v(r.vp, p); return [(q[0] + 1) * 0.5 * W, (1 - q[1]) * 0.5 * H]; };
      if (this.main) this.gambarJejak(c, keLayar); else if (this.panah) this.gambarPanah(c, keLayar);
    }
  }
  sisiAktif() { const s = this.gerak.akhirPose; return ['R', 'L'].filter((x) => this.gerak.seg.some((q) => q.b['t' + x] !== '-' && q.b['t' + x] !== q.a['t' + x] && q.langkah >= 0 && !(q.langkah === 0 && q === this.gerak.seg[0])) || (s && false)); }
  gambarJejak(c, F) {
    const n = 14, lama = 0.42 * Math.max(0.6, this.kecepatan);
    for (const sisi of (this._sisi ??= {})[this.isyarat.id] ??= this.sisiAktif()) {
      const seg = this.gerak.cariSeg(this.t); if (seg.langkah < 0 || seg === this.gerak.seg[0]) continue;
      const P = []; for (let i = 0; i <= n; i++) { const t = this.t - (lama * (n - i)) / n; if (t < this.gerak.seg[0].t1) continue; P.push(F(this.gerak.lacak(t, sisi))); }
      if (P.length < 3) continue; let jauh = 0; for (let i = 1; i < P.length; i++) jauh += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (jauh < 10 * this.dpr) continue;
      const ti = (sisi === 'R' ? seg.b.R : seg.b.L).titik; c.strokeStyle = JEMARI[JARI[ti]] || '#fff'; c.lineCap = 'round';
      for (let i = 1; i < P.length; i++) { const a = i / P.length; c.globalAlpha = a * a * 0.62; c.lineWidth = (1.5 + a * 7) * this.dpr * (this.mini ? 0.6 : 1); c.beginPath(); c.moveTo(...P[i - 1]); c.lineTo(...P[i]); c.stroke(); }
      c.globalAlpha = 1;
    }
  }
  // Saat jeda di akhir langkah: panah menunjukkan lintasan langkah berikutnya (atau langkah ini pada potret)
  gambarPanah(c, F) {
    const L = this.gerak.langkah, i = this.potret ? (L.length > 1 ? 1 : 0) : this.gerak.langkahPada(this.t); if (i < 0) return;
    const S = L[i], a = i === 0 ? this.gerak.seg[0].t1 : S.mulai; if (S.akhir - a < 0.2) return;
    for (const sisi of ['R', 'L']) {
      let P = []; const n = 40; for (let j = 0; j <= n; j++) P.push(F(this.gerak.lacak(a + ((S.akhir - a - 0.001) * j) / n, sisi)));
      let jauh = 0; const s = [0]; for (let j = 1; j < P.length; j++) { jauh += Math.hypot(P[j][0] - P[j - 1][0], P[j][1] - P[j - 1][1]); s.push(jauh); }
      const kecil = (this.mini ? 9 : 16) * this.dpr; if (jauh < kecil * 1.6) continue;
      // gerak bolak-balik: cukup gambar rentang terjauhnya
      let bolak = false, m = 0, u = 0, v = n; for (let j = 0; j <= n; j++) for (let k = j + 1; k <= n; k++) { const d = Math.hypot(P[k][0] - P[j][0], P[k][1] - P[j][1]); if (d > m) { m = d; u = j; v = k; } }
      if (jauh > m * 2.6) { if (m < kecil * 1.2) continue; P = P.slice(u, v + 1); const ln = P.reduce((q, p, j) => (j ? q + Math.hypot(p[0] - P[j - 1][0], p[1] - P[j - 1][1]) : 0), 0); if (ln > m * 1.9) P = [P[0], P[P.length - 1]]; bolak = true; }
      const tebal = (this.mini ? 3 : 5) * this.dpr; c.lineCap = c.lineJoin = 'round';
      const garis = () => { c.beginPath(); P.forEach((p, j) => (j ? c.lineTo(...p) : c.moveTo(...p))); c.stroke(); };
      const kepala = (p, q) => { const an = Math.atan2(p[1] - q[1], p[0] - q[0]), r = tebal * 3.2; c.beginPath(); c.moveTo(p[0] + Math.cos(an) * r * 0.5, p[1] + Math.sin(an) * r * 0.5); c.lineTo(p[0] + Math.cos(an + 2.45) * r, p[1] + Math.sin(an + 2.45) * r); c.lineTo(p[0] + Math.cos(an - 2.45) * r, p[1] + Math.sin(an - 2.45) * r); c.closePath(); };
      const z = P.length - 1, q = P[Math.max(0, z - 5)], q0 = P[Math.min(z, 5)];
      for (const [w, st] of [[tebal * 2.1, '#241B4B'], [tebal, '#fff']]) { c.strokeStyle = c.fillStyle = st; c.lineWidth = w; garis(); c.lineWidth = w - tebal * 0.6; kepala(P[z], q); c.fill(); c.stroke(); if (bolak) { kepala(P[0], q0); c.fill(); c.stroke(); } }
    }
  }
}

// Gabungkan beberapa isyarat jadi satu rangkaian (kalimat). Tiap kata menjadi satu langkah.
export function rangkai(daftar, { muka = null, id = 'rangkai' } = {}) {
  return { id, simetris: true, pitch: Math.max(0.07, ...daftar.map((x) => (x.pitch || 0.07) * 0.8)), kata: daftar.map((x) => x.kata).join(' '),
    langkah: daftar.map((x) => { const K = x.langkah.flatMap(([, k]) => k).map((k, i, A) => ({ ...k, L: i === 0 ? k.L || '-' : k.L, ...(muka ? { m: muka } : {}), ...(i === A.length - 1 ? { h: Math.min(k.h ?? 0.2, 0.22) } : {}) })); return [x.kata, K]; }) };
}
// Eja huruf demi huruf
export function ejaan(teks, peta, { tahan = 0.55 } = {}) {
  const L = []; let lalu = '';
  for (const h of teks.toUpperCase()) { const x = peta.get(h); if (!x) { lalu = ''; continue; }
    const K = x.langkah[0][1].map((k, i, A) => ({ ...k, L: k.L || (i === 0 ? '-' : k.L), ...(i === A.length - 1 ? { h: tahan } : {}), ...(i === 0 ? { d: L.length ? 0.36 : undefined } : {}) }));
    if (h === lalu) K.unshift({ R: '-', L: '-', d: 0.22 });
    L.push([h, K]); lalu = h; }
  return { id: 'eja-' + teks, simetris: true, kata: teks, langkah: L.length ? L : [['', [{ R: '-', L: '-' }]]] };
}
export const TEPUK = { id: 'tepuk', kata: 'Tepuk tangan', langkah: [['Angkat dan goyangkan kedua tangan.', [{ R: 'lima u f samping+-3,12,4 @tumit', L: 'lima u f samping+-3,12,4 @tumit', m: 'senyum' }, ...Array.from({ length: 6 }, (_, i) => { const a = i % 2 ? 'lima u4o f3o samping+-3,12,4 @tumit' : 'lima u4i f3i samping+-3,12,4 @tumit'; return { R: a, L: a, d: 0.17, m: 'senyum' }; })]]] };
export const DIAM_ISYARAT = { id: 'diam', kata: '', langkah: [['', [{ R: '-', L: '-', m: 'senyum', h: 2 }]]] };
// Mengambil berkas peraga lebih awal, misalnya saat pilihannya disorot
export const muatPeraga = (n) => siapkan().then((ok) => ok && muatTokoh(n)).catch(() => false);

// Foto figur utuh yang berdiri santai, memakai warna kulit dan rambut pilihan pengguna. Lengannya pendek ala figur koleksi.
export const warnaBawaan = (n) => gaya.kulit === 'kuning' && (gaya.kepala[n] || KEPALA_AWAL[n]) === KEPALA_AWAL[n];
export function berdiri(halo = false) {
  const G = new Gerak({ id: 'berdiri', langkah: [['', [halo ? { R: 'lima u f samping+0,3,0 @telapak' } : { R: '-', L: '-' }]]] }), p = G.pose(G.inti - 0.01);
  if (halo) Object.assign(p.R, { p: [-17.5, -1.5, 9], kecil: .80, pendek: .66 });
  return p;
}
export const KAMERA_FOTO = { target: [0, 5.8, 0], tinggi: 78, yaw: -0.16, pitch: 0.045, fov: 16 };
// Foto yang sudah dibuat disimpan di perangkat, jadi kunjungan berikutnya tidak perlu mengambil berkas 3D peraga lain hanya untuk fotonya
const ALBUM = 'jemari-foto', capFoto = (n) => ['v3', gaya.kulit, gaya.kepala[n] || KEPALA_AWAL[n]].join(), bukaAlbum = () => { try { return JSON.parse(localStorage.getItem(ALBUM)) || {}; } catch { return {}; } };
export const fotoTersimpan = (n) => { const x = bukaAlbum()[n]; return x?.k === capFoto(n) ? x.u : null; };
const santai = () => new Promise((f) => (window.requestIdleCallback ? requestIdleCallback(f, { timeout: 1500 }) : setTimeout(f, 200)));
let antreFoto = Promise.resolve();
/** Satu per satu dan di sela waktu luang, supaya peraga di panggung tidak tersendat. */
export const fotoPeraga = (nama) => (antreFoto = antreFoto.then(() => siapkan()).then(santai).then(() => fotoTersimpan(nama) || potretFigur(nama)).catch(() => null));
async function potretFigur(nama, W = 400, H = 600) {
  const cap = capFoto(nama); await muatPeraga(nama); if (!g?.paket.has(nama)) return null;
  const gy = { ...gaya, tokoh: nama }; pasangMuka(MUKA.senyum, 1, gy); const r = g.render(susun(berdiri(), gy), KAMERA_FOTO, W * 2, H * 2); if (!r) return null;
  const k = document.createElement('canvas'); k.width = W; k.height = H; const c = k.getContext('2d'); c.imageSmoothingQuality = 'high'; bayangLantai(c, r.vp, W, H); c.drawImage(r.kv, 0, r.sy, W * 2, H * 2, 0, 0, W, H); g.hapusLapisan(g.sementara); g.sementara = null; let u = k.toDataURL('image/webp', 0.9);
  if (!u.startsWith('data:image/webp')) { const q = document.createElement('canvas'); q.width = 300; q.height = 450; const d = q.getContext('2d'); d.imageSmoothingQuality = 'high'; d.drawImage(k, 0, 0, 300, 450); u = q.toDataURL(); }      // Safari hanya bisa PNG, jadi ukurannya dikecilkan
  if (cap === capFoto(nama)) try { localStorage.setItem(ALBUM, JSON.stringify({ ...bukaAlbum(), [nama]: { k: cap, u } })); } catch { /* penyimpanan penuh */ } return u;
}
export { MUKA };
