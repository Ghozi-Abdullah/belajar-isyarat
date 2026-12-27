// Penggambar figur vinil (WebGL2): cahaya studio lembut, kilap softbox, bayangan hangat, dan tangan bertulang.
import { kamera, orto, lihat, m4, norm, mad } from './mat.js';

const KELUARAN = `out vec3 vN; out vec3 vP; out vec4 vL; out vec3 vWarna; out vec3 vAsal; out vec3 vNa; out vec3 vBahan; out float vAO; out float vSj; flat out int vJari; flat out int vJenis;
uniform mat4 uVP; uniform mat4 uLampu;
void selesai(vec3 p, vec3 n){ vP = p; vN = n; vL = uLampu * vec4(p, 1.); gl_Position = uVP * vec4(p, 1.); }
`;
const KEPALA = '#version 300 es\nprecision highp float; precision highp int;\n';
// Kepala dan badan. Kepala berputar pada leher; kain kerudung di bawahnya ikut melentur.
const VS_DIAM = KEPALA + KELUARAN + `
layout(location=0) in vec3 aP; layout(location=1) in float aB; layout(location=2) in float aT; layout(location=3) in vec3 aN;
uniform vec3 uLo; uniform vec3 uUk; uniform mat3 uR; uniform vec3 uPoros; uniform vec3 uGeser; uniform vec2 uLentur; uniform vec3 uWarna[9]; uniform vec2 uBahan[9];
void main(){
  vec3 a = uLo + aP * uUk; float w = smoothstep(uLentur.x, uLentur.y, a.y); int b = int(aB + .5);
  vWarna = uWarna[b]; vBahan = vec3(uBahan[b], b == 0 ? 1. : 0.); vAO = aT; vAsal = a; vNa = aN; vSj = -9.; vJari = 0; vJenis = b == 0 ? 1 : 0;
  selesai(mix(a, uR * (a - uPoros) + uPoros, w) + uGeser, normalize(mix(aN, uR * aN, w)));
}`;
// Tangan: satu jaring utuh yang ditekuk 33 tulang (tiap sendi punya tulang setengah sudut supaya buku jarinya tetap bulat)
const VS_TANGAN = KEPALA + KELUARAN + `
layout(location=0) in vec3 aP; layout(location=1) in float aB; layout(location=2) in float aT; layout(location=3) in vec3 aN; layout(location=4) in vec4 aI; layout(location=5) in vec4 aW;
uniform vec3 uLo; uniform vec3 uUk; uniform vec4 uTulang[99]; uniform mat3 uR; uniform vec3 uT; uniform vec3 uS; uniform vec3 uKulit; uniform vec3 uDalam;
void main(){
  vec3 a = uLo + aP * uUk; vec4 r0 = vec4(0.), r1 = vec4(0.), r2 = vec4(0.);
  for (int i = 0; i < 4; i++) { int k = int(aI[i] + .5) * 3; r0 += aW[i] * uTulang[k]; r1 += aW[i] * uTulang[k + 1]; r2 += aW[i] * uTulang[k + 2]; }
  vec3 p = vec3(dot(r0, vec4(a, 1.)), dot(r1, vec4(a, 1.)), dot(r2, vec4(a, 1.))), n = vec3(dot(r0.xyz, aN), dot(r1.xyz, aN), dot(r2.xyz, aN));
  vWarna = mix(uKulit, uDalam, smoothstep(-.1, .75, aN.z)); vBahan = vec3(.85, .30, 1.); vAO = mix(.82, 1., smoothstep(-4., -1.4, a.y)); vAsal = a; vNa = aN; vJari = int(aB + .5); vSj = aT / 16. - 8.; vJenis = 2;
  selesai(uR * (p * uS) + uT, normalize(uR * (n * sign(uS))));
}`;
// Lengan baju: tabung yang mengikuti garis bahu, siku, manset. Lebar, kerutan, dan mansetnya dihitung di sini.
const VS_LENGAN = KEPALA + KELUARAN + `
layout(location=0) in vec2 aUV;
uniform vec3 uA; uniform vec3 uE; uniform vec3 uB; uniform vec3 uBidang; uniform float uTekuk; uniform vec3 uBaju; uniform vec2 uKain;
vec3 garis(float u, out vec3 T){
  vec3 a = uE - uA, b = uB - uE; float la = length(a), lb = length(b); a /= la; b /= lb; float c = .46 * min(la, lb); vec3 P = uE - a * c, Q = uE + b * c;
  float lc = (length(Q - P) + 2. * c) * .5, s = u * (la + lb - 2. * c + lc);
  if (s < la - c) { T = a; return uA + a * s; } s -= la - c;
  if (s < lc) { float t = s / lc; T = normalize(mix(a, b, t)); return mix(mix(P, uE, t), mix(uE, Q, t), t); } s -= lc; T = b; return Q + b * s;
}
float lebar(float u, float v){
  float r = mix(4.75, 4.2, smoothstep(.08, .36, u)); r = mix(r, 4.4, smoothstep(.55, .80, u)); r = mix(r, 3.62, smoothstep(.82, .888, u));
  r += .24 * sin(u * 118. + 1.6 * cos(v + 1.)) * exp(-pow((u - .845) / .035, 2.)) + uTekuk * (.42 * sin((u - .5) * 62.) * (.5 + .5 * cos(v)) - .25 * cos(v)) * exp(-pow((u - .5) / .085, 2.));
  r += .30 * smoothstep(.890, .902, u) * (1. - smoothstep(.972, .986, u)); r = mix(r, 1.7, smoothstep(.982, 1., u)); return r * sqrt(clamp(1. - pow(1. - min(u / .09, 1.), 2.), 0.004, 1.));
}
vec3 kulit(float u, float v){ vec3 T, c = garis(clamp(u, 0., 1.), T), N = cross(uBidang, T); return c + lebar(u, v) * (cos(v) * N + sin(v) * uBidang); }
void main(){
  float u = aUV.x, v = aUV.y * 6.2831853, e = u > .5 ? -.004 : .004; vec3 p = kulit(u, v), du = (kulit(u + e, v) - p) / e, dv = kulit(u, v + .05) - p;
  vWarna = uBaju; vBahan = vec3(uKain, 0.); vAO = mix(.70, 1., smoothstep(.0, .16, u)) * (1. - .55 * smoothstep(.985, 1., u)) * (1. - .28 * exp(-pow((u - .888) / .008, 2.))); vAsal = vec3(0.); vNa = vec3(0.); vSj = -9.; vJari = 0; vJenis = 0;
  selesai(p, normalize(cross(dv, du)));
}`;
const FS = `#version 300 es
precision highp float; precision highp int; precision highp sampler2DShadow;
in vec3 vN; in vec3 vP; in vec4 vL; in vec3 vWarna; in vec3 vAsal; in vec3 vNa; in vec3 vBahan; in float vAO; in float vSj; flat in int vJari; flat in int vJenis;
uniform vec3 uArah; uniform vec3 uMata; uniform sampler2DShadow uPeta; uniform sampler2D uWajah; uniform vec4 uKotak; uniform vec4 uBola; uniform vec3 uUjung[5];
out vec4 o;
const vec2 CUPLIK[16] = vec2[](vec2(-0.1265, -0.9761), vec2(0.2537, 0.8089), vec2(0.8971, -0.1972), vec2(-0.7123, 0.2940), vec2(0.1768, 0.0000), vec2(-0.2258, 0.2068), vec2(0.0346, -0.3938), vec2(0.2846, 0.3712), vec2(-0.5222, -0.0924), vec2(0.4947, -0.3147), vec2(-0.1655, 0.6155), vec2(-0.3156, -0.6076), vec2(0.6846, 0.2500), vec2(0.3434, -0.7337), vec2(-0.7647, -0.4432), vec2(-0.5475, 0.7788));
float bayang(float d){
  vec3 q = vL.xyz * .5 + .5; float b = .0014 + .0035 * (1. - max(d, 0.)), a = .9 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))), s = 0.;
  float ca = cos(a), sa = sin(a); mat2 m = mat2(ca, sa, -sa, ca) * .0115; q.z -= b;
  for (int i = 0; i < 4; i++) s += textureLod(uPeta, vec3(q.xy + m * CUPLIK[i], q.z), 0.);
  if (s < .01 || s > 3.99) return s * .25;   // sepenuhnya teduh atau terang
  for (int i = 4; i < 16; i++) s += textureLod(uPeta, vec3(q.xy + m * CUPLIK[i], q.z), 0.); return smoothstep(.04, .96, s / 16.);
}
// Pantulan dua lampu studio berbentuk kotak. k = kekasaran permukaan
vec3 studio(vec3 r, float k){
  float s = mix(.035, .55, k), c = dot(r, vec3(-0.48337, 0.63805, 0.59938)), x = 0., y = 0.;
  if (c > 0.) { vec2 q = vec2(dot(r, vec3(0.77841, -0.00000, 0.62775)), dot(r, vec3(0.40053, 0.77000, -0.49666))) / max(c, .05); x = smoothstep(s, -s, abs(q.x) - .34) * smoothstep(s, -s, abs(q.y) - .26); }
  c = dot(r, vec3(0.88721, 0.20633, 0.41266));
  if (c > 0.) { vec2 q = vec2(dot(r, vec3(0.42173, 0.00000, -0.90672)), dot(r, vec3(-0.18708, 0.97848, -0.08701))) / max(c, .05); y = smoothstep(s, -s, abs(q.x) - .10) * smoothstep(s, -s, abs(q.y) - .55); }
  return vec3(1., .985, .955) * x + vec3(1., .88, .76) * y * .55;
}
void main(){
  vec3 n = normalize(vN), v = normalize(uMata - vP), dasar = vWarna; float kilap = vBahan.x, kasar = vBahan.y, bola = 0.;
  if (vJenis == 1 && vNa.z > .0) {
    vec4 t = texture(uWajah, vec2((vAsal.x - uKotak.x) / uKotak.z, 1. - (vAsal.y - uKotak.y) / uKotak.w)); dasar = mix(dasar, t.rgb, smoothstep(.10, .32, vNa.z));
    vec2 q = vec2(abs(vAsal.x) - uBola.x, vAsal.y - uBola.y) / uBola.zw; bola = (1. - smoothstep(.84, 1.0, length(q))) * step(.2, vNa.z); q.x *= sign(vAsal.x); n = normalize(n + bola * vec3(q * .42, 0.)); kilap = mix(kilap, 1.5, bola); kasar = mix(kasar, .02, bola);
  }
  if (vJenis == 2) { float u = smoothstep(-.05, .05, vSj + .75); dasar = mix(dasar, uUjung[vJari], u); kilap = mix(kilap, 1.25, u); kasar = mix(kasar, .14, u); dasar *= 1. - .30 * smoothstep(.10, .0, abs(vSj + .78)); }
  float d = dot(n, uArah), dv = max(dot(n, v), 0.), s = d < -.32 ? 0. : mix(bayang(d), 1., vJenis == 1 ? .30 : 0.), w = clamp((d + .30) / 1.30, 0., 1.); w = w * w * (3. - 2. * w) * .35 + w * .65;
  float at = mix(vAO, 1., .12); vec3 ao = mix(vec3(.66, .36, .24), vec3(1.), at), langit = mix(vec3(.80, .66, .58), vec3(1., .985, .97), n.y * .5 + .5);
  vec3 c = dasar * (langit * ao * .74 + vec3(1., .955, .89) * w * mix(mix(vec3(.24, .13, .09), vec3(.62, .24, .10), vBahan.z), vec3(1.), s) * mix(.62, 1., vAO) * .54);
  c += dasar * dasar * vec3(.40, .15, .06) * smoothstep(-.50, .05, d) * (1. - smoothstep(.05, .60, d)) * mix(.45, 1., vAO) * (1. - bola);   // cahaya merembes di garis bayang
  c *= mix(vJenis == 2 ? vec3(.66, .38, .29) : vec3(.88, .72, .62), vec3(1.), smoothstep(.0, vJenis == 2 ? .52 : .34, dv) * (1. - bola) + bola);         // tepi menggelap hangat: jari mudah dibedakan
  vec3 h = normalize(uArah + v); float F = .045 + .955 * pow(1. - dv, 5.);
  c += studio(reflect(-v, n), kasar) * F * kilap * 5.6 * mix(.35, 1., s) * vAO + vec3(1., .97, .92) * pow(max(dot(n, h), 0.), mix(90., 18., kasar)) * kilap * .10 * s;
  c += vec3(1., .95, .88) * pow(1. - dv, 3.) * (.30 + .70 * max(n.y, 0.)) * .17 * vAO * (vJenis == 2 ? .5 : 1.);
  c = mix(c, .86 + (c - .86) / (1. + 1.9 * (c - .86)), step(.86, c)); o = vec4(pow(min(c, 1.), vec3(1. / 2.2)), 1.);
}`;
const FS_BAYANG = '#version 300 es\nprecision mediump float; out vec4 o; void main(){ o = vec4(1.); }';

export const linier = (c) => c.map((v) => (v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4));

/** Membuka berkas tokoh: kepala JSON, lalu tiap bagian sebagai simpul 12 atau 20 bita dan nomor segitiga. */
export async function bukaPaket(url) {
  const r = await fetch(url); if (!r.ok) throw new Error('paket ' + r.status);
  const b = await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), n = new DataView(b).getUint32(0, true), info = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n)));
  const isi = new Uint8Array(b, 4 + n), lebar = info.tempat ? 12 : 20;
  const bagian = info.bagian.map((p) => {
    const v = new Uint8Array(p.n * lebar), o = p.pos; for (let k = 0; k < lebar; k++) for (let i = 0, a = o + k * p.n; i < p.n; i++) v[i * lebar + k] = isi[a + i];
    const ix = new Uint16Array(p.i), z = o + p.n * lebar; let l = 0; for (let i = 0; i < p.i; i++) { const q = isi[z + i] | (isi[z + p.i + i] << 8); l += (q >> 1) ^ -(q & 1); ix[i] = l; }
    return { nama: p.nama, v, ix };
  });
  return { lo: info.lo, uk: info.uk, lebar, bagian };
}

export class Gambar {
  constructor() {
    const kv = document.createElement('canvas'), gl = kv.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: 'low-power' });
    if (!gl || typeof DecompressionStream === 'undefined') throw new Error('webgl2');
    this.kv = kv; this.gl = gl; this.paket = new Map();
    for (const [n, vs] of [['diam', VS_DIAM], ['tangan', VS_TANGAN], ['lengan', VS_LENGAN]]) { this[n] = this.prog(vs, FS); this[n + 'B'] = this.prog(vs, FS_BAYANG); }
    this.siapLengan(); this.siapPeta(); this.txWajah = gl.createTexture();
    kv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.hilang = true; }); kv.addEventListener('webglcontextrestored', () => this.saatPulih?.());
  }
  prog(vs, fs) {
    const gl = this.gl, p = gl.createProgram();
    [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([t, s]) => { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); });
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[a] = gl.getUniformLocation(p, a); } return { p, u };
  }
  siapLengan() {
    const gl = this.gl, K = 26, U = [], v = [], ix = []; for (let i = 0; i <= 40; i++) U.push(i / 40 * .80); for (let i = 1; i <= 34; i++) U.push(.80 + i / 34 * .20);
    U.forEach((u) => { for (let k = 0; k <= K; k++) v.push(u, k / K); }); for (let r = 0; r < U.length - 1; r++) for (let k = 0; k < K; k++) { const a = r * (K + 1) + k, b = a + K + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); }
    this.vaoL = gl.createVertexArray(); this.nL = ix.length; gl.bindVertexArray(this.vaoL); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW); gl.bindVertexArray(null);
  }
  siapPeta() {
    const gl = this.gl; this.peta = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.peta); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, 1024, 1024);
    [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));
    this.fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this.peta, 0); gl.drawBuffers([gl.NONE]); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  tambahPaket(nama, q) {
    const gl = this.gl, isi = {};
    for (const b of q.bagian) {
      const vao = gl.createVertexArray(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, b.v, gl.STATIC_DRAW);
      const at = (l, n, t, nm, o) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, t, nm, q.lebar, o); };
      at(0, 3, gl.UNSIGNED_SHORT, true, 0); at(1, 1, gl.UNSIGNED_BYTE, false, 6); at(2, 1, gl.UNSIGNED_BYTE, q.lebar === 12, 7); at(3, 3, gl.BYTE, true, 8); if (q.lebar === 20) { at(4, 4, gl.UNSIGNED_BYTE, false, 12); at(5, 4, gl.UNSIGNED_BYTE, true, 16); }
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, b.ix, gl.STATIC_DRAW); isi[b.nama] = { vao, n: b.ix.length };
    }
    gl.bindVertexArray(null); this.paket.set(nama, { lo: q.lo, uk: q.uk, isi });
  }
  wajah(kv) {
    const gl = this.gl; gl.bindTexture(gl.TEXTURE_2D, this.txWajah); gl.texImage2D(gl.TEXTURE_2D, 0, gl.SRGB8_ALPHA8, gl.RGBA, gl.UNSIGNED_BYTE, kv); gl.generateMipmap(gl.TEXTURE_2D);
    [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));
  }
  /** a = hasil susun() dari orang.js */
  render(a, cam, W, H) {
    const gl = this.gl, kv = this.kv, T = this.paket.get(a.tokoh), G = this.paket.get('tangan'); if (this.hilang || !T || !G) return null;
    if (kv.width < W || kv.height < H) { kv.width = Math.max(kv.width, W); kv.height = Math.max(kv.height, H); }
    const { mata, vp } = kamera(cam, W / H), arah = norm([-0.44, 0.70, 0.66]), pusat = [0, 1, 4], lampu = m4(orto(-46, 46, -46, 46, 10, 190), lihat(mad(pusat, arah, 100), pusat));
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE);
    const lukis = (akhir, VP) => {
      const pakai = (P) => { const u = P.u; gl.useProgram(P.p); gl.uniformMatrix4fv(u.uVP, false, VP); u.uLampu && gl.uniformMatrix4fv(u.uLampu, false, lampu); if (u.uArah) { gl.uniform3fv(u.uArah, arah); gl.uniform3fv(u.uMata, mata); gl.uniform1i(u.uPeta, 0); u.uWajah && gl.uniform1i(u.uWajah, 1); u.uKotak && gl.uniform4fv(u.uKotak, a.kotak); u.uBola && gl.uniform4fv(u.uBola, a.bola); u.uUjung && gl.uniform3fv(u.uUjung, a.ujung); } return u; };
      // Dari depan ke belakang, supaya bagian yang tertutup tidak ikut dihitung
      let u = pakai(this['tangan' + akhir]); gl.uniform3fv(u.uLo, G.lo); gl.uniform3fv(u.uUk, G.uk); u.uKulit && gl.uniform3fv(u.uKulit, a.kulit); u.uDalam && gl.uniform3fv(u.uDalam, a.dalam); gl.bindVertexArray(G.isi.tangan.vao);
      for (const t of a.tangan) { gl.uniform4fv(u.uTulang, t.tulang); gl.uniformMatrix3fv(u.uR, false, t.R); gl.uniform3fv(u.uT, t.T); gl.uniform3fv(u.uS, t.S); if (u.uUjung && t.ujung) gl.uniform3fv(u.uUjung, t.ujung); gl.frontFace(t.S[0] < 0 ? gl.CW : gl.CCW); gl.drawElements(gl.TRIANGLES, G.isi.tangan.n, gl.UNSIGNED_SHORT, 0); } gl.frontFace(gl.CCW);
      u = pakai(this['lengan' + akhir]); gl.bindVertexArray(this.vaoL); u.uBaju && gl.uniform3fv(u.uBaju, a.baju); u.uKain && gl.uniform2fv(u.uKain, a.kain);
      for (const l of a.lengan) { gl.uniform3fv(u.uA, l.A); gl.uniform3fv(u.uE, l.E); gl.uniform3fv(u.uB, l.B); gl.uniform3fv(u.uBidang, l.bidang); gl.uniform1f(u.uTekuk, l.tekuk); gl.drawElements(gl.TRIANGLES, this.nL, gl.UNSIGNED_SHORT, 0); }
      u = pakai(this['diam' + akhir]); gl.uniform3fv(u.uLo, T.lo); gl.uniform3fv(u.uUk, T.uk); u.uWarna && gl.uniform3fv(u.uWarna, a.warna); u.uBahan && gl.uniform2fv(u.uBahan, a.bahan); gl.uniform3fv(u.uPoros, a.poros);
      for (const [n, R, g, l] of [['kepala', a.kepala, a.geserKepala, a.lentur], ['badan', [1, 0, 0, 0, 1, 0, 0, 0, 1], a.geserBadan, [900, 901]]]) { gl.uniformMatrix3fv(u.uR, false, R); gl.uniform3fv(u.uGeser, g); gl.uniform2fv(u.uLentur, l); gl.bindVertexArray(T.isi[n].vao); gl.drawElements(gl.TRIANGLES, T.isi[n].n, gl.UNSIGNED_SHORT, 0); }
    };
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb); gl.viewport(0, 0, 1024, 1024); gl.clearDepth(1); gl.clear(gl.DEPTH_BUFFER_BIT); gl.cullFace(gl.BACK); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 3); lukis('B', lampu); gl.disable(gl.POLYGON_OFFSET_FILL);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.txWajah); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.peta); lukis('', vp); gl.disable(gl.SCISSOR_TEST); gl.bindVertexArray(null);
    return { kv, sx: 0, sy: kv.height - H, vp };
  }
}
