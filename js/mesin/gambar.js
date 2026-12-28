// Penggambar figur (WebGL2): cahaya studio yang sudah dipanggang, kilap softbox, bayangan tangan yang hangat, dan tangan bertulang.
import { kamera, orto, lihat, m4, norm, mad } from './mat.js';

const JUMLAH_BAHAN = 12;
const LAMPU_KUNCI = 'vec3(0.2462, 0.2322, 0.2176), vec3(0.0856, 0.0874, 0.0882), vec3(0.1836, 0.1782, 0.1718), vec3(-0.1554, -0.1490, -0.1420), vec3(-0.1382, -0.1342, -0.1294), vec3(0.1885, 0.1836, 0.1775), vec3(0.0136, 0.0131, 0.0124), vec3(-0.1695, -0.1634, -0.1565), vec3(-0.0378, -0.0358, -0.0337)', LAMPU_SISA = 'vec3(0.7913, 0.7727, 0.7665), vec3(0.2073, 0.2218, 0.2384), vec3(-0.3920, -0.3756, -0.3596), vec3(0.0388, 0.0535, 0.0709), vec3(0.0207, 0.0320, 0.0455), vec3(-0.2638, -0.2601, -0.2567), vec3(-0.0134, -0.0139, -0.0145), vec3(0.0675, 0.0536, 0.0379), vec3(0.0160, 0.0180, 0.0204)';   // dari alat/tokoh/cahaya.py
const KELUARAN = `out vec3 vN; out vec3 vP; out vec4 vL; out vec3 vWarna; out vec3 vAsal; out vec3 vNa; out vec4 vBahan; out vec2 vUV; out vec2 vT; out float vAO; out float vSj; flat out int vJari; flat out int vJenis; out vec3 vE; out vec3 vA; out vec3 vH;
uniform mat4 uVP; uniform mat4 uLampu;
void selesai(vec3 p, vec3 n){ vP = p; vN = n; vL = uLampu * vec4(p, 1.); gl_Position = uVP * vec4(p, 1.); }
`;
const KEPALA = '#version 300 es\nprecision highp float; precision highp int; precision highp sampler2D;\n';
// Kepala dan badan. Kepala berputar pada leher; kerudung dan rambut panjang di bawahnya ikut melentur.
// Kulit dan rambut diterangi per titik; kain memakai atlas berisi warna x cahaya, dibaca lewat aUV (bita yang sama dengan aE dan aSy).
const VS_DIAM = KEPALA + KELUARAN + `
layout(location=0) in vec3 aP; layout(location=1) in float aB; layout(location=2) in float aSx; layout(location=3) in vec3 aN; layout(location=4) in float aSy; layout(location=5) in vec3 aE; layout(location=6) in vec2 aUV;
uniform vec3 uLo; uniform vec3 uUk; uniform mat3 uR; uniform vec3 uPoros; uniform vec3 uGeser; uniform vec2 uLentur; uniform vec2 uAyun; uniform vec3 uWarna[${JUMLAH_BAHAN}]; uniform vec4 uBahan[${JUMLAH_BAHAN}]; uniform vec3 uMata;
void main(){
  vec3 a = uLo + aP * uUk; float w = smoothstep(uLentur.x, uLentur.y, a.y); int b = int(aB + .5);
  vWarna = uWarna[b]; vBahan = uBahan[b]; vUV = vec2(aSx * aSy, aSy); vT = aUV; vAO = 1.; vAsal = a; vNa = aN; vSj = -9.; vJari = 0; vJenis = b == 0 ? 1 : 0; vE = aE * aE * 2.; vec3 al = a - vec3(0., 37., -6.); al = normalize(al - aN * dot(al, aN) + vec3(0., -1e-3, 0.)); vA = mix(al, uR * al, w);   // arah serat rambut: menjauh dari pusar
  vec3 p = mix(a, uR * (a - uPoros) + uPoros, w) + uGeser; if (b == 1) { float k = clamp((4. - a.y) / 24., 0., 1.); p.xz += uAyun * k * k * (1. + .5 * sin(a.x * .35 + a.y * .16)); }   // rambut panjang ikut berayun
  vH = transpose(uR) * (uMata - p); selesai(p, normalize(mix(aN, uR * aN, w)));
}`;
// Tangan: satu jaring utuh yang ditekuk 33 tulang (tiap sendi punya tulang setengah sudut supaya buku jarinya tetap bulat)
const VS_TANGAN = KEPALA + KELUARAN + `
layout(location=0) in vec3 aP; layout(location=1) in float aB; layout(location=2) in float aT; layout(location=3) in vec3 aN; layout(location=4) in vec4 aI; layout(location=5) in vec4 aW; layout(location=6) in float aK;
uniform vec3 uLo; uniform vec3 uUk; uniform vec4 uTulang[99]; uniform mat3 uR; uniform vec3 uT; uniform vec3 uS; uniform vec3 uKulit; uniform vec3 uDalam;
void main(){
  vec3 a = uLo + aP * uUk; vec4 r0 = vec4(0.), r1 = vec4(0.), r2 = vec4(0.);
  for (int i = 0; i < 4; i++) { int k = int(aI[i] + .5) * 3; r0 += aW[i] * uTulang[k]; r1 += aW[i] * uTulang[k + 1]; r2 += aW[i] * uTulang[k + 2]; }
  vec3 p = vec3(dot(r0, vec4(a, 1.)), dot(r1, vec4(a, 1.)), dot(r2, vec4(a, 1.))), n = vec3(dot(r0.xyz, aN), dot(r1.xyz, aN), dot(r2.xyz, aN));
  vWarna = mix(uKulit, uDalam, smoothstep(-.1, .75, aN.z)); vBahan = vec4(.42, .46, 0., 1.); vUV = vec2(aK, 0.); vAO = mix(.82, 1., smoothstep(-4., -1.4, a.y)); vAsal = a; vNa = aN; vJari = int(aB + .5); vSj = aT / 16. - 8.; vJenis = 2; vE = vec3(1.); vA = vec3(0.); vT = vec2(0.); vH = vec3(0.);
  selesai(uR * (p * uS) + uT, normalize(uR * (n * sign(uS))));
}`;
// Lengan baju: tabung yang mengikuti garis bahu, siku, manset. Lipatan kainnya dibaca dari peta jari-jari (keliling x panjang); panjang manset tetap walau lengan memanjang.
const VS_LENGAN = KEPALA + KELUARAN + `
layout(location=0) in vec2 aUV;
uniform vec3 uA; uniform vec3 uE; uniform vec3 uB; uniform vec3 uBidang; uniform float uTekuk; uniform float uSisi; uniform vec3 uManset; uniform sampler2D uBesar;
float tot;
vec3 garis(float u, out vec3 T){
  vec3 a = uE - uA, b = uB - uE; float la = length(a), lb = length(b); a /= la; b /= lb; float c = .46 * min(la, lb); vec3 P = uE - a * c, Q = uE + b * c;
  float lc = (length(Q - P) + 2. * c) * .5; tot = la + lb - 2. * c + lc; float s = u * tot;
  if (s < la - c) { T = a; return uA + a * s; } s -= la - c;
  if (s < lc) { float t = s / lc; T = normalize(mix(a, b, t)); return mix(mix(P, uE, t), mix(uE, Q, t), t); } s -= lc; T = b; return Q + b * s;
}
float petaU(float u){ float z = (1. - u) * tot; return z < uManset.x ? 1. - z / uManset.x * (1. - uManset.y) : u * tot / (tot - uManset.x) * uManset.y; }
float lebar(float u, float v){
  float r = (2. + 5. * textureLod(uBesar, vec2(v * uSisi / 6.2831853, petaU(u) * .98958 + .00521), 0.).r) * mix(uManset.z, 1., smoothstep(.10, .46, u));
  r += uTekuk * (.36 * sin((u - .5) * 50. + .7 * sin(v)) * (.5 + .5 * cos(v)) - .24 * cos(v)) * exp(-pow((u - .5) / .10, 2.)); r = mix(r, .4, smoothstep(.988, 1., u)); return r * sqrt(clamp(1. - pow(1. - min(u / .12, 1.), 2.), 0.004, 1.));
}
vec3 kulit(float u, float v){ vec3 T, c = garis(clamp(u, 0., 1.), T), N = cross(uBidang, T); return c + lebar(u, v) * (cos(v) * N + sin(v) * uBidang); }
void main(){
  float u = aUV.x, v = aUV.y * 6.2831853, e = u > .5 ? -.006 : .006; vec3 p = kulit(u, v), Ta, du, dv; du = (kulit(u + e, v) - p) / e; dv = kulit(u, v + .07) - p;
  vWarna = vec3(1.); vBahan = vec4(.12, .85, 0., 1.); vUV = vec2(aUV.y * uSisi, petaU(u)); vT = vec2(0.); vAO = mix(.55, 1., smoothstep(.0, .20, u)) * (1. - .74 * smoothstep(.985, .9985, u)); vAsal = vec3(0.); vNa = vec3(0.); vSj = -9.; vJari = 0; vJenis = 3; vE = vec3(1.); vA = vec3(0.); vH = vec3(0.);
  garis(1., Ta); p -= Ta * 2.4 * smoothstep(.9885, 1., u);   // mulut manset cekung ke dalam
  selesai(p, normalize(cross(dv, du)));
}`;
// JENIS: 1 kepala dan badan, 2 tangan, 3 lengan
const FS = (JENIS) => `#version 300 es
#define JENIS ${JENIS}
precision highp float; precision highp int; precision highp sampler2DShadow; precision highp sampler2D;
in vec3 vN; in vec3 vP; in vec4 vL; in vec3 vWarna; in vec3 vAsal; in vec3 vNa; in vec4 vBahan; in vec2 vUV; in vec2 vT; in float vAO; in float vSj; flat in int vJari; flat in int vJenis; in vec3 vE; in vec3 vA; in vec3 vH;
uniform vec3 uArah; uniform vec3 uMata; uniform sampler2DShadow uPeta; uniform sampler2D uAtlas;
#if JENIS == 1
uniform sampler2D uWajah; uniform sampler2D uBiji; uniform vec4 uKotak; uniform vec4 uBola; uniform vec2 uLirik; uniform mat3 uR;
#elif JENIS == 2
uniform vec3 uUjung[5]; uniform float uJari;
#endif
out vec4 o;
// Lampu studio yang sama dengan yang dipanggang ke kepala dan badan, dirangkum sebagai harmonik bola: lampu kunci dan sisanya
const vec3 KUNCI[9] = vec3[](${LAMPU_KUNCI}); const vec3 SISA[9] = vec3[](${LAMPU_SISA});
vec3 sinar(vec3 K[9], vec3 n, vec3 a, vec3 b){ return max(K[0] + a * (K[1] * n.y + K[2] * n.z + K[3] * n.x) + b * (K[4] * n.x * n.y + K[5] * n.y * n.z + K[6] * (3. * n.z * n.z - 1.) + K[7] * n.x * n.z + K[8] * (n.x * n.x - n.y * n.y)), 0.); }
const vec2 CUPLIK[16] = vec2[](vec2(-0.1265, -0.9761), vec2(0.2537, 0.8089), vec2(0.8971, -0.1972), vec2(-0.7123, 0.2940), vec2(0.1768, 0.0000), vec2(-0.2258, 0.2068), vec2(0.0346, -0.3938), vec2(0.2846, 0.3712), vec2(-0.5222, -0.0924), vec2(0.4947, -0.3147), vec2(-0.1655, 0.6155), vec2(-0.3156, -0.6076), vec2(0.6846, 0.2500), vec2(0.3434, -0.7337), vec2(-0.7647, -0.4432), vec2(-0.5475, 0.7788));
float bayang(float d){
  vec3 q = vL.xyz * .5 + .5; float b = .0016 + .0040 * (1. - max(d, 0.)), a = .9 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))), s = 0.;
  float ca = cos(a), sa = sin(a); mat2 m = mat2(ca, sa, -sa, ca) * .0185; q.z -= b;
  for (int i = 0; i < 4; i++) s += textureLod(uPeta, vec3(q.xy + m * CUPLIK[i], q.z), 0.);
  if (s < .01 || s > 3.99) return s * .25;   // sepenuhnya teduh atau terang
  for (int i = 4; i < 16; i++) s += textureLod(uPeta, vec3(q.xy + m * CUPLIK[i], q.z), 0.); return smoothstep(.02, .98, s / 16.);
}
#if JENIS != 1
// Kepala dan badan sebagai dua bola lonjong: menutupi sebagian langit, dan melempar bayangan lembut ke lengan dan tangan
const vec3 PK = vec3(0., 20.6, -1.8), PB = vec3(0., -9.5, 0.), GB = vec3(1., .92, 1.38);
float tutup(vec3 p, vec3 n, vec3 c, float r, vec3 g){ vec3 d = (c - p) * g; float l2 = max(dot(d, d), r * r), x = dot(normalize(n / g), d) / sqrt(l2); return clamp((x + .35) / 1.35, 0., 1.) * r * r / l2; }
float teduhBola(vec3 p, vec3 c, float r){ vec3 q = p - c; float b = -dot(q, uArah); if (b <= 0.) return 1.; float d = sqrt(max(dot(q, q) - b * b, 0.)); return smoothstep(r - .30 * b, r + .30 * b, d); }
#endif
vec3 netral(vec3 c){ c *= 1.117; float x = min(c.r, min(c.g, c.b)), q = x < .08 ? x - 6.25 * x * x : .04; c -= q; float p = max(c.r, max(c.g, c.b)); if (p < .76) return max(c, 0.); float r = 1. - .0576 / (p - .52); c *= r / p; return mix(vec3(r), c, 1. / (.15 * (p - r) + 1.)); }
void main(){
  vec3 n = normalize(vN), v = normalize(uMata - vP), dasar = vWarna, E0 = vE; float kilap = vBahan.x, kasar = vBahan.y, tepi = 1.; int tk = int(vBahan.z + .5);
  vec3 dx = dFdx(vP), dy = dFdy(vP), r1 = cross(dy, n), r2 = cross(n, dx); float det = dot(dx, r1), sd = sign(det);
#if JENIS == 1
  float kulit = float(vJenis == 1), biji = 0.; vec3 warnaBiji = vec3(0.);
  { // serat rambut sebagai relief halus; memudar sendiri saat figur tampil kecil
    float x = vUV.x / max(vUV.y, .001); vec2 qd = vec2(dFdx(x), dFdy(x));
    if (tk == 1) {
      float rapat = abs(qd.x) + abs(qd.y), pudar = 1. - smoothstep(.016, .040, rapat), g = min(x, 1. - x), e = .004; vec2 h = vec2(x, x + e); h = sin(h * 31. + .4) * .5 + sin(h * 47. + 2.1) * .30 + sin(h * 83. + .7) * .22 + sin(h * 14. + 1.3) * .8;
      float gh = (h.y - h.x) * .062 / e * pudar * smoothstep(.02, .16, g); tepi = mix(.74, 1., smoothstep(.0, .20, g)) * (1. + .030 * h.x * pudar); n = normalize(abs(det) * n - gh * sd * (qd.x * r1 + qd.y * r2));
    } else if (tk > 7) { vec3 at = texture(uAtlas, vT).rgb; E0 = at * at * 2.; }
  }
  if (vJenis == 1 && vNa.z > .0) {
    vec2 uv = vec2((vAsal.x - uKotak.x) / uKotak.z, 1. - (vAsal.y - uKotak.y) / uKotak.w); vec4 t = texture(uWajah, uv); float m = smoothstep(.10, .32, vNa.z);
    biji = (1. - t.a) * m; dasar = mix(dasar, t.rgb / max(t.a, .004), m * step(.004, t.a)); kilap *= smoothstep(.0, .30, dot(dasar, vec3(.33)));   // garis mata tidak ikut mengilap
    if (biji > .003) {
      // Bola mata kaca di belakang kelopak: gambarnya bergeser menurut arah pandang, teduh di bawah kelopak, dan memantulkan jendela lampu
      vec3 h = normalize(vH); vec2 e = vec2(vAsal.x - sign(vAsal.x) * uBola.x, vAsal.y - uBola.y), q = e - h.xy / max(h.z, .35) * (1.15 - .62 * exp(-dot(e, e) / 9.6)) - uLirik; vec3 im = textureLod(uBiji, vec2(.5 + q.x / 9.6, .5 - q.y / 9.), uBola.z).rgb;
      float a1 = textureLod(uWajah, uv + vec2(-.34 / uKotak.z, -1.10 / uKotak.w), 4.).a, a2 = textureLod(uWajah, uv + vec2(-.10 / uKotak.z, -.42 / uKotak.w), 2.6).a, a3 = textureLod(uWajah, uv, 3.4).a;
      vec3 nm = normalize(vN + uR * vec3(e * .15, 0.)), r = reflect(-v, nm), T1 = normalize(cross(vec3(0., 1., 0.), uArah)), T2 = cross(uArah, T1); float dl = dot(r, uArah); vec2 k = abs(vec2(dot(r, T1), dot(r, T2)) / max(dl, .05)); float jd = step(.05, dl) * smoothstep(.40, .33, k.x) * smoothstep(.40, .33, k.y);
      warnaBiji = im * (1. - .50 * a1) * (1. - .34 * a2) * (1. - .22 * a3) + jd * vec3(.20, .205, .21);
    }
  }
#elif JENIS == 2
  const float kulit = 1.;
  dasar *= mix(vec3(1.), vec3(1., .88, .85), .55 * smoothstep(-2.2, .3, vSj)); float ku = smoothstep(.475, .525, vUV.x); dasar = mix(dasar, mix(dasar, vec3(1., .86, .82), .42), ku) * (1. - .16 * smoothstep(.055, .0, abs(vUV.x - .5))); kilap = mix(kilap, .95, ku); kasar = mix(kasar, .22, ku);   // kuku
  if (uJari > .5) { float u = smoothstep(-.05, .05, vSj + .75); dasar = mix(dasar, uUjung[vJari], u); kilap = mix(kilap, 1.1, u); kasar = mix(kasar, .20, u); dasar *= 1. - .30 * smoothstep(.10, .0, abs(vSj + .78)); }
#else
  const float kulit = 0.;
  { // peta lengan: kiri warna, kanan relief rajutan, jahitan, atau bulu domba
    vec2 q = vUV, qx = dFdx(q), qy = dFdy(q); vec2 s = vec2(.484375, .19961), uv = vec2(.0078125 + fract(q.x) * s.x, .80020 + q.y * s.y), gx = qx * s, gy = qy * s; vec3 t = textureGrad(uAtlas, uv, gx, gy).rgb; dasar = t * t * 2.; uv.x += .5; vec2 e = vec2(1.2 / 2048., 1.2 / 2560.);
    vec2 gh = .8 * vec2(textureGrad(uAtlas, uv + vec2(e.x, 0.), gx, gy).g - textureGrad(uAtlas, uv - vec2(e.x, 0.), gx, gy).g, textureGrad(uAtlas, uv + vec2(0., e.y), gx, gy).g - textureGrad(uAtlas, uv - vec2(0., e.y), gx, gy).g) / (2. * e) * s * .85;
    gh *= 1. - smoothstep(.972, .986, q.y); dasar = mix(dasar, vec3(.80, .72, .62), smoothstep(.976, .988, q.y));
    n = normalize(abs(det) * n - gh.x * sd * (qx.x * r1 + qy.x * r2) - gh.y * sd * (qx.y * r1 + qy.y * r2));
  }
#endif
  // Cahaya: kepala dan badan memakai hasil panggang, tangan dan lengan dihitung dari rangkuman lampu yang sama
  float d = dot(n, uArah), dv = max(dot(n, v), 0.), s = bayang(d); vec3 a1 = mix(vec3(1.), vec3(.96, .86, .80), kulit), b1 = mix(vec3(1.), vec3(.88, .62, .52), kulit), E;
#if JENIS == 1
  E = E0; if (tk == 1) { vec3 m = normalize(vN), arahan = KUNCI[1] + SISA[1], muka = KUNCI[2] + SISA[2], samping = KUNCI[3] + SISA[3], rata = KUNCI[0] + SISA[0]; E *= clamp((rata + arahan * n.y + muka * n.z + samping * n.x) / max(rata + arahan * m.y + muka * m.z + samping * m.x, .12), .45, 1.7); }
  if (s < .998) { vec3 lk = sinar(KUNCI, n, a1, b1), ls = sinar(SISA, n, a1, b1); E *= 1. - lk / max(lk + ls, .05) * (1. - s) * mix(vec3(.76, .80, .82), vec3(.62, .82, .90), kulit); }
#else
  vec3 lk = sinar(KUNCI, n, a1, b1), ls = sinar(SISA, n, a1, b1);
  { float ta = clamp(tutup(vP, n, PK, 16.4, vec3(1.)) * .85 + tutup(vP, n, PB, 10.4, GB) * .80, 0., .86); ls *= mix(vec3(1.), mix(vec3(.18, .165, .16), vec3(.34, .19, .14), kulit), ta); s *= teduhBola(vP, PK, 16.2); }
  E = ls * mix(mix(vec3(.30, .27, .27), vec3(.52, .28, .20), kulit), vec3(1.), vAO) + lk * mix(mix(vec3(0.), vec3(.24, .06, .02), kulit), vec3(1.), s) * mix(.6, 1., vAO);
  { float k = clamp(1. - dot(E, vec3(.3333)), 0., 1.); E = kulit > .5 ? E * (1. + k * vec3(.08, -.01, -.05)) + pow(k, 1.5) * vec3(.20, .145, .125) * mix(.55, 1., vAO) : E * (1. + k * vec3(.04, .0, -.04)) + k * k * vec3(.06, .054, .05) * vAO; }   // teduh hangat, sama dengan yang dipanggang
#endif
  vec3 c = dasar * tepi * E; float terang = dot(E, vec3(.33));
#if JENIS == 2
  c *= mix(vec3(.56, .31, .24), vec3(1.), smoothstep(.02, .56, dv));   // tepi jari sedikit menggelap supaya mudah dibedakan
#endif
  vec3 hv = normalize(uArah + v);
  if (tk == 1) { vec3 T = normalize(vA - n * dot(vA, n)); float a = dot(T, normalize(hv + n * .30)), a2 = dot(T, normalize(hv - n * .10)); c += (dasar * .55 + .45) * (pow(sqrt(max(0., 1. - a * a)), 46.) * .12 + pow(sqrt(max(0., 1. - a2 * a2)), 10.) * .05) * terang * terang * kilap; }
  else c += (pow(max(dot(n, hv), 0.), mix(90., 8., kasar)) * mix(.42, .07, kasar) + pow(1. - dv, 5.) * .10) * kilap * terang;
#if JENIS == 1
  if (kasar < .36) { // kulit sepatu, logam, dan enamel memantulkan jendela lampu studio dan langit-langitnya
    vec3 r = reflect(-v, n), T1 = normalize(cross(vec3(0., 1., 0.), uArah)), T2 = cross(uArah, T1); float dl = dot(r, uArah); vec2 k = abs(vec2(dot(r, T1), dot(r, T2)) / max(dl, .05)); float lb = mix(.05, .34, kasar * 2.4), jd = step(.05, dl) * smoothstep(.34 + lb, .34 - lb, k.x) * smoothstep(.34 + lb, .34 - lb, k.y), langit = smoothstep(-.15, .95, r.y) * .30 + smoothstep(.55, 1., -r.z) * .25;
    if (tk == 2) c = c * .42 + E0 * (jd * 2.6 + langit * 1.9 + .10); else c += (jd * .52 + langit * .12) * (.30 + .70 * pow(1. - dv, 2.)) * vec3(1., .985, .96) * smoothstep(.0, .30, terang + .1);
  }
#endif
  c += (JENIS == 3 || tk > 7 ? dasar * E * .34 : vec3(.07) * terang) * pow(1. - dv, 3.) * (JENIS == 2 ? .4 : 1.);   // serat kain dan bulu halus menangkap cahaya di tepi
#if JENIS == 1
  if (biji > .003) c = mix(c, warnaBiji * (vec3(terang) * .62 + .40), biji);
#elif JENIS == 3
  c *= mix(vec3(.50, .42, .37), vec3(1.), smoothstep(.12, .62, vAO));   // bagian dalam manset
#endif
  o = vec4(pow(min(netral(c), 1.), vec3(1. / 2.2)), 1.);
}`;
// Alis: kepala digambar sekali lagi sedikit lebih dekat ke kamera, hanya piksel alisnya
const VS_ALIS = VS_DIAM.replace('selesai(p, normalize(mix(aN, uR * aN, w)));', 'p += normalize(uMata - p) * uMaju; selesai(p, normalize(mix(aN, uR * aN, w)));').replace('uniform vec2 uAyun;', 'uniform vec2 uAyun; uniform float uMaju;');
const FS_ALIS = `#version 300 es
precision highp float; precision highp int; in vec3 vAsal; in vec3 vNa; in vec3 vE; flat in int vJenis; uniform sampler2D uAlis; uniform vec4 uKotak; out vec4 o;
void main(){ if (vJenis != 1 || vNa.z < .25) discard; vec4 t = texture(uAlis, vec2((vAsal.x - uKotak.x) / uKotak.z, 1. - (vAsal.y - uKotak.y) / uKotak.w)); if (t.a < .02) discard; vec3 c = pow(t.rgb / t.a, vec3(2.2)) * mix(vE, vec3(.80), .45) * 1.05; float a = t.a * .88; o = vec4(pow(min(c, 1.), vec3(1. / 2.2)) * a, a); }`;
const FS_BAYANG = '#version 300 es\nprecision mediump float; out vec4 o; void main(){ o = vec4(1.); }';

export const linier = (c) => c.map((v) => (v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4));

/** Membuka berkas tokoh: kepala JSON, lalu tiap bagian sebagai simpul 16 atau 20 bita dan nomor segitiga. */
export async function bukaPaket(url) {
  const r = await fetch(url); if (!r.ok) throw new Error('paket ' + r.status);
  const b = await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), n = new DataView(b).getUint32(0, true), info = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n)));
  const isi = new Uint8Array(b, 4 + n), lebar = info.tempat ? 16 : 20;
  const bagian = info.bagian.map((p) => {
    const v = new Uint8Array(p.n * lebar), o = p.pos; for (let k = 0; k < lebar; k++) for (let i = 0, a = o + k * p.n; i < p.n; i++) v[i * lebar + k] = isi[a + i];
    const ix = new Uint16Array(p.i), z = o + p.n * lebar; let l = 0; for (let i = 0; i < p.i; i++) { const q = isi[z + i] | (isi[z + p.i + i] << 8); l += (q >> 1) ^ -(q & 1); ix[i] = l; }
    return { nama: p.nama, v, ix };
  }), hasil = { lo: info.lo, uk: info.uk, lebar, bagian };
  if (info.gambar) { const g = info.gambar, ambil = ([p, l]) => isi.slice(p, p + l), [nv, nu] = info.lengan, m = ambil(g.lengan); hasil.atlas = ambil(g.atlas); hasil.mata = ambil(g.mata); hasil.lengan = { nv, nu, r: Float32Array.from({ length: nu * nv }, (_, i) => (m[2 * i] | (m[2 * i + 1] << 8)) / 65535) }; }
  return hasil;
}
async function bacaGambar(bita) {
  const f = new Blob([bita], { type: 'image/webp' }); try { return await createImageBitmap(f, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); } catch { /* peramban lama */ }
  const im = new Image(), u = URL.createObjectURL(f); im.src = u; try { await im.decode(); } finally { URL.revokeObjectURL(u); } return im;
}

export class Gambar {
  constructor() {
    const kv = document.createElement('canvas'), gl = kv.getContext('webgl2', { antialias: true, alpha: true, stencil: true, premultipliedAlpha: true, powerPreference: 'low-power' });
    if (!gl || typeof DecompressionStream === 'undefined') throw new Error('webgl2');
    this.kv = kv; this.gl = gl; this.paket = new Map();
    for (const [n, vs, j] of [['diam', VS_DIAM, 1], ['tangan', VS_TANGAN, 2], ['lengan', VS_LENGAN, 3]]) { this[n] = this.prog(vs, FS(j)); if (j > 1) this[n + 'B'] = this.prog(vs, FS_BAYANG); }
    this.alis = this.prog(VS_ALIS, FS_ALIS); this.siapLengan(); this.siapPeta(); this.txWajah = gl.createTexture(); this.txAlis = gl.createTexture();
    kv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.hilang = true; }); kv.addEventListener('webglcontextrestored', () => this.saatPulih?.());
  }
  prog(vs, fs) {
    const gl = this.gl, p = gl.createProgram();
    [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([t, s]) => { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); });
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[a] = gl.getUniformLocation(p, a); } return { p, u };
  }
  siapLengan() {
    const gl = this.gl, K = 40, U = [], v = [], ix = []; for (let i = 0; i <= 40; i++) U.push(i / 40 * .80); for (let i = 1; i <= 32; i++) U.push(.80 + i / 32 * .186); U.push(.9885, .991, .9935, .996, .998, 1);
    U.forEach((u) => { for (let k = 0; k <= K; k++) v.push(u, k / K); }); for (let r = 0; r < U.length - 1; r++) for (let k = 0; k < K; k++) { const a = r * (K + 1) + k, b = a + K + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); }
    this.vaoL = gl.createVertexArray(); this.nL = ix.length; gl.bindVertexArray(this.vaoL); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW); gl.bindVertexArray(null);
  }
  siapPeta() {
    const gl = this.gl; this.peta = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.peta); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, 1024, 1024);
    [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));
    this.fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this.peta, 0); gl.drawBuffers([gl.NONE]); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  tekstur(unit, sumber, { format = this.gl.RGBA8, halus = true, ulang = false } = {}) {
    const gl = this.gl, t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); if (sumber.r) gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, sumber.nv, sumber.nu, 0, gl.RED, gl.FLOAT, sumber.r); else gl.texImage2D(gl.TEXTURE_2D, 0, format, gl.RGBA, gl.UNSIGNED_BYTE, sumber);
    if (halus) { gl.generateMipmap(gl.TEXTURE_2D); const x = gl.getExtension('EXT_texture_filter_anisotropic'); if (x) gl.texParameteri(gl.TEXTURE_2D, x.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(2, gl.getParameter(x.MAX_TEXTURE_MAX_ANISOTROPY_EXT))); }
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, halus ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, ulang ? gl.REPEAT : gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.activeTexture(gl.TEXTURE0); return t;
  }
  async tambahPaket(nama, q) {
    const gl = this.gl, isi = {}, tx = {}; if (q.atlas) { const [a, m] = await Promise.all([bacaGambar(q.atlas), bacaGambar(q.mata)]); if (this.paket.has(nama)) return; tx.atlas = this.tekstur(3, a); tx.mata = this.tekstur(4, m, { format: gl.SRGB8_ALPHA8 }); tx.lengan = this.tekstur(5, q.lengan, { halus: false, ulang: true }); a.close?.(); m.close?.(); }
    for (const b of q.bagian) {
      const vao = gl.createVertexArray(), bv = gl.createBuffer(), bi = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, bv); gl.bufferData(gl.ARRAY_BUFFER, b.v, gl.STATIC_DRAW);
      const at = (l, n, t, nm, o) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, t, nm, q.lebar, o); };
      at(0, 3, gl.UNSIGNED_SHORT, true, 0); at(1, 1, gl.UNSIGNED_BYTE, false, 6); at(3, 3, gl.BYTE, true, 8); if (q.lebar === 20) { at(2, 1, gl.UNSIGNED_BYTE, false, 7); at(4, 4, gl.UNSIGNED_BYTE, false, 12); at(5, 4, gl.UNSIGNED_BYTE, true, 16); at(6, 1, gl.UNSIGNED_BYTE, true, 11); } else { at(2, 1, gl.UNSIGNED_BYTE, true, 11); at(4, 1, gl.UNSIGNED_BYTE, true, 15); at(5, 3, gl.UNSIGNED_BYTE, true, 12); at(6, 2, gl.UNSIGNED_SHORT, true, 12); }
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bi); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, b.ix, gl.STATIC_DRAW); let kulit = 0; while (kulit < b.ix.length && b.v[b.ix[kulit] * q.lebar + 6] === 0) kulit += 3; isi[b.nama] = { vao, bv, bi, n: b.ix.length, kulit };
    }
    gl.bindVertexArray(null); this.paket.set(nama, { lo: q.lo, uk: q.uk, isi, tx });
  }
  // Melepas tokoh dari memori grafis; berkasnya tetap tersimpan dan bisa dipasang lagi
  hapusPaket(nama) { const gl = this.gl, q = this.paket.get(nama); if (!q) return; this.paket.delete(nama); for (const b of Object.values(q.isi)) { gl.deleteVertexArray(b.vao); gl.deleteBuffer(b.bv); gl.deleteBuffer(b.bi); } for (const t of Object.values(q.tx)) gl.deleteTexture(t); }
  wajah(kv, alis) {
    if (alis) { const gl = this.gl; gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, this.txAlis); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, alis); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.activeTexture(gl.TEXTURE0); }
    const gl = this.gl; gl.bindTexture(gl.TEXTURE_2D, this.txWajah); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.SRGB8_ALPHA8, gl.RGBA, gl.UNSIGNED_BYTE, kv); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D);
    [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));
  }
  /** a = hasil susun() dari orang.js */
  render(a, cam, W, H) {
    const gl = this.gl, kv = this.kv, T = this.paket.get(a.tokoh), G = this.paket.get('tangan'); if (this.hilang || !T || !G) return null;
    if (kv.width < W || kv.height < H) { kv.width = Math.max(kv.width, W); kv.height = Math.max(kv.height, H); }
    const { mata, vp } = kamera(cam, W / H), arah = norm([-0.452, 0.554, 0.699]), pusat = [0, 1, 4], lampu = m4(orto(-46, 46, -46, 46, 10, 190), lihat(mad(pusat, arah, 100), pusat));
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE);
    const lukis = (akhir, VP) => {
      const pakai = (P) => { const u = P.u; gl.useProgram(P.p); gl.uniformMatrix4fv(u.uVP, false, VP); u.uLampu && gl.uniformMatrix4fv(u.uLampu, false, lampu); if (u.uArah) { gl.uniform3fv(u.uArah, arah); gl.uniform3fv(u.uMata, mata); gl.uniform1i(u.uPeta, 0); u.uWajah && gl.uniform1i(u.uWajah, 1); u.uAtlas && gl.uniform1i(u.uAtlas, 3); u.uBiji && gl.uniform1i(u.uBiji, 4); u.uLirik && gl.uniform2fv(u.uLirik, a.lirik); u.uKotak && gl.uniform4fv(u.uKotak, a.kotak); u.uBola && gl.uniform4f(u.uBola, a.bola[0], a.bola[1], Math.max(0, Math.log2(66.7 * cam.tinggi / H) - .3), 0); u.uUjung && gl.uniform3fv(u.uUjung, a.ujung); } return u; };
      // Dari depan ke belakang, supaya bagian yang tertutup tidak ikut dihitung. Stensil menandai piksel tangan dan lengan, supaya alis tidak menembusnya
      if (!akhir) { gl.enable(gl.STENCIL_TEST); gl.stencilOp(gl.KEEP, gl.KEEP, gl.REPLACE); gl.stencilFunc(gl.ALWAYS, 1, 255); }
      let u = pakai(this['tangan' + akhir]); gl.uniform3fv(u.uLo, G.lo); gl.uniform3fv(u.uUk, G.uk); u.uKulit && gl.uniform3fv(u.uKulit, a.kulit); u.uDalam && gl.uniform3fv(u.uDalam, a.dalam); gl.bindVertexArray(G.isi.tangan.vao);
      for (const t of a.tangan) { gl.uniform4fv(u.uTulang, t.tulang); gl.uniformMatrix3fv(u.uR, false, t.R); gl.uniform3fv(u.uT, t.T); gl.uniform3fv(u.uS, t.S); if (u.uUjung) { gl.uniform1f(u.uJari, a.jari || t.ujung ? 1 : 0); if (t.ujung) gl.uniform3fv(u.uUjung, t.ujung); } gl.frontFace(t.S[0] < 0 ? gl.CW : gl.CCW); gl.drawElements(gl.TRIANGLES, G.isi.tangan.n, gl.UNSIGNED_SHORT, 0); } gl.frontFace(gl.CCW);
      u = pakai(this['lengan' + akhir]); gl.bindVertexArray(this.vaoL); gl.uniform1i(u.uBesar, 5); gl.uniform3fv(u.uManset, a.manset);
      for (const l of a.lengan) { gl.uniform3fv(u.uA, l.A); gl.uniform3fv(u.uE, l.E); gl.uniform3fv(u.uB, l.B); gl.uniform3fv(u.uBidang, l.bidang); gl.uniform1f(u.uTekuk, l.tekuk); gl.uniform1f(u.uSisi, l.sisi); gl.drawElements(gl.TRIANGLES, this.nL, gl.UNSIGNED_SHORT, 0); }
      if (akhir) return;                                       // bayangan antarbagian yang diam sudah dipanggang
      gl.stencilFunc(gl.ALWAYS, 0, 255); u = pakai(this['diam' + akhir]); gl.uniform3fv(u.uLo, T.lo); gl.uniform3fv(u.uUk, T.uk); u.uWarna && gl.uniform3fv(u.uWarna, a.warna); u.uBahan && gl.uniform4fv(u.uBahan, a.bahan); gl.uniform3fv(u.uPoros, a.poros);
      for (const [n, R, g, l] of [['kepala', a.kepala, a.geserKepala, a.lentur], ['badan', [1, 0, 0, 0, 1, 0, 0, 0, 1], a.geserBadan, [900, 901]]]) { gl.uniformMatrix3fv(u.uR, false, R); gl.uniform3fv(u.uGeser, g); gl.uniform2fv(u.uLentur, l); gl.uniform2fv(u.uAyun, a.ayun); gl.bindVertexArray(T.isi[n].vao); gl.drawElements(gl.TRIANGLES, T.isi[n].n, gl.UNSIGNED_SHORT, 0); }
    };
    [[3, T.tx.atlas], [4, T.tx.mata], [5, T.tx.lengan]].forEach(([k, t]) => { gl.activeTexture(gl.TEXTURE0 + k); gl.bindTexture(gl.TEXTURE_2D, t); }); gl.activeTexture(gl.TEXTURE0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb); gl.viewport(0, 0, 1024, 1024); gl.clearDepth(1); gl.clear(gl.DEPTH_BUFFER_BIT); gl.cullFace(gl.BACK); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 3); lukis('B', lampu); gl.disable(gl.POLYGON_OFFSET_FILL);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.txWajah); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.peta); lukis('', vp);
    { const u = this.alis.u; gl.useProgram(this.alis.p); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, this.txAlis); gl.activeTexture(gl.TEXTURE0); gl.uniformMatrix4fv(u.uVP, false, vp); gl.uniform1i(u.uAlis, 2); gl.uniform1f(u.uMaju, a.maju); gl.stencilFunc(gl.EQUAL, 0, 255); gl.stencilOp(gl.KEEP, gl.KEEP, gl.KEEP); gl.uniform3fv(u.uMata, mata); gl.uniform4fv(u.uKotak, a.kotak); gl.uniform3fv(u.uLo, T.lo); gl.uniform3fv(u.uUk, T.uk); gl.uniform3fv(u.uPoros, a.poros); gl.uniformMatrix3fv(u.uR, false, a.kepala); gl.uniform3fv(u.uGeser, a.geserKepala); gl.uniform2fv(u.uLentur, a.lentur);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); const q = T.isi.kepala; gl.bindVertexArray(q.vao); gl.drawElements(gl.TRIANGLES, q.kulit, gl.UNSIGNED_SHORT, 0); gl.depthMask(true); gl.disable(gl.BLEND); gl.disable(gl.STENCIL_TEST); }
    gl.disable(gl.SCISSOR_TEST); gl.bindVertexArray(null);
    return { kv, sx: 0, sy: kv.height - H, vp };
  }
}
