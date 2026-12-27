// Tokoh: warna, wajah, lengan, dan tulang tangan. Bentuknya sendiri ada di assets/tokoh/*.bin.
// Koordinat (cm): x ke kanan penonton, y ke atas, z ke arah penonton. Tangan kanan tokoh ada di x negatif.
import { add, sub, mul, mad, dot, cross, norm, len, lerp, rot, slerp, qAxes, qAxis, qMul, qMat3, RAD } from './mat.js';
import { linier } from './gambar.js';
import { rangka, JARI, JEMPOL, SKALA } from './tangan.js';
import { TEMPAT } from '../data/tempat.js';

export const JEMARI = { jempol: '#FF5A5F', telunjuk: '#FFB400', tengah: '#18B56B', manis: '#2F7BFF', kelingking: '#8B5CF6' };
export const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const terang = (c, k) => c.map((v) => v + (1 - v) * k);

export const KULIT = { langsat: '#FBE9E0', kuning: '#FBDDCB', sawo: '#D9AB88', gelap: '#9A6A50' };
// Bahan: [kilap, kekasaran, tekstur (0 polos, 1 serat rambut, 2 rib, 3 rajut, 4 tenun), ukuran tekstur dalam cm]
const BAHAN = { kulit: [.42, .46, 0, 1], rambut: [1, .3, 1, 1], pashmina: [.26, .56, 4, .30], rajut: [.10, .92, 3, 1.05], rib: [.10, .92, 2, .66], katun: [.16, .80, 4, .40], halus: [.22, .66, 0, 1], sepatu: [.60, .40, 0, 1], sol: [.25, .6, 0, 1], logam: [1.5, .16, 0, 1] };
const URUTAN = ['kulit', 'rambut', 'hias', 'luar', 'dalam', 'bawah', 'sepatu', 'sol', 'logam', 'rib', 'tali', 'kaki'];   // sama dengan nomor bahan di alat/tokoh/rupa.py
export const TOKOH = {
  raka: { nama: 'Raka', kepala: 'rambut', ket: 'Laki-laki', bulu: false, iris: ['#2B3536', '#5F7675', '#B4C6BF'], gembung: [.15, .22], lengan: ['luar', 'rib'],
    warna: { hias: '#E4DACB', luar: '#DDD4C6', dalam: '#8F9A8B', bawah: '#BDB3A5', sepatu: '#EFE9DF', sol: '#C2A98A', logam: '#A08A6A', rib: '#CFC5B5', tali: '#C5B8A3', kaki: '#EFE9DF' }, bahan: { hias: 'katun', luar: 'katun', dalam: 'halus', bawah: 'katun', rib: 'rib', tali: 'halus', kaki: 'rib' } },
  naya: { nama: 'Naya', kepala: 'kerudung', ket: 'Perempuan, berhijab', bulu: true, iris: ['#33251E', '#7D5F4A', '#D0B092'], gembung: [.55, .12], lengan: ['luar', 'rib'],
    warna: { hias: '#C08E88', luar: '#E4DBCE', dalam: '#BFA09A', bawah: '#E2D7CB', sepatu: '#EFE6DC', sol: '#CDB9A8', logam: '#FFF8F0', rib: '#D8CCBC', tali: '#C8ABA4', kaki: '#F2ECE3' }, bahan: { hias: 'rib', luar: 'rajut', dalam: 'halus', bawah: 'katun', rib: 'rib', tali: 'halus', kaki: 'rib' } },
  lila: { nama: 'Lila', kepala: 'rambut', panjang: true, ket: 'Perempuan', bulu: true, iris: ['#2E2A3A', '#6F678A', '#BFB6D4'], gembung: [.95, .10], lengan: ['dalam', 'rib'],
    warna: { hias: '#EBE3D8', luar: '#B9B0C6', dalam: '#EFE8DE', bawah: '#B9B0C6', sepatu: '#8D84A0', sol: '#EDE4DA', logam: '#B79A70', rib: '#E3D9CC', tali: '#A298B4', kaki: '#F1EAE1' }, bahan: { hias: 'rajut', luar: 'katun', dalam: 'rajut', bawah: 'katun', rib: 'rib', tali: 'halus', kaki: 'halus' } },
};
// Pilihan warna kepala: [id, nama, warna, warna alis]
export const WARNA_KEPALA = {
  rambut: [['gading', 'Gading', '#F6EFE6', '#BE9672'], ['madu', 'Pirang', '#E3C79F', '#AF8758'], ['karamel', 'Karamel', '#C49E80', '#8E6248'], ['cokelat', 'Cokelat', '#7E5C4A', '#5E4032'], ['hitam', 'Hitam', '#4A424A', '#43353A']],
  kerudung: [['mawar', 'Merah muda', '#DBABA6', '#8E6248'], ['ungu', 'Ungu', '#C9BEDA', '#8E6248'], ['langit', 'Biru', '#B4C6DA', '#8E6248'], ['daun', 'Hijau', '#B5C8B6', '#8E6248'], ['krem', 'Krem', '#E7DBC9', '#8E6248']],
};
export const KEPALA_AWAL = { raka: 'gading', naya: 'mawar', lila: 'karamel' };
export const warnaKepala = (nama, gaya) => { const p = WARNA_KEPALA[TOKOH[nama].kepala], id = gaya?.kepala?.[nama] || KEPALA_AWAL[nama]; return p.find((x) => x[0] === id) || p[0]; };
const LENTUR = { rambut: [-2, 4], kerudung: [-3, 10] };

export const BAHU = [9.5, -3.6, -0.4], ATAS = 15.6, BAWAH = 14.6, LEHER = [0, 4.5, -0.5];
export const TUBUH = TEMPAT, tubuh = { kini: TEMPAT.raka };
export const pakaiTokoh = (n) => { tubuh.kini = TEMPAT[n] || TEMPAT.raka; };

// ---------- Wajah: digambar ulang hanya bila ekspresi berubah ----------
export const KOTAK_MUKA = [-13, 4.5, 26, 23];   // x, y, lebar, tinggi pada kepala
const MATA = [6.75, 14.4, 3.85, 3.55];            // pusat dan jari-jari bola mata kanan penonton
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

// Iris seperti kaca: gelap di bawah kelopak, terang di bawah, berserat halus, pupil bertepi lembut. Digambar sekali per tokoh.
const memoIris = new Map();
function iris(tk, S) {
  const k = tk.iris.join() + S; if (memoIris.has(k)) return memoIris.get(k); const kv = document.createElement('canvas'); kv.width = Math.ceil(8 * S); kv.height = Math.ceil(9 * S); const c = kv.getContext('2d'), X = (x) => (x + 4) * S, Y = (y) => (4.5 - y) * S, [w0, w1, w2] = tk.iris, ix = 3.22, iy = 3.80, rgb = (w) => hex(w).map((v) => Math.round(v * 255)).join();
  const kabut = (x, y, r, ry, w, a, P = [[0, 1], [.35, .80], [.6, .42], [.8, .15], [1, 0]]) => { c.save(); c.translate(X(x), Y(y)); c.scale(1, ry / r); const g = c.createRadialGradient(0, 0, 0, 0, 0, r * S); for (const [q, z] of P) g.addColorStop(q, `rgba(${w},${a * z})`); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r * S, 0, 7); c.fill(); c.restore(); };
  c.save(); c.beginPath(); c.ellipse(X(0), Y(0), ix * S, iy * S, 0, 0, 7); c.clip(); const gr = c.createLinearGradient(0, Y(iy), 0, Y(-iy)); gr.addColorStop(0, w0); gr.addColorStop(.18, w0); gr.addColorStop(.56, w1); gr.addColorStop(1, w2); c.fillStyle = gr; c.fillRect(0, 0, kv.width, kv.height);
  kabut(0, -iy * .74, ix * 1.10, iy * .72, rgb(w2), .85); c.translate(X(0), Y(.1)); c.scale(1, iy / ix);
  for (let i = 0; i < 72; i++) { const a = i / 72 * 6.2832 + .03 * Math.sin(i * 7.3), l = ix * (.80 + .12 * Math.sin(i * 12.9)); c.strokeStyle = i % 2 ? w0 : terangkan(w2, .35); c.globalAlpha = i % 2 ? .13 : .16; c.lineWidth = (.05 + .035 * Math.abs(Math.sin(i * 5.1))) * S; c.beginPath(); c.moveTo(Math.cos(a) * ix * .46 * S, Math.sin(a) * ix * .46 * S); c.lineTo(Math.cos(a) * l * S, Math.sin(a) * l * S); c.stroke(); }
  c.restore(); c.save(); c.beginPath(); c.ellipse(X(0), Y(0), ix * S, iy * S, 0, 0, 7); c.clip(); c.strokeStyle = terangkan(w0, -.25); for (const [l, a] of [[1.15, .16], [.74, .24], [.40, .40]]) { c.lineWidth = l * S; c.globalAlpha = a; c.beginPath(); c.ellipse(X(0), Y(0), ix * S, iy * S, 0, 0, 7); c.stroke(); } c.globalAlpha = 1; c.restore();
  kabut(0, .20, ix * .66, iy * .64, rgb(terangkan(w0, -.62)), 1, [[0, 1], [.66, .98], [.80, .70], [.90, .28], [1, 0]]); memoIris.set(k, kv); return kv;
}
const terangkan = (h, k) => '#' + hex(h).map((v) => Math.round(255 * (k < 0 ? v * (1 + k) : v + (1 - v) * k)).toString(16).padStart(2, '0')).join('');
/** Alis digambar di kanvas tembus pandang sendiri, karena ditampilkan menembus poni: naik dan mengerutnya bagian dari tata bahasa isyarat. */
export function lukisAlis(kv, m, tk = TOKOH.raka, kulit = KULIT.kuning, alis = '#C79C6E') {
  const c = kv.getContext('2d'), S = kv.width / KOTAK_MUKA[2], X = (x) => (x - KOTAK_MUKA[0]) * S, Y = (y) => kv.height - (y - KOTAK_MUKA[1]) * S; c.clearRect(0, 0, kv.width, kv.height);
  const cerah = (w) => w[0] * .3 + w[1] * .59 + w[2] * .11, bawah = hex(kulit).map((v, i) => v * [.60, .50, .45][i]); if (cerah(hex(alis)) > cerah(bawah)) alis = `rgb(${bawah.map((v) => Math.round(v * 255)).join()})`;
  const [naik, miring] = m.alis, ay = 19.6 + naik, tb = tk.bulu ? .30 : .40, P = [[3.4, ay - .05 - miring * .95], [6.5, ay + .80 - Math.abs(miring) * .25], [9.8, ay - .60 + miring * .6]]; c.fillStyle = alis;
  for (const s of [-1, 1]) { c.beginPath(); c.moveTo(X(s * P[0][0]), Y(P[0][1] + tb * .7)); c.quadraticCurveTo(X(s * P[1][0]), Y(P[1][1] + tb), X(s * P[2][0]), Y(P[2][1])); c.quadraticCurveTo(X(s * P[1][0]), Y(P[1][1] - tb), X(s * P[0][0]), Y(P[0][1] - tb * .7)); c.quadraticCurveTo(X(s * (P[0][0] - .28)), Y(P[0][1]), X(s * P[0][0]), Y(P[0][1] + tb * .7)); c.fill(); }
}
export function lukisMuka(kv, m, kedip = 1, lirik = [0, 0], tk = TOKOH.raka, kulit = KULIT.kuning) {
  const c = kv.getContext('2d'), S = kv.width / KOTAK_MUKA[2], X = (x) => (x - KOTAK_MUKA[0]) * S, Y = (y) => kv.height - (y - KOTAK_MUKA[1]) * S;
  const campur = (k) => `rgb(${hex(kulit).map((v, i) => Math.round(255 * v * k[i])).join()})`, teduh = campur([.80, .62, .57]), garis = campur([.34, .22, .20]); c.globalAlpha = 1; c.fillStyle = kulit; c.fillRect(0, 0, kv.width, kv.height); c.lineCap = 'round'; c.lineJoin = 'round';
  const kabut = (x, y, r, ry, w, a) => { c.save(); c.translate(X(x), Y(y)); c.scale(1, ry / r); const g = c.createRadialGradient(0, 0, 0, 0, 0, r * S); for (const [q, z] of [[0, 1], [.25, .86], [.5, .52], [.75, .17], [1, 0]]) g.addColorStop(q, `rgba(${w},${a * z})`); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r * S, 0, 7); c.fill(); c.restore(); };
  const elips = (x, y, rx, ry, w, a = 1, pt = 0) => { c.globalAlpha = a; c.fillStyle = w; c.beginPath(); c.ellipse(X(x), Y(y), rx * S, ry * S, pt, 0, 7); c.fill(); c.globalAlpha = 1; };
  for (const s of [-1, 1]) { kabut(8.9 * s, 10.3, 4.6, 2.9, '238,112,104', m.pipi * .46); kabut(9.4 * s, 10.5, 2.6, 1.7, '236,96,92', m.pipi * .22); }
  kabut(0, 11.0, 1.5, 1.0, '238,112,98', .22); kabut(0, 10.25, .9, .36, '150,72,56', .26);
  const buka = m.mata * kedip, [mx, my, rx, ry] = MATA;
  for (const s of [-1, 1]) {
    const x = mx * s, T = (u, v) => [X(x + u * s), Y(my + v)];          // u ke arah telinga
    kabut(x, my + .2, rx * 1.5, ry * 1.55, hex(kulit).map((v, i) => Math.round(255 * v * [.80, .60, .54][i])).join(), .42);
    if (buka > 0.2) {
      const t = ry * .95 * Math.min(1.16, buka), b = ry * (.68 + .24 * Math.min(1, buka)), atas = (d = 0) => { c.bezierCurveTo(...T(-rx * .90, t * 1.02 + d), ...T(-rx * .30, t * 1.24 + d), ...T(rx * .34, t * 1.08 + d)); c.bezierCurveTo(...T(rx * .84, t * .92 + d), ...T(rx * 1.05, t * .36 + d * .6), ...T(rx * 1.0, -b * .20)); };
      c.save(); c.beginPath(); c.moveTo(...T(-rx * .97, -.25)); atas(); c.bezierCurveTo(...T(rx * .88, -b * .98), ...T(rx * .20, -b * 1.24), ...T(-rx * .36, -b * 1.06)); c.bezierCurveTo(...T(-rx * .78, -b * .90), ...T(-rx * .98, -b * .56), ...T(-rx * .97, -.25)); c.closePath(); c.fillStyle = '#FBF7F4'; c.fill(); c.clip();
      const px = x - .16 * s + lirik[0], py = my + .16 + lirik[1]; kabut(px, py, 4.0, 4.2, '188,160,156', .42); c.drawImage(iris(tk, S), X(px) - 4 * S, Y(py) - 4.5 * S);
      const naung = c.createLinearGradient(0, Y(my + t * 1.18), 0, Y(my + t * .12)); naung.addColorStop(0, 'rgba(58,34,36,.66)'); naung.addColorStop(.42, 'rgba(58,34,36,.26)'); naung.addColorStop(1, 'rgba(62,38,38,0)'); c.fillStyle = naung; c.fillRect(X(x) - rx * 1.3 * S, Y(my + t * 1.4), rx * 2.6 * S, t * 1.4 * S);
      kabut(px - 1.12, py + 1.42, 1.25, 1.5, '255,255,255', .34); elips(px - 1.12, py + 1.42, .74, .94, '#fff', 1, -.32); elips(px + 1.22, py - 1.55, .33, .40, '#fff', .82); kabut(px + .2, py - 2.35, 2.0, .9, '255,255,255', .26); c.restore();
      // garis kelopak atas: lembut, menebal ke arah telinga
      const tb = tk.bulu ? .56 : .40; c.fillStyle = garis; c.beginPath(); c.moveTo(...T(-rx * .99, -.35)); c.bezierCurveTo(...T(-rx * .93, t * 1.02 + tb * .5), ...T(-rx * .30, t * 1.25 + tb), ...T(rx * .36, t * 1.09 + tb)); c.bezierCurveTo(...T(rx * .90, t * .96 + tb * .9), ...T(rx * 1.12, t * .46 + tb * .5), ...T(rx * (tk.bulu ? 1.24 : 1.05), tk.bulu ? t * .20 : -b * .16)); c.bezierCurveTo(...T(rx * 1.03, t * .16), ...T(rx * .84, t * .88), ...T(rx * .34, t * 1.05)); c.bezierCurveTo(...T(-rx * .30, t * 1.20), ...T(-rx * .88, t * .98), ...T(-rx * .99, -.35)); c.closePath(); c.fill();
      if (tk.bulu) for (const [u, v, a, d, w] of [[.80, .86, 1.20, .98, .15], [.96, .56, 1.34, .60, .14]]) { c.beginPath(); c.moveTo(...T(rx * (u - .08), t * v + tb * .6)); c.quadraticCurveTo(...T(rx * (u + a) / 2, t * (v + d) / 2 + tb * .5), ...T(rx * a, t * d + tb * .5)); c.quadraticCurveTo(...T(rx * (u + a) / 2 + .04, t * (v + d) / 2 - w), ...T(rx * (u + .04), t * (v - .12))); c.closePath(); c.fill(); }
      c.strokeStyle = garis; c.globalAlpha = .30; c.lineWidth = .13 * S; c.beginPath(); c.moveTo(...T(rx * .98, -b * .34)); c.quadraticCurveTo(...T(rx * .70, -b * 1.0), ...T(rx * .02, -b * 1.13)); c.stroke(); c.globalAlpha = 1; kabut(x + rx * .22 * s, my + t * 1.12 + tb + .42, rx * .92, .34, hex(kulit).map((v, i) => Math.round(255 * v * [.74, .52, .46][i])).join(), .42);
    } else {
      c.strokeStyle = garis; c.lineWidth = .34 * S; c.beginPath(); c.moveTo(...T(-rx * .90, -.45)); c.quadraticCurveTo(...T(0, -2.05), ...T(rx * .98, -.25)); c.stroke();
      if (tk.bulu) { c.lineWidth = .18 * S; for (const [u, v, a, d] of [[.66, -.92, .90, -1.50], [.92, -.48, 1.24, -.86]]) { c.beginPath(); c.moveTo(...T(rx * u, v)); c.lineTo(...T(rx * a, d)); c.stroke(); } }
    }
  }
  // mulut: kecil, warnanya menyatu dengan kulit
  const [w, b, s] = m.mulut, mu = 8.45, bibir = campur([.70, .38, .35]);
  if (b < 0.25) { c.strokeStyle = bibir; c.lineWidth = .235 * S; c.beginPath(); c.moveTo(X(-w * .80), Y(mu + s * .36)); c.quadraticCurveTo(X(0), Y(mu - s * .62), X(w * .80), Y(mu + s * .36)); c.stroke(); kabut(0, mu - .62 - s * .1, 1.15, .42, '206,92,84', .30); }
  else {
    const y0 = mu + s * .45, dalam = b * 1.35 + (s > 0 ? s * .35 : 0), l = w * .80, M = new Path2D(); M.moveTo(X(-l), Y(y0)); M.quadraticCurveTo(X(0), Y(y0 - s * .45 + (s <= 0 ? b * .6 : 0)), X(l), Y(y0)); M.bezierCurveTo(X(l * .96), Y(y0 - dalam * 1.32), X(-l * .96), Y(y0 - dalam * 1.32), X(-l), Y(y0)); M.closePath();
    c.fillStyle = campur([.50, .20, .22]); c.fill(M); c.save(); c.clip(M); kabut(0, y0 - dalam * 1.05, l * .9, b * .8, '240,140,140', .9); c.restore(); c.strokeStyle = bibir; c.lineWidth = .17 * S; c.stroke(M); kabut(0, y0 - dalam * 1.2, 1.3, .4, '206,92,84', .28);
  }
}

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
  const tk = TOKOH[gaya.tokoh] || TOKOH.raka, kulit = hex(KULIT[gaya.kulit] || KULIT.kuning), rb = hex(wk), w = { kulit, rambut: rb }; for (const n of URUTAN.slice(2)) w[n] = hex(tk.warna[n]); if (tk.kepala === 'kerudung') w.hias = rb.map((v, i) => v * [.93, .80, .85][i]);
  const L = (n) => linier(w[n]), B = (n) => BAHAN[n === 'rambut' && tk.kepala === 'kerudung' ? 'pashmina' : tk.bahan[n] || n], [ln, mn] = tk.lengan;
  const hasil = { warna: new Float32Array(URUTAN.flatMap(L)), bahan: new Float32Array(URUTAN.flatMap(B)), kulit: L('kulit'), dalam: linier(kulit.map((v, i) => lerp(v, [1, .82, .74][i], .10 + .24 * (1 - (kulit[0] * .3 + kulit[1] * .59 + kulit[2] * .11))))), baju: L(ln), bajuManset: L(mn), kain: B(ln), manset: B(mn), gembung: tk.gembung, redup: linier(terang(kulit, .18)) }; memoWarna.set(k, hasil); return hasil;
}

// pose = { R: {b, q, p}, L: {b, q, p}, kepala: [angguk, toleh, miring], sorot }
export function susun(pose, gaya) {
  const nama = TOKOH[gaya.tokoh] ? gaya.tokoh : 'raka', w = warnai({ ...gaya, tokoh: nama }), napas = pose.napas || 0, [an, to, mi] = pose.kepala || [0, 0, 0];
  const qk = qMul(qMul(qAxis([0, 1, 0], to), qAxis([1, 0, 0], an)), qAxis([0, 0, 1], mi)), lengan = [], tangan = [], sk = pose.skala || SKALA;
  for (const [sisi, s] of [['R', -1], ['L', 1]]) {
    const h = pose[sisi], S = [BAHU[0] * s, BAHU[1] + napas * .14, BAHU[2]], f = rot(h.q, [0, 1, 0]), { E, W } = siku(S, h.p, f, s, h.siku, pose.pendek), d1 = norm(sub(E, S)), d2 = norm(sub(W, E)); let b = cross(d1, d2); const l = len(b); b = l > .02 ? mul(b, 1 / l) : norm(cross(d1, [0, 0, 1]));
    lengan.push({ A: mad(S, d1, -1.2), E, B: mad(W, d2, -1.1), bidang: b, tekuk: Math.min(1, l * 1.1 + (dot(d1, d2) < 0 ? .3 : 0)) });
    const a = rot(balik(h.q), d2), R = rangka(h.b), so = pose.sorot && pose.sorot[sisi];
    tangan.push({ tulang: tulangTangan(R, [a[0] * -s, a[1], a[2]]), R: qMat3(h.q), T: W, S: [-s * sk, sk, sk], ujung: so ? new Float32Array(UJUNG.flatMap((u, i) => (so.includes(i) ? u : w.redup))) : null });
  }
  const tk = TOKOH[nama];
  return { tokoh: nama, ...w, jari: !!gaya.jari, maju: tk.kepala === 'kerudung' ? .5 : 3.4, ujung: new Float32Array(UJUNG.flat()), kepala: qMat3(qk), poros: LEHER, geserKepala: [0, napas * .16, 0], geserBadan: [0, napas * .10, 0], lentur: LENTUR[tk.kepala], ayun: tk.panjang ? [napas * 1.5, napas * .7] : [0, 0], kotak: KOTAK_MUKA, bola: [MATA[0], MATA[1], MATA[2] * .98, MATA[3] * Math.max(.02, (pose.buka ?? 1))], lengan, tangan };
}
