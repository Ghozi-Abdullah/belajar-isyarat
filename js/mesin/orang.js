// Tokoh kartun: badan, kepala, rambut atau kerudung, lengan, dan tangan.
// Koordinat (cm): x ke kanan penonton, y ke atas, z ke arah penonton. Tangan kanan tokoh ada di x negatif.
import { add, sub, mul, mad, dot, cross, norm, len, lerp, mix, clamp, rot, qAxis, qMul, qMat3 } from './mat.js';
import { sdRuas, sdElips, gabung, potong, jaring } from './gambar.js';
import { rangka, TELAPAK, SKALA } from './tangan.js';

export const JEMARI = { jempol: '#FF5A5F', telunjuk: '#FFB400', tengah: '#18B56B', manis: '#2F7BFF', kelingking: '#8B5CF6' };
export const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const gelap = (c, k) => c.map((v) => v * k);
const terang = (c, k) => c.map((v) => v + (1 - v) * k);

export const KULIT = { langsat: '#F6C9A0', kuning: '#EDB384', sawo: '#D9935F', gelap: '#A9673F' };
export const TOKOH = {
  raka: { nama: 'Raka', rambut: 'rambut', warnaRambut: '#2C1B30', baju: '#4A3FD1' },
  naya: { nama: 'Naya', rambut: 'kerudung', warnaRambut: '#FF6F91', baju: '#4A3FD1' },
};

export const BAHU = [16, -2.2, -0.5], ATAS = 24.5, BAWAH = 24, LEHER = [0, 6, 0];

const kepala = gabung(2.2,
  sdElips([0, 21.4, 0.2], [12.2, 12.4, 11.4]),
  sdElips([0, 16.4, 1.4], [10.9, 8.8, 10.1]),
);
const kepalaPenuh = gabung(0.9, kepala, sdElips([12.4, 18.6, -0.6], [1.5, 2.9, 2.1]), sdElips([-12.4, 18.6, -0.6], [1.5, 2.9, 2.1]));
const badan = gabung(6,
  sdElips([0, -10, 0], [14.2, 11, 7.6]),
  sdElips([0, -30, 0.4], [12.6, 21, 8]),
  sdRuas([-12.6, -3.2, -0.4], 4.7, [12.6, -3.2, -0.4], 4.7),
);
const celana = gabung(5, sdElips([0, -58, 0.2], [12.4, 16, 8.4]), sdRuas([-6, -70, 0], 7.4, [-7, -110, 0], 6), sdRuas([6, -70, 0], 7.4, [7, -110, 0], 6));
const lubangRambut = gabung(2, sdElips([0, 16.2, 15], [11.0, 11.4, 14.4]), sdElips([0, 5, 9], [13.4, 9, 13]));
const helai = [
  [[-8.2, 30.0, 0.2], 3.9, [-11.4, 23.4, 4.6], 1.6], [[-5.4, 32.2, 3.2], 4.3, [-9.6, 25.6, 8.2], 1.8],
  [[-0.4, 33.4, 4.4], 4.8, [-5.4, 27.0, 10.8], 1.9], [[5.2, 32.6, 4.0], 4.7, [0.8, 28.0, 11.6], 1.8], [[9.0, 30.2, 1.6], 4.0, [7.6, 27.4, 9.6], 1.7], [[10.2, 27.8, -0.6], 3.2, [11.6, 23.0, 4.4], 1.5],
];
const rambut = gabung(1.8,
  potong(0.8, sdElips([0, 22.5, -1.4], [13.1, 13.2, 12.6]), lubangRambut),
  gabung(0.55, ...helai.map((h) => sdRuas(...h))), sdRuas([2.0, 34.8, 1.4], 3.0, [8.2, 37.4, 3.4], 1.0), sdRuas([-1.6, 35.0, 0.4], 2.8, [3.4, 38.6, 0.8], 0.9),
);
const lubangMuka = sdElips([0, 18.6, 15.5], [9.7, 11.4, 13.5]);
const kerudung = potong(1.4, gabung(5,
  sdElips([0, 21.8, -0.9], [13.8, 14.2, 13.2]),
  sdRuas([0, 11, 0], 10.4, [0, 0, 0.4], 11.2),
  sdElips([0, -4.5, 0.6], [17.4, 9.5, 9.6]),
  sdElips([1.2, -9, 4.6], [9, 6.5, 6]),
), lubangMuka);
const telapak = gabung(1.6, ...TELAPAK.map((r) => sdRuas(...r)));

// Titik terdekat di permukaan f dari arah luar
function tempel(f, dari, arah) {
  let p = dari.slice();
  for (let i = 0; i < 90; i++) { const d = f(...p); if (d < 0.02) break; p = mad(p, arah, d * 0.8); }
  return p;
}
const depan = (f, x, y) => tempel(f, [x, y, 40], [0, 0, -1]);
const samping = (f, y, z) => tempel(f, [-40, y, z], [1, 0, 0]);

// Tempat di tubuh, untuk tangan kanan. Tangan kiri memakai cerminnya. Tiap tokoh punya permukaan sendiri (kain kerudung lebih tebal).
const hitungTempat = (kpl, wajah, bdn) => ({
  dahi: depan(wajah, 0, 26.6), dahiKanan: depan(wajah, -6.6, 26.2), pelipis: tempel(kpl, [-34, 25.6, 18], norm([0.86, -0.02, -0.42])),
  telinga: samping(kpl, 18.6, 0.2), pipi: depan(wajah, -6.8, 15.4), hidung: [0, 17.4, 12.9], mata: depan(wajah, -4.8, 21.4),
  mulut: depan(wajah, 0, 13.2), dagu: depan(wajah, 0, 9.6), leher: depan(gabung(0.5, bdn, sdRuas([0, 0, 0], 4.7, [0, 9, 0], 4.5)), 0, 3.4), ubun: [0, 34, 2],
  bahu: depan(bdn, -13, -1.6), bahuLain: depan(bdn, 13, -1.6), dada: depan(bdn, 0, -9), dadaKanan: depan(bdn, -7.2, -7), dadaKiri: depan(bdn, 7.2, -7),
  perut: depan(bdn, 0, -24), pinggang: [-15, -30, 6],
  netral: [-12.5, -5, 21], tengah: [0, -7, 23], samping: [-21, -4, 16],
});
export const TUBUH = { rambut: hitungTempat(kepalaPenuh, kepala, badan), kerudung: hitungTempat(gabung(0.5, kepala, kerudung), kepala, gabung(0.5, badan, kerudung)) };
export const tubuh = { kini: TUBUH.rambut };
export const pakaiTokoh = (n) => { tubuh.kini = TUBUH[(TOKOH[n] || TOKOH.raka).rambut]; };

const RESEP = {
  kepala: () => jaring(kepalaPenuh, [-16, 4, -13], [16, 36, 14], 1.0),
  kepalaPolos: () => jaring(kepala, [-15, 4, -13], [15, 36, 14], 1.0),
  badan: () => jaring(badan, [-20, -54, -11], [20, 5, 11], 1.4),
  celana: () => jaring(celana, [-20, -100, -11], [20, -40, 11], 2),
  rambut: () => jaring(rambut, [-17, 6, -17], [17, 42, 16], 0.7),
  kerudung: () => jaring(kerudung, [-20, -18, -16], [20, 38, 16], 1.05),
  telapak: () => jaring(telapak, [-5, -3, -3.2], [5.2, 11.4, 3.2], 0.5),
  bola: () => jaring(sdElips([0, 0, 0], [1, 1, 1]), [-1.3, -1.3, -1.3], [1.3, 1.3, 1.3], 0.2),
};
export const buatJaring = (n) => RESEP[n]();
export const DAFTAR_JARING = Object.keys(RESEP);
export function pasang(g) { for (const n of DAFTAR_JARING) g.tambahJaring(n, buatJaring(n)); }

// ---------- Wajah: digambar ulang hanya bila ekspresi berubah ----------
export const KOTAK_MUKA = [-13, 5, 26, 32];   // x, y, lebar, tinggi pada kepala
export const MUKA = {
  // alis: [naik, miring(+ = mengerut)], mata: 0..1.3 bukaan, mulut: [lebar, buka, senyum(-1..1)], pipi
  biasa: { alis: [0, 0], mata: 1, mulut: [3.0, 0.0, 0.55], pipi: 0.35 },
  senyum: { alis: [0.6, -0.1], mata: 1, mulut: [4.6, 1.5, 1.0], pipi: 0.8 },
  tanya: { alis: [-0.35, 0.62], mata: 0.95, mulut: [2.0, 0.7, 0], pipi: 0.3 },     // apa, siapa, di mana
  yakin: { alis: [1.7, -0.25], mata: 1.16, mulut: [2.4, 0.9, 0.25], pipi: 0.35 },      // tanya ya atau tidak
  sedih: { alis: [0.4, -0.95], mata: 0.8, mulut: [2.8, 0, -0.9], pipi: 0.15 },
  maaf: { alis: [0.6, -0.8], mata: 0.86, mulut: [2.2, 0, -0.35], pipi: 0.3 },
  marah: { alis: [-1.4, 1.4], mata: 0.86, mulut: [3.0, 0.7, -0.8], pipi: 0.5 },
  kaget: { alis: [2.2, -0.2], mata: 1.28, mulut: [1.7, 2.5, 0], pipi: 0.3 },
  takut: { alis: [1.4, -0.9], mata: 1.2, mulut: [3.0, 0.8, -0.6], pipi: 0.1 },
  tidur: { alis: [0.3, -0.3], mata: 0.0, mulut: [2.0, 0, 0.4], pipi: 0.5 },
  tutup: { alis: [0.2, -0.1], mata: 0.05, mulut: [3.0, 0, 0.7], pipi: 0.5 },
  tegas: { alis: [-0.6, 0.6], mata: 0.96, mulut: [2.6, 0, -0.1], pipi: 0.25 },
  makan: { alis: [0.4, 0], mata: 1, mulut: [1.9, 1.7, 0.2], pipi: 0.6 },
  kerut: { alis: [-0.7, 0.4], mata: 0.8, mulut: [2.2, 0, -0.3], pipi: 0.25 },
};
export const campurMuka = (a, b, t) => ({
  alis: [lerp(a.alis[0], b.alis[0], t), lerp(a.alis[1], b.alis[1], t)], mata: lerp(a.mata, b.mata, t),
  mulut: a.mulut.map((v, i) => lerp(v, b.mulut[i], t)), pipi: lerp(a.pipi, b.pipi, t),
});

export function lukisMuka(kv, m, kedip = 1, lirik = [0, 0]) {
  const c = kv.getContext('2d'), W = kv.width, S = W / KOTAK_MUKA[2];
  const X = (x) => (x - KOTAK_MUKA[0]) * S, Y = (y) => kv.height - (y - KOTAK_MUKA[1]) * S;
  c.clearRect(0, 0, W, kv.height); c.lineCap = 'round'; c.lineJoin = 'round';
  const tinta = '#2A1B3D';
  // pipi merona
  [-7.1, 7.1].forEach((x) => { const g = c.createRadialGradient(X(x), Y(14.6), 0, X(x), Y(14.6), 2.7 * S); g.addColorStop(0, `rgba(255,96,96,${0.42 * m.pipi})`); g.addColorStop(1, 'rgba(255,96,96,0)'); c.fillStyle = g; c.beginPath(); c.arc(X(x), Y(14.6), 2.8 * S, 0, 7); c.fill(); });
  const buka = m.mata * kedip;
  [-1, 1].forEach((s) => {
    const x = 4.75 * s, y = 20.4;
    if (buka > 0.22) {
      c.fillStyle = '#fff'; c.beginPath(); c.ellipse(X(x), Y(y), 2.35 * S, 2.75 * buka * S, 0, 0, 7); c.fill();
      c.save(); c.clip();
      const px = x + lirik[0] - 0.25 * s, py = y + lirik[1] - 0.1;
      c.fillStyle = '#3B2414'; c.beginPath(); c.ellipse(X(px), Y(py), 1.62 * S, 1.95 * S, 0, 0, 7); c.fill();
      c.fillStyle = '#1B0F0A'; c.beginPath(); c.ellipse(X(px), Y(py), 0.98 * S, 1.2 * S, 0, 0, 7); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(X(px - 0.55), Y(py + 0.75), 0.56 * S, 0, 7); c.fill();
      c.beginPath(); c.arc(X(px + 0.6), Y(py - 0.75), 0.26 * S, 0, 7); c.fill();
      c.restore();
      c.strokeStyle = tinta; c.lineWidth = 0.62 * S; c.beginPath(); c.ellipse(X(x), Y(y), 2.4 * S, 2.8 * buka * S, 0, Math.PI * 1.08, Math.PI * 1.92); c.stroke();
    } else {
      c.strokeStyle = tinta; c.lineWidth = 0.62 * S; c.beginPath(); c.arc(X(x), Y(y + 1.2), 2.5 * S, Math.PI * 0.18, Math.PI * 0.82); c.stroke();
    }
    // alis
    const [naik, miring] = m.alis; const ay = 24.9 + naik;
    c.strokeStyle = tinta; c.lineWidth = 0.92 * S; c.beginPath();
    c.moveTo(X(s * 2.5), Y(ay - miring * 0.95)); c.quadraticCurveTo(X(s * 4.9), Y(ay + 1.0 - Math.abs(miring) * 0.25), X(s * 7.3), Y(ay - 0.35 + miring * 0.6)); c.stroke();
  });
  // mulut
  const [w, b, s] = m.mulut; const my = 12.9;
  if (b < 0.3) {
    c.strokeStyle = tinta; c.lineWidth = 0.62 * S; c.beginPath(); c.moveTo(X(-w), Y(my + s * 0.7)); c.quadraticCurveTo(X(0), Y(my - s * 1.35), X(w), Y(my + s * 0.7)); c.stroke();
  } else {
    const y0 = my + s * 0.75, dalam = b * 1.75 + (s > 0 ? s * 0.6 : 0), M = new Path2D();
    M.moveTo(X(-w), Y(y0)); M.quadraticCurveTo(X(0), Y(y0 - s * 0.7 + (s <= 0 ? b * 0.7 : 0)), X(w), Y(y0));
    M.bezierCurveTo(X(w), Y(y0 - dalam * 1.3), X(-w), Y(y0 - dalam * 1.3), X(-w), Y(y0)); M.closePath();
    c.fillStyle = '#7A1F2B'; c.fill(M); c.save(); c.clip(M);
    c.fillStyle = '#FF8A8A'; c.beginPath(); c.ellipse(X(0), Y(y0 - dalam * 1.02), w * 0.6 * S, b * 0.62 * S, 0, 0, 7); c.fill();
    if (s > 0.5) { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(X(-w), Y(y0 + 1)); c.lineTo(X(w), Y(y0 + 1)); c.lineTo(X(w), Y(y0)); c.quadraticCurveTo(X(0), Y(y0 - s * 0.7 - 1.15), X(-w), Y(y0)); c.closePath(); c.fill(); }
    c.restore(); c.strokeStyle = tinta; c.lineWidth = 0.55 * S; c.stroke(M);
  }
}

// ---------- Lengan ----------
export function siku(S, W, f, s, mau) {
  // S bahu, W pergelangan, f arah jari, s = -1 kanan / +1 kiri. Siku condong ke luar bawah dan mengikuti arah tangan.
  const d = sub(W, S); let L = len(d); const maks = ATAS + BAWAH - 0.4;
  let W2 = W; if (L > maks) { W2 = mad(S, d, maks / L); L = maks; }
  L = Math.max(L, 6);
  const u = norm(d), a = (ATAS * ATAS - BAWAH * BAWAH + L * L) / (2 * L), h = Math.sqrt(Math.max(0, ATAS * ATAS - a * a));
  const alami = [s * 0.62, -1, -0.35], ingin = sub(mad(W2, f, -BAWAH), mad(S, u, a));
  let k = add(norm(alami), mul(norm(ingin), 0.55));
  if (mau) { const [A, B, w] = mau, h = (v) => (v ? norm([v[0] * s, v[1], v[2]]) : norm(k)); k = add(mul(h(A), 1 - w), mul(h(B), w)); } k = sub(k, mul(u, dot(k, u))); k = norm(k);
  return { E: mad(mad(S, u, a), k, h), W: W2 };
}

const PUTIH = [1, 1, 1];
const NAMA = ['jempol', 'telunjuk', 'tengah', 'manis', 'kelingking'];
const KUKU = NAMA.map((n) => hex(JEMARI[n]));

// Satu tangan menjadi ruas dan jaring. q = rotasi, p = posisi pergelangan, s = -1 kanan / +1 kiri
function lukisTangan(out, R, q, p, s, A, B, sorot) {
  const T = (v) => add(p, rot(q, [v[0] * -s * SKALA, v[1] * SKALA, v[2] * SKALA]));
  const D = (v) => rot(q, [v[0] * -s, v[1], v[2]]);
  const jari = [R.jempol, ...R.jari];
  // selaput antara jempol dan telunjuk supaya pangkal jempol menyatu dengan telapak
  out.ruas.push([T(mix(R.jempol.titik[0], R.jempol.titik[1], 0.5)), 1.25 * SKALA, T([1.7, 5.6, 0.1]), 1.3 * SKALA, A, B, D([0, 0, 1]), 1]);
  jari.forEach((J, i) => {
    const m = J.titik.length - 1;
    for (let k = 0; k < m; k++) {
      const P = D(J.arah[k][1]);
      out.ruas.push([T(J.titik[k]), J.r[k] * SKALA, T(J.titik[k + 1]), J.r[k + 1] * SKALA, A, B, P, 1]);
    }
    const [F, P] = J.arah[m - 1], r = J.r[m], ujung = J.titik[m];
    const redup = sorot && !sorot.includes(i), w = redup ? terang(A, 0.3) : KUKU[i];
    if (!redup) out.ruas.push([T(mad(ujung, F, -r * 0.35)), (r + 0.05) * SKALA, T(ujung), (r + 0.045) * SKALA, w, terang(w, 0.12), D(P), 2]);
    const a = mad(mad(ujung, P, -r * 0.66), F, -r * 0.7), b = mad(mad(ujung, P, -r * 0.55), F, r * 0.42);
    out.ruas.push([T(a), r * 0.62 * SKALA, T(b), r * 0.58 * SKALA, terang(w, redup ? 0.2 : 0.62), terang(w, 0.62), D(mul(P, -1)), 0]);
  });
  out.jaring.push({ nama: 'telapak', R: qMat3(q), T: p, S: [-s * SKALA, SKALA, SKALA], A, B, Pd: D([0, 0, 1]) });
}

// pose = { R: {b, q, p}, L: {b, q, p}, kepala: [angguk, toleh, miring], badan: [putar, condong] }
export function susun(pose, gaya) {
  const kulit = hex(KULIT[gaya.kulit] || KULIT.kuning), dalam = terang(kulit, 0.34), tk = TOKOH[gaya.tokoh] || TOKOH.raka;
  const baju = hex(gaya.baju || tk.baju), rb = hex(tk.warnaRambut);
  const out = { ruas: [], jaring: [], tinta: [0.14, 0.09, 0.27] };
  const napas = pose.napas || 0;
  out.jaring.push({ nama: 'badan', R: [1, 0, 0, 0, 1, 0, 0, 0, 1], T: [0, napas * 0.18, 0], A: baju, S: [1, 1, 1 + napas * 0.01] });
  out.jaring.push({ nama: 'celana', R: [1, 0, 0, 0, 1, 0, 0, 0, 1], T: [0, 0, 0], A: [0.17, 0.13, 0.33] });
  // kepala
  const [an, to, mi] = pose.kepala || [0, 0, 0];
  const qk = qMul(qMul(qAxis([0, 1, 0], to), qAxis([1, 0, 0], an)), qAxis([0, 0, 1], mi));
  const Tk = add(add(LEHER, [0, napas * 0.22, 0]), rot(qk, mul(LEHER, -1))), Rk = qMat3(qk);
  out.ruas.push([[0, -2, -0.6], 4.7, add(Tk, rot(qk, [0, 9, 0])), 4.5, gelap(kulit, 0.9), gelap(kulit, 0.9), [0, 0, 1], 1]);
  out.jaring.push({ nama: tk.rambut === 'kerudung' ? 'kepalaPolos' : 'kepala', R: Rk, T: Tk, A: kulit, muka: true, kotak: KOTAK_MUKA });
  out.jaring.push({ nama: 'bola', R: Rk, T: add(Tk, rot(qk, [0, 17.4, 11.35])), S: [1.35, 1.1, 1.35], A: terang(kulit, 0.1), tepi: 0 });
  out.jaring.push({ nama: tk.rambut, R: tk.rambut === 'kerudung' ? Rk : Rk, T: Tk, A: rb, B: terang(rb, 0.045), Pd: norm([-0.3, 0.9, 0.3]) });
  // lengan dan tangan
  for (const [sisi, s] of [['R', -1], ['L', 1]]) {
    const h = pose[sisi]; const S = [BAHU[0] * s, BAHU[1] + napas * 0.18, BAHU[2]];
    const f = rot(h.q, [0, 1, 0]); const { E, W } = siku(S, h.p, f, s, h.siku);
    const tengah = mix(S, E, 0.62);
    out.ruas.push([S, 4.9, tengah, 4.5, baju, baju, [0, 0, 1], 1]);
    out.ruas.push([mix(S, E, 0.5), 3.35, E, 2.95, kulit, kulit, [0, 0, 1], 1]);
    out.ruas.push([E, 2.95, W, 2.45, kulit, kulit, [0, 0, 1], 1]);
    lukisTangan(out, rangka(h.b), h.q, W, s, kulit, dalam, pose.sorot && pose.sorot[sisi]);
  }
  return out;
}
export { clamp, PUTIH, cross };
