// Penggambar figur vinil (WebGL2): cahaya studio lembut, kilap softbox, bayangan hangat, dan tangan bertulang.
import { kamera, orto, lihat, m4, norm, mad } from './mat.js';

const JUMLAH_BAHAN = 12;
const KELUARAN = `out vec3 vN; out vec3 vP; out vec4 vL; out vec3 vWarna; out vec3 vAsal; out vec3 vNa; out vec4 vBahan; out vec2 vUV; out float vAO; out float vSj; flat out int vJari; flat out int vJenis;
uniform mat4 uVP; uniform mat4 uLampu;
void selesai(vec3 p, vec3 n){ vP = p; vN = n; vL = uLampu * vec4(p, 1.); gl_Position = uVP * vec4(p, 1.); }
`;
const KEPALA = '#version 300 es\nprecision highp float; precision highp int;\n';
// Kepala dan badan. Kepala berputar pada leher; kerudung dan rambut panjang di bawahnya ikut melentur.
const VS_DIAM = KEPALA + KELUARAN + `
layout(location=0) in vec3 aP; layout(location=1) in float aB; layout(location=2) in float aT; layout(location=3) in vec3 aN; layout(location=4) in vec2 aS;
uniform vec3 uLo; uniform vec3 uUk; uniform mat3 uR; uniform vec3 uPoros; uniform vec3 uGeser; uniform vec2 uLentur; uniform vec2 uAyun; uniform vec3 uWarna[${JUMLAH_BAHAN}]; uniform vec4 uBahan[${JUMLAH_BAHAN}];
void main(){
  vec3 a = uLo + aP * uUk; float w = smoothstep(uLentur.x, uLentur.y, a.y); int b = int(aB + .5);
  vWarna = uWarna[b]; vBahan = uBahan[b]; vUV = vec2(aS.x * aS.y, aS.y); vAO = aT; vAsal = a; vNa = aN; vSj = -9.; vJari = 0; vJenis = b == 0 ? 1 : 0;
  vec3 p = mix(a, uR * (a - uPoros) + uPoros, w) + uGeser; if (b == 1) { float k = clamp((4. - a.y) / 36., 0., 1.); p.xz += uAyun * k * k * (1. + .5 * sin(a.x * .35 + a.y * .16)); }   // rambut panjang ikut berayun
  selesai(p, normalize(mix(aN, uR * aN, w)));
}`;
// Tangan: satu jaring utuh yang ditekuk 33 tulang (tiap sendi punya tulang setengah sudut supaya buku jarinya tetap bulat)
const VS_TANGAN = KEPALA + KELUARAN + `
layout(location=0) in vec3 aP; layout(location=1) in float aB; layout(location=2) in float aT; layout(location=3) in vec3 aN; layout(location=4) in vec4 aI; layout(location=5) in vec4 aW;
uniform vec3 uLo; uniform vec3 uUk; uniform vec4 uTulang[99]; uniform mat3 uR; uniform vec3 uT; uniform vec3 uS; uniform vec3 uKulit; uniform vec3 uDalam;
void main(){
  vec3 a = uLo + aP * uUk; vec4 r0 = vec4(0.), r1 = vec4(0.), r2 = vec4(0.);
  for (int i = 0; i < 4; i++) { int k = int(aI[i] + .5) * 3; r0 += aW[i] * uTulang[k]; r1 += aW[i] * uTulang[k + 1]; r2 += aW[i] * uTulang[k + 2]; }
  vec3 p = vec3(dot(r0, vec4(a, 1.)), dot(r1, vec4(a, 1.)), dot(r2, vec4(a, 1.))), n = vec3(dot(r0.xyz, aN), dot(r1.xyz, aN), dot(r2.xyz, aN));
  vWarna = mix(uKulit, uDalam, smoothstep(-.1, .75, aN.z)); vBahan = vec4(.50, .42, 0., 1.); vUV = vec2(0.); vAO = mix(.82, 1., smoothstep(-4., -1.4, a.y)); vAsal = a; vNa = aN; vJari = int(aB + .5); vSj = aT / 16. - 8.; vJenis = 2;
  selesai(uR * (p * uS) + uT, normalize(uR * (n * sign(uS))));
}`;
// Lengan baju: tabung yang mengikuti garis bahu, siku, manset. Lebar, kerutan, dan mansetnya dihitung di sini.
const VS_LENGAN = KEPALA + KELUARAN + `
layout(location=0) in vec2 aUV;
uniform vec3 uA; uniform vec3 uE; uniform vec3 uB; uniform vec3 uBidang; uniform float uTekuk; uniform vec3 uBaju; uniform vec3 uBajuManset; uniform vec4 uKain; uniform vec4 uManset; uniform vec2 uGembung;
vec3 garis(float u, out vec3 T){
  vec3 a = uE - uA, b = uB - uE; float la = length(a), lb = length(b); a /= la; b /= lb; float c = .46 * min(la, lb); vec3 P = uE - a * c, Q = uE + b * c;
  float lc = (length(Q - P) + 2. * c) * .5, s = u * (la + lb - 2. * c + lc);
  if (s < la - c) { T = a; return uA + a * s; } s -= la - c;
  if (s < lc) { float t = s / lc; T = normalize(mix(a, b, t)); return mix(mix(P, uE, t), mix(uE, Q, t), t); } s -= lc; T = b; return Q + b * s;
}
float lebar(float u, float v){
  float r = mix(4.75, 4.3, smoothstep(.08, .36, u)); r += uGembung.x * exp(-pow((u - .74) / .13, 2.)); r = mix(r, 3.46, smoothstep(.80, .886, u));
  r += (.20 * sin(u * 104. + 1.7 * cos(v + 1.)) + .13 * sin(u * 61. - 2.3 * sin(v))) * exp(-pow((u - .835) / .045, 2.)) + uTekuk * (.40 * sin((u - .5) * 58. + .7 * sin(v)) * (.5 + .5 * cos(v)) - .25 * cos(v)) * exp(-pow((u - .5) / .09, 2.)) + .10 * sin(u * 33. + 2. * cos(v - .8)) * smoothstep(.10, .25, u) * (1. - smoothstep(.70, .85, u));
  r += uGembung.y * smoothstep(.888, .902, u) * (1. - smoothstep(.972, .986, u)); r = mix(r, 1.7, smoothstep(.982, 1., u)); return r * sqrt(clamp(1. - pow(1. - min(u / .135, 1.), 2.), 0.004, 1.));
}
vec3 kulit(float u, float v){ vec3 T, c = garis(clamp(u, 0., 1.), T), N = cross(uBidang, T); return c + lebar(u, v) * (cos(v) * N + sin(v) * uBidang); }
void main(){
  float u = aUV.x, v = aUV.y * 6.2831853, e = u > .5 ? -.004 : .004, m = step(.8955, u); vec3 p = kulit(u, v), du = (kulit(u + e, v) - p) / e, dv = kulit(u, v + .05) - p;
  vWarna = mix(uBaju, uBajuManset, m); vBahan = mix(uKain, uManset, m); vUV = vec2(v * 4.1, u * 31.); vAO = mix(.62, 1., smoothstep(.0, .16, u)) * (1. - .55 * smoothstep(.985, 1., u)) * (1. - .42 * exp(-pow((u - .889) / .009, 2.))); vAsal = vec3(0.); vNa = vec3(0.); vSj = -9.; vJari = 0; vJenis = 3;
  selesai(p, normalize(cross(dv, du)));
}`;
const FS = `#version 300 es
precision highp float; precision highp int; precision highp sampler2DShadow;
in vec3 vN; in vec3 vP; in vec4 vL; in vec3 vWarna; in vec3 vAsal; in vec3 vNa; in vec4 vBahan; in vec2 vUV; in float vAO; in float vSj; flat in int vJari; flat in int vJenis;
uniform vec3 uArah; uniform vec3 uMata; uniform sampler2DShadow uPeta; uniform sampler2D uWajah; uniform vec4 uKotak; uniform vec4 uBola; uniform vec3 uUjung[5];
out vec4 o;
const vec2 CUPLIK[16] = vec2[](vec2(-0.1265, -0.9761), vec2(0.2537, 0.8089), vec2(0.8971, -0.1972), vec2(-0.7123, 0.2940), vec2(0.1768, 0.0000), vec2(-0.2258, 0.2068), vec2(0.0346, -0.3938), vec2(0.2846, 0.3712), vec2(-0.5222, -0.0924), vec2(0.4947, -0.3147), vec2(-0.1655, 0.6155), vec2(-0.3156, -0.6076), vec2(0.6846, 0.2500), vec2(0.3434, -0.7337), vec2(-0.7647, -0.4432), vec2(-0.5475, 0.7788));
float bayang(float d){
  vec3 q = vL.xyz * .5 + .5; float b = .0014 + .0035 * (1. - max(d, 0.)), a = .9 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))), s = 0.;
  float ca = cos(a), sa = sin(a); mat2 m = mat2(ca, sa, -sa, ca) * .0135; q.z -= b;
  for (int i = 0; i < 4; i++) s += textureLod(uPeta, vec3(q.xy + m * CUPLIK[i], q.z), 0.);
  if (s < .01 || s > 3.99) return s * .25;   // sepenuhnya teduh atau terang
  for (int i = 4; i < 16; i++) s += textureLod(uPeta, vec3(q.xy + m * CUPLIK[i], q.z), 0.); return smoothstep(.04, .96, s / 16.);
}
float relief(int tk, vec2 q){
  if (tk == 1) return (sin(q.x * 31. + .4) * .5 + sin(q.x * 47. + 2.1) * .28 + sin(q.x * 14. + 1.3) * .8) * .062;
  if (tk == 2) return .075 * sqrt(abs(sin(3.14159 * q.x)));
  if (tk == 3) { float k = abs(fract(q.x) - .5), r = fract(q.y * 1.15 + k * 1.3); return .095 * smoothstep(.0, .40, r) * smoothstep(1., .60, r) * (1. - smoothstep(.34, .5, k)); }
  return .0065 * sin(6.28318 * q.x) * sin(6.28318 * q.y);
}
void main(){
  vec3 n = normalize(vN), v = normalize(uMata - vP), dasar = vWarna; float kilap = vBahan.x, kasar = vBahan.y, kulit = vJenis == 1 || vJenis == 2 ? 1. : 0., bola = 0., tepi = 1.;
  int tk = int(vBahan.z + .5);
  // Tekstur halus sebagai relief: 1 serat rambut, 2 rib, 3 rajut, 4 tenun. Memudar sendiri saat figur tampil kecil.
  vec2 q = tk == 1 ? vec2(vUV.x / max(vUV.y, .001), 0.) : vJenis == 0 && tk > 1 ? vec2(atan(vAsal.x, vAsal.z + .4) * 10.5, vAsal.y) : vUV; float lintang = q.x; q /= max(vBahan.w, .05); vec2 qx = dFdx(q), qy = dFdy(q);
  vec3 dx = dFdx(vP), dy = dFdy(vP), r1 = cross(dy, n), r2 = cross(n, dx); float det = dot(dx, r1), sd = sign(det), rapat = max(abs(qx.x) + abs(qy.x), abs(qx.y) + abs(qy.y)); vec3 gs = sd * (qx.x * r1 + qy.x * r2);
  if (tk > 0) {
    float pudar = tk == 1 ? 1. - smoothstep(.016, .036, rapat) : 1. - smoothstep(.16, .42, rapat), g = min(lintang, 1. - lintang), h0 = relief(tk, q); vec2 e = vec2(tk == 1 ? .004 : .04, 0.), gh = vec2(relief(tk, q + e.xy) - h0, tk > 2 ? relief(tk, q + e.yx) - h0 : 0.) / e.x * pudar;
    if (tk == 1) { gh *= smoothstep(.02, .16, g); tepi = mix(.80, 1., smoothstep(.0, .15, g)); } else if (tk == 2) tepi = mix(1., mix(.74, 1., h0 * h0 / .0056), pudar); else if (tk == 3) tepi = mix(1., mix(.76, 1.03, h0 / .095), pudar);
    n = normalize(abs(det) * n - gh.x * gs - gh.y * sd * (qx.y * r1 + qy.y * r2));
  }
  if (vJenis == 1 && vNa.z > .0) {
    vec4 t = texture(uWajah, vec2((vAsal.x - uKotak.x) / uKotak.z, 1. - (vAsal.y - uKotak.y) / uKotak.w)); dasar = mix(dasar, t.rgb, smoothstep(.10, .32, vNa.z));
    vec2 e = vec2(abs(vAsal.x) - uBola.x, vAsal.y - uBola.y) / uBola.zw; bola = (1. - smoothstep(.80, 1.0, length(e))) * step(.2, vNa.z); e.x *= sign(vAsal.x); n = normalize(n + bola * vec3(e * .34, 0.));
  }
  if (vJenis == 2) { float u = smoothstep(-.05, .05, vSj + .75); dasar = mix(dasar, uUjung[vJari], u); kilap = mix(kilap, 1.1, u); kasar = mix(kasar, .20, u); dasar *= 1. - .30 * smoothstep(.10, .0, abs(vSj + .78)); }
  float d = dot(n, uArah), dv = max(dot(n, v), 0.), s = d < -.36 ? 0. : mix(bayang(d), 1., vJenis == 1 ? .30 : 0.), w = clamp((d + .36) / 1.36, 0., 1.); w = mix(w, w * w * (3. - 2. * w), .45);
  float at = mix(pow(vAO, 1.25), 1., bola); vec3 ao = mix(mix(vec3(.47, .41, .42), vec3(.70, .42, .33), kulit), vec3(1.), at), langit = mix(vec3(.76, .67, .64), vec3(.99, 1., 1.02), n.y * .5 + .5);
  vec3 c = dasar * tepi * (langit * ao * .70 + vec3(1., .965, .92) * w * mix(mix(vec3(.36, .31, .34), vec3(.66, .30, .18), kulit), vec3(1.), s) * mix(.55, 1., vAO) * .50);
  c += kulit * dasar * dasar * vec3(.30, .09, .04) * smoothstep(-.50, .05, d) * (1. - smoothstep(.05, .60, d)) * mix(.45, 1., vAO) * (1. - bola);   // cahaya merembes di kulit
  c *= mix(vJenis == 2 ? vec3(.74, .48, .40) : vec3(.90, .84, .84), vec3(1.), smoothstep(.0, vJenis == 2 ? .50 : .30, dv) * (1. - bola) + bola);         // tepi menggelap lembut: jari mudah dibedakan
  vec3 hv = normalize(uArah + v);
  if (tk == 1 && dot(gs, gs) > det * det * 1e-4) { vec3 T = normalize(cross(n, normalize(gs))); float a = dot(T, normalize(hv + n * .18)), a2 = dot(T, normalize(hv - n * .10)); c += (dasar * .55 + .45) * (pow(sqrt(max(0., 1. - a * a)), 54.) * .30 + pow(sqrt(max(0., 1. - a2 * a2)), 14.) * .085) * w * mix(.35, 1., s) * vAO * kilap; }   // kilau memanjang mengikuti helai
  else { float F = .04 + .96 * pow(1. - dv, 5.); vec3 r = reflect(-v, n); c += (pow(max(dot(n, hv), 0.), mix(120., 9., kasar)) * mix(.55, .10, kasar) + smoothstep(.35, .95, dot(r, vec3(-.483, .638, .599))) * F * 1.4) * kilap * mix(.3, 1., s) * vAO * (1. - bola); }
  float bulu = pow(1. - dv, 3.); c += (tk > 1 ? dasar * .34 : vec3(.13)) * bulu * vAO * (.45 + .55 * n.y * .5 + .275) * (vJenis == 2 ? .35 : 1.) * (1. - bola);   // serat kain menangkap cahaya di tepi
  c += dasar * vec3(1., .95, .90) * pow(1. - dv, 2.5) * max(dot(n, vec3(.72, .30, -.62)), 0.) * .85 * vAO;   // cahaya tepi dari belakang kanan
  c = mix(c, .78 + (c - .78) / (1. + 1.75 * (c - .78)), step(.78, c)); o = vec4(pow(min(c, 1.), vec3(1. / 2.2)), 1.);
}`;
const FS_BAYANG = '#version 300 es\nprecision mediump float; out vec4 o; void main(){ o = vec4(1.); }';

export const linier = (c) => c.map((v) => (v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4));

/** Membuka berkas tokoh: kepala JSON, lalu tiap bagian sebagai simpul 14 atau 20 bita dan nomor segitiga. */
export async function bukaPaket(url) {
  const r = await fetch(url); if (!r.ok) throw new Error('paket ' + r.status);
  const b = await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), n = new DataView(b).getUint32(0, true), info = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n)));
  const isi = new Uint8Array(b, 4 + n), lebar = info.tempat ? 14 : 20;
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
      at(0, 3, gl.UNSIGNED_SHORT, true, 0); at(1, 1, gl.UNSIGNED_BYTE, false, 6); at(2, 1, gl.UNSIGNED_BYTE, q.lebar === 14, 7); at(3, 3, gl.BYTE, true, 8); if (q.lebar === 20) { at(4, 4, gl.UNSIGNED_BYTE, false, 12); at(5, 4, gl.UNSIGNED_BYTE, true, 16); } else at(4, 2, gl.UNSIGNED_BYTE, true, 11);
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
      u = pakai(this['lengan' + akhir]); gl.bindVertexArray(this.vaoL); gl.uniform2fv(u.uGembung, a.gembung); if (u.uBaju) { gl.uniform3fv(u.uBaju, a.baju); gl.uniform3fv(u.uBajuManset, a.bajuManset); gl.uniform4fv(u.uKain, a.kain); gl.uniform4fv(u.uManset, a.manset); }
      for (const l of a.lengan) { gl.uniform3fv(u.uA, l.A); gl.uniform3fv(u.uE, l.E); gl.uniform3fv(u.uB, l.B); gl.uniform3fv(u.uBidang, l.bidang); gl.uniform1f(u.uTekuk, l.tekuk); gl.drawElements(gl.TRIANGLES, this.nL, gl.UNSIGNED_SHORT, 0); }
      u = pakai(this['diam' + akhir]); gl.uniform3fv(u.uLo, T.lo); gl.uniform3fv(u.uUk, T.uk); u.uWarna && gl.uniform3fv(u.uWarna, a.warna); u.uBahan && gl.uniform4fv(u.uBahan, a.bahan); gl.uniform3fv(u.uPoros, a.poros);
      for (const [n, R, g, l] of [['kepala', a.kepala, a.geserKepala, a.lentur], ['badan', [1, 0, 0, 0, 1, 0, 0, 0, 1], a.geserBadan, [900, 901]]]) { gl.uniformMatrix3fv(u.uR, false, R); gl.uniform3fv(u.uGeser, g); gl.uniform2fv(u.uLentur, l); gl.uniform2fv(u.uAyun, a.ayun); gl.bindVertexArray(T.isi[n].vao); gl.drawElements(gl.TRIANGLES, T.isi[n].n, gl.UNSIGNED_SHORT, 0); }
    };
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb); gl.viewport(0, 0, 1024, 1024); gl.clearDepth(1); gl.clear(gl.DEPTH_BUFFER_BIT); gl.cullFace(gl.BACK); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 3); lukis('B', lampu); gl.disable(gl.POLYGON_OFFSET_FILL);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.txWajah); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.peta); lukis('', vp); gl.disable(gl.SCISSOR_TEST); gl.bindVertexArray(null);
    return { kv, sx: 0, sy: kv.height - H, vp };
  }
}
