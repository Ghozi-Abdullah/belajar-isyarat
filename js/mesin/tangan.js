// Kerangka tangan kanan dalam koordinat lokal (cm):
//   +X = sisi ibu jari, +Y = arah jari, +Z = arah telapak menghadap. Pergelangan di titik nol.
// Tangan kiri memakai data yang sama, dicerminkan pada sumbu X.
import { add, mul, mad, dot, cross, norm, tegak, RAD } from './mat.js';

export const SKALA = 1.24;

// Pangkal jari (MCP), panjang tiga ruas, jari-jari di tiap sendi
export const JARI = [
  { id: 'telunjuk',   pangkal: [2.95, 8.95, 0],  ruas: [4.5, 2.75, 2.2], r: [1.16, 1.09, 1.03, 0.98] },
  { id: 'tengah',     pangkal: [0.95, 9.35, 0],  ruas: [5.0, 3.05, 2.25],  r: [1.18, 1.11, 1.05, 1.0] },
  { id: 'manis',      pangkal: [-1.05, 8.95, 0], ruas: [4.6, 2.85, 2.2],  r: [1.13, 1.07, 1.01, 0.96] },
  { id: 'kelingking', pangkal: [-2.9, 8.05, 0],  ruas: [3.6, 2.15, 1.9], r: [1.02, 0.95, 0.90, 0.86] },
];
export const JEMPOL = { pangkal: [2.15, 1.9, 0.55], ruas: [3.75, 3.0, 2.35], r: [1.8, 1.42, 1.28, 1.14] };

// Tulang telapak untuk membentuk jaring telapak (dipakai gambar.js)
export const TELAPAK = [
  [[1.35, 1.1, 0], 1.5, [2.95, 8.95, 0], 1.12],
  [[0.5, 1.0, 0], 1.55, [0.95, 9.35, 0], 1.14],
  [[-0.4, 1.0, 0], 1.5, [-1.05, 8.95, 0], 1.1],
  [[-1.2, 1.1, 0], 1.4, [-2.9, 8.05, 0], 0.98],
  [[-1.7, 2.2, 0.6], 1.35, [-2.55, 5.6, 0.45], 1.1],
  [[0, 0.2, 0], 1.95, [0, 1.6, 0.1], 1.95],
];

// Satu bentuk tangan = { j: [[mcp, pip, dip, sebar] x4], t: [az, el, putar, mcp, ip] }
export function rangka(b) {
  const jari = JARI.map((J, i) => {
    const [m, p, d, s] = b.j[i];
    const F0 = [Math.sin(s * RAD), Math.cos(s * RAD), 0], P0 = [0, 0, 1];
    const titik = [J.pangkal];
    let F = F0, P = P0, arah = [];
    [m, p, d].forEach((sudut, k) => {
      const c = Math.cos(sudut * RAD), n = Math.sin(sudut * RAD);
      const F1 = add(mul(F, c), mul(P, n)); const P1 = add(mul(F, -n), mul(P, c));
      F = F1; P = P1;
      titik.push(mad(titik[k], F, J.ruas[k])); arah.push([F, P]);
    });
    return { titik, arah, r: J.r };
  });
  const [az, el, putar, m, d] = b.t;
  const ce = Math.cos(el * RAD);
  let F = [Math.sin(az * RAD) * ce, Math.cos(az * RAD) * ce, Math.sin(el * RAD)];
  // arah bantalan jempol: 0 = menghadap telunjuk, lalu diputar mengelilingi sumbu jempol
  const P0 = tegak([-1, 0, 0], F), P1 = cross(F, P0);
  let P = add(mul(P0, Math.cos(putar * RAD)), mul(P1, Math.sin(putar * RAD)));
  const titik = [JEMPOL.pangkal, mad(JEMPOL.pangkal, F, JEMPOL.ruas[0])];
  const arah = [[F, P]];
  [m, d].forEach((sudut, k) => {
    const c = Math.cos(sudut * RAD), n = Math.sin(sudut * RAD);
    const F1 = add(mul(F, c), mul(P, n)); const P1 = add(mul(F, -n), mul(P, c));
    F = F1; P = P1;
    titik.push(mad(titik[k + 1], F, JEMPOL.ruas[k + 1])); arah.push([F, P]);
  });
  return { jari, jempol: { titik, arah, r: JEMPOL.r } };
}

// Titik acuan pada tangan, dipakai untuk menempelkan tangan ke tubuh atau ke tangan lain
export function titikTangan(R, nama) {
  const tip = (J) => { const n = J.titik.length - 1; return mad(J.titik[n], J.arah[n - 1][0], J.r[J.r.length - 1]); };
  const bantal = (J) => { const n = J.titik.length - 1; const [, P] = J.arah[n - 1]; return mad(mad(J.titik[n], P, J.r[J.r.length - 1]), J.arah[n - 1][0], 0.1); };
  switch (nama) {
    case 'jempol': return tip(R.jempol);
    case 'telunjuk': return tip(R.jari[0]);
    case 'tengah': return tip(R.jari[1]);
    case 'manis': return tip(R.jari[2]);
    case 'kelingking': return tip(R.jari[3]);
    case 'bantalJempol': return bantal(R.jempol);
    case 'bantalTelunjuk': return bantal(R.jari[0]);
    case 'bantalTengah': return bantal(R.jari[1]);
    case 'jepit': return mul(add(tip(R.jempol), tip(R.jari[0])), 0.5);
    case 'kuncup': { const a = [R.jempol, R.jari[0], R.jari[1], R.jari[2]].map(tip); return mul(a.reduce(add), 0.25); }
    case 'ujung2': return mul(add(tip(R.jari[0]), tip(R.jari[1])), 0.5);
    case 'ujung': return mul(add(tip(R.jari[1]), tip(R.jari[2])), 0.5);
    case 'telapak': return [0, 5.2, 1.35];
    case 'punggung': return [0, 5.6, -1.25];
    case 'buku': return mad(mul(add(R.jari[1].titik[1], R.jari[2].titik[1]), 0.5), R.jari[1].arah[0][0], 0.9);
    case 'buku2': return mad(R.jari[0].titik[2], [1, 0, 0], 0.95);
    case 'sisiTelunjuk': return [3.9, 7.5, 0];
    case 'sisiKelingking': return [-3.9, 5, 0.2];
    case 'ruasTelunjuk': return R.jari[0].titik[2];
    case 'ruasTengah': return R.jari[1].titik[2];
    case 'sikuTelunjuk': return mad(R.jari[0].titik[2], R.jari[0].arah[1][1], -R.jari[0].r[2]);
    case 'batangTelunjuk': return mul(add(R.jari[0].titik[1], R.jari[0].titik[0]), 0.5);
    case 'pangkalTelunjuk': return R.jari[0].titik[0];
    case 'tumit': return [0, 0.4, 1.3];
    case 'pergelangan': return [0, -2.6, -2.1];
    default: return [0, 0, 0];
  }
}
