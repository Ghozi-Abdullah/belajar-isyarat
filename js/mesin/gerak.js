// Mengubah naskah isyarat menjadi pose pada waktu t.
//
// Satu tangan ditulis sebagai teks pendek:  "bentuk arahJari arahTelapak tempat+masuk,atas,depan @titik"
//   arah : u atas, d bawah, i ke dalam (ke sisi tangan lain), o ke luar, f ke depan, b ke diri sendiri. Boleh digabung: "ui", "u2f".
//   tempat: nama di TEMPAT, atau "lain:titik" = titik pada tangan yang satunya.
//   @titik: bagian tangan yang ditaruh di tempat itu (lihat titikTangan).
import { add, sub, mul, mad, norm, tegak, cross, len, lerp, mix, qAxes, qMul, qAxis, rot, slerp, halus, kamera, m4v } from './mat.js';
import { rangka, titikTangan, SKALA } from './tangan.js';
import { tubuh, TUBUH, MUKA, campurMuka, LEHER } from './orang.js';
import { BENTUK } from '../data/bentuk.js';

const DI_KEPALA = new Set(['dahi', 'dahiKanan', 'pelipis', 'telinga', 'pipi', 'hidung', 'mata', 'mulut', 'dagu', 'ubun']);
const ARAH = { u: [0, 1, 0], d: [0, -1, 0], i: [1, 0, 0], o: [-1, 0, 0], f: [0, 0, 1], b: [0, 0, -1] };
function arah(k, s) {
  let v = [0, 0, 0];
  for (const m of k.matchAll(/([udiofb])(\d*\.?\d*)/g)) v = mad(v, ARAH[m[1]], m[2] ? +m[2] : 1);
  return norm([v[0] * -s, v[1], v[2]]);
}
export const DIAM = 'santai d2f io diam';
// Istirahat: lengan pendek menggantung dan tangan mungil ala figur koleksi. Saat berisyarat lengan memanjang dan tangan membesar supaya jarinya terbaca.
export const ISTIRAHAT = { p: (s) => [14.4 * s, -15.3, 2.2], kecil: .54, pendek: .52, b: { j: [[20, 24, 14, 3], [24, 28, 16, 0], [28, 32, 18, -3], [33, 34, 20, -6]], t: [30, 26, -10, 4, 10] } };
const memo = new Map();
export function urai(teks) {
  if (memo.has(teks)) return memo.get(teks);
  const [bentuk, f, n, tempat, titik] = (teks === '-' ? DIAM : teks).split(/\s+/);
  const [t, g] = (tempat || 'netral').split(/(?<=[a-zA-Z0-9])\+/);
  const h = { bentuk, f, n, tempat: t, geser: g ? g.split(',').map(Number) : [0, 0, 0], titik: titik ? titik.slice(1) : 'telapak' };
  if (!BENTUK[bentuk]) throw new Error('bentuk? ' + teks);
  if (!t.startsWith('lain:') && t !== 'diam' && !TUBUH.raka[t]) throw new Error('tempat? ' + teks);
  memo.set(teks, h); return h;
}
export const qKepala = ([an, to, mi]) => qMul(qMul(qAxis([0, 1, 0], to), qAxis([1, 0, 0], an)), qAxis([0, 0, 1], mi));

export function titikDunia(h, nama, s) {
  const v = titikTangan(rangka(h.b), nama);
  const k = SKALA * (h.kecil ?? 1); return add(h.p, rot(h.q, [v[0] * -s * k, v[1] * k, v[2] * k]));
}
function letak(teks, s, kepala, lain) {
  const h = urai(teks), b = BENTUK[h.bentuk];
  const F = arah(h.f, s); let N = arah(h.n, s); N = tegak(N, F);
  const q = qAxes(cross(F, N), F, N);
  if (h.tempat === 'diam') { const f = norm([s * .10, -.98, .14]), n0 = tegak(norm([-s * .97, 0, -.1]), f); return { b: ISTIRAHAT.b, q: qAxes(cross(f, n0), f, n0), p: ISTIRAHAT.p(s), titik: 'telapak', siku: [.3, -.2, -1], kecil: ISTIRAHAT.kecil, pendek: ISTIRAHAT.pendek }; }
  let A;
  if (h.tempat.startsWith('lain:')) A = titikDunia(lain, h.tempat.slice(5), -s);
  else { const t = tubuh.kini[h.tempat]; A = [t[0] * -s, t[1], t[2]]; if (DI_KEPALA.has(h.tempat)) A = add(LEHER, rot(qKepala(kepala), sub(A, LEHER))); }
  A = add(A, [h.geser[0] * -s, h.geser[1], h.geser[2]]);
  const v = titikTangan(rangka(b), h.titik);
  return { b, q, p: sub(A, rot(q, [v[0] * -s * SKALA, v[1] * SKALA, v[2] * SKALA])), titik: h.titik };
}

const NOL = [0, 0, 0];
// kunci: { R, L, d: detik menuju pose ini, h: tahan, m: ekspresi, k: [angguk, toleh, miring], a: lengkung [masuk, atas, depan], aL, e: 'rata' }
function pasangKunci(k, lalu) {
  const kepala = k.k || NOL; const tR = k.R ?? lalu.tR, tL = k.L ?? lalu.tL;
  let R, L;
  if (tR.includes('lain:')) { L = letak(tL, 1, kepala, null); R = letak(tR, -1, kepala, L); }
  else { R = letak(tR, -1, kepala, null); L = letak(tL, 1, kepala, R); }
  if (k.sR) R.siku = k.sR; if (k.sL) L.siku = k.sL;
  return { R, L, kepala, muka: MUKA[k.m || lalu.m] || MUKA.biasa, m: k.m || lalu.m, tR, tL };
}

const LUTUT = -35;   // tepi bawah bingkai paling rendah: sedikit di bawah telapak kaki
export class Gerak {
  // isyarat: { langkah: [[teks, [kunci...]], ...] }, sambung = mulai dari pose ini alih-alih dari posisi istirahat
  constructor(isyarat, { sambung = null, ekor = true, tahan = 0.55 } = {}) {
    this.isyarat = isyarat; this.seg = []; this.langkah = [];
    const awal = pasangKunci({ R: '-', L: '-' }, { tR: '-', tL: '-', m: 'biasa' });
    let lalu = sambung || awal, t = 0;
    isyarat.langkah.forEach(([, kunci], i) => {
      const mulai = t;
      kunci.forEach((k, j) => {
        const p = pasangKunci(k, lalu);
        const jauh = Math.max(len(sub(p.R.p, lalu.R.p)), len(sub(p.L.p, lalu.L.p)));
        const d = k.d ?? (i === 0 && j === 0 ? Math.min(0.75, 0.35 + jauh / 110) : Math.max(0.32, Math.min(0.7, 0.24 + jauh / 70)));
        this.seg.push({ t0: t, t1: t + d, a: lalu, b: p, k, langkah: i }); t += d;
        const h = k.h ?? 0; if (h > 0) { this.seg.push({ t0: t, t1: t + h, a: p, b: p, k: {}, langkah: i, diam: true }); t += h; }
        lalu = p;
      });
      this.langkah.push({ mulai, akhir: t });
    });
    this.seg.push({ t0: t, t1: t + tahan, a: lalu, b: lalu, k: {}, langkah: isyarat.langkah.length - 1, diam: true }); t += tahan;
    this.inti = t; this.akhirPose = lalu;
    if (ekor) { this.seg.push({ t0: t, t1: t + 0.6, a: lalu, b: awal, k: {}, langkah: -1 }); t += 0.6; this.seg.push({ t0: t, t1: t + 0.35, a: awal, b: awal, k: {}, langkah: -1, diam: true }); t += 0.35; }
    this.lama = t;
  }
  cariSeg(t) { let s = this.seg[this.seg.length - 1]; for (const x of this.seg) if (t < x.t1) { s = x; break; } return s; }
  langkahPada(t) { return this.cariSeg(t).langkah; }
  tangan(seg, u, sisi) {
    const A = seg.a[sisi], B = seg.b[sisi]; const w = seg.k.e === 'rata' ? u : halus(u);
    const wb = seg.k.e === 'rata' ? u : halus(Math.min(1, u * 1.18));   // bentuk jari siap sedikit lebih dulu
    let p = mix(A.p, B.p, w);
    const a = sisi === 'R' ? seg.k.a : seg.k.aL ?? (seg.k.a && seg.b.tL !== '-' && seg.a.tL !== seg.b.tL ? seg.k.a : null);
    if (a) { const g = Math.sin(Math.PI * w), s = sisi === 'R' ? 1 : -1; p = add(p, [a[0] * g * s, a[1] * g, a[2] * g]); }
    const b = A.b === B.b ? A.b : { j: A.b.j.map((q, i) => q.map((v, k) => lerp(v, B.b.j[i][k], wb))), t: A.b.t.map((v, k) => (k === 2 ? v + putarDekat(B.b.t[2] - v) * wb : lerp(v, B.b.t[k], wb))) };
    const wk = halus(Math.min(1, u * 1.1)); return { b, q: slerp(A.q, B.q, w), p, titik: (u > 0.5 ? B : A).titik, siku: A.siku || B.siku ? [A.siku, B.siku, w] : null, kecil: lerp(A.kecil ?? 1, B.kecil ?? 1, wk), pendek: lerp(A.pendek ?? 1, B.pendek ?? 1, wk) };
  }
  pose(t) {
    t = Math.max(0, Math.min(this.lama - 1e-4, t));
    const seg = this.cariSeg(t), u = Math.max(0, Math.min(1, (t - seg.t0) / Math.max(1e-4, seg.t1 - seg.t0))), w = halus(u);
    return { R: this.tangan(seg, u, 'R'), L: this.tangan(seg, u, 'L'), kepala: mix(seg.a.kepala, seg.b.kepala, w), muka: mukaPada(seg.a.muka, seg.b.muka, u), langkah: seg.langkah, bergerak: !seg.diam };
  }
  // Titik yang dilacak untuk jejak dan panah arah
  lacak(t, sisi) {
    const seg = this.cariSeg(t), u = Math.max(0, Math.min(1, (t - seg.t0) / Math.max(1e-4, seg.t1 - seg.t0)));
    const h = this.tangan(seg, u, sisi); return titikDunia(h, h.titik === 'telapak' ? 'buku' : h.titik, sisi === 'R' ? -1 : 1);
  }
  // Bingkai kamera yang memuat kepala dan semua posisi tangan. isi = sisa tepi (0..1)
  // bawah = bagian bawah kanvas (0..1) yang disisakan untuk tombol
  bingkai(aspek, { yaw = 0, pitch = this.isyarat.pitch ?? 0.07, min = 58, isi = 0.9, kepala = true, bawah = 0 } = {}) {
    aspek /= 1 - bawah;
    if (!this.titikBingkai) {
      const P = [];
      for (const s of this.seg) { if (s.langkah < 0) continue; for (const [sisi, sg] of [['R', -1], ['L', 1]]) { if (s.b['t' + sisi] === '-') continue; for (const n of ['telapak', 'telunjuk', 'tengah', 'jempol', 'kelingking', 'tumit', 'buku']) P.push(titikDunia(s.b[sisi], n, sg)); } }
      this.titikBingkai = P;
    }
    const wajah = kepala ? [[-16.5, 14, 0], [16.5, 14, 0], [0, tubuh.kini.puncak[1] + .5, 0], [-19.5, 29, 0], [19.5, 29, 0], [0, -10, 4], [-15, -8, 0], [15, -8, 0]] : [];
    const P = [...this.titikBingkai, ...wajah]; if (!P.length) P.push([0, 0, 0]);
    if (this.isyarat.simetris) for (const q of P.slice()) P.push([-q[0] * 0.5, q[1], q[2]]);   // badan tetap kira-kira di tengah
    const cam = { target: [0, 8, 0], tinggi: 80, yaw, pitch };
    const X = [Math.cos(yaw), 0, -Math.sin(yaw)]; let dasar = 0;
    for (let i = 0; i < 5; i++) {
      const { vp } = kamera(cam, aspek); let a = 9, b = -9, c = 9, d = -9;
      for (const p of P) { const q = m4v(vp, p); a = Math.min(a, q[0]); b = Math.max(b, q[0]); c = Math.min(c, q[1]); d = Math.max(d, q[1]); }
      const gx = ((a + b) / 2) * (cam.tinggi / 2) * aspek, gy = ((c + d) / 2) * (cam.tinggi / 2);
      cam.target = [cam.target[0] + X[0] * gx, cam.target[1] + gy, cam.target[2] + X[2] * gx];
      const lama = cam.tinggi; cam.tinggi = Math.max(min, (lama * Math.max(b - a, d - c)) / 2 / isi); dasar = cam.tinggi / 2 - (lama * (d - c)) / 4;
    }
    if (bawah) { cam.tinggi /= 1 - bawah; cam.target = [cam.target[0], cam.target[1] - (cam.tinggi * bawah) / 2, cam.target[2]]; }
    // Layar jangkung: ruang lebih dipindah ke atas kepala, supaya figur terpotong tepi bawah dan tidak melayang
    const naik = Math.min(LUTUT - (cam.target[1] - cam.tinggi / 2), dasar - 3); if (naik > 0) cam.target = [cam.target[0], cam.target[1] + naik, cam.target[2]];
    return cam;
  }
}
// Ekspresi berganti dalam enam tahap: cukup halus di mata, dan gambar mukanya bisa dipakai lagi pada putaran berikutnya
const mukaPada = (a, b, u) => { const q = Math.round(halus(Math.min(1, u * 1.4)) * 6) / 6; return a === b || q === 0 ? a : q === 1 ? b : campurMuka(a, b, q); };
const putarDekat = (d) => ((((d + 180) % 360) + 360) % 360) - 180;

// ---------- Pembantu untuk menulis gerakan berulang ----------
export const ulang = (n, ...k) => Array.from({ length: n }, () => k).flat();
// Lintasan melingkar. fn(sudut 0..1) mengembalikan kunci; dipotong halus dan rata.
export const lingkar = (n, d, fn, potong = 8) => Array.from({ length: Math.round(n * potong) }, (_, i) => ({ ...fn(((i + 1) / potong) * Math.PI * 2), d: d / potong, e: 'rata' }));
