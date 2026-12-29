// Penggambar figur (WebGL2): cahaya studio yang sudah dipanggang, kilap softbox, bayangan tangan yang hangat, dan tangan bertulang.
// Kepala dan badan jarang bergerak, jadi keduanya disimpan sebagai lapisan (warna, kedalaman, dan seberapa gelap kalau terkena bayangan).
// Saat berisyarat, tiap bingkai cukup menempel lapisan itu, menambahkan bayangan tangan, lalu menggambar tangan dan lengannya.
import { kamera, orto, lihat, m4, balik4, norm, mad } from './mat.js';

const JUMLAH_BAHAN = 12;
const LAMPU_KUNCI = 'vec3(0.2462, 0.2322, 0.2176), vec3(0.0856, 0.0874, 0.0882), vec3(0.1836, 0.1782, 0.1718), vec3(-0.1554, -0.1490, -0.1420), vec3(-0.1382, -0.1342, -0.1294), vec3(0.1885, 0.1836, 0.1775), vec3(0.0136, 0.0131, 0.0124), vec3(-0.1695, -0.1634, -0.1565), vec3(-0.0378, -0.0358, -0.0337)', LAMPU_SISA = 'vec3(0.7913, 0.7727, 0.7665), vec3(0.2073, 0.2218, 0.2384), vec3(-0.3920, -0.3756, -0.3596), vec3(0.0388, 0.0535, 0.0709), vec3(0.0207, 0.0320, 0.0455), vec3(-0.2638, -0.2601, -0.2567), vec3(-0.0134, -0.0139, -0.0145), vec3(0.0675, 0.0536, 0.0379), vec3(0.0160, 0.0180, 0.0204)';   // dari alat/tokoh/cahaya.py
const KELUARAN = `out vec3 vN; out vec3 vP; out vec4 vL; out vec3 vWarna; out vec3 vAsal; out vec3 vNa; out vec4 vBahan; out vec2 vUV; out vec2 vT; out float vAO; out float vSj; flat out int vJari; flat out int vJenis; out vec3 vE; out vec3 vA; out vec3 vH;
uniform mat4 uVP; uniform mat4 uLampu;
void selesai(vec3 p, vec3 n){ vP = p; vN = n; vL = uLampu * vec4(p, 1.); gl_Position = uVP * vec4(p, 1.); }
`;
const KEPALA = '#version 300 es\nprecision highp float; precision highp int; precision highp sampler2D;\n';
const SINAR = `// Lampu studio yang sama dengan yang dipanggang ke kepala dan badan, dirangkum sebagai harmonik bola: lampu kunci dan sisanya
const vec3 KUNCI[9] = vec3[](${LAMPU_KUNCI}); const vec3 SISA[9] = vec3[](${LAMPU_SISA});
vec3 sinar(vec3 K[9], vec3 n, vec3 a, vec3 b){ return max(K[0] + a * (K[1] * n.y + K[2] * n.z + K[3] * n.x) + b * (K[4] * n.x * n.y + K[5] * n.y * n.z + K[6] * (3. * n.z * n.z - 1.) + K[7] * n.x * n.z + K[8] * (n.x * n.x - n.y * n.y)), 0.); }`;
// Tangan dan lengan: cahaya yang berubahnya pelan dihitung per titik, jadi tiap piksel tinggal menambah bayangan dan kilap
const TERANGI = `uniform vec3 uArah; out vec3 vLk; out vec3 vLs; out float vTb;
${SINAR}
// Kepala dan badan sebagai dua bola lonjong: menutupi sebagian langit, dan melempar bayangan lembut ke lengan dan tangan
const vec3 PK = vec3(0., 20.6, -1.8), PB = vec3(0., -9.5, 0.), GB = vec3(1., .92, 1.38);
float tutup(vec3 p, vec3 n, vec3 c, float r, vec3 g){ vec3 d = (c - p) * g; float l2 = max(dot(d, d), r * r), x = dot(normalize(n / g), d) / sqrt(l2); return clamp((x + .35) / 1.35, 0., 1.) * r * r / l2; }
float teduhBola(vec3 p, vec3 c, float r){ vec3 q = p - c; float b = -dot(q, uArah); if (b <= 0.) return 1.; float d = sqrt(max(dot(q, q) - b * b, 0.)); return smoothstep(r - .30 * b, r + .30 * b, d); }
void terangi(vec3 p, vec3 n, float kulit){
  vec3 a = mix(vec3(1.), vec3(.96, .86, .80), kulit), b = mix(vec3(1.), vec3(.88, .62, .52), kulit); vLk = sinar(KUNCI, n, a, b); vLs = sinar(SISA, n, a, b); vTb = teduhBola(p, PK, 16.2);
  float ta = clamp(tutup(p, n, PK, 16.4, vec3(1.)) * .85 + tutup(p, n, PB, 10.4, GB) * .80, 0., .86); vLs *= mix(vec3(1.), mix(vec3(.18, .165, .16), vec3(.34, .19, .14), kulit), ta);
}
`;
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
const VS_TANGAN = KEPALA + KELUARAN + TERANGI + `
layout(location=0) in vec3 aP; layout(location=1) in float aB; layout(location=2) in float aT; layout(location=3) in vec3 aN; layout(location=4) in vec4 aI; layout(location=5) in vec4 aW; layout(location=6) in float aK;
uniform vec3 uLo; uniform vec3 uUk; uniform vec4 uTulang[99]; uniform mat3 uR; uniform vec3 uT; uniform vec3 uS; uniform vec3 uKulit; uniform vec3 uDalam;
void main(){
  vec3 a = uLo + aP * uUk; vec4 r0 = vec4(0.), r1 = vec4(0.), r2 = vec4(0.);
  for (int i = 0; i < 4; i++) { int k = int(aI[i] + .5) * 3; r0 += aW[i] * uTulang[k]; r1 += aW[i] * uTulang[k + 1]; r2 += aW[i] * uTulang[k + 2]; }
  vec3 p = vec3(dot(r0, vec4(a, 1.)), dot(r1, vec4(a, 1.)), dot(r2, vec4(a, 1.))), n = vec3(dot(r0.xyz, aN), dot(r1.xyz, aN), dot(r2.xyz, aN));
  vWarna = mix(uKulit, uDalam, smoothstep(-.1, .75, aN.z)); vBahan = vec4(.42, .46, 0., 1.); vUV = vec2(aK, 0.); vAO = mix(.82, 1., smoothstep(-4., -1.4, a.y)); vAsal = a; vNa = aN; vJari = int(aB + .5); vSj = aT / 16. - 8.; vJenis = 2; vE = vec3(1.); vA = vec3(0.); vT = vec2(0.); vH = vec3(0.);
  p = uR * (p * uS) + uT; n = normalize(uR * (n * sign(uS))); terangi(p, n, 1.); selesai(p, n);
}`;
// Lengan baju: tabung yang mengikuti garis bahu, siku, manset. Lipatan kainnya dibaca dari peta jari-jari (keliling x panjang); panjang manset tetap walau lengan memanjang.
const VS_LENGAN = KEPALA + KELUARAN + TERANGI + `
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
  vWarna = vec3(1.); vBahan = vec4(.12, .85, 0., 1.); vUV = vec2(uSisi < 0. ? 1. - aUV.y : aUV.y, petaU(u)); vT = vec2(0.); vAO = mix(.55, 1., smoothstep(.0, .20, u)) * (1. - .74 * smoothstep(.985, .9985, u)); vAsal = vec3(0.); vNa = vec3(0.); vSj = -9.; vJari = 0; vJenis = 3; vE = vec3(1.); vA = vec3(0.); vH = vec3(0.);
  garis(1., Ta); p -= Ta * 2.4 * smoothstep(.9885, 1., u);   // mulut manset cekung ke dalam
  vec3 n = normalize(cross(dv, du)); terangi(p, n, 0.); selesai(p, n);
}`;
// Bayangan tangan dan lengan. q = titik di ruang lampu, d = seberapa menghadap lampu
const BAYANG = `const vec2 CUPLIK[16] = vec2[](vec2(-0.1265, -0.9761), vec2(0.2537, 0.8089), vec2(0.8971, -0.1972), vec2(-0.7123, 0.2940), vec2(0.1768, 0.0000), vec2(-0.2258, 0.2068), vec2(0.0346, -0.3938), vec2(0.2846, 0.3712), vec2(-0.5222, -0.0924), vec2(0.4947, -0.3147), vec2(-0.1655, 0.6155), vec2(-0.3156, -0.6076), vec2(0.6846, 0.2500), vec2(0.3434, -0.7337), vec2(-0.7647, -0.4432), vec2(-0.5475, 0.7788));
float bayang(vec3 q, float d){
  q = q * .5 + .5; float b = .0016 + .0040 * (1. - max(d, 0.)), a = .9 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))), s = 0.;
  float ca = cos(a), sa = sin(a); mat2 m = mat2(ca, sa, -sa, ca) * .0185; q.z -= b;
  for (int i = 0; i < 4; i++) s += textureLod(uPeta, vec3(q.xy + m * CUPLIK[i], q.z), 0.);
  if (s < .01 || s > 3.99) return s * .25;   // sepenuhnya teduh atau terang
  for (int i = 4; i < 16; i++) s += textureLod(uPeta, vec3(q.xy + m * CUPLIK[i], q.z), 0.); return smoothstep(.02, .98, s / 16.);
}`;
// JENIS: 1 kepala dan badan (tanpa bayangan tangan, itu ditambahkan saat lapisannya ditempel), 2 tangan, 3 lengan
const FS = (JENIS) => `#version 300 es
#define JENIS ${JENIS}
#define JENIS_BAYANG ${JENIS === 1 ? '1.' : 'bayang(vL.xyz, d)'}
precision highp float; precision highp int; precision highp sampler2DShadow; precision highp sampler2D;
in vec3 vN; in vec3 vP; in vec4 vL; in vec3 vWarna; in vec3 vAsal; in vec3 vNa; in vec4 vBahan; in vec2 vUV; in vec2 vT; in float vAO; in float vSj; flat in int vJari; flat in int vJenis; in vec3 vE; in vec3 vA; in vec3 vH;
uniform vec3 uArah; uniform vec3 uMata; uniform sampler2DShadow uPeta; uniform sampler2D uAtlas;
#if JENIS == 1
uniform sampler2D uWajah; uniform sampler2D uBiji; uniform vec4 uKotak; uniform vec4 uBola; uniform vec2 uLirik; uniform mat3 uR;
#elif JENIS == 2
uniform vec3 uUjung[5]; uniform float uJari;
#endif
out vec4 o;
${SINAR}
#if JENIS != 1
${BAYANG}
in vec3 vLk; in vec3 vLs; in float vTb;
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
    vec2 q = vUV, qx = dFdx(q), qy = dFdy(q), s = vec2(.484375, .19961), uv = vec2(.0078125 + clamp(q.x, 0., 1.) * s.x, .80020 + q.y * s.y), e = 1.2 / vec2(textureSize(uAtlas, 0)); vec3 t = texture(uAtlas, uv).rgb; dasar = t * t * 2.; uv.x += .5;
    float h0 = texture(uAtlas, uv).g; vec2 gh = .8 * vec2(texture(uAtlas, uv + vec2(e.x, 0.)).g - h0, texture(uAtlas, uv + vec2(0., e.y)).g - h0) / e * s * .85;
    gh *= 1. - smoothstep(.972, .986, q.y); dasar = mix(dasar, vec3(.80, .72, .62), smoothstep(.976, .988, q.y));
    n = normalize(abs(det) * n - gh.x * sd * (qx.x * r1 + qy.x * r2) - gh.y * sd * (qx.y * r1 + qy.y * r2));
  }
#endif
  // Cahaya: kepala dan badan memakai hasil panggang, tangan dan lengan dihitung dari rangkuman lampu yang sama
  float d = dot(n, uArah), dv = max(dot(n, v), 0.), s = JENIS_BAYANG; vec3 a1 = mix(vec3(1.), vec3(.96, .86, .80), kulit), b1 = mix(vec3(1.), vec3(.88, .62, .52), kulit), E;
#if JENIS == 1
  E = E0; if (tk == 1) { vec3 m = normalize(vN), arahan = KUNCI[1] + SISA[1], muka = KUNCI[2] + SISA[2], samping = KUNCI[3] + SISA[3], rata = KUNCI[0] + SISA[0]; E *= clamp((rata + arahan * n.y + muka * n.z + samping * n.x) / max(rata + arahan * m.y + muka * m.z + samping * m.x, .12), .45, 1.7); }
#else
  vec3 lk = vLk, ls = vLs; s *= vTb;
#if JENIS == 3
  { vec3 m = normalize(vN), ak = vec3(KUNCI[3].g, KUNCI[1].g, KUNCI[2].g), as = vec3(SISA[3].g, SISA[1].g, SISA[2].g); lk *= clamp((KUNCI[0].g + dot(ak, n)) / max(KUNCI[0].g + dot(ak, m), .05), .3, 2.2); ls *= clamp((SISA[0].g + dot(as, n)) / max(SISA[0].g + dot(as, m), .10), .4, 1.8); }   // relief kain
#endif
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
    if (tk == 2) c = c * .42 + E0 * (jd * 2.6 + langit * 1.9 + .10); else c += (jd * .52 + langit * .12) * (.30 + .70 * pow(1. - dv, 2.)) * vec3(1., .985, .96) * smoothstep(.0, .30, terang + .1) * (tk == 1 ? smoothstep(.0, .25, dv) : 1.);      // sisi dalam helai rambut tidak ikut memantul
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
// Lapisan kedua: kedalaman, dan seberapa gelap tiap titik kalau lampu kuncinya terhalang tangan (r = bagian lampu kunci, g = kulit, b = menghadap lampu)
const FS_DALAM = `#version 300 es
precision highp float; precision highp int; in vec3 vN; flat in int vJenis; uniform vec3 uArah; out vec4 o; ${SINAR}
void main(){ vec3 n = normalize(vN); float kulit = float(vJenis == 1); vec3 a = mix(vec3(1.), vec3(.96, .86, .80), kulit), b = mix(vec3(1.), vec3(.88, .62, .52), kulit); float k = dot(sinar(KUNCI, n, a, b), vec3(1. / 3.)), s = dot(sinar(SISA, n, a, b), vec3(1. / 3.)); o = vec4(k / max(k + s, .05), kulit, max(dot(n, uArah), 0.), 1.); }`;
// Menempel lapisan kepala dan badan, digelapkan di tempat bayangan tangan jatuh. Kedalamannya ikut ditulis supaya tangan bisa lewat di belakangnya
const VS_LAYAR = '#version 300 es\nvoid main(){ gl_Position = vec4(vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.), 0., 1.); }';
const FS_TEMPEL = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D; precision highp sampler2DShadow; uniform sampler2D uWarnaL; uniform sampler2D uSifat; uniform sampler2D uDalam; uniform sampler2DShadow uPeta; uniform mat4 uKeLampu; uniform vec2 uUkuran; out vec4 o;
${BAYANG}
void main(){
  ivec2 p = ivec2(gl_FragCoord.xy); o = texelFetch(uWarnaL, p, 0); if (o.a < .004) discard; float z = texelFetch(uDalam, p, 0).r; gl_FragDepth = o.a > .99 ? z : 1.;
  if (z < 1.) { vec4 g = texelFetch(uSifat, p, 0), q = uKeLampu * vec4(gl_FragCoord.xy / uUkuran * 2. - 1., z * 2. - 1., 1.); float s = bayang(q.xyz / q.w, g.b); if (s < .998) o.rgb *= pow(1. - g.r * (1. - s) * mix(vec3(.76, .80, .82), vec3(.62, .82, .90), g.g), vec3(1. / 2.2)); }
}`;
const FS_BAYANG = '#version 300 es\nprecision mediump float; out vec4 o; void main(){ o = vec4(1.); }';

export const linier = (c) => c.map((v) => (v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4));

// Memberi giliran kepada halaman (ketukan, guliran) di antara pekerjaan yang agak panjang
const beriJalan = () => (globalThis.scheduler?.yield ? scheduler.yield() : new Promise((f) => setTimeout(f)));
/** Membuka berkas tokoh yang disusun alat/tokoh/padatkan.mjs: kepala JSON, lalu tiap bagian sebagai selisih terhadap tebakan, dikembalikan menjadi simpul 16 atau 20 bita. */
export async function bukaPaket(url, awal) {
  const r = await (awal || fetch(url)); if (!r.ok) throw new Error('paket ' + r.status);
  const b = await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), n = new DataView(b).getUint32(0, true), info = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n)));
  const isi = new Uint8Array(b, 4 + n), lebar = info.tempat ? 16 : 20, bagian = []; for (const p of info.bagian) { bagian.push(bukaBagian(p, isi, lebar, info.uv || [])); await beriJalan(); }
  const hasil = { lo: info.lo, uk: info.uk, lebar, bagian };
  if (info.gambar) { const g = info.gambar, ambil = ([p, l]) => isi.slice(p, p + l), [nv, nu] = info.lengan, m = ambil(g.lengan), h = nu * nv, jari = new Float32Array(h); for (let i = 0, q = 0; i < h; i++) { const z = m[i] | (m[h + i] << 8); q = (q + ((z >> 1) ^ -(z & 1))) & 65535; jari[i] = q / 65535; } hasil.atlas = ambil(g.atlas); hasil.cadangan = String(url).replace(/\.bin$/, '.webp'); hasil.mata = ambil(g.mata); hasil.lengan = { nv, nu, r: jari }; }
  return hasil;
}
function bukaBagian(p, isi, lebar, uv) {
  const n = p.n, nt = p.i / 3, buf = new ArrayBuffer(n * lebar), v = new Uint8Array(buf), s = new Int8Array(buf), w = new Uint16Array(buf), ix = new Uint16Array(p.i), I = new Int32Array(n * 3).fill(-1); let o = p.pos;
  // Segitiga: tiap satu menempel di salah satu tepi dari 16 segitiga terakhir. Dari sana didapat tetangga tiap titik baru (a, b, dan c di seberangnya)
  { let ob = o + nt, ox = ob + p.b, baru = 0; const lx = p.x; const titik = (a, b, c) => { let d = isi[ob++]; if (d === 255) { d = isi[ox] | (isi[ox + lx] << 8); ox++; } if (!d) { const j = baru * 3; I[j] = a; I[j + 1] = b; I[j + 2] = c; return baru++; } return baru - d; };
    for (let t = 0, j = 0; t < nt; t++, j += 3) { const k = isi[o + t]; if (k === 255) { ix[j] = titik(Math.max(0, baru - 1), -1, -1); ix[j + 1] = titik(ix[j], -1, -1); ix[j + 2] = titik(ix[j + 1], -1, -1); } else { const e = k % 3, q = j - 3 - (k - e), a = ix[q + (e + 1) % 3], b = ix[q + e]; ix[j] = a; ix[j + 1] = b; ix[j + 2] = titik(a, b, ix[q + (e + 2) % 3]); } } o += nt + p.b + 2 * lx; }
  const tebak = (x, i) => { if (!i) return 0; const j = i * 3, d = I[j + 2]; return d >= 0 ? x[I[j]] + x[I[j + 1]] - x[d] : x[I[j]]; }, balik = (z) => (z >> 1) ^ -(z & 1);
  // Titik kembar (di jahitan atlas) menyalin letak dan arah kembarannya
  const kembar = new Int32Array(n).fill(-1); { let j = o + n; const m = p.k; for (let i = 0, q = 0; i < n; i++) if (isi[o + i]) { q += balik(isi[j] | (isi[j + m] << 8)); kembar[i] = q; j++; } o += n + 2 * m; } const asli = n - p.k;
  const x = new Int32Array(n), baca = (dua, pakai, jumlah) => { let j = o; for (let i = 0; i < n; i++) if (pakai(i)) { const z = dua ? isi[j] | (isi[j + jumlah] << 8) : isi[j]; j++; x[i] = tebak(x, i) + balik(z); if (!dua) x[i] = (x[i] << 24) >> 24; } o += jumlah * (dua ? 2 : 1); };
  const sendiri = (i) => { if (kembar[i] < 0) return true; x[i] = x[kembar[i]]; return false; }, semua = () => true;
  for (const [k, kali] of [[0, 13], [1, 8], [2, 13]]) { baca(true, sendiri, asli); for (let i = 0, j = k; i < n; i++, j += lebar >> 1) w[j] = x[i] * kali; }
  const nx = new Uint8Array(n); baca(false, sendiri, asli); nx.set(x); baca(false, sendiri, asli);
  for (let i = 0, j = 8; i < n; i++, j += lebar) { let a = nx[i] / 127 - 1, b = (x[i] & 255) / 127 - 1; const z = 1 - Math.abs(a) - Math.abs(b); if (z < 0) { const a0 = a; a = (1 - Math.abs(b)) * (a0 < 0 ? -1 : 1); b = (1 - Math.abs(a0)) * (b < 0 ? -1 : 1); } const l = 127 / Math.hypot(a, b, z); s[j] = Math.round(a * l); s[j + 1] = Math.round(b * l); s[j + 2] = Math.round(z * l); }
  const taruh = (k) => { for (let i = 0, j = k; i < n; i++, j += lebar) v[j] = x[i]; }; baca(false, semua, n); taruh(6);
  if (lebar === 20) for (const k of [7, 11, 12, 13, 14, 15, 16, 17, 18, 19]) { baca(false, semua, n); taruh(k); }
  else {
    const T = new Uint8Array(n); let nT = 0; for (let i = 0; i < n; i++) if (uv.includes(v[i * 16 + 6])) { T[i] = 1; nT++; } const taruhRata = (k) => { for (let i = 0, j = k; i < n; i++, j += 16) if (!T[i]) v[j] = x[i]; }, tex = (i) => T[i] === 1 || !!(x[i] = 0), rata = (i) => !T[i] || !!(x[i] = 0);      // titik jenis lain dianggap nol, sama seperti saat disandikan
    for (const k of [6, 7]) { baca(true, tex, nT); for (let i = 0, j = k; i < n; i++, j += 8) if (T[i]) w[j] = x[i] << 3; }
    baca(false, rata, n - nT); const hijau = Uint8Array.from(x); taruhRata(13); for (const k of [12, 14]) { baca(false, rata, n - nT); for (let i = 0, j = k; i < n; i++, j += 16) if (!T[i]) v[j] = x[i] + hijau[i]; } for (const k of [15, 11]) { baca(false, rata, n - nT); taruhRata(k); }
  }
  let bayang = null; if (p.bayang) { const m = p.bayang; bayang = new Uint16Array(m); for (let i = 0, q = 0; i < m; i++) { q += balik(isi[o + i] | (isi[o + m + i] << 8)); bayang[i] = q; } }
  return { nama: p.nama, v, ix, kulit: p.kulit || 0, bayang };
}
async function bacaGambar(bita) {
  const f = new Blob([bita], { type: bita[0] === 82 ? 'image/webp' : 'image/avif' }); try { return await createImageBitmap(f, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); } catch { /* peramban lama */ }
  const im = new Image(), u = URL.createObjectURL(f); im.src = u; try { await im.decode(); } catch { throw new Error('gambar'); } finally { URL.revokeObjectURL(u); } return im;
}

// Atlasnya AVIF. Untuk peramban yang belum mengenalnya ada versi WebP, diambil hanya kalau perlu
async function gambarCadangan(url) { const r = await fetch(url); if (!r.ok) throw new Error('cadangan ' + r.status); return bacaGambar(new Uint8Array(await r.arrayBuffer())); }

export class Gambar {
  constructor() {
    const kv = document.createElement('canvas'), gl = kv.getContext('webgl2', { antialias: true, alpha: true, stencil: false, premultipliedAlpha: true, powerPreference: 'low-power' });
    if (!gl || typeof DecompressionStream === 'undefined') throw new Error('webgl2');
    this.kv = kv; this.gl = gl; this.paket = new Map();
    this.sejajar = gl.getExtension('KHR_parallel_shader_compile'); this.muka = new Map();
    for (const [n, vs, fs] of [['diam', VS_DIAM, FS(1)], ['tangan', VS_TANGAN, FS(2)], ['lengan', VS_LENGAN, FS(3)], ['tempel', VS_LAYAR, FS_TEMPEL], ['dalam', VS_DIAM, FS_DALAM], ['alis', VS_ALIS, FS_ALIS], ['tanganB', VS_TANGAN, FS_BAYANG], ['lenganB', VS_LENGAN, FS_BAYANG]]) this[n] = this.prog(vs, fs);
    this.siapLengan(); this.siapPeta(); this.vaoKosong = gl.createVertexArray();
    kv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.hilang = true; }); kv.addEventListener('webglcontextrestored', () => this.saatPulih?.());
  }
  // Program dipesan semuanya dulu, baru hasilnya diperiksa di siap(). Dengan begitu kartu grafis menyusunnya bersamaan dan halaman tidak ikut macet
  prog(vs, fs) {
    const gl = this.gl, p = gl.createProgram(), s = [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].map(([t, x]) => { const h = gl.createShader(t); gl.shaderSource(h, x); gl.compileShader(h); gl.attachShader(p, h); return h; }); gl.linkProgram(p); return { p, s, u: null };
  }
  async siap() {
    const gl = this.gl, P = ['diam', 'tangan', 'lengan', 'tempel', 'dalam', 'alis', 'tanganB', 'lenganB'].map((n) => this[n]), x = this.sejajar;
    for (const q of P) {
      while (x && !this.hilang && !gl.getProgramParameter(q.p, x.COMPLETION_STATUS_KHR)) await new Promise((f) => setTimeout(f, 8));
      if (this.hilang) return false; if (!gl.getProgramParameter(q.p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(q.p) || gl.getShaderInfoLog(q.s[0]) || gl.getShaderInfoLog(q.s[1]) || 'program');
      const u = {}, n = gl.getProgramParameter(q.p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(q.p, i).name.replace('[0]', ''); u[a] = gl.getUniformLocation(q.p, a); } for (const s of q.s) gl.deleteShader(s); q.u = u; q.s = null; if (!x) await beriJalan();
    }
    return this.bisa = true;
  }
  siapLengan() {
    const gl = this.gl, K = 32, U = [], v = [], ix = []; for (let i = 0; i <= 32; i++) U.push(i / 32 * .80); for (let i = 1; i <= 18; i++) U.push(.80 + i / 18 * .186); U.push(.9885, .991, .9935, .996, .998, 1);
    U.forEach((u) => { for (let k = 0; k <= K; k++) v.push(u, k / K); }); for (let r = 0; r < U.length - 1; r++) for (let k = 0; k < K; k++) { const a = r * (K + 1) + k, b = a + K + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); }
    this.vaoL = gl.createVertexArray(); this.nL = ix.length; const bv = gl.createBuffer(); gl.bindVertexArray(this.vaoL); gl.bindBuffer(gl.ARRAY_BUFFER, bv); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW);
    // Untuk bayangan cukup sebagian lingkar dan garisnya
    const baris = []; for (let r = 0; r < U.length; r += r < 32 ? 4 : 6) baris.push(r); if (baris.at(-1) !== U.length - 1) baris.push(U.length - 1); const jarang = []; for (let r = 0; r + 1 < baris.length; r++) for (let k = 0; k < K; k += 4) { const a = baris[r] * (K + 1) + k, b = baris[r + 1] * (K + 1) + k; jarang.push(a, a + 4, b, b, a + 4, b + 4); }
    this.vaoLB = gl.createVertexArray(); this.nLB = jarang.length; gl.bindVertexArray(this.vaoLB); gl.bindBuffer(gl.ARRAY_BUFFER, bv); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(jarang), gl.STATIC_DRAW); gl.bindVertexArray(null);
  }
  /** Tempat menyimpan lapisan kepala dan badan seukuran satu panggung */
  lapisan(W, H, L) {
    const gl = this.gl; if (L && L.g === this && L.W === W && L.H === H) return L; this.hapusLapisan(L); L = { g: this, W, H, kunci: null };
    const buat = (format) => { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.texStorage2D(gl.TEXTURE_2D, 1, format, W, H); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); return x; };
    gl.activeTexture(gl.TEXTURE6); L.warna = buat(gl.RGBA8); L.sifat = buat(gl.RGBA8); L.dalam = buat(gl.DEPTH_COMPONENT24); gl.activeTexture(gl.TEXTURE0); L.fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, L.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, L.sifat, 0); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, L.dalam, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null); return L;
  }
  hapusLapisan(L) { if (!L || L.g !== this || this.hilang) return; const gl = this.gl; for (const x of [L.warna, L.sifat, L.dalam]) gl.deleteTexture(x); gl.deleteFramebuffer(L.fb); L.g = null; }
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
    const gl = this.gl, isi = {}, tx = {}; if (q.atlas) { const [a, m] = await Promise.all([bacaGambar(q.atlas).catch(() => gambarCadangan(q.cadangan)), bacaGambar(q.mata)]); if (this.paket.has(nama)) return; tx.atlas = this.tekstur(3, a); tx.mata = this.tekstur(4, m, { format: gl.SRGB8_ALPHA8 }); tx.lengan = this.tekstur(5, q.lengan, { halus: false, ulang: true }); a.close?.(); m.close?.(); }
    for (const b of q.bagian) {
      const vao = gl.createVertexArray(), bv = gl.createBuffer(), bi = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, bv); gl.bufferData(gl.ARRAY_BUFFER, b.v, gl.STATIC_DRAW);
      const at = (l, n, t, nm, o) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, t, nm, q.lebar, o); };
      at(0, 3, gl.UNSIGNED_SHORT, true, 0); at(1, 1, gl.UNSIGNED_BYTE, false, 6); at(3, 3, gl.BYTE, true, 8); if (q.lebar === 20) { at(2, 1, gl.UNSIGNED_BYTE, false, 7); at(4, 4, gl.UNSIGNED_BYTE, false, 12); at(5, 4, gl.UNSIGNED_BYTE, true, 16); at(6, 1, gl.UNSIGNED_BYTE, true, 11); } else { at(2, 1, gl.UNSIGNED_BYTE, true, 11); at(4, 1, gl.UNSIGNED_BYTE, true, 15); at(5, 3, gl.UNSIGNED_BYTE, true, 12); at(6, 2, gl.UNSIGNED_SHORT, true, 12); }
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bi); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, b.ix.byteLength + (b.bayang?.byteLength || 0), gl.STATIC_DRAW); gl.bufferSubData(gl.ELEMENT_ARRAY_BUFFER, 0, b.ix); if (b.bayang) gl.bufferSubData(gl.ELEMENT_ARRAY_BUFFER, b.ix.byteLength, b.bayang); isi[b.nama] = { vao, bv, bi, n: b.ix.length, kulit: b.kulit, bayang: b.bayang ? [b.bayang.length, b.ix.byteLength] : [b.ix.length, 0] };
    }
    gl.bindVertexArray(null); this.paket.set(nama, { lo: q.lo, uk: q.uk, isi, tx });
  }
  // Melepas tokoh dari memori grafis; berkasnya tetap tersimpan dan bisa dipasang lagi
  hapusPaket(nama) { const gl = this.gl, q = this.paket.get(nama); if (!q) return; this.paket.delete(nama); for (const b of Object.values(q.isi)) { gl.deleteVertexArray(b.vao); gl.deleteBuffer(b.bv); gl.deleteBuffer(b.bi); } for (const t of Object.values(q.tx)) gl.deleteTexture(t); }
  /** Memasang muka bernomor k. lukis() hanya dipanggil kalau muka itu belum pernah diunggah; beberapa ekspresi terakhir tetap tersimpan. */
  wajah(k, lukis) {
    let m = this.muka.get(k); if (m) { this.muka.delete(k); this.muka.set(k, m); this.mukaKini = m; return; }
    const gl = this.gl, [kv, alis] = lukis(), isi = (format, sumber, mip) => { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, format, gl.RGBA, gl.UNSIGNED_BYTE, sumber); if (mip) gl.generateMipmap(gl.TEXTURE_2D); for (const [q, v] of [[gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, q, v); return x; };
    gl.activeTexture(gl.TEXTURE6); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); m = { k, muka: isi(gl.SRGB8_ALPHA8, kv, true), alis: isi(gl.RGBA8, alis, false) }; gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.activeTexture(gl.TEXTURE0);
    this.muka.set(k, m); this.mukaKini = m; for (const [q, v] of this.muka) { if (this.muka.size <= 14) break; gl.deleteTexture(v.muka); gl.deleteTexture(v.alis); this.muka.delete(q); }
  }
  /** a = hasil susun() dari orang.js. L = lapisan milik panggung ini (lihat lapisan()); digambar ulang hanya bila kepala, badan, muka, atau kameranya berubah. */
  render(a, cam, W, H, L) {
    const gl = this.gl, kv = this.kv, T = this.paket.get(a.tokoh), G = this.paket.get('tangan'); if (this.hilang || !this.bisa || !T || !G) return null;
    if (kv.width < W || kv.height < H) { kv.width = Math.max(kv.width, W); kv.height = Math.max(kv.height, H); }
    const { mata, vp } = kamera(cam, W / H), arah = norm([-0.452, 0.554, 0.699]), pusat = [0, 1, 4], lampu = m4(orto(-46, 46, -46, 46, 10, 190), lihat(mad(pusat, arah, 100), pusat)), satuan = (k, x) => { gl.activeTexture(gl.TEXTURE0 + k); gl.bindTexture(gl.TEXTURE_2D, x); };
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK); gl.enable(gl.SCISSOR_TEST); gl.clearColor(0, 0, 0, 0); gl.clearDepth(1);
    satuan(3, T.tx.atlas); satuan(4, T.tx.mata); satuan(5, T.tx.lengan); gl.activeTexture(gl.TEXTURE0);
    const pakai = (P, VP) => { const u = P.u; gl.useProgram(P.p); gl.uniformMatrix4fv(u.uVP, false, VP); u.uLampu && gl.uniformMatrix4fv(u.uLampu, false, lampu); if (u.uArah) { gl.uniform3fv(u.uArah, arah); gl.uniform1i(u.uPeta, 0); u.uAtlas && gl.uniform1i(u.uAtlas, 3); } u.uMata && gl.uniform3fv(u.uMata, mata); u.uKotak && gl.uniform4fv(u.uKotak, a.kotak); return u; };
    const diam = (u, bagian) => { gl.uniform3fv(u.uLo, T.lo); gl.uniform3fv(u.uUk, T.uk); u.uWarna && gl.uniform3fv(u.uWarna, a.warna); u.uBahan && gl.uniform4fv(u.uBahan, a.bahan); gl.uniform3fv(u.uPoros, a.poros); for (const [n, R, g, l] of bagian) { gl.uniformMatrix3fv(u.uR, false, R); gl.uniform3fv(u.uGeser, g); gl.uniform2fv(u.uLentur, l); u.uAyun && gl.uniform2fv(u.uAyun, a.ayun); gl.bindVertexArray(T.isi[n].vao); gl.drawElements(gl.TRIANGLES, T.isi[n].n, gl.UNSIGNED_SHORT, 0); } };
    const gerak = (akhir, VP) => {
      let u = pakai(this['tangan' + akhir], VP); gl.uniform3fv(u.uLo, G.lo); gl.uniform3fv(u.uUk, G.uk); u.uKulit && gl.uniform3fv(u.uKulit, a.kulit); u.uDalam && gl.uniform3fv(u.uDalam, a.dalam); u.uUjung && gl.uniform3fv(u.uUjung, a.ujung); const q = G.isi.tangan, [nT, oT] = akhir ? q.bayang : [q.n, 0]; gl.bindVertexArray(q.vao);
      for (const t of a.tangan) { gl.uniform4fv(u.uTulang, t.tulang); gl.uniformMatrix3fv(u.uR, false, t.R); gl.uniform3fv(u.uT, t.T); gl.uniform3fv(u.uS, t.S); if (u.uUjung) { gl.uniform1f(u.uJari, a.jari || t.ujung ? 1 : 0); if (t.ujung) gl.uniform3fv(u.uUjung, t.ujung); } gl.frontFace(t.S[0] < 0 ? gl.CW : gl.CCW); gl.drawElements(gl.TRIANGLES, nT, gl.UNSIGNED_SHORT, oT); } gl.frontFace(gl.CCW);
      u = pakai(this['lengan' + akhir], VP); gl.bindVertexArray(akhir ? this.vaoLB : this.vaoL); gl.uniform1i(u.uBesar, 5); gl.uniform3fv(u.uManset, a.manset);
      for (const l of a.lengan) { gl.uniform3fv(u.uA, l.A); gl.uniform3fv(u.uE, l.E); gl.uniform3fv(u.uB, l.B); gl.uniform3fv(u.uBidang, l.bidang); gl.uniform1f(u.uTekuk, l.tekuk); gl.uniform1f(u.uSisi, l.sisi); gl.drawElements(gl.TRIANGLES, akhir ? this.nLB : this.nL, gl.UNSIGNED_SHORT, 0); }
    };
    L = this.lapisan(W, H, L || this.sementara); if (!L.milik) this.sementara = L;
    // Lapisan kepala dan badan
    const kunci = [...cam.target, cam.tinggi, cam.yaw || 0, cam.pitch || 0, cam.fov || 20, ...a.kepala, ...a.geserKepala, ...a.geserBadan, ...a.ayun, ...a.lirik], sama = L.kunci && L.tokoh === T && L.muka === this.mukaKini.k && L.cat === a.warna && kunci.every((v, i) => Math.abs(v - L.kunci[i]) < 2e-4);
    if (!sama) {
      const bagian = [['kepala', a.kepala, a.geserKepala, a.lentur], ['badan', [1, 0, 0, 0, 1, 0, 0, 0, 1], a.geserBadan, [900, 901]]]; gl.viewport(0, 0, W, H); gl.scissor(0, 0, W, H);
      gl.bindFramebuffer(gl.FRAMEBUFFER, L.fb); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); diam(pakai(this.dalam, vp), bagian);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); satuan(1, this.mukaKini.muka); satuan(2, this.mukaKini.alis); gl.activeTexture(gl.TEXTURE0);
      let u = pakai(this.diam, vp); gl.uniform1i(u.uWajah, 1); gl.uniform1i(u.uBiji, 4); gl.uniform2fv(u.uLirik, a.lirik); gl.uniform4f(u.uBola, a.bola[0], a.bola[1], Math.max(0, Math.log2(66.7 * cam.tinggi / H) - .3), 0); diam(u, bagian);
      u = pakai(this.alis, vp); gl.uniform1i(u.uAlis, 2); gl.uniform1f(u.uMaju, a.maju); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.uniform3fv(u.uLo, T.lo); gl.uniform3fv(u.uUk, T.uk); gl.uniform3fv(u.uPoros, a.poros); gl.uniformMatrix3fv(u.uR, false, a.kepala); gl.uniform3fv(u.uGeser, a.geserKepala); gl.uniform2fv(u.uLentur, a.lentur); gl.bindVertexArray(T.isi.kepala.vao); gl.drawElements(gl.TRIANGLES, T.isi.kepala.kulit, gl.UNSIGNED_SHORT, 0); gl.depthMask(true); gl.disable(gl.BLEND);
      satuan(6, L.warna); gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 0, 0, W, H); Object.assign(L, { kunci, tokoh: T, muka: this.mukaKini.k, cat: a.warna });
    }
    // Peta bayangan tangan dan lengan. Bayangan antarbagian yang diam sudah dipanggang
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb); gl.viewport(0, 0, 1024, 1024); gl.scissor(0, 0, 1024, 1024); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 3); gerak('B', lampu); gl.disable(gl.POLYGON_OFFSET_FILL);
    // Gambar akhir: lapisan, lalu tangan dan lengan
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.scissor(0, 0, W, H); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); satuan(6, L.warna); satuan(7, L.sifat); satuan(1, L.dalam); satuan(0, this.peta);
    const u = this.tempel.u; gl.useProgram(this.tempel.p); gl.uniform1i(u.uWarnaL, 6); gl.uniform1i(u.uSifat, 7); gl.uniform1i(u.uDalam, 1); gl.uniform1i(u.uPeta, 0); gl.uniformMatrix4fv(u.uKeLampu, false, m4(lampu, balik4(vp))); gl.uniform2f(u.uUkuran, W, H); gl.depthFunc(gl.ALWAYS); gl.bindVertexArray(this.vaoKosong); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.depthFunc(gl.LESS); gerak('', vp);
    gl.disable(gl.SCISSOR_TEST); gl.bindVertexArray(null);
    return { kv, sx: 0, sy: kv.height - H, vp };
  }
}
