// Aljabar vektor kecil. Vektor = [x, y, z], rotasi = kuaternion [x, y, z, w].
export const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
export const mad = (a, b, s) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const len = (a) => Math.hypot(a[0], a[1], a[2]);
export const norm = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const lerp = (a, b, t) => a + (b - a) * t;
export const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
export const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
export const RAD = Math.PI / 180;

// Komponen a yang tegak lurus sumbu satuan n
export const tegak = (a, n) => norm(mad(a, n, -dot(a, n)));

// Kuaternion dari tiga sumbu ortonormal (kolom matriks rotasi)
export function qAxes(X, Y, Z) {
  const m00 = X[0], m10 = X[1], m20 = X[2], m01 = Y[0], m11 = Y[1], m21 = Y[2], m02 = Z[0], m12 = Z[1], m22 = Z[2];
  const tr = m00 + m11 + m22;
  let x, y, z, w, s;
  if (tr > 0) { s = Math.sqrt(tr + 1) * 2; w = s / 4; x = (m21 - m12) / s; y = (m02 - m20) / s; z = (m10 - m01) / s; }
  else if (m00 > m11 && m00 > m22) { s = Math.sqrt(1 + m00 - m11 - m22) * 2; w = (m21 - m12) / s; x = s / 4; y = (m01 + m10) / s; z = (m02 + m20) / s; }
  else if (m11 > m22) { s = Math.sqrt(1 + m11 - m00 - m22) * 2; w = (m02 - m20) / s; x = (m01 + m10) / s; y = s / 4; z = (m12 + m21) / s; }
  else { s = Math.sqrt(1 + m22 - m00 - m11) * 2; w = (m10 - m01) / s; x = (m02 + m20) / s; y = (m12 + m21) / s; z = s / 4; }
  return [x, y, z, w];
}
export const qMul = (a, b) => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
];
export const qAxis = (n, deg) => { const h = (deg * RAD) / 2, s = Math.sin(h); return [n[0] * s, n[1] * s, n[2] * s, Math.cos(h)]; };
export function rot(q, v) {
  const [x, y, z, w] = q;
  const tx = 2 * (y * v[2] - z * v[1]), ty = 2 * (z * v[0] - x * v[2]), tz = 2 * (x * v[1] - y * v[0]);
  return [v[0] + w * tx + y * tz - z * ty, v[1] + w * ty + z * tx - x * tz, v[2] + w * tz + x * ty - y * tx];
}
export function slerp(a, b, t) {
  let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
  const s = d < 0 ? -1 : 1; d *= s;
  let k0, k1;
  if (d > 0.9995) { k0 = 1 - t; k1 = t; } else { const th = Math.acos(d), sn = Math.sin(th); k0 = Math.sin((1 - t) * th) / sn; k1 = Math.sin(t * th) / sn; }
  const q = [k0 * a[0] + k1 * s * b[0], k0 * a[1] + k1 * s * b[1], k0 * a[2] + k1 * s * b[2], k0 * a[3] + k1 * s * b[3]];
  const l = Math.hypot(...q); return q.map((v) => v / l);
}
export const qMat3 = (q) => { const X = rot(q, [1, 0, 0]), Y = rot(q, [0, 1, 0]), Z = rot(q, [0, 0, 1]); return [...X, ...Y, ...Z]; };

// Matriks 4x4 (kolom-mayor) untuk kamera
export function perspektif(fov, aspek, dekat, jauh) {
  const f = 1 / Math.tan((fov * RAD) / 2), nf = 1 / (dekat - jauh);
  return [f / aspek, 0, 0, 0, 0, f, 0, 0, 0, 0, (jauh + dekat) * nf, -1, 0, 0, 2 * jauh * dekat * nf, 0];
}
export function orto(l, r, b, t, n, f) {
  return [2 / (r - l), 0, 0, 0, 0, 2 / (t - b), 0, 0, 0, 0, -2 / (f - n), 0, -(r + l) / (r - l), -(t + b) / (t - b), -(f + n) / (f - n), 1];
}
export function lihat(mata, target, atas = [0, 1, 0]) {
  const z = norm(sub(mata, target)), x = norm(cross(atas, z)), y = cross(z, x);
  return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, mata), -dot(y, mata), -dot(z, mata), 1];
}
export function m4(a, b) {
  const o = new Array(16);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
  return o;
}
/** Kebalikan matriks 4x4 (kolom-mayor) */
export function balik4(m) {
  const o = new Array(16), s = []; const [a, b, c, d, e, f, g, h, i, j, k, l, n, p, q, r] = m;
  s[0] = a * f - b * e; s[1] = a * g - c * e; s[2] = a * h - d * e; s[3] = b * g - c * f; s[4] = b * h - d * f; s[5] = c * h - d * g; s[6] = i * p - j * n; s[7] = i * q - k * n; s[8] = i * r - l * n; s[9] = j * q - k * p; s[10] = j * r - l * p; s[11] = k * r - l * q;
  const x = 1 / (s[0] * s[11] - s[1] * s[10] + s[2] * s[9] + s[3] * s[8] - s[4] * s[7] + s[5] * s[6]);
  o[0] = (f * s[11] - g * s[10] + h * s[9]) * x; o[1] = (c * s[10] - b * s[11] - d * s[9]) * x; o[2] = (p * s[5] - q * s[4] + r * s[3]) * x; o[3] = (k * s[4] - j * s[5] - l * s[3]) * x;
  o[4] = (g * s[8] - e * s[11] - h * s[7]) * x; o[5] = (a * s[11] - c * s[8] + d * s[7]) * x; o[6] = (q * s[2] - n * s[5] - r * s[1]) * x; o[7] = (i * s[5] - k * s[2] + l * s[1]) * x;
  o[8] = (e * s[10] - f * s[8] + h * s[6]) * x; o[9] = (b * s[8] - a * s[10] - d * s[6]) * x; o[10] = (n * s[4] - p * s[2] + r * s[0]) * x; o[11] = (j * s[2] - i * s[4] - l * s[0]) * x;
  o[12] = (f * s[7] - e * s[9] - g * s[6]) * x; o[13] = (a * s[9] - b * s[7] + c * s[6]) * x; o[14] = (p * s[1] - n * s[3] - q * s[0]) * x; o[15] = (i * s[3] - j * s[1] + k * s[0]) * x;
  return o;
}
export const m4v = (m, v) => {
  const w = m[3] * v[0] + m[7] * v[1] + m[11] * v[2] + m[15];
  return [(m[0] * v[0] + m[4] * v[1] + m[8] * v[2] + m[12]) / w, (m[1] * v[0] + m[5] * v[1] + m[9] * v[2] + m[13]) / w, w];
};
export const halus = (t) => t * t * t * (t * (t * 6 - 15) + 10);   // jerk minimum

// Kamera perspektif: target (cm), tinggi bidang pandang di target (cm), yaw dan pitch (radian)
export function kamera({ target, tinggi, yaw = 0, pitch = 0, fov = 20 }, aspek) {
  const j = tinggi / 2 / Math.tan((fov * RAD) / 2), cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
  const mata = [target[0] + j * sy * cp, target[1] + j * sp, target[2] + j * cy * cp];
  return { mata, vp: m4(perspektif(fov, aspek, Math.max(5, j - 90), j + 120), lihat(mata, target)) };
}
