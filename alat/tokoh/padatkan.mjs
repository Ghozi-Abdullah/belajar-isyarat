// Langkah terakhir: meringankan berkas tokoh untuk situs. Jaringnya disederhanakan selama bedanya tidak terlihat,
// ketelitian angkanya dipangkas, lalu disandikan sebagai selisih supaya gzip bekerja lebih baik. Hasilnya nama.v3.bin.
// Pakai: npm i meshoptimizer && node padatkan.mjs masuk/ keluar/ [tangan raka naya lila]      (dipanggil juga oleh bangun.sh)
import { existsSync, readFileSync, writeFileSync } from 'node:fs'; import { gunzipSync, gzipSync } from 'node:zlib'; import { execFileSync } from 'node:child_process'; import { pathToFileURL } from 'node:url'; import { createRequire } from 'node:module';
const cari = createRequire(process.cwd() + '/'), { MeshoptSimplifier: S, MeshoptEncoder: E } = await import(pathToFileURL(cari.resolve('meshoptimizer')).href); await S.ready; await E.ready;
const [, , MASUK, KELUAR, ...pilih] = process.argv, LEBAR_ATLAS = +(process.env.ATLAS || 1536), u16 = (v, o) => v[o] | (v[o + 1] << 8), i8 = (x) => (x << 24) >> 24;
// Galat terbesar dalam cm. Satu cm kira-kira 13 piksel di ponsel dan 20 piksel di komputer. Untuk tokoh, tiap bahan punya batasnya sendiri (nomor bahan sama dengan BAHAN di js/mesin/orang.js)
const TANGAN = .025, BAYANG = .11, GALAT = { 0: .022, 1: .045, 2: .05, lain: .035 };
let UV = [2, 3];      // bahan yang membaca atlas; kerudung Naya (bahan 1) juga

function buka(f) {      // berkas versi 2 dari atlas.py dan kemas_tangan.py
  const b = gunzipSync(readFileSync(f)), n = b.readUInt32LE(0), info = JSON.parse(b.subarray(4, 4 + n)), isi = b.subarray(4 + n), lebar = info.tempat ? 16 : 20;
  const bagian = info.bagian.map((p) => { const v = new Uint8Array(p.n * lebar); for (let k = 0; k < lebar; k++) for (let i = 0; i < p.n; i++) v[i * lebar + k] = isi[p.pos + k * p.n + i]; const ix = new Uint32Array(p.i), z = p.pos + p.n * lebar; let l = 0; for (let i = 0; i < p.i; i++) { const q = isi[z + i] | (isi[z + p.i + i] << 8); l += (q >> 1) ^ -(q & 1); ix[i] = l; } return { nama: p.nama, n: p.n, v, ix }; });
  return { info, isi, lebar, bagian };
}
/** Bobot ditulis dalam cm per satuan sifat: selisih sifat sebesar satu dianggap sama buruknya dengan bergeser sekian cm. */
function sederhanakan(P, info, lebar, galat, bobot = {}) {
  const n = P.n, W = { normal: .12, tulang: .25, warna: .5, uv: 60, serat: .25, kuku: .3, sendi: 4, ...bobot }, lb = lebar === 20 ? 13 : 10, pos = new Float32Array(n * 3), at = new Float32Array(n * lb);
  for (let i = 0; i < n; i++) {
    const o = i * lebar, a = i * lb; for (let k = 0; k < 3; k++) { pos[i * 3 + k] = info.lo[k] + u16(P.v, o + k * 2) / 65535 * info.uk[k]; at[a + k] = i8(P.v[o + 8 + k]) / 127; }
    if (lebar === 20) { at[a + 3] = P.v[o + 11] / 255; at[a + 4] = P.v[o + 7] / 255; for (let k = 0; k < 4; k++) at[a + 5 + (P.v[o + 12 + k] & 7)] += P.v[o + 16 + k] / 255; }
    else { const b = P.v[o + 6]; if (UV.includes(b)) { at[a + 6] = u16(P.v, o + 12) / 65535; at[a + 7] = u16(P.v, o + 14) / 65535; } else { for (let k = 0; k < 3; k++) at[a + 3 + k] = P.v[o + 12 + k] / 255; at[a + 8] = P.v[o + 11] / 255; at[a + 9] = P.v[o + 15] / 255; } }
  }
  const sk = S.getScale(pos, 3), w = (lebar === 20 ? [W.normal, W.normal, W.normal, W.kuku, W.sendi, ...Array(8).fill(W.tulang)] : [W.normal, W.normal, W.normal, W.warna, W.warna, W.warna, W.uv, W.uv, W.serat, W.serat]).map((x) => x / sk);
  return S.simplifyWithAttributes(P.ix, pos, 3, at, lb, w, null, 3, galat, ['ErrorAbsolute'])[0];
}
/** Bahan 0 (kulit) ditaruh paling depan, lalu titik diurutkan menurut kapan pertama dipakai. tambahan = segitiga lain yang memakai titik yang sama. */
function rapikan(P, lebar, ix, tambahan) {
  const a = [], b = []; for (let i = 0; i < ix.length; i += 3) (P.v[ix[i] * lebar + 6] === 0 && lebar === 16 ? a : b).push(ix[i], ix[i + 1], ix[i + 2]);
  const urut = (t) => { const x = new Uint32Array(t); if (x.length) { const [p] = E.reorderMesh(x, true, false), balik = new Uint32Array(P.n); p.forEach((v, i) => { if (v !== 0xffffffff) balik[v] = i; }); for (let i = 0; i < x.length; i++) x[i] = balik[x[i]]; } return x; };
  const t = Uint32Array.from([...urut(a), ...urut(b)]), peta = new Int32Array(P.n).fill(-1); let n = 0; const nomor = (x) => (peta[x] < 0 ? (peta[x] = n++) : peta[x]); for (let i = 0; i < t.length; i++) t[i] = nomor(t[i]); const lain = tambahan && Uint32Array.from(tambahan, (x) => { if (peta[x] < 0) throw new Error('titik bayangan tidak ada'); return peta[x]; });
  const v = new Uint8Array(n * lebar); for (let i = 0; i < P.n; i++) if (peta[i] >= 0) v.set(P.v.subarray(i * lebar, (i + 1) * lebar), peta[i] * lebar); return { nama: P.nama, n, v, ix: t, kulit: a.length, lain };
}
// ---------- penyandian ----------
// Segitiga ditulis sebagai "menempel di tepi yang mana dari segitiga barusan" ditambah titik ketiganya. Dari segitiga tetangga itu letak titik baru bisa ditebak
// (jajar genjang: a + b - c), jadi yang disimpan tinggal selisihnya yang kecil. Pembacanya ada di bukaBagian() pada js/mesin/gambar.js
const JENDELA = 16, KALI = [13, 8, 13], zig = (d) => ((d << 1) ^ (d >> 31)) >>> 0;      // KALI = ketelitian letak: kira-kira 0,012 cm di ketiga sumbu
/** Normal tiga bita dilipat menjadi dua bita (peta segi delapan) */
function lipat(v, n, lebar) { const o = [new Int32Array(n), new Int32Array(n)], tanda = (x) => (x < 0 ? -1 : 1); for (let i = 0; i < n; i++) { let [x, y, z] = [0, 1, 2].map((k) => i8(v[i * lebar + 8 + k])); const s = Math.abs(x) + Math.abs(y) + Math.abs(z) || 1; x /= s; y /= s; if (z < 0) [x, y] = [(1 - Math.abs(y)) * tanda(x), (1 - Math.abs(x)) * tanda(y)]; o[0][i] = Math.round((x * .5 + .5) * 254); o[1][i] = Math.round((y * .5 + .5) * 254); } return o; }
function sandi(P, lebar) {
  const { v, n, ix } = P, keluar = [], tulis = (a, dua) => { const z = dua ? new Uint8Array(a.length * 2) : new Uint8Array(a.length); a.forEach((x, i) => { if (x > (dua ? 65535 : 255)) throw new Error('angka terlalu besar ' + x); z[i] = x & 255; if (dua) z[a.length + i] = x >> 8; }); keluar.push(z); }, bahan = (i) => v[i * lebar + 6];
  // Segitiga, sekaligus mencatat tetangga tiap titik baru
  const A = [], B = [], X = [], R = [], I = new Int32Array(n * 3).fill(-1); let baru = 0; const titik = (c, a, b, d) => { const s = baru - c; if (s < 0) throw new Error('urutan titik'); if (s < 255) B.push(s); else { B.push(255); X.push(s); } if (!s) { I.set([a, b, d], baru * 3); baru++; } };
  for (let t = 0; t < ix.length; t += 3) {
    let T = [ix[t], ix[t + 1], ix[t + 2]], dapat = false;
    if (bahan(T[0]) === bahan(T[1]) && bahan(T[0]) === bahan(T[2])) for (let q = 0; q < Math.min(JENDELA, R.length) && !dapat; q++) { const C = R[R.length - 1 - q]; for (let e = 0; e < 3 && !dapat; e++) { const a = C[(e + 1) % 3], b = C[e]; for (let r = 0; r < 3 && !dapat; r++) if (T[r] === a && T[(r + 1) % 3] === b) { const c = T[(r + 2) % 3]; A.push(q * 3 + e); titik(c, a, b, C[(e + 2) % 3]); T = [a, b, c]; dapat = true; } } }
    if (!dapat) { A.push(255); for (let k = 0; k < 3; k++) titik(T[k], k ? T[k - 1] : Math.max(0, baru - 1), -1, -1); } R.push(T);
  }
  tulis(A); tulis(B); tulis(X, true);
  const tebak = (x, i) => { const a = I[i * 3], b = I[i * 3 + 1], d = I[i * 3 + 2]; return !i ? 0 : d >= 0 ? x[a] + x[b] - x[d] : x[a]; }, selisih = (x, pakai, dua) => { const r = []; if (pakai !== asli) x = x.map((y, i) => (pakai(i) ? y : 0)); for (let i = 0; i < n; i++) if (pakai(i)) { let s = x[i] - tebak(x, i); if (!dua) s = (s << 24) >> 24; r.push(zig(s)); } tulis(r, dua); };
  // Titik di jahitan atlas kembar dengan titik lain: cukup sebutkan kembarannya
  const L = [0, 1, 2].map((k) => Int32Array.from({ length: n }, (_, i) => Math.min(Math.floor(65535 / KALI[k]), Math.round(u16(v, i * lebar + k * 2) / KALI[k])))), N = lipat(v, n, lebar), ada = new Map(), kembar = new Int32Array(n).fill(-1); for (let i = 0; i < n; i++) { const k = [L[0][i], L[1][i], L[2][i], N[0][i], N[1][i]].join(); if (ada.has(k)) kembar[i] = ada.get(k); else ada.set(k, i); }
  const K = []; let akhir = 0; for (let i = 0; i < n; i++) if (kembar[i] >= 0) { K.push(zig(kembar[i] - akhir)); akhir = kembar[i]; } tulis([...kembar].map((x) => +(x >= 0))); tulis(K, true); const asli = (i) => kembar[i] < 0, semua = () => true, kolom = (k) => Int32Array.from({ length: n }, (_, i) => v[i * lebar + k]);
  for (const x of L) selisih(x, asli, true); for (const x of N) selisih(x, asli); selisih(kolom(6), semua);
  if (lebar === 20) for (const k of [7, 11, 12, 13, 14, 15, 16, 17, 18, 19]) selisih(kolom(k), semua);
  else { const tex = (i) => UV.includes(bahan(i)), rata = (i) => !tex(i), hijau = kolom(13); for (const k of [12, 14]) selisih(Int32Array.from({ length: n }, (_, i) => (tex(i) ? Math.min(8191, Math.round(u16(v, i * lebar + k) / 8)) : 0)), tex, true); selisih(hijau, rata); for (const k of [12, 14]) selisih(kolom(k).map((x, i) => x - hijau[i]), rata); selisih(kolom(15), rata); selisih(kolom(11), rata); }
  if (P.lain) { const r = []; let q = 0; for (const x of P.lain) { r.push(zig(x - q)); q = x; } tulis(r, true); } return { isi: Buffer.concat(keluar), b: B.length, x: X.length, k: K.length };
}
// Atlas disimpan sebagai AVIF: pada ukuran yang sama rincian kainnya jauh lebih utuh daripada WebP. Peramban yang tidak mengenal AVIF mengambil cadangannya, nama.v3.webp
const kecilkan = (gambar, w, h, jenis, mutu) => execFileSync('python3', ['-c', `import sys,io\nfrom PIL import Image\nim=Image.open(io.BytesIO(sys.stdin.buffer.read())).convert('RGB'); im=im if im.size==(${w},${h}) else im.resize((${w},${h}),Image.LANCZOS); o=io.BytesIO(); im.save(o,'${jenis}',quality=${mutu},${jenis === 'AVIF' ? 'speed=2' : 'method=6'}); sys.stdout.buffer.write(o.getvalue())`], { input: gambar, maxBuffer: 1 << 28 });

for (const nama of pilih.length ? pilih : ['tangan', 'raka', 'naya', 'lila']) {
  UV = nama === 'naya' ? [1, 2, 3] : [2, 3]; const f = `${MASUK}/${nama}.bin`, q = buka(f), badan = [], kp = { ...q.info, versi: 3, ...(q.info.tempat ? { uv: UV } : {}), bagian: [] }; let pos = 0; const taruh = (b) => { badan.push(b); pos += b.length; };
  for (const P of q.bagian) {
    const tangan = P.nama === 'tangan'; let ix;
    if (tangan) ix = sederhanakan(P, q.info, q.lebar, TANGAN); else { const per = new Map(); for (let i = 0; i < P.ix.length; i += 3) { const b = P.v[P.ix[i] * 16 + 6]; per.has(b) || per.set(b, []); per.get(b).push(P.ix[i], P.ix[i + 1], P.ix[i + 2]); } ix = Uint32Array.from([...per].flatMap(([b, x]) => [...sederhanakan({ ...P, ix: Uint32Array.from(x) }, q.info, 16, GALAT[b] ?? GALAT.lain)])); }
    const R = rapikan(P, q.lebar, ix, tangan ? sederhanakan({ ...P, ix }, q.info, q.lebar, BAYANG, { normal: .02, kuku: 0, sendi: 0, tulang: .15 }) : null), b = sandi(R, q.lebar);
    kp.bagian.push({ nama: P.nama, n: R.n, i: R.ix.length, pos, b: b.b, x: b.x, k: b.k, ...(R.kulit ? { kulit: R.kulit } : {}), ...(R.lain ? { bayang: R.lain.length } : {}) }); taruh(b.isi); console.log(nama, P.nama, P.ix.length / 3, '->', R.ix.length / 3, 'segitiga,', P.n, '->', R.n, 'titik', R.lain ? `, bayangan ${R.lain.length / 3} segitiga` : '');
  }
  if (q.info.gambar) { kp.gambar = {}; for (const [k, [p, l]] of Object.entries(q.info.gambar)) { let b = Buffer.from(q.isi.subarray(p, p + l)); if (k === 'atlas') { const asli = `${process.env.SIMPAN || 'simpan'}/${nama}_atlas.png`; const sumber = existsSync(asli) ? readFileSync(asli) : b, ukuran = [LEBAR_ATLAS, LEBAR_ATLAS * 1.25], w = kecilkan(sumber, ...ukuran, 'WEBP', 82); b = kecilkan(sumber, ...ukuran, 'AVIF', 64); writeFileSync(`${KELUAR}/${nama}.v3.webp`, w); console.log(nama, 'atlas', LEBAR_ATLAS, Math.round(b.length / 1024), 'KB, cadangan', Math.round(w.length / 1024), 'KB', existsSync(asli) ? 'dari PNG' : 'dari berkas masuk'); } if (k === 'lengan') { const s = new Uint8Array(b.length), h = b.length / 2; for (let i = 0, q = 0; i < h; i++) { const x = b[2 * i] | (b[2 * i + 1] << 8), d = ((x - q) << 16) >> 16, y = ((d << 1) ^ (d >> 31)) & 65535; q = x; s[i] = y & 255; s[h + i] = y >> 8; } b = Buffer.from(s); } kp.gambar[k] = [pos, b.length]; taruh(b); } kp.atlas = [LEBAR_ATLAS, LEBAR_ATLAS * 1.25]; }
  const js = Buffer.from(JSON.stringify(kp)), kepala = Buffer.alloc(4); kepala.writeUInt32LE(js.length); const g = gzipSync(Buffer.concat([kepala, js, ...badan]), { level: 9 }); writeFileSync(`${KELUAR}/${nama}.v3.bin`, g); console.log(nama, Math.round(readFileSync(f).length / 1024), 'KB ->', Math.round(g.length / 1024), 'KB');
}
