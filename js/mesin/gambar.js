// Penggambar kartun 3D (WebGL2): ruas membulat dengan instancing, jaring organik, garis tepi, bayangan satu lampu.
import { kamera, orto, lihat, m4, norm, mad, len, sub } from './mat.js';

const VS_UMUM = `#version 300 es
precision highp float;
uniform mat4 uVP; uniform mat4 uLampu; uniform float uTepi; uniform float uSkalaTepi;
out vec3 vN; out vec3 vP; out vec4 vL; out vec3 vA; out vec3 vB; out vec3 vPd; out vec2 vUV; flat out float vMuka; flat out float vGaris;
`;
// Setiap ruas = dua bola berjari-jari berbeda yang dihubungkan kulit kerucut. Satu jaring dipakai untuk semua ruas.
const VS_RUAS = VS_UMUM + `
layout(location=0) in vec3 aK;            // x: sisi 0/1, y: 0..1 sepanjang tudung, z: sudut keliling
layout(location=1) in vec4 iP0; layout(location=2) in vec4 iP1;
layout(location=3) in vec3 iA; layout(location=4) in vec3 iB; layout(location=5) in vec4 iPd;
void main(){
  vec3 d = iP1.xyz - iP0.xyz; float L = max(length(d), 1e-4); vec3 s = d / L;
  float cs = clamp((iP0.w - iP1.w) / L, -0.98, 0.98); float ps = acos(cs);
  float ph = aK.x < 0.5 ? mix(3.14159265, ps, aK.y) : mix(ps, 0.0, aK.y);
  vec3 h = abs(s.y) < 0.9 ? vec3(0.,1.,0.) : vec3(1.,0.,0.);
  vec3 e1 = normalize(cross(h, s)); vec3 e2 = cross(s, e1);
  vec3 n = s * cos(ph) + (e1 * cos(aK.z) + e2 * sin(aK.z)) * sin(ph);
  vec4 P = aK.x < 0.5 ? iP0 : iP1;
  vec3 p = P.xyz + n * (P.w + uTepi * uSkalaTepi * min(iPd.w, 1.)); vGaris = iPd.w > 1.5 ? 1. : 0.;
  vN = n; vP = p; vA = iA; vB = iB; vPd = iPd.xyz; vUV = vec2(0.); vMuka = 0.;
  vL = uLampu * vec4(p, 1.); gl_Position = uVP * vec4(p, 1.);
}`;
const VS_JARING = VS_UMUM + `
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN;
uniform mat3 uR; uniform vec3 uT; uniform vec3 uS; uniform vec3 uA; uniform vec3 uB; uniform vec3 uPd; uniform float uMuka; uniform vec4 uKotakMuka;
void main(){
  vec3 n = normalize(uR * (aN / uS)); vec3 p = uR * (aP * uS) + uT + n * uTepi * uSkalaTepi;
  vN = n; vP = p; vA = uA; vB = uB; vPd = uPd; vMuka = uMuka; vGaris = 0.;
  vUV = (aP.xy - uKotakMuka.xy) / uKotakMuka.zw; vPd = uMuka > 0.5 ? aN : uPd;
  vL = uLampu * vec4(p, 1.); gl_Position = uVP * vec4(p, 1.);
}`;
const FS = `#version 300 es
precision highp float; precision highp sampler2DShadow;
in vec3 vN; in vec3 vP; in vec4 vL; in vec3 vA; in vec3 vB; in vec3 vPd; in vec2 vUV; flat in float vMuka; flat in float vGaris;
uniform vec3 uArah; uniform vec3 uMata; uniform sampler2DShadow uPeta; uniform sampler2D uWajah; uniform float uTepiGbr; uniform vec3 uTinta;
out vec4 o;
void main(){
  if (uTepiGbr > 0.5) { o = vec4(uTinta, 1.); return; }
  vec3 n = normalize(vN); vec3 v = normalize(uMata - vP);
  vec3 dasar = vMuka > 0.5 ? vA : mix(vA, vB, smoothstep(-0.15, 0.55, dot(n, vPd)));
  if (vMuka > 0.5) { vec4 t = texture(uWajah, vec2(vUV.x, 1. - vUV.y)); dasar = mix(dasar, t.rgb / max(t.a, 1e-3), t.a * smoothstep(0.12, 0.35, vPd.z)); }
  float d = dot(n, uArah);
  vec3 q = vL.xyz * 0.5 + 0.5; float b = 0.0022 + 0.004 * (1. - max(d, 0.)); float s = 0.;
  vec2 e = vec2(0.9 / 1024.);
  s += texture(uPeta, vec3(q.xy + e * vec2(-1.,-1.), q.z - b)); s += texture(uPeta, vec3(q.xy + e * vec2(1.,-1.), q.z - b));
  s += texture(uPeta, vec3(q.xy + e * vec2(-1.,1.), q.z - b)); s += texture(uPeta, vec3(q.xy + e * vec2(1.,1.), q.z - b)); s *= .25;
  float terang = smoothstep(-0.02, 0.16, d) * mix(0.0, 1.0, s);
  vec3 gelap = dasar * vec3(0.80, 0.66, 0.74);
  vec3 c = mix(gelap, dasar, terang);
  c += (vec3(1., .97, .9) * .015 + dasar * .10) * smoothstep(0.62, 0.80, dot(n, normalize(uArah + v)) - 0.12) * terang;
  c += dasar * smoothstep(0.55, 0.85, 1. - max(dot(n, v), 0.)) * smoothstep(-0.1, 0.8, n.y) * 0.12;
  float tp = max(dot(n, v), 0.); c = mix(c, dasar * vec3(.50, .33, .40), smoothstep(.50, .24, tp) * vGaris * .85);
  o = vec4(min(c, 1.), 1.);
}`;
const FS_BAYANG = `#version 300 es
precision mediump float; out vec4 o; void main(){ o = vec4(1.); }`;

// ---------- Jaring organik dari gabungan halus beberapa bentuk (surface nets) ----------
export const sdRuas = (a, ra, b, rb) => {
  const ab = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l2 = ab[0] ** 2 + ab[1] ** 2 + ab[2] ** 2 || 1e-6;
  return (x, y, z) => {
    const px = x - a[0], py = y - a[1], pz = z - a[2];
    const t = Math.min(1, Math.max(0, (px * ab[0] + py * ab[1] + pz * ab[2]) / l2));
    return Math.hypot(px - ab[0] * t, py - ab[1] * t, pz - ab[2] * t) - (ra + (rb - ra) * t);
  };
};
export const sdElips = (c, r) => (x, y, z) => {
  const px = (x - c[0]) / r[0], py = (y - c[1]) / r[1], pz = (z - c[2]) / r[2];
  const k0 = Math.hypot(px, py, pz), k1 = Math.hypot(px / r[0], py / r[1], pz / r[2]);
  return k1 < 1e-9 ? -Math.min(...r) : (k0 * (k0 - 1)) / k1;
};
export const gabung = (k, ...f) => (x, y, z) => {
  let d = f[0](x, y, z);
  for (let i = 1; i < f.length; i++) { const e = f[i](x, y, z), h = Math.max(k - Math.abs(d - e), 0) / k; d = Math.min(d, e) - h * h * k * 0.25; }
  return d;
};
export const potong = (k, f, g) => (x, y, z) => { const d = f(x, y, z), e = -g(x, y, z), h = Math.max(k - Math.abs(d - e), 0) / k; return Math.max(d, e) + h * h * k * 0.25; };

export function jaring(f, lo, hi, sel) {
  const n = [0, 1, 2].map((i) => Math.ceil((hi[i] - lo[i]) / sel) + 1), [nx, ny, nz] = n;
  const g = new Float32Array(nx * ny * nz); const id = (i, j, k) => i + nx * (j + ny * k);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) g[id(i, j, k)] = f(lo[0] + i * sel, lo[1] + j * sel, lo[2] + k * sel);
  const pos = [], nor = [], idx = [], peta = new Int32Array(nx * ny * nz).fill(-1);
  const E = 0.02, grad = (p) => norm([f(p[0] + E, p[1], p[2]) - f(p[0] - E, p[1], p[2]), f(p[0], p[1] + E, p[2]) - f(p[0], p[1] - E, p[2]), f(p[0], p[1], p[2] + E) - f(p[0], p[1], p[2] - E)]);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let m = 0, sx = 0, sy = 0, sz = 0; const v = [];
    for (let c = 0; c < 8; c++) v.push(g[id(i + (c & 1), j + ((c >> 1) & 1), k + ((c >> 2) & 1))]);
    for (let a = 0; a < 8; a++) for (let b = a + 1; b < 8; b++) {
      const x = a ^ b; if (x !== 1 && x !== 2 && x !== 4) continue;
      if ((v[a] < 0) === (v[b] < 0)) continue;
      const t = v[a] / (v[a] - v[b]); m++;
      sx += (a & 1) + t * ((b & 1) - (a & 1)); sy += ((a >> 1) & 1) + t * (((b >> 1) & 1) - ((a >> 1) & 1)); sz += ((a >> 2) & 1) + t * (((b >> 2) & 1) - ((a >> 2) & 1));
    }
    if (!m) continue;
    let p = [lo[0] + (i + sx / m) * sel, lo[1] + (j + sy / m) * sel, lo[2] + (k + sz / m) * sel];
    for (let t = 0; t < 3; t++) p = mad(p, grad(p), -f(...p) * 0.9);
    const q = grad(p); peta[id(i, j, k)] = pos.length / 3; pos.push(...p); nor.push(...q);
  }
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const a = g[id(i, j, k)] < 0;
    const quad = (b, p0, p1, p2, p3) => { if (a === b) return; if ([p0, p1, p2, p3].some((x) => x < 0)) return; a ? idx.push(p0, p1, p2, p0, p2, p3) : idx.push(p0, p2, p1, p0, p3, p2); };
    quad(g[id(i + 1, j, k)] < 0, peta[id(i, j - 1, k - 1)], peta[id(i, j, k - 1)], peta[id(i, j, k)], peta[id(i, j - 1, k)]);
    quad(g[id(i, j + 1, k)] < 0, peta[id(i - 1, j, k - 1)], peta[id(i - 1, j, k)], peta[id(i, j, k)], peta[id(i, j, k - 1)]);
    quad(g[id(i, j, k + 1)] < 0, peta[id(i - 1, j - 1, k)], peta[id(i, j - 1, k)], peta[id(i, j, k)], peta[id(i - 1, j, k)]);
  }
  return { pos: new Float32Array(pos), nor: new Float32Array(nor), idx: new Uint16Array(idx) };
}

// ---------- Penggambar ----------
const RUAS_F = 18;   // jumlah angka per ruas
export class Gambar {
  constructor() {
    const kv = document.createElement('canvas');
    const gl = kv.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: 'low-power' });
    if (!gl) throw new Error('webgl2');
    this.kv = kv; this.gl = gl; this.jr = new Map();
    this.pR = this.prog(VS_RUAS, FS); this.pJ = this.prog(VS_JARING, FS);
    this.bR = this.prog(VS_RUAS, FS_BAYANG); this.bJ = this.prog(VS_JARING, FS_BAYANG);
    this.siapRuas(); this.siapPeta();
    this.txWajah = gl.createTexture();
    kv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.hilang = true; });
  }
  prog(vs, fs) {
    const gl = this.gl, p = gl.createProgram();
    [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([t, s]) => {
      const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h);
      if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h));
      gl.attachShader(p, h);
    });
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); }
    return { p, u };
  }
  siapRuas() {
    const gl = this.gl, K = 20, C = 6, v = [], ix = [];
    for (let s = 0; s < 2; s++) for (let c = 0; c <= C; c++) for (let k = 0; k <= K; k++) v.push(s, c / C, (k / K) * Math.PI * 2);
    const B = (C + 1) * 2;
    for (let c = 0; c < B - 1; c++) for (let k = 0; k < K; k++) { const a = c * (K + 1) + k, b = a + K + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); }
    this.nIdx = ix.length; this.vaoR = gl.createVertexArray(); gl.bindVertexArray(this.vaoR);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW);
    this.bufI = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.bufI);
    this.dataI = new Float32Array(160 * RUAS_F); gl.bufferData(gl.ARRAY_BUFFER, this.dataI.byteLength, gl.DYNAMIC_DRAW);
    [[1, 4, 0], [2, 4, 4], [3, 3, 8], [4, 3, 11], [5, 4, 14]].forEach(([l, n, o]) => {
      gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, RUAS_F * 4, o * 4); gl.vertexAttribDivisor(l, 1);
    });
    gl.bindVertexArray(null);
  }
  siapPeta() {
    const gl = this.gl; this.peta = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.peta);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, 1024, 1024);
    [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));
    this.fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this.peta, 0); gl.drawBuffers([gl.NONE]);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  tambahJaring(nama, m) {
    const gl = this.gl, vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    [m.pos, m.nor].forEach((d, i) => { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 0, 0); });
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.idx, gl.STATIC_DRAW); gl.bindVertexArray(null);
    this.jr.set(nama, { vao, n: m.idx.length });
  }
  wajah(kv) {
    const gl = this.gl; gl.bindTexture(gl.TEXTURE_2D, this.txWajah); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, kv); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }
  // adegan = { ruas: [[p0, r0, p1, r1, warnaA, warnaB, arahTelapak, tepi]], jaring: [{nama, R, T, S, A, B, Pd, muka, tepi, cermin}] }
  render(adegan, cam, W, H, tepiPx = 1.6) {
    const gl = this.gl, kv = this.kv;
    if (this.hilang) return null;
    if (kv.width < W || kv.height < H) { kv.width = Math.max(kv.width, W); kv.height = Math.max(kv.height, H); }
    const { mata, vp } = kamera(cam, W / H);
    const arah = norm([-0.42, 0.72, 0.62]); const pusat = [0, -4, 6];
    const lampu = m4(orto(-52, 52, -52, 52, 10, 190), lihat(mad(pusat, arah, 100), pusat));
    const n = Math.min(adegan.ruas.length, 160), d = this.dataI;
    for (let i = 0; i < n; i++) { const [p0, r0, p1, r1, A, B, P, t] = adegan.ruas[i], o = i * RUAS_F; d.set([p0[0], p0[1], p0[2], r0, p1[0], p1[1], p1[2], r1, A[0], A[1], A[2], B[0], B[1], B[2], P[0], P[1], P[2], t], o); }
    gl.bindBuffer(gl.ARRAY_BUFFER, this.bufI); gl.bufferSubData(gl.ARRAY_BUFFER, 0, d.subarray(0, n * RUAS_F));
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE);
    const lukis = (pr, pj, VP, tepi, skala) => {
      const set = (P) => { gl.useProgram(P.p); gl.uniformMatrix4fv(P.u.uVP, false, VP); P.u.uLampu && gl.uniformMatrix4fv(P.u.uLampu, false, lampu); P.u.uTepi && gl.uniform1f(P.u.uTepi, tepi); P.u.uSkalaTepi && gl.uniform1f(P.u.uSkalaTepi, skala);
        if (P.u.uArah) { gl.uniform3fv(P.u.uArah, arah); gl.uniform3fv(P.u.uMata, mata); gl.uniform1f(P.u.uTepiGbr, tepi); gl.uniform3fv(P.u.uTinta, adegan.tinta || [0.15, 0.1, 0.35]); gl.uniform1i(P.u.uPeta, 0); P.u.uWajah && gl.uniform1i(P.u.uWajah, 1); } };
      set(pr); gl.bindVertexArray(this.vaoR); if (n) gl.drawElementsInstanced(gl.TRIANGLES, this.nIdx, gl.UNSIGNED_SHORT, 0, n);
      set(pj);
      for (const m of adegan.jaring) {
        const J = this.jr.get(m.nama); if (!J) continue;
        gl.uniformMatrix3fv(pj.u.uR, false, m.R); gl.uniform3fv(pj.u.uT, m.T); gl.uniform3fv(pj.u.uS, m.S || [1, 1, 1]);
        if (pj.u.uA) { gl.uniform3fv(pj.u.uA, m.A); gl.uniform3fv(pj.u.uB, m.B || m.A); gl.uniform3fv(pj.u.uPd, m.Pd || [0, 0, 1]); }
        pj.u.uMuka && gl.uniform1f(pj.u.uMuka, m.muka ? 1 : 0); pj.u.uKotakMuka && gl.uniform4fv(pj.u.uKotakMuka, m.kotak || [0, 0, 1, 1]);
        pj.u.uTepi && gl.uniform1f(pj.u.uTepi, tepi * (m.tepi ?? 1));
        gl.frontFace((m.S && m.S[0] * m.S[1] * m.S[2] < 0) ? gl.CW : gl.CCW);
        gl.bindVertexArray(J.vao); gl.drawElements(gl.TRIANGLES, J.n, gl.UNSIGNED_SHORT, 0);
      }
      gl.frontFace(gl.CCW);
    };
    // 1. peta bayangan
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb); gl.viewport(0, 0, 1024, 1024); gl.clearDepth(1); gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.cullFace(gl.BACK); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 3);
    lukis(this.bR, this.bJ, lampu, 0, 0); gl.disable(gl.POLYGON_OFFSET_FILL);
    // 2. gambar utama + garis tepi (sisi belakang yang digembungkan)
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, W, H);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.peta); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.txWajah); gl.activeTexture(gl.TEXTURE0);
    lukis(this.pR, this.pJ, vp, 0, 0);
    gl.cullFace(gl.FRONT); lukis(this.pR, this.pJ, vp, 1, (tepiPx * cam.tinggi) / H); gl.cullFace(gl.BACK);
    gl.disable(gl.SCISSOR_TEST); gl.bindVertexArray(null);
    return { kv, sx: 0, sy: kv.height - H, vp };
  }
}
export { len, sub };
