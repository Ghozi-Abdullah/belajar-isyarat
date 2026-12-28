// Tokoh: warna, wajah, lengan, dan tulang tangan. Bentuknya sendiri ada di assets/tokoh/*.bin.
// Koordinat (cm): x ke kanan penonton, y ke atas, z ke arah penonton. Tangan kanan tokoh ada di x negatif.
import { add, sub, mul, mad, dot, cross, norm, len, lerp, rot, slerp, qAxes, qAxis, qMul, qMat3, RAD } from './mat.js';
import { linier } from './gambar.js';
import { rangka, JARI, JEMPOL, SKALA } from './tangan.js';
import { TEMPAT } from '../data/tempat.js';

export const JEMARI = { jempol: '#FF5A5F', telunjuk: '#FFB400', tengah: '#18B56B', manis: '#2F7BFF', kelingking: '#8B5CF6' };
export const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const terang = (c, k) => c.map((v) => v + (1 - v) * k);

export const KULIT = { langsat: '#FBE4D8', kuning: '#FBDDCB', sawo: '#D9AB88', gelap: '#9A6A50' };
// Bahan: [kilap, kekasaran, cara mewarnai (0 per titik, 1 serat rambut, 8 atlas berwarna, 9 atlas cahaya x warna pilihan), cadangan]. Urutannya sama dengan nomor bahan di alat/tokoh/ringan.py
const BAHAN = [[.40, .46, 0, 1], [1, .3, 1, 1], [.13, .82, 8, 1], [.9, .30, 8, 1], [.6, .22, 2, 1], [.25, .6, 0, 1], [1., .16, 0, 1], [.13, .8, 0, 1], [.05, .95, 0, 1], [0, 1, 0, 1], [0, 1, 0, 1], [0, 1, 0, 1]];
export const TOKOH = {
  raka: { nama: 'Raka', kepala: 'rambut', ket: 'Laki-laki', bulu: false, garis: '#4A322B', manset: [2.95, .852, .96] },
  naya: { nama: 'Naya', kepala: 'kerudung', ket: 'Perempuan, berhijab', bulu: true, garis: '#33211B', manset: [3.05, .858, .74] },
  lila: { nama: 'Lila', kepala: 'rambut', panjang: true, ket: 'Perempuan', bulu: true, garis: '#4A2F28', manset: [3.05, .858, .90] },
};
// Pilihan warna kepala: [id, nama, warna, warna alis]
export const WARNA_KEPALA = {
  rambut: [['gading', 'Gading', '#F3EEE8', '#B39C8C'], ['madu', 'Pirang', '#E3C592', '#AF8758'], ['karamel', 'Karamel', '#BD8F68', '#9A7155'], ['cokelat', 'Cokelat', '#76523F', '#5E4032'], ['hitam', 'Hitam', '#453D44', '#43353A']],
  kerudung: [['mawar', 'Merah muda', '#D6ABA3', '#6A4B3C'], ['ungu', 'Ungu', '#BBAED2', '#6A4B3C'], ['langit', 'Biru', '#A5BBD3', '#6A4B3C'], ['daun', 'Hijau', '#A9C0AB', '#6A4B3C'], ['krem', 'Krem', '#E3D5C0', '#6A4B3C']],
};
export const KEPALA_AWAL = { raka: 'gading', naya: 'mawar', lila: 'karamel' };
const STROBERI = ['stroberi', 'Stroberi', '#D8937F', '#A0604F'];
export const pilihanKepala = (nama) => (nama === 'lila' ? [...WARNA_KEPALA.rambut.slice(1), STROBERI] : WARNA_KEPALA[TOKOH[nama].kepala]);
export const warnaKepala = (nama, gaya) => { const p = pilihanKepala(nama), cari = (id) => p.find((x) => x[0] === id); return cari(gaya?.kepala?.[nama]) || cari(KEPALA_AWAL[nama]); };
const LENTUR = { rambut: [-2, 4], kerudung: [-3, 8] };

export const BAHU = [8.2, -3.5, -0.4], ATAS = 13.4, BAWAH = 12.6, LEHER = [0, 4.5, -0.5];
export const TUBUH = TEMPAT, tubuh = { kini: TEMPAT.raka };
export const pakaiTokoh = (n) => { tubuh.kini = TEMPAT[n] || TEMPAT.raka; };

// ---------- Wajah: digambar ulang hanya bila ekspresi berubah ----------
export const KOTAK_MUKA = [-13, 4.5, 26, 23];   // x, y, lebar, tinggi pada kepala
const MATA = { x: 6.45, y: 12.7, l: 3.98, a: 2.98, b: 3.12, miring: -4 * RAD };            // mata kanan penonton: pusat, setengah lebar, tinggi atas dan bawah
export const MUKA = {
  // alis: [naik, miring(+ = mengerut)], mata: 0..1.3 bukaan, mulut: [lebar, buka, senyum(-1..1)], pipi
  biasa: { alis: [0, 0], mata: 1, mulut: [1.45, 0, 0.45], pipi: 0.6 }, senyum: { alis: [0.4, -0.12], mata: 0.95, mulut: [2.0, 0, 1.0], pipi: 0.9 },
  tanya: { alis: [-0.35, 0.62], mata: 0.95, mulut: [1.35, 0.6, 0], pipi: 0.45 }, yakin: { alis: [1.4, -0.25], mata: 1.12, mulut: [1.6, 0.75, 0.25], pipi: 0.5 },
  sedih: { alis: [0.35, -0.95], mata: 0.8, mulut: [1.9, 0, -0.9], pipi: 0.3 }, maaf: { alis: [0.5, -0.8], mata: 0.86, mulut: [1.5, 0, -0.35], pipi: 0.45 },
  marah: { alis: [-1.15, 1.3], mata: 0.86, mulut: [2.0, 0.6, -0.8], pipi: 0.7 }, kaget: { alis: [1.75, -0.2], mata: 1.2, mulut: [1.3, 1.55, 0], pipi: 0.45 },
  takut: { alis: [1.2, -0.9], mata: 1.14, mulut: [2.1, 0.7, -0.6], pipi: 0.2 }, tidur: { alis: [0.3, -0.3], mata: 0.0, mulut: [1.4, 0, 0.4], pipi: 0.7 },
  tutup: { alis: [0.2, -0.1], mata: 0.05, mulut: [2.1, 0, 0.7], pipi: 0.7 }, tegas: { alis: [-0.55, 0.6], mata: 0.96, mulut: [1.8, 0, -0.1], pipi: 0.4 },
  makan: { alis: [0.4, 0], mata: 1, mulut: [1.4, 1.4, 0.2], pipi: 0.8 }, kerut: { alis: [-0.6, 0.4], mata: 0.8, mulut: [1.5, 0, -0.3], pipi: 0.4 },
};
export const campurMuka = (a, b, t) => ({ alis: [lerp(a.alis[0], b.alis[0], t), lerp(a.alis[1], b.alis[1], t)], mata: lerp(a.mata, b.mata, t), mulut: a.mulut.map((v, i) => lerp(v, b.mulut[i], t)), pipi: lerp(a.pipi, b.pipi, t) });

// Tepi kelopak pada bukaan tertentu. t: 0 sudut dalam .. 1 sudut luar; atas = kelopak atas, s = -1/1 sisi. Kelopak atas turun saat berkedip.
function kelopak(t, atas, buka, s, k = 1, dy = 0) {
  const a = Math.PI * (1 - t), c = Math.cos(a), d = Math.sin(a), x = MATA.l * k * Math.sign(c) * Math.abs(c) ** .95, tutup = -1.25 * d ** 1.2, y0 = atas ? MATA.a * d ** .80 * (1 + .07 * c) : -MATA.b * d ** .95 * (1 + .05 * c), y = k * (atas ? tutup + (y0 - tutup) * buka : tutup + (y0 - tutup) * Math.min(1, .30 + .70 * buka)), cm = Math.cos(MATA.miring), sm = Math.sin(MATA.miring);
  return [s * (MATA.x + x * cm - y * sm), MATA.y + dy + x * sm + y * cm];
}
/** Alis digambar di kanvas tembus pandang sendiri, karena ditampilkan menembus poni: naik dan mengerutnya bagian dari tata bahasa isyarat. */
export function lukisAlis(kv, m, tk = TOKOH.raka, kulit = KULIT.kuning, alis = '#B39C8C') {
  const c = kv.getContext('2d'), S = kv.width / KOTAK_MUKA[2], X = (x) => (x - KOTAK_MUKA[0]) * S, Y = (y) => kv.height - (y - KOTAK_MUKA[1]) * S; c.clearRect(0, 0, kv.width, kv.height);
  const cerah = (w) => w[0] * .3 + w[1] * .59 + w[2] * .11, bawah = hex(kulit).map((v, i) => v * [.60, .50, .45][i]); if (cerah(hex(alis)) > cerah(bawah)) alis = `rgb(${bawah.map((v) => Math.round(v * 255)).join()})`;
  const [naik, miring] = m.alis, tb = tk.bulu ? .23 : .32, P = tk.bulu ? [[3.8, 19.05 + naik - miring * .95], [6.6, 19.95 + naik - Math.abs(miring) * .25], [9.7, 18.25 + naik + miring * .6]] : [[3.5, 18.35 + naik - miring * .95], [6.6, 19.65 + naik - Math.abs(miring) * .25], [9.9, 18.0 + naik + miring * .6]]; c.fillStyle = alis;
  for (const s of [-1, 1]) { c.beginPath(); c.moveTo(X(s * P[0][0]), Y(P[0][1] + tb * .6)); c.quadraticCurveTo(X(s * P[1][0]), Y(P[1][1] + tb), X(s * P[2][0]), Y(P[2][1])); c.quadraticCurveTo(X(s * P[1][0]), Y(P[1][1] - tb), X(s * P[0][0]), Y(P[0][1] - tb * .6)); c.quadraticCurveTo(X(s * (P[0][0] - .22)), Y(P[0][1]), X(s * P[0][0]), Y(P[0][1] + tb * .6)); c.fill(); }
}
/** Kulit wajah, garis kelopak, bulu mata, dan mulut. Bukaan mata dibiarkan tembus pandang: bola matanya digambar oleh shader di belakang kelopak. */
export function lukisMuka(kv, m, kedip = 1, tk = TOKOH.raka, kulit = KULIT.kuning) {
  const c = kv.getContext('2d'), S = kv.width / KOTAK_MUKA[2], X = (x) => (x - KOTAK_MUKA[0]) * S, Y = (y) => kv.height - (y - KOTAK_MUKA[1]) * S, ke = ([x, y]) => [X(x), Y(y)];
  const kali = (k) => hex(kulit).map((v, i) => Math.round(255 * v * k[i])).join(), warna = (k, a = 1) => `rgba(${kali(k)},${a})`; c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.fillStyle = kulit; c.fillRect(0, 0, kv.width, kv.height); c.lineCap = 'round'; c.lineJoin = 'round';
  const kabut = (x, y, r, ry, w, a) => { c.save(); c.translate(X(x), Y(y)); c.scale(1, ry / r); const g = c.createRadialGradient(0, 0, 0, 0, 0, r * S); for (const [q, z] of [[0, 1], [.2, .90], [.4, .64], [.6, .34], [.8, .10], [1, 0]]) g.addColorStop(q, `rgba(${w},${a * z})`); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r * S, 0, 7); c.fill(); c.restore(); };
  const rona = kali([.985, .60, .60]), buka = Math.max(0, m.mata * kedip);
  for (const s of [-1, 1]) { kabut(9.4 * s, 9.0, 5.0, 3.1, rona, .22 + m.pipi * .36); kabut(MATA.x * s, 15.2, 5.0, 2.6, rona, .24); kabut(MATA.x * s, 9.1, 4.2, 1.3, rona, .20); }
  kabut(0, 10.9, 1.9, 1.5, rona, .46); kabut(0, 10.42, .95, .34, kali([.72, .44, .38]), .30); kabut(0, 5.4, 4.6, 1.9, rona, .20);
  const N = 40, kurva = (atas, b, s, k = 1, dy = 0, t0 = 0, t1 = 1) => Array.from({ length: N + 1 }, (_, i) => kelopak(t0 + (t1 - t0) * i / N, atas, b, s, k, dy)), jalur = (P) => P.forEach((p, i) => (i ? c.lineTo(...ke(p)) : c.moveTo(...ke(p))));
  // Garis yang menebal di tengah dan meruncing, digeser menjauhi mata
  const pita = (P, tebal, dalam, bentuk) => { const L = [], R = []; P.forEach((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; let nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; if (nx * (p[0] - Math.sign(p[0]) * MATA.x) + ny * (p[1] - MATA.y + 1.2) < 0) { nx = -nx; ny = -ny; } const w = bentuk(i / (P.length - 1)); L.push([p[0] + nx * tebal * w, p[1] + ny * tebal * w]); R.push([p[0] - nx * dalam * w, p[1] - ny * dalam * w]); }); c.beginPath(); jalur(L); R.reverse().forEach((p) => c.lineTo(...ke(p))); c.closePath(); c.fill(); };
  const helai = (a, d, pj, w) => { const l = Math.hypot(d[0], d[1]), x = d[0] / l, y = d[1] / l, u = [a[0] + x * pj, a[1] + y * pj + .24 * pj], q = [a[0] + x * pj * .62, a[1] + y * pj * .42], n = [-y * w, x * w]; c.beginPath(); c.moveTo(...ke([a[0] + n[0], a[1] + n[1]])); c.quadraticCurveTo(...ke([q[0] + n[0] * .8, q[1] + n[1] * .8]), ...ke(u)); c.quadraticCurveTo(...ke([q[0] - n[0] * .8, q[1] - n[1] * .8]), ...ke([a[0] - n[0], a[1] - n[1]])); c.closePath(); c.fill(); };
  for (const s of [-1, 1]) {
    const tutup = buka < .16, b = tutup ? 0 : buka, atas = kurva(true, b, s), tebal = tk.bulu ? .50 : .42;
    if (!tutup) { // lipatan kelopak di atas mata
      const L = kurva(true, Math.max(.75, b), s, 1.20, .10, .13, .86); for (const [w, a] of [[.42, .13], [.20, .30]]) { c.strokeStyle = warna([.78, .52, .46], a); c.lineWidth = w * S; c.beginPath(); jalur(L); c.stroke(); }
      const bw = kurva(false, b, s, 1.045, -.02, .10, .92); c.strokeStyle = warna([1.02, .93, .90], .55); c.lineWidth = .24 * S; c.beginPath(); jalur(bw); c.stroke();
      c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; c.beginPath(); jalur(atas); jalur2(c, ke, kurva(false, b, s).reverse()); c.closePath(); c.fill(); c.globalCompositeOperation = 'source-over';
      const tp = kurva(false, b, s, 1, 0, .06, .94); c.strokeStyle = warna([.62, .34, .30], .50); c.lineWidth = .13 * S; c.beginPath(); jalur(tp); c.stroke();
    }
    c.fillStyle = tk.garis; const ekor = atas[N], P = [...atas, [ekor[0] + s * (tk.bulu ? .42 : .20), ekor[1] - (tutup ? -.02 : .06)]]; pita(P, tutup ? .20 : tebal, tutup ? .14 : .10, (t) => (t < .66 ? .30 + .70 * Math.sin(t / .66 * Math.PI / 2) : Math.max(.02, 1 - ((t - .66) / .34) ** 1.7)));
    if (tk.bulu) {
      const turun = tutup ? -1 : Math.min(1, .35 + .65 * b); for (const [f, pj, w] of [[.62, .55, .085], [.71, .76, .10], [.80, .96, .115], [.885, 1.12, .125], [.955, 1.18, .13], [.995, .92, .115]]) { const p = kelopak(f, true, b, s), n = tutup ? .05 : tebal * .55; helai([p[0] + s * n * (f - .4), p[1] + (tutup ? 0 : n * (1.05 - f))], [s * (-.15 + 1.25 * f), (1.55 - 1.25 * f) * turun - (tutup ? .4 : 0)], pj * (tutup ? .8 : 1), w); }
      if (!tutup) for (const [f, pj] of [[.66, .34], [.75, .42], [.83, .40], [.90, .32]]) { const p = kelopak(f, false, b, s); helai([p[0], p[1] - .06], [s * .8, -.8], pj, .055); }
    }
  }
  // mulut: kecil, warnanya menyatu dengan kulit
  const [w, b, s] = m.mulut, mu = 8.15, bibir = `rgb(${kali([.66, .33, .31])})`, merah = kali([.92, .56, .53]);
  if (b < 0.25) { const l = w * .93, y0 = mu + s * .34; kabut(0, mu - .52 - Math.max(0, s) * .16, 1.35, .62, merah, .62); for (const [t, a] of [[.42, .16], [.20, 1]]) { c.globalAlpha = a; c.strokeStyle = bibir; c.lineWidth = t * S * (a < 1 ? 1 : .92); c.beginPath(); c.moveTo(X(-l), Y(y0)); c.quadraticCurveTo(X(0), Y(mu - s * .50), X(l), Y(y0)); c.stroke(); } c.globalAlpha = 1; }
  else {
    const y0 = mu + s * .45 + .15, dalam = b * 1.35 + (s > 0 ? s * .35 : 0), l = w * .80, M = new Path2D(); M.moveTo(X(-l), Y(y0)); M.quadraticCurveTo(X(0), Y(y0 - s * .45 + (s <= 0 ? b * .6 : 0)), X(l), Y(y0)); M.bezierCurveTo(X(l * .96), Y(y0 - dalam * 1.32), X(-l * .96), Y(y0 - dalam * 1.32), X(-l), Y(y0)); M.closePath();
    kabut(0, y0 - dalam * .6, l * 1.7, dalam * 1.2 + .5, merah, .34); c.fillStyle = `rgb(${kali([.44, .16, .17])})`; c.fill(M); c.save(); c.clip(M); kabut(0, y0 - dalam * 1.05, l * .95, b * .85, '236,132,132', .95); c.restore(); c.strokeStyle = bibir; c.lineWidth = .17 * S; c.stroke(M); kabut(0, y0 - dalam * 1.25, 1.2, .4, merah, .5);
  }
}
const jalur2 = (c, ke, P) => P.forEach((p) => c.lineTo(...ke(p)));

// ---------- Lengan ----------
export function siku(S, W, f, s, mau, pendek = 1) {
  // S bahu, W pergelangan, f arah jari, s = -1 kanan / +1 kiri. Lengan memanjang sedikit bila jangkauannya jauh, khas tokoh kartun.
  const d = sub(W, S), L = Math.max(len(d), 7), k = Math.max(pendek, L / ((ATAS + BAWAH) * .97)), A = ATAS * k, B = BAWAH * k, u = norm(d), a = (A * A - B * B + L * L) / (2 * L), h = Math.sqrt(Math.max(0, A * A - a * a));
  const alami = [s * .72, -1, -.30], ingin = sub(mad(W, f, -B), mad(S, u, a)); let q = add(norm(alami), mul(norm(ingin), .55));
  if (mau) { const [P, Q, w] = mau, hh = (v) => (v ? norm([v[0] * s, v[1], v[2]]) : norm(q)); q = add(mul(hh(P), 1 - w), mul(hh(Q), w)); } q = norm(sub(q, mul(u, dot(q, u)))); return { E: mad(mad(S, u, a), q, h), W };
}

// ---------- Tulang tangan: dari pose diam jaring (lihat alat pahat) ke pose isyarat ----------
const SEBAR = [13, 3, -8, -20], AZ = 52, EL = 14, C = (d) => Math.cos(d * RAD), N = (d) => Math.sin(d * RAD), balik = (q) => [-q[0], -q[1], -q[2], q[3]], qF = (F, P) => qAxes(cross(F, P), F, P);
const deret = (p, F, L) => L.reduce((a, l) => { a.push(mad(a[a.length - 1], F, l)); return a; }, [p]);
const DIAM = [{ F: [N(AZ) * C(EL), C(AZ) * C(EL), N(EL)], J: JEMPOL }, ...JARI.map((J, i) => ({ F: [N(SEBAR[i]), C(SEBAR[i]), 0], J }))].map(({ F, J }) => ({ F, titik: deret(J.pangkal, F, J.ruas), q: balik(qF(F, [0, 0, 1])) }));
function ayun(a, b) { const d = dot(a, b); if (d < -.9999) return qAxis(norm(Math.abs(a[0]) < .9 ? cross(a, [1, 0, 0]) : cross(a, [0, 1, 0])), 180); const c = cross(a, b), l = Math.hypot(...c, 1 + d); return [c[0] / l, c[1] / l, c[2] / l, (1 + d) / l]; }
const SATU = [0, 0, 0, 1];
export function tulangTangan(R, arahLengan) {
  const o = new Float32Array(33 * 12), taruh = (i, q, asal, ke, k = 1) => { const m = qMat3(q), t = sub(ke, mul(rot(q, asal), k)); for (let r = 0; r < 3; r++) o.set([m[r] * k, m[3 + r] * k, m[6 + r] * k, t[r]], i * 12 + r * 4); };
  taruh(0, SATU, [0, 0, 0], [0, 0, 0]);
  [R.jempol, ...R.jari].forEach((J, i) => { const D = DIAM[i]; let lalu = SATU, Fl = D.F;
    for (let k = 0; k < 3; k++) { const [F, P] = J.arah[k], q = i ? qMul(qF(F, P), D.q) : qMul(ayun(Fl, F), lalu), g = slerp(lalu, q, .5), sudut = 2 * Math.acos(Math.min(1, Math.abs(qMul(q, balik(lalu))[3]))); taruh(1 + 6 * i + 2 * k, g, D.titik[k], J.titik[k], 1 + .10 * Math.min(1, sudut / 1.7)); taruh(2 + 6 * i + 2 * k, q, D.titik[k], J.titik[k]); lalu = q; Fl = F; } });
  const q = ayun([0, 1, 0], arahLengan); taruh(31, slerp(SATU, q, .5), [0, 0, 0], [0, 0, 0], 1.04); taruh(32, q, [0, 0, 0], [0, 0, 0]); return o;
}

// ---------- Menyusun satu gambar ----------
const NAMA = ['jempol', 'telunjuk', 'tengah', 'manis', 'kelingking'], UJUNG = NAMA.map((n) => linier(hex(JEMARI[n]))), memoWarna = new Map();
function warnai(gaya) {
  const [idk, , wk] = warnaKepala(gaya.tokoh, gaya), k = `${gaya.tokoh}|${gaya.kulit}|${idk}`; if (memoWarna.has(k)) return memoWarna.get(k);
  const tk = TOKOH[gaya.tokoh] || TOKOH.raka, kulit = hex(KULIT[gaya.kulit] || KULIT.kuning), kepala = linier(hex(wk)), hijab = tk.kepala === 'kerudung', W = BAHAN.map(() => [1, 1, 1]), B = BAHAN.map((x) => [...x]); W[0] = linier(kulit); W[1] = W[7] = kepala; if (hijab) B[1] = [.13, .80, 9, 1];
  const hasil = { warna: new Float32Array(W.flat()), bahan: new Float32Array(B.flat()), kulit: W[0], dalam: linier(kulit.map((v, i) => lerp(v, [1, .82, .74][i], .10 + .24 * (1 - (kulit[0] * .3 + kulit[1] * .59 + kulit[2] * .11))))), manset: tk.manset, redup: linier(terang(kulit, .18)) }; memoWarna.set(k, hasil); return hasil;
}

// pose = { R: {b, q, p}, L: {b, q, p}, kepala: [angguk, toleh, miring], sorot }
export function susun(pose, gaya) {
  const nama = TOKOH[gaya.tokoh] ? gaya.tokoh : 'raka', w = warnai({ ...gaya, tokoh: nama }), napas = pose.napas || 0, [an, to, mi] = pose.kepala || [0, 0, 0];
  const qk = qMul(qMul(qAxis([0, 1, 0], to), qAxis([1, 0, 0], an)), qAxis([0, 0, 1], mi)), lengan = [], tangan = [], sk = pose.skala || SKALA;
  for (const [sisi, s] of [['R', -1], ['L', 1]]) {
    const h = pose[sisi], S = [BAHU[0] * s, BAHU[1] + napas * .14, BAHU[2]], kt = sk * (h.kecil ?? 1), f = rot(h.q, [0, 1, 0]), { E, W } = siku(S, h.p, f, s, h.siku, h.pendek ?? pose.pendek), d1 = norm(sub(E, S)), d2 = norm(sub(W, E)); let b = cross(d1, d2); const l = len(b); b = l > .02 ? mul(b, 1 / l) : norm(cross(d1, [0, 0, 1]));
    lengan.push({ A: mad(S, d1, -1.8), E, B: mad(W, d2, -1.0 * kt), bidang: b, sisi: s, tekuk: Math.min(1, l * 1.1 + (dot(d1, d2) < 0 ? .3 : 0)) });
    const a = rot(balik(h.q), d2), R = rangka(h.b), so = pose.sorot && pose.sorot[sisi];
    tangan.push({ tulang: tulangTangan(R, [a[0] * -s, a[1], a[2]]), R: qMat3(h.q), T: W, S: [-s * kt, kt, kt], ujung: so ? new Float32Array(UJUNG.flatMap((u, i) => (so.includes(i) ? u : w.redup))) : null });
  }
  const tk = TOKOH[nama];
  return { tokoh: nama, ...w, jari: !!gaya.jari, maju: tk.kepala === 'kerudung' ? .5 : 3.4, ujung: new Float32Array(UJUNG.flat()), kepala: qMat3(qk), poros: LEHER, geserKepala: [0, napas * .16, 0], geserBadan: [0, napas * .10, 0], lentur: LENTUR[tk.kepala], ayun: tk.panjang ? [napas * 1.5, napas * .7] : [0, 0], kotak: KOTAK_MUKA, bola: [MATA.x, MATA.y], lirik: pose.lirik || [0, 0], lengan, tangan };
}
