// Tokoh figur vinil: warna, wajah, lengan, dan tulang tangan. Bentuknya sendiri ada di assets/tokoh/*.bin.
// Koordinat (cm): x ke kanan penonton, y ke atas, z ke arah penonton. Tangan kanan tokoh ada di x negatif.
import { add, sub, mul, mad, dot, cross, norm, len, lerp, rot, slerp, qAxes, qAxis, qMul, qMat3, RAD } from './mat.js';
import { linier } from './gambar.js';
import { rangka, JARI, JEMPOL, SKALA } from './tangan.js';
import { TEMPAT } from '../data/tempat.js';

export const JEMARI = { jempol: '#FF5A5F', telunjuk: '#FFB400', tengah: '#18B56B', manis: '#2F7BFF', kelingking: '#8B5CF6' };
export const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const terang = (c, k) => c.map((v) => v + (1 - v) * k);

export const KULIT = { langsat: '#FDE6D8', kuning: '#F9D6BA', sawo: '#DCA57D', gelap: '#A06C4E' };
// Bahan: [kilap, kekasaran, tekstur (0 polos, 1 serat rambut, 2 rib, 3 rajut, 4 tenun), ukuran tekstur dalam cm]
const BAHAN = { kulit: [.42, .46, 0, 1], rambut: [1, .3, 1, 1], pashmina: [.26, .56, 4, .30], rajut: [.10, .92, 3, 1.05], rib: [.10, .92, 2, .66], katun: [.16, .80, 4, .40], halus: [.22, .66, 0, 1], sepatu: [.60, .40, 0, 1], sol: [.25, .6, 0, 1], logam: [1.5, .16, 0, 1] };
const URUTAN = ['kulit', 'rambut', 'hias', 'luar', 'dalam', 'bawah', 'sepatu', 'sol', 'logam', 'rib', 'tali', 'kaki'];   // sama dengan nomor bahan di alat/tokoh/rupa.py
export const TOKOH = {
  raka: { nama: 'Raka', kepala: 'rambut', ket: 'Laki-laki', bulu: false, iris: ['#16302F', '#2F6F6A', '#8CCFBF'], gembung: [.15, .22], lengan: ['luar', 'rib'],
    warna: { hias: '#E9DCC3', luar: '#EFE6D6', dalam: '#A3A074', bawah: '#D9CBB2', sepatu: '#EDE3D2', sol: '#CDB894', logam: '#B98F58', rib: '#E3D7C1', tali: '#C9B796', kaki: '#F3ECE0' }, bahan: { hias: 'katun', luar: 'katun', dalam: 'halus', bawah: 'katun', rib: 'rib', tali: 'halus', kaki: 'rib' } },
  naya: { nama: 'Naya', kepala: 'kerudung', ket: 'Perempuan, berhijab', bulu: true, iris: ['#38170F', '#8A4A2C', '#E0A36C'], gembung: [.55, .12], lengan: ['luar', 'rib'],
    warna: { hias: '#E08D9C', luar: '#F6EBDD', dalam: '#D9A0A6', bawah: '#E9D9CC', sepatu: '#F4E6DA', sol: '#D9BBA6', logam: '#FFF6EC', rib: '#EBD9C8', tali: '#D9A0A6', kaki: '#F7EFE6' }, bahan: { hias: 'rib', luar: 'rajut', dalam: 'halus', bawah: 'katun', rib: 'rib', tali: 'halus', kaki: 'rib' } },
  lila: { nama: 'Lila', kepala: 'rambut', panjang: true, ket: 'Perempuan', bulu: true, iris: ['#2E1F52', '#6D4FB0', '#C6AEF2'], gembung: [.95, .10], lengan: ['dalam', 'rib'],
    warna: { hias: '#F3E8DA', luar: '#B9A6DD', dalam: '#F2E9DE', bawah: '#B9A6DD', sepatu: '#8F7BB8', sol: '#F1E6DA', logam: '#CFA66B', rib: '#E8DCCD', tali: '#9E88C9', kaki: '#F6EEE4' }, bahan: { hias: 'rajut', luar: 'katun', dalam: 'rajut', bawah: 'katun', rib: 'rib', tali: 'halus', kaki: 'halus' } },
};
// Pilihan warna kepala: [id, nama, warna, warna alis]
export const WARNA_KEPALA = {
  rambut: [['gading', 'Gading', '#FBF3E6', '#C79C6E'], ['madu', 'Pirang', '#EBC791', '#B98549'], ['karamel', 'Karamel', '#CB9A74', '#8A5A3E'], ['cokelat', 'Cokelat', '#80503A', '#5E3826'], ['hitam', 'Hitam', '#463A42', '#46302E']],
  kerudung: [['mawar', 'Merah muda', '#F2B3BB', '#8A5A42'], ['ungu', 'Ungu', '#CDBBEE', '#8A5A42'], ['langit', 'Biru', '#AFCDF0', '#8A5A42'], ['daun', 'Hijau', '#B2D9BF', '#8A5A42'], ['krem', 'Krem', '#EFDFC6', '#8A5A42']],
};
export const KEPALA_AWAL = { raka: 'gading', naya: 'mawar', lila: 'karamel' };
export const warnaKepala = (nama, gaya) => { const p = WARNA_KEPALA[TOKOH[nama].kepala], id = gaya?.kepala?.[nama] || KEPALA_AWAL[nama]; return p.find((x) => x[0] === id) || p[0]; };
const LENTUR = { rambut: [-2, 4], kerudung: [-3, 10] };

export const BAHU = [9.5, -3.6, -0.4], ATAS = 15.6, BAWAH = 14.6, LEHER = [0, 4.5, -0.5];
export const TUBUH = TEMPAT, tubuh = { kini: TEMPAT.raka };
export const pakaiTokoh = (n) => { tubuh.kini = TEMPAT[n] || TEMPAT.raka; };

// ---------- Wajah: digambar ulang hanya bila ekspresi berubah ----------
export const KOTAK_MUKA = [-13, 4.5, 26, 23];   // x, y, lebar, tinggi pada kepala
const MATA = [6.3, 15.9, 3.60, 3.70];            // pusat dan jari-jari bola mata kanan penonton
export const MUKA = {
  // alis: [naik, miring(+ = mengerut)], mata: 0..1.3 bukaan, mulut: [lebar, buka, senyum(-1..1)], pipi
  biasa: { alis: [0, 0], mata: 1, mulut: [2.1, 0, 0.55], pipi: 0.55 }, senyum: { alis: [0.5, -0.1], mata: 1, mulut: [3.0, 1.25, 1.0], pipi: 0.95 },
  tanya: { alis: [-0.35, 0.62], mata: 0.95, mulut: [1.35, 0.6, 0], pipi: 0.45 }, yakin: { alis: [1.4, -0.25], mata: 1.12, mulut: [1.6, 0.75, 0.25], pipi: 0.5 },
  sedih: { alis: [0.35, -0.95], mata: 0.8, mulut: [1.9, 0, -0.9], pipi: 0.3 }, maaf: { alis: [0.5, -0.8], mata: 0.86, mulut: [1.5, 0, -0.35], pipi: 0.45 },
  marah: { alis: [-1.15, 1.3], mata: 0.86, mulut: [2.0, 0.6, -0.8], pipi: 0.7 }, kaget: { alis: [1.75, -0.2], mata: 1.2, mulut: [1.3, 1.55, 0], pipi: 0.45 },
  takut: { alis: [1.2, -0.9], mata: 1.14, mulut: [2.1, 0.7, -0.6], pipi: 0.2 }, tidur: { alis: [0.3, -0.3], mata: 0.0, mulut: [1.4, 0, 0.4], pipi: 0.7 },
  tutup: { alis: [0.2, -0.1], mata: 0.05, mulut: [2.1, 0, 0.7], pipi: 0.7 }, tegas: { alis: [-0.55, 0.6], mata: 0.96, mulut: [1.8, 0, -0.1], pipi: 0.4 },
  makan: { alis: [0.4, 0], mata: 1, mulut: [1.4, 1.4, 0.2], pipi: 0.8 }, kerut: { alis: [-0.6, 0.4], mata: 0.8, mulut: [1.5, 0, -0.3], pipi: 0.4 },
};
export const campurMuka = (a, b, t) => ({ alis: [lerp(a.alis[0], b.alis[0], t), lerp(a.alis[1], b.alis[1], t)], mata: lerp(a.mata, b.mata, t), mulut: a.mulut.map((v, i) => lerp(v, b.mulut[i], t)), pipi: lerp(a.pipi, b.pipi, t) });

// Iris: gelap di atas, terang di bawah, dengan guratan halus, cincin tepi, dan manik mata. Digambar sekali per tokoh.
const memoIris = new Map();
function iris(tk, S) {
  const k = tk.iris.join() + S; if (memoIris.has(k)) return memoIris.get(k); const kv = document.createElement('canvas'); kv.width = Math.ceil(7 * S); kv.height = Math.ceil(8.4 * S); const c = kv.getContext('2d'), X = (x) => (x + 3.5) * S, Y = (y) => (4.2 - y) * S, [w0, w1, w2] = tk.iris, ix = 3.02, iy = 3.78;
  const oval = (rx, ry, w, y = 0) => { c.fillStyle = w; c.beginPath(); c.ellipse(X(0), Y(y), rx * S, ry * S, 0, 0, 7); c.fill(); }, kabut = (y, r, ry, w, a) => { c.save(); c.translate(X(0), Y(y)); c.scale(1, ry / r); const g = c.createRadialGradient(0, 0, 0, 0, 0, r * S); g.addColorStop(0, `rgba(${w},${a})`); g.addColorStop(.55, `rgba(${w},${a * .42})`); g.addColorStop(1, `rgba(${w},0)`); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r * S, 0, 7); c.fill(); c.restore(); };
  const gr = c.createLinearGradient(0, Y(iy), 0, Y(-iy)); gr.addColorStop(0, w0); gr.addColorStop(.34, w0); gr.addColorStop(.66, w1); gr.addColorStop(1, w2); oval(ix, iy, w0); oval(ix * .925, iy * .935, gr, -.06);
  c.save(); c.beginPath(); c.ellipse(X(0), Y(0), ix * .92 * S, iy * .93 * S, 0, 0, 7); c.clip(); c.strokeStyle = w2; c.lineCap = 'round'; c.lineWidth = .085 * S; for (let i = 0; i < 26; i++) { const a = i / 26 * 6.2832 + .1, l = (.60 + .26 * (Math.sin(i * 7.3) * .5 + .5)) * 1.1; c.globalAlpha = .30 * (.35 + .65 * (.5 - Math.sin(a) * .5)); c.beginPath(); c.moveTo(X(Math.cos(a) * ix * .5), Y(Math.sin(a) * iy * .5)); c.lineTo(X(Math.cos(a) * ix * l), Y(Math.sin(a) * iy * l)); c.stroke(); } c.globalAlpha = 1;
  kabut(-iy * .70, ix * .92, iy * .42, hex(w2).map((v) => Math.round(255 * (v + (1 - v) * .35))).join(), .9); c.restore(); oval(ix * .47, iy * .50, '#150B0C', .10); kabut(.10, ix * .66, iy * .68, '18,8,10', .6); memoIris.set(k, kv); return kv;
}
export function lukisMuka(kv, m, kedip = 1, lirik = [0, 0], tk = TOKOH.raka, kulit = KULIT.kuning, alis = '#C79C6E') {
  const c = kv.getContext('2d'), S = kv.width / KOTAK_MUKA[2], X = (x) => (x - KOTAK_MUKA[0]) * S, Y = (y) => kv.height - (y - KOTAK_MUKA[1]) * S;
  // Alis selalu lebih gelap daripada kulit: naik dan mengerutnya bagian dari tata bahasa isyarat
  const cerah = (w) => w[0] * .3 + w[1] * .59 + w[2] * .11, bawah = hex(kulit).map((v, i) => v * [.54, .42, .36][i]); if (cerah(hex(alis)) > cerah(bawah)) alis = `rgb(${bawah.map((v) => Math.round(v * 255)).join()})`;
  const campur = (k) => `rgb(${hex(kulit).map((v, i) => Math.round(255 * v * k[i])).join()})`, teduh = campur([.80, .58, .52]), garis = '#40221C'; c.globalAlpha = 1; c.fillStyle = kulit; c.fillRect(0, 0, kv.width, kv.height); c.lineCap = 'round'; c.lineJoin = 'round';
  const kabut = (x, y, r, ry, w, a) => { c.save(); c.translate(X(x), Y(y)); c.scale(1, ry / r); const g = c.createRadialGradient(0, 0, 0, 0, 0, r * S); g.addColorStop(0, w); g.addColorStop(.55, w.replace(/[\d.]+\)$/, (q) => parseFloat(q) * .42 + ')')); g.addColorStop(1, w.replace(/[\d.]+\)$/, '0)')); c.globalAlpha = a; c.fillStyle = g; c.beginPath(); c.arc(0, 0, r * S, 0, 7); c.fill(); c.restore(); };
  const elips = (x, y, rx, ry, w, a = 1, pt = 0) => { c.globalAlpha = a; c.fillStyle = w; c.beginPath(); c.ellipse(X(x), Y(y), rx * S, ry * S, pt, 0, 7); c.fill(); c.globalAlpha = 1; };
  for (const s of [-1, 1]) kabut(8.7 * s, 10.9, 4.3, 2.9, 'rgba(255,112,108,.50)', m.pipi * .82);
  kabut(0, 11.9, 1.5, 1.1, 'rgba(255,120,104,.40)', .8); kabut(0, 10.95, 1.1, .5, 'rgba(150,66,48,.40)', .7);
  const buka = m.mata * kedip, [mx, my, rx, ry] = MATA;
  for (const s of [-1, 1]) {
    const x = mx * s, T = (u, v) => [X(x + u * s), Y(my + v)];          // u ke arah telinga
    if (buka > 0.2) {
      const t = ry * Math.min(1.10, buka), b = ry * (.70 + .30 * Math.min(1, buka)), bentuk = () => { c.beginPath(); c.moveTo(...T(-rx, -.55)); c.bezierCurveTo(...T(-rx * .98, t * 1.10), ...T(-rx * .02, t * 1.30), ...T(rx * .62, t * .86)); c.bezierCurveTo(...T(rx * .98, t * .58), ...T(rx * 1.08, -b * .10), ...T(rx * .92, -b * .46)); c.bezierCurveTo(...T(rx * .60, -b * 1.16), ...T(-rx * .72, -b * 1.22), ...T(-rx, -.55)); c.closePath(); };
      kabut(x, my, rx * 1.55, ry * 1.42, 'rgba(176,86,64,.34)', .8);
      c.save(); bentuk(); c.fillStyle = '#FFFCFA'; c.fill(); c.clip();
      const px = x - .28 * s + lirik[0], py = my - .34 + lirik[1]; c.drawImage(iris(tk, S), X(px) - 3.5 * S, Y(py) - 4.2 * S);
      const naung = c.createLinearGradient(0, Y(my + t * 1.12), 0, Y(my + t * .22)); naung.addColorStop(0, 'rgba(52,22,26,.70)'); naung.addColorStop(1, 'rgba(52,22,26,0)'); c.fillStyle = naung; c.fillRect(X(x) - rx * 1.3 * S, Y(my + t * 1.3), rx * 2.6 * S, t * 1.2 * S);
      elips(px - .95, py + 1.32, .82, .98, '#fff', .97, -.35); elips(px + 1.02, py - 1.28, .40, .46, '#fff', .82); elips(px - .35, py - 2.05, .22, .22, '#fff', .55); c.restore();
      // kelopak atas menebal ke arah telinga, garis bawah tipis, lipatan kelopak
      c.fillStyle = garis; c.beginPath(); c.moveTo(...T(-rx * 1.03, -.75)); c.bezierCurveTo(...T(-rx * 1.04, t * 1.16), ...T(-rx * .02, t * 1.42), ...T(rx * .68, t * .95)); c.bezierCurveTo(...T(rx * .90, t * .78), ...T(rx * 1.05, t * .44), ...T(rx * (tk.bulu ? 1.34 : 1.10), tk.bulu ? t * .40 : -b * .10)); c.bezierCurveTo(...T(rx * 1.04, t * .10), ...T(rx * .98, t * .50), ...T(rx * .58, t * .80)); c.bezierCurveTo(...T(-rx * .04, t * 1.17), ...T(-rx * .88, t * .96), ...T(-rx * 1.03, -.75)); c.closePath(); c.fill();
      if (tk.bulu) { for (const [u, v, a, d, w] of [[.74, .90, 1.24, 1.12, .24], [.92, .66, 1.44, .78, .22]]) { c.beginPath(); c.moveTo(...T(rx * (u - .10), t * v)); c.quadraticCurveTo(...T(rx * (u + a) / 2, t * (v + d) / 2 + .04), ...T(rx * a, t * d)); c.quadraticCurveTo(...T(rx * (u + a) / 2 + .05, t * (v + d) / 2 - w * 1.6), ...T(rx * (u + .04), t * (v - .14))); c.closePath(); c.fill(); } }
      c.strokeStyle = garis; c.globalAlpha = .55; c.lineWidth = .17 * S; c.beginPath(); c.moveTo(...T(rx * .94, -b * .40)); c.quadraticCurveTo(...T(rx * .70, -b * .98), ...T(rx * .10, -b * 1.05)); c.stroke(); c.strokeStyle = teduh; c.globalAlpha = .85; c.lineWidth = .18 * S; c.beginPath(); c.moveTo(...T(-rx * .62, t * 1.16)); c.quadraticCurveTo(...T(rx * .06, t * 1.50), ...T(rx * .80, t * 1.10)); c.stroke(); c.globalAlpha = 1;
    } else {
      kabut(x, my - .6, rx * 1.35, 1.9, 'rgba(176,86,64,.30)', .8); c.strokeStyle = garis; c.lineWidth = .44 * S; c.beginPath(); c.moveTo(...T(-rx * .92, -.35)); c.quadraticCurveTo(...T(0, -2.9), ...T(rx * 1.0, -.10)); c.stroke();
      if (tk.bulu) { c.lineWidth = .24 * S; for (const [u, v, a, d] of [[.62, -1.10, .88, -1.95], [.92, -.48, 1.30, -1.05]]) { c.beginPath(); c.moveTo(...T(rx * u, v)); c.lineTo(...T(rx * a, d)); c.stroke(); } }
    }
    // alis: sapuan yang meruncing
    const [naik, miring] = m.alis, ay = 21.6 + naik, P = [[3.0, ay - .15 - miring * .95], [6.2, ay + .95 - Math.abs(miring) * .3], [9.6, ay - .65 + miring * .6]], tb = tk.bulu ? .36 : .52; c.fillStyle = alis; c.beginPath(); c.moveTo(X(s * P[0][0]), Y(P[0][1] + tb * .8)); c.quadraticCurveTo(X(s * P[1][0]), Y(P[1][1] + tb), X(s * P[2][0]), Y(P[2][1])); c.quadraticCurveTo(X(s * P[1][0]), Y(P[1][1] - tb), X(s * P[0][0]), Y(P[0][1] - tb * .8)); c.quadraticCurveTo(X(s * (P[0][0] - .35)), Y(P[0][1]), X(s * P[0][0]), Y(P[0][1] + tb * .8)); c.fill();
  }
  // mulut
  const [w, b, s] = m.mulut, mu = 8.75;
  if (b < 0.25) { c.strokeStyle = '#A9503F'; c.lineWidth = .30 * S; c.beginPath(); c.moveTo(X(-w * .82), Y(mu + s * .42)); c.quadraticCurveTo(X(0), Y(mu - s * .74), X(w * .82), Y(mu + s * .42)); c.stroke(); kabut(0, mu - .95, 1.35, .5, 'rgba(214,92,80,.42)', .75); }
  else {
    const y0 = mu + s * .55, dalam = b * 1.6 + (s > 0 ? s * .45 : 0), l = w * .92, M = new Path2D(); M.moveTo(X(-l), Y(y0)); M.quadraticCurveTo(X(0), Y(y0 - s * .55 + (s <= 0 ? b * .7 : 0)), X(l), Y(y0)); M.bezierCurveTo(X(l * .96), Y(y0 - dalam * 1.32), X(-l * .96), Y(y0 - dalam * 1.32), X(-l), Y(y0)); M.closePath();
    c.fillStyle = '#8C3238'; c.fill(M); c.save(); c.clip(M); c.fillStyle = '#F7969A'; c.beginPath(); c.ellipse(X(0), Y(y0 - dalam * 1.04), l * .62 * S, b * .66 * S, 0, 0, 7); c.fill();
    if (s > .5) { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(X(-l), Y(y0 + 1)); c.lineTo(X(l), Y(y0 + 1)); c.lineTo(X(l), Y(y0)); c.quadraticCurveTo(X(0), Y(y0 - s * .55 - .72), X(-l), Y(y0)); c.closePath(); c.fill(); } c.restore(); c.strokeStyle = '#9A4338'; c.lineWidth = .22 * S; c.stroke(M); kabut(0, y0 - dalam * 1.22, 1.5, .5, 'rgba(214,92,80,.35)', .7);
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
  return { tokoh: nama, ...w, ujung: new Float32Array(UJUNG.flat()), kepala: qMat3(qk), poros: LEHER, geserKepala: [0, napas * .16, 0], geserBadan: [0, napas * .10, 0], lentur: LENTUR[tk.kepala], ayun: tk.panjang ? [napas * 1.5, napas * .7] : [0, 0], kotak: KOTAK_MUKA, bola: [MATA[0], MATA[1], MATA[2] * .98, MATA[3] * Math.max(.02, (pose.buka ?? 1))], lengan, tangan };
}
