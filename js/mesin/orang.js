// Tokoh figur vinil: warna, wajah, lengan, dan tulang tangan. Bentuknya sendiri ada di assets/tokoh/*.bin.
// Koordinat (cm): x ke kanan penonton, y ke atas, z ke arah penonton. Tangan kanan tokoh ada di x negatif.
import { add, sub, mul, mad, dot, cross, norm, len, lerp, rot, slerp, qAxes, qAxis, qMul, qMat3, RAD } from './mat.js';
import { linier } from './gambar.js';
import { rangka, JARI, JEMPOL, SKALA } from './tangan.js';
import { TEMPAT } from '../data/tempat.js';

export const JEMARI = { jempol: '#FF5A5F', telunjuk: '#FFB400', tengah: '#18B56B', manis: '#2F7BFF', kelingking: '#8B5CF6' };
export const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const terang = (c, k) => c.map((v) => v + (1 - v) * k);

export const KULIT = { langsat: '#FBDCC0', kuning: '#F6C79E', sawo: '#D99E6E', gelap: '#9F6544' };
// warna: kulit diisi dari pilihan pengguna, lalu rambut atau kerudung, hiasan, jaket, kaus, celana, bot, sol, kancing
export const TOKOH = {
  raka: { nama: 'Raka', kepala: 'rambut', ket: 'Laki-laki', bulu: false, warna: ['#FBF3E6', '#F5E7CC', '#9A8C58', '#EBDCBD', '#F6ECD8', '#DDC097', '#C48B4C'] },
  naya: { nama: 'Naya', kepala: 'kerudung', ket: 'Perempuan, berhijab', bulu: true, warna: ['#E08D9C', '#F8EDE1', '#CC8590', '#EBDACE', '#FAF1E8', '#DEB7A3', '#D08A80'] },
  lila: { nama: 'Lila', kepala: 'rambut', ket: 'Perempuan', bulu: true, warna: ['#A98BD6', '#DCCFEE', '#FFF1DE', '#F1E7DC', '#FBF5EE', '#D9C4DA', '#A98BD6'] },
};
// Pilihan warna kepala: [id, nama, warna, warna alis]
export const WARNA_KEPALA = {
  rambut: [['gading', 'Gading', '#FBF3E6', '#C79C6E'], ['madu', 'Pirang', '#EBC791', '#B98549'], ['karamel', 'Karamel', '#C98F66', '#8E5B3C'], ['cokelat', 'Cokelat', '#80503A', '#5E3826'], ['hitam', 'Hitam', '#463A42', '#46302E']],
  kerudung: [['mawar', 'Merah muda', '#F2B3BB', '#8A5A42'], ['ungu', 'Ungu', '#CDBBEE', '#8A5A42'], ['langit', 'Biru', '#AFCDF0', '#8A5A42'], ['daun', 'Hijau', '#B2D9BF', '#8A5A42'], ['krem', 'Krem', '#EFDFC6', '#8A5A42']],
};
export const KEPALA_AWAL = { raka: 'gading', naya: 'mawar', lila: 'karamel' };
export const warnaKepala = (nama, gaya) => { const p = WARNA_KEPALA[TOKOH[nama].kepala], id = gaya?.kepala?.[nama] || KEPALA_AWAL[nama]; return p.find((x) => x[0] === id) || p[0]; };
//            kulit       kepala      hiasan      jaket       kaus        celana      bot         sol         kancing     (kilap, kekasaran)
const BAHAN = [.85, .30, .95, .26, .80, .34, .52, .52, .40, .62, .42, .58, 1.15, .16, .70, .34, 1.30, .12];
const LENTUR = { rambut: [-2, 4], kerudung: [-3, 10] };

export const BAHU = [9.5, -3.6, -0.4], ATAS = 15.6, BAWAH = 14.6, LEHER = [0, 4.5, -0.5];
export const TUBUH = TEMPAT, tubuh = { kini: TEMPAT.raka };
export const pakaiTokoh = (n) => { tubuh.kini = TEMPAT[n] || TEMPAT.raka; };

// ---------- Wajah: digambar ulang hanya bila ekspresi berubah ----------
export const KOTAK_MUKA = [-13, 4.5, 26, 23];   // x, y, lebar, tinggi pada kepala
const MATA = [6.45, 17.1, 3.25, 3.35];           // pusat dan jari-jari bola mata kanan penonton
export const MUKA = {
  // alis: [naik, miring(+ = mengerut)], mata: 0..1.3 bukaan, mulut: [lebar, buka, senyum(-1..1)], pipi
  biasa: { alis: [0, 0], mata: 1, mulut: [2.1, 0, 0.55], pipi: 0.55 }, senyum: { alis: [0.5, -0.1], mata: 1, mulut: [3.0, 1.25, 1.0], pipi: 0.95 },
  tanya: { alis: [-0.35, 0.62], mata: 0.95, mulut: [1.35, 0.6, 0], pipi: 0.45 }, yakin: { alis: [1.4, -0.25], mata: 1.12, mulut: [1.6, 0.75, 0.25], pipi: 0.5 },
  sedih: { alis: [0.35, -0.95], mata: 0.8, mulut: [1.9, 0, -0.9], pipi: 0.3 }, maaf: { alis: [0.5, -0.8], mata: 0.86, mulut: [1.5, 0, -0.35], pipi: 0.45 },
  marah: { alis: [-1.15, 1.3], mata: 0.86, mulut: [2.0, 0.6, -0.8], pipi: 0.7 }, kaget: { alis: [1.75, -0.2], mata: 1.2, mulut: [1.3, 2.0, 0], pipi: 0.45 },
  takut: { alis: [1.2, -0.9], mata: 1.14, mulut: [2.1, 0.7, -0.6], pipi: 0.2 }, tidur: { alis: [0.3, -0.3], mata: 0.0, mulut: [1.4, 0, 0.4], pipi: 0.7 },
  tutup: { alis: [0.2, -0.1], mata: 0.05, mulut: [2.1, 0, 0.7], pipi: 0.7 }, tegas: { alis: [-0.55, 0.6], mata: 0.96, mulut: [1.8, 0, -0.1], pipi: 0.4 },
  makan: { alis: [0.4, 0], mata: 1, mulut: [1.4, 1.4, 0.2], pipi: 0.8 }, kerut: { alis: [-0.6, 0.4], mata: 0.8, mulut: [1.5, 0, -0.3], pipi: 0.4 },
};
export const campurMuka = (a, b, t) => ({ alis: [lerp(a.alis[0], b.alis[0], t), lerp(a.alis[1], b.alis[1], t)], mata: lerp(a.mata, b.mata, t), mulut: a.mulut.map((v, i) => lerp(v, b.mulut[i], t)), pipi: lerp(a.pipi, b.pipi, t) });

export function lukisMuka(kv, m, kedip = 1, lirik = [0, 0], tk = TOKOH.raka, kulit = KULIT.kuning, alis = '#C79C6E') {
  const c = kv.getContext('2d'), S = kv.width / KOTAK_MUKA[2], X = (x) => (x - KOTAK_MUKA[0]) * S, Y = (y) => kv.height - (y - KOTAK_MUKA[1]) * S;
  // Alis selalu lebih gelap daripada kulit: naik dan mengerutnya bagian dari tata bahasa isyarat
  const cerah = (w) => w[0] * .3 + w[1] * .59 + w[2] * .11, bawah = hex(kulit).map((v, i) => v * [.54, .42, .34][i]); if (cerah(hex(alis)) > cerah(bawah)) alis = `rgb(${bawah.map((v) => Math.round(v * 255)).join()})`;
  const teduh = `rgb(${hex(kulit).map((v, i) => Math.round(255 * v * [.74, .54, .46][i])).join()})`, gelap = '#2A140E'; c.fillStyle = kulit; c.fillRect(0, 0, kv.width, kv.height); c.lineCap = 'round'; c.lineJoin = 'round';
  const kabut = (x, y, r, ry, w, a) => { c.save(); c.translate(X(x), Y(y)); c.scale(1, ry / r); const g = c.createRadialGradient(0, 0, 0, 0, 0, r * S); g.addColorStop(0, w); g.addColorStop(1, w.replace(/[\d.]+\)$/, '0)')); c.globalAlpha = a; c.fillStyle = g; c.beginPath(); c.arc(0, 0, r * S, 0, 7); c.fill(); c.restore(); };
  for (const s of [-1, 1]) kabut(9.1 * s, 11.7, 3.5, 2.5, 'rgba(255,120,104,.58)', m.pipi);
  const buka = m.mata * kedip, [mx, my, rx, ry] = MATA;
  for (const s of [-1, 1]) {
    const x = mx * s, T = (u, v) => [X(x + u * s), Y(my + v)];          // u ke arah telinga
    if (buka > 0.2) {
      const t = ry * Math.min(1.12, buka), b = ry * (.72 + .28 * Math.min(1, buka)), bentuk = () => { c.beginPath(); c.moveTo(...T(-rx, -.25)); c.bezierCurveTo(...T(-rx * .92, t * 1.18), ...T(rx * .62, t * 1.34), ...T(rx * 1.02, .15)); c.bezierCurveTo(...T(rx * .98, -b * 1.12), ...T(-rx * .78, -b * 1.36), ...T(-rx, -.25)); c.closePath(); };
      kabut(x, my, rx * 1.5, ry * 1.45, 'rgba(150,72,44,.42)', .75);
      c.save(); bentuk(); c.fillStyle = '#FFFBF6'; c.fill(); c.clip();
      const px = x - .32 * s + lirik[0], py = my - .02 + lirik[1], g = c.createLinearGradient(0, Y(py + 2.9), 0, Y(py - 2.9)); g.addColorStop(0, '#1A0C08'); g.addColorStop(.42, '#36180E'); g.addColorStop(.78, '#7A3A1C'); g.addColorStop(1, '#B4632E');
      c.fillStyle = '#1C0D08'; c.beginPath(); c.ellipse(X(px), Y(py), 2.62 * S, 2.86 * S, 0, 0, 7); c.fill(); c.fillStyle = g; c.beginPath(); c.ellipse(X(px), Y(py), 2.42 * S, 2.66 * S, 0, 0, 7); c.fill();
      c.fillStyle = '#100705'; c.beginPath(); c.ellipse(X(px), Y(py + .18), 1.28 * S, 1.46 * S, 0, 0, 7); c.fill(); kabut(px, py - 1.55, 1.5, .85, 'rgba(255,168,92,.75)', .8);
      const naung = c.createLinearGradient(0, Y(my + t * 1.05), 0, Y(my + t * .30)); naung.addColorStop(0, 'rgba(70,28,16,.62)'); naung.addColorStop(1, 'rgba(70,28,16,0)'); c.fillStyle = naung; c.fillRect(X(x) - rx * 1.2 * S, Y(my + t * 1.2), rx * 2.4 * S, t * S);
      c.fillStyle = '#fff'; c.beginPath(); c.ellipse(X(px - .82), Y(py + 1.02), .66 * S, .74 * S, -.35, 0, 7); c.fill(); c.globalAlpha = .85; c.beginPath(); c.arc(X(px + .92), Y(py - 1.05), .28 * S, 0, 7); c.fill(); c.globalAlpha = 1; c.restore();
      // kelopak atas menebal ke arah telinga, garis bawah tipis, lipatan kelopak
      c.fillStyle = gelap; c.beginPath(); c.moveTo(...T(-rx * 1.0, -.3)); c.bezierCurveTo(...T(-rx * .95, t * 1.22), ...T(rx * .66, t * 1.44), ...T(rx * (tk.bulu ? 1.26 : 1.12), tk.bulu ? .55 : .15)); c.bezierCurveTo(...T(rx * .70, t * 1.20), ...T(-rx * .84, t * 1.02), ...T(-rx * 1.0, -.3)); c.closePath(); c.fill();
      if (tk.bulu) { c.strokeStyle = gelap; for (const [u, v, a, d, w] of [[.80, .66, 1.36, 1.14, .30], [1.0, .36, 1.62, .66, .28]]) { c.lineWidth = w * S; c.beginPath(); c.moveTo(...T(rx * u, t * v)); c.quadraticCurveTo(...T(rx * (u + a) / 2, t * (v + d) / 2 - .08), ...T(rx * a, t * d)); c.stroke(); } }
      c.strokeStyle = teduh; c.globalAlpha = .75; c.lineWidth = .20 * S; c.beginPath(); c.moveTo(...T(-rx * .55, -b * 1.02)); c.quadraticCurveTo(...T(rx * .2, -b * 1.22), ...T(rx * .92, -b * .45)); c.stroke(); c.globalAlpha = .55; c.beginPath(); c.moveTo(...T(-rx * .72, t * .98)); c.quadraticCurveTo(...T(rx * .08, t * 1.46), ...T(rx * .98, t * .74)); c.stroke(); c.globalAlpha = 1;
    } else {
      c.strokeStyle = gelap; c.lineWidth = .50 * S; c.beginPath(); c.moveTo(...T(-rx * .92, -.2)); c.quadraticCurveTo(...T(0, -2.5), ...T(rx * .98, -.05)); c.stroke();
      if (tk.bulu) { c.lineWidth = .28 * S; for (const [u, v, a, d] of [[.62, -.92, .86, -1.75], [.92, -.35, 1.28, -.9]]) { c.beginPath(); c.moveTo(...T(rx * u, v)); c.lineTo(...T(rx * a, d)); c.stroke(); } }
    }
    // alis: sapuan yang meruncing
    const [naik, miring] = m.alis, ay = 22 + naik, P = [[2.9, ay - .15 - miring * .95], [6.2, ay + 1.05 - Math.abs(miring) * .3], [9.7, ay - .55 + miring * .6]], tb = tk.bulu ? .40 : .58; c.fillStyle = alis; c.beginPath(); c.moveTo(X(s * P[0][0]), Y(P[0][1] + tb * .8)); c.quadraticCurveTo(X(s * P[1][0]), Y(P[1][1] + tb), X(s * P[2][0]), Y(P[2][1])); c.quadraticCurveTo(X(s * P[1][0]), Y(P[1][1] - tb), X(s * P[0][0]), Y(P[0][1] - tb * .8)); c.quadraticCurveTo(X(s * (P[0][0] - .35)), Y(P[0][1]), X(s * P[0][0]), Y(P[0][1] + tb * .8)); c.fill();
  }
  // mulut
  const [w, b, s] = m.mulut, mu = 9.25;
  if (b < 0.25) { c.strokeStyle = '#9C4A35'; c.lineWidth = .34 * S; c.beginPath(); c.moveTo(X(-w), Y(mu + s * .55)); c.quadraticCurveTo(X(0), Y(mu - s * .95), X(w), Y(mu + s * .55)); c.stroke(); kabut(0, mu - 1.15, 1.5, .5, 'rgba(160,72,50,.35)', .6); }
  else {
    const y0 = mu + s * .55, dalam = b * 1.7 + (s > 0 ? s * .5 : 0), M = new Path2D(); M.moveTo(X(-w), Y(y0)); M.quadraticCurveTo(X(0), Y(y0 - s * .55 + (s <= 0 ? b * .7 : 0)), X(w), Y(y0)); M.bezierCurveTo(X(w * .96), Y(y0 - dalam * 1.32), X(-w * .96), Y(y0 - dalam * 1.32), X(-w), Y(y0)); M.closePath();
    c.fillStyle = '#7E2A2E'; c.fill(M); c.save(); c.clip(M); c.fillStyle = '#F58B8B'; c.beginPath(); c.ellipse(X(0), Y(y0 - dalam * 1.04), w * .62 * S, b * .66 * S, 0, 0, 7); c.fill();
    if (s > .5) { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(X(-w), Y(y0 + 1)); c.lineTo(X(w), Y(y0 + 1)); c.lineTo(X(w), Y(y0)); c.quadraticCurveTo(X(0), Y(y0 - s * .55 - .85), X(-w), Y(y0)); c.closePath(); c.fill(); } c.restore(); c.strokeStyle = '#8A3B2E'; c.lineWidth = .26 * S; c.stroke(M);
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
  const tk = TOKOH[gaya.tokoh] || TOKOH.raka, kulit = hex(KULIT[gaya.kulit] || KULIT.kuning), rb = hex(wk), hias = tk.kepala === 'kerudung' ? rb.map((v, i) => v * [.93, .80, .85][i]) : hex(tk.warna[0]), W = [kulit, rb, hias, ...tk.warna.slice(1).map(hex)].map(linier);
  const w = { warna: new Float32Array(W.flat()), kulit: W[0], dalam: linier(kulit.map((v, i) => lerp(v, [1, .80, .69][i], .13 + .24 * (1 - (kulit[0] * .3 + kulit[1] * .59 + kulit[2] * .11))))), baju: W[3], redup: linier(terang(kulit, .18)) }; memoWarna.set(k, w); return w;
}
const kaca = { bahan: new Float32Array(BAHAN), kain: BAHAN.slice(6, 8) };

// pose = { R: {b, q, p}, L: {b, q, p}, kepala: [angguk, toleh, miring], sorot }
export function susun(pose, gaya) {
  const nama = TOKOH[gaya.tokoh] ? gaya.tokoh : 'raka', w = warnai({ ...gaya, tokoh: nama }), napas = pose.napas || 0, [an, to, mi] = pose.kepala || [0, 0, 0];
  const qk = qMul(qMul(qAxis([0, 1, 0], to), qAxis([1, 0, 0], an)), qAxis([0, 0, 1], mi)), lengan = [], tangan = [], sk = pose.skala || SKALA;
  for (const [sisi, s] of [['R', -1], ['L', 1]]) {
    const h = pose[sisi], S = [BAHU[0] * s, BAHU[1] + napas * .14, BAHU[2]], f = rot(h.q, [0, 1, 0]), { E, W } = siku(S, h.p, f, s, h.siku, pose.pendek), d1 = norm(sub(E, S)), d2 = norm(sub(W, E)); let b = cross(d1, d2); const l = len(b); b = l > .02 ? mul(b, 1 / l) : norm(cross(d1, [0, 0, 1]));
    lengan.push({ A: S, E, B: mad(W, d2, -1.1), bidang: b, tekuk: Math.min(1, l * 1.1 + (dot(d1, d2) < 0 ? .3 : 0)) });
    const a = rot(balik(h.q), d2), R = rangka(h.b), so = pose.sorot && pose.sorot[sisi];
    tangan.push({ tulang: tulangTangan(R, [a[0] * -s, a[1], a[2]]), R: qMat3(h.q), T: W, S: [-s * sk, sk, sk], ujung: so ? new Float32Array(UJUNG.flatMap((u, i) => (so.includes(i) ? u : w.redup))) : null });
  }
  const tk = TOKOH[nama];
  return { tokoh: nama, ...w, ...kaca, ujung: new Float32Array(UJUNG.flat()), kepala: qMat3(qk), poros: LEHER, geserKepala: [0, napas * .16, 0], geserBadan: [0, napas * .10, 0], lentur: LENTUR[tk.kepala], kotak: KOTAK_MUKA, bola: [MATA[0], MATA[1], MATA[2] * .98, MATA[3] * Math.max(.02, (pose.buka ?? 1))], lengan, tangan };
}
