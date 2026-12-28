"""Kepala, mata kaca, alis, bulu mata, mulut, telinga. Muka menghadap +z, dagu y=4.6, puncak y~35."""
from pahat import *
from untai import *
import studio as st
MX, MY, RX, RA, RB, MIR = 6.45, 12.7, 3.98, 2.98, 3.12, -4.     # pusat mata, setengah lebar, tinggi atas, tinggi bawah, kemiringan
def bentuk_kepala(h=.17, telinga=True):
    g = Kisi((-20, 1, -19), (20, 38, 17), h)
    g.tambah(lonjong((0, 21.2, -1.7), (15.1, 13.7, 14.3), 2.08)); g.tambah(lonjong((0, 13.0, 1.3), (13.6, 8.0, 11.4), 2.0), 5.)
    g.tambah(cermin(elips((7.1, 11.0, 4.7), (6.6, 5.0, 6.2))), 4.); g.tambah(elips((0, 7.6, 5.6), (6.4, 3.4, 5.4)), 4.5)
    g.tambah(elips((0, 11.2, 12.6), (.72, .55, .75)), 1.7)                                                             # hidung mungil
    if telinga:
        R = rotasi((0, 1, 0), 24)@rotasi((0, 0, 1), -10)
        g.tambah(cermin(elips((15.0, 12.6, -1.6), (1.0, 3.3, 2.5), R)), .9); g.potong(cermin(elips((15.9, 12.8, -.7), (.75, 2.2, 1.45), R)), .7); g.tambah(cermin(elips((15.35, 11.9, -.1), (.45, .8, .6), R)), .5)
    return g
def garis_mata(n=181, s=1, k=1., dy=0.):
    """Tepi kelopak (x, y) searah jarum jam mulai sudut dalam lewat atas; s=1 mata kanan penonton"""
    a = np.linspace(np.pi, -np.pi, n); c, d = np.cos(a), np.sin(a); x = RX*k*np.sign(c)*np.abs(c)**.95; y = np.where(d > 0, RA*k*np.abs(d)**.80*(1+.07*c), -RB*k*np.abs(d)**.95*(1+.05*c)); m = math.radians(MIR); return np.stack([s*(MX+x*math.cos(m)-y*math.sin(m)), MY+dy+x*math.sin(m)+y*math.cos(m)], 1)
def lokal(x, y, s=1): m = math.radians(MIR); a, b = s*x-MX, y-MY; return a*math.cos(m)+b*math.sin(m), -a*math.sin(m)+b*math.cos(m)
def dalam_mata(x, y):
    """< 1 di dalam bukaan mata"""
    X, Y = lokal(np.abs(x), y); q = np.where(Y > 0, np.abs(Y/RA/(1+.07*X/RX))**1.22, np.abs(Y/RB/(1+.05*X/RX))**1.04); return np.sqrt(np.abs(X/RX)**2.1+q**2.1+1e-9)
class Muka:
    """Mencari z permukaan muka di (x, y), dengan jarak masuk/keluar"""
    def __init__(s, g): s.g = g; s.z = s.g.lo[2]+s.g.h*np.arange(s.g.n[2])
    def __call__(s, x, y, luar=0.):
        x, y = np.broadcast_arrays(np.asarray(x, float), np.asarray(y, float)); a, b = x.ravel(), y.ravel(); lo, hi = np.zeros(len(a)), np.full(len(a), 17.)
        for _ in range(26): m = (lo+hi)/2; d = s.g.nilai(np.stack([a, b, m], 1))-luar; hi = np.where(d > 0, m, hi); lo = np.where(d > 0, lo, m)
        return ((lo+hi)/2).reshape(x.shape)
    def titik(s, P, luar=0.): P = np.asarray(P, float); return np.c_[P, s(P[:, 0], P[:, 1], luar)]
def lukis_iris(jalur, w0, w1, w2, S=150):
    """Tekstur mata: 9.6 x 9.0 cm, pusat di tengah. w0 gelap, w1 tengah, w2 terang (hex)"""
    W, H = int(9.6*S), int(9.*S); y, x = np.mgrid[0:H, 0:W].astype(np.float32); x = (x+.5)/S-4.8; y = 4.5-(y+.5)/S; A = np.array([st.lin(w) for w in (w0, w1, w2)])
    putih = st.lin('#F6F0EC'); T = np.ones((H, W, 3), np.float32)*putih; r0 = np.hypot(x/3.9, y/3.4); T *= (1-.20*np.clip(r0-.35, 0, 1)**1.5)[..., None]*np.array([1, .97, .955]); R = 3.62; cx, cy = -.18, .44; X, Y = x-cx, (y-cy)/1.045; r = np.hypot(X, Y)/R; f = np.arctan2(Y, X); acak = np.random.default_rng(4)
    ser = np.zeros_like(r); 
    for k, a in ((23, .30), (41, .26), (67, .22), (97, .16), (139, .12)): ser += a*np.sin(k*f+acak.uniform(0, 6)+1.1*np.sin(3*f+acak.uniform(0, 6))+1.6*r)
    ss = lambda a, b, v: np.clip((v-a)/(b-a), 0, 1)**2*(3-2*np.clip((v-a)/(b-a), 0, 1)); v = ss(-.95, .95, -Y/R); W3 = A[0]*(1-ss(.05, .55, v))[..., None]+A[1]*(ss(.05, .55, v)*(1-ss(.5, 1.05, v)))[..., None]+A[2]*(ss(.5, 1.05, v))[..., None]
    W3 = W3*(1+.34*ser*ss(.30, .55, r)*(1-ss(.84, .98, r)))[..., None]; terang = np.exp(-((r-.70)/.17)**2)*ss(.05, .9, -Y/R+.12*np.cos(f*2)); W3 = W3+A[2]*.95*terang[..., None]; cincin = np.exp(-((r-.54)/.055)**2)*(.35+.65*v); W3 = W3+A[2]*.35*cincin[..., None]
    pupil = 1-ss(.36, .50, np.hypot(X, Y*.92)/R); W3 = W3*(1-pupil)[..., None]+(A[0]*.10+.004)*pupil[..., None]; W3 = W3*(1-.72*ss(.80, .99, r))[..., None]; W3 = W3*(1-.60*ss(.10, 1.05, Y/R))[..., None]
    a = 1-ss(.965, 1.02, r); T = T*(1-.30*np.exp(-((r-1.02)/.10)**2)*(1-a))[..., None]; T = T*(1-a)[..., None]+W3*a[..., None]
    def kilat(px, py, rx, ry, putar, kuat, lembut): c, d = math.cos(putar), math.sin(putar); u, w = (x-px)*c+(y-py)*d, -(x-px)*d+(y-py)*c; q = np.sqrt((u/rx)**2+(w/ry)**2); return kuat*(1-ss(1-lembut, 1+lembut, q))
    for k in ((-1.12, 1.10, .56, .74, -.42, .94, .20), (1.10, -1.38, .30, .36, -.4, .66, .4), (-.10, -2.1, 1.5, .46, 0, .18, .8)): m = kilat(*k)[..., None]; T = T*(1-m)+m*np.array([1., .995, .985])
    B = np.where(T <= .0031308, T*12.92, 1.055*np.clip(T, 0, None)**(1/2.4)-.055); B = (np.clip(B, 0, 1)*255+.5).astype(np.uint8); import cv2; cv2.imwrite(jalur, B[..., ::-1]); return jalur
def warna_kulit(V, dasar, rona, telinga=True):
    """Warna kulit per titik: rona pipi, hidung, telinga, dan kelopak"""
    x, y, z = V.T; c = np.tile(st.lin(dasar), (len(V), 1)); r = st.lin(rona); ax = np.abs(x); depan = np.clip((z-2)/4, 0, 1)
    k = .62*np.exp(-((ax-9.3)/3.1)**2-((y-8.9)/1.75)**2)*depan+.34*np.exp(-(x/1.1)**2-((y-10.9)/.9)**2)*depan+.20*np.exp(-(x/3.2)**2-((y-5.4)/1.4)**2)*depan+.30*np.exp(-((ax-15.6)/1.3)**2-((y-12.4)/2.6)**2)+.30*np.exp(-((dalam_mata(x, y)-1.12)/.16)**2)*depan*np.clip((y-MY+2.6)/3.6, 0, 1)**1.5; k = np.clip(k, 0, .8)[:, None]; return c*(1-k)+r*k
def kepala(tk, h=.17, telinga=True, mulut='senyum', alis=0.):
    """tk: dict kulit, rona, iris (3 hex), alis, bulu (garis mata), lentik. Mengembalikan daftar objek Blender"""
    g = bentuk_kepala(h, telinga); M = Muka(g); utuh = g.salin(); S, x, y, z = g.ptg((-12, 7, 4), (12, 19, 17)); d2 = dalam_mata(x, y); lubang = (d2-1)*3.2
    dasar = -(utuh.d[S]+1.25); g.d[S] = smax(g.d[S], -np.maximum(np.broadcast_to(lubang, g.d[S].shape), dasar).astype(F), .55)
    # lipatan kelopak, garis mulut, bibir bawah
    lk = garis_mata(61, 1, 1.20, .10)[7:26]; P = M.titik(lk, .10)
    for a, b in zip(P, P[1:]):
        f = cermin(ruas(a, .13, b, .13)); lo, hi = np.minimum(a, b)-1, np.maximum(a, b)+1
        for s in (1, -1): q = np.array([[s*lo[0], s*hi[0]]]); f.lo, f.hi = np.array([q.min(), lo[1], lo[2]]), np.array([q.max(), hi[1], hi[2]]); g.potong(f, .4)
    X = np.linspace(-1.35, 1.35, 23); lm = np.stack([X, 8.15+.34*(X/1.35)**2-.03*np.cos(X*4.6)], 1) if mulut == 'senyum' else np.stack([X*.8, 8.1+0*X], 1); P = M.titik(lm, .06)
    b = elips(M.titik([[0, 7.62]], -.30)[0], (.95, .34, .5)); b.lo, b.hi = np.array([-2, 6.5, 8.]), np.array([2, 9, 16.]); g.tambah(b, .5)
    for i, (a, b) in enumerate(zip(P, P[1:])): r = .15-.05*abs(i-10.5)/11; f = ruas(a, r, b, r); f.lo, f.hi = np.minimum(a, b)-1, np.maximum(a, b)+1; g.potong(f, .34)
    garis_mulut = M.titik(lm, .015)
    V, T, N = g.jaring(None, .8); c = warna_kulit(V, tk['kulit'], tk['rona']); d = np.min(np.linalg.norm(V[:, None, :2]-lm[None, ::2], axis=2), 1) if len(V) < 1 else jarak_garis(V[:, :2], lm); k = (np.exp(-(d/.42)**2)*.38*(V[:, 2] > 6))[:, None]; c = c*(1-k)+st.lin(tk.get('bibir', '#D9776C'))*k
    k = (.42*np.exp(-(V[:, 0]/.95)**2-((V[:, 1]-7.62)/.34)**2)*(V[:, 2] > 6))[:, None]; c = c*(1-k)+st.lin('#DB8178')*k; d = jarak_garis(np.abs(V[:, :2])*[1, 1], lk); k = (np.exp(-(d/.20)**2)*.34*(V[:, 2] > 3))[:, None]; c = c*(1-k)+st.lin('#C27F6E')*k
    di = dalam_mata(V[:, 0], V[:, 1]); k = (np.clip((1.02-di)/.05, 0, 1)*(V[:, 2] > 4))[:, None]*.75; c = c*(1-k)+st.lin('#8E4A3F')*k
    kulit = st.bahan('kulit', None, kasar=.46, kilap=.34, sss=.30, radius=(1.05, .34, .19), lapis=.10, lapis_kasar=.34, bulu=.10); O = [st.objek('kepala', V, T, kulit, N, c)]
    # bola mata: kaca cembung sedikit di belakang kelopak
    gambar = lukis_iris(f"/tmp/iris_{tk['nama']}.png", *tk['iris']); mk = st.bahan('mata', kasar=.32, kilap=.5, lapis=1., lapis_kasar=.03, tekstur=gambar); n = 90
    for s in (1, -1):
        u, v = np.meshgrid(np.linspace(0, 1, n), np.linspace(0, 1, n), indexing='ij'); X, Y = (u-.5)*9.6*.94, (v-.5)*9.*.94; m = math.radians(MIR); px, py = s*(MX+X*math.cos(m)-Y*math.sin(m)), MY+X*math.sin(m)+Y*math.cos(m); Mu = Muka(utuh); pz = Mu(px, py, -1.0)+.62*np.exp(-(X/3.1)**2-(Y/3.1)**2); V = np.stack([px, py, pz], -1).reshape(-1, 3); i, j = np.meshgrid(np.arange(n-1), np.arange(n-1), indexing='ij'); q = np.stack([i*n+j, (i+1)*n+j, (i+1)*n+j+1, i*n+j+1], -1).reshape(-1, 4); q = q if s > 0 else q[:, ::-1]
        U = np.stack([.5+(X/9.6 if s > 0 else -X/9.6), .5+Y/9.], -1).reshape(-1, 2); lir = tk.get('lirik', (0, 0)); U = U-np.array([lir[0]/9.6, lir[1]/9.]); O.append(st.objek(f'mata{s}', V, q, mk, uv=U))
    # bulu mata dan alis
    hitam = st.bahan('bulu', tk.get('bulu', '#35201C'), kasar=.55, kilap=.25); Q = []
    for s in (1, -1):
        L = garis_mata(181, s, 1.0); atas = L[2:95]; atas = atas[::3]; P = M.titik(atas, .02); q = [tuple(p) for p in P]; ekor = P[-1]+np.array([s*.42, -.05, -.10]); P = np.r_[P, [ekor]]; luar = np.tile([s*.25, .15, 1.], (len(P), 1)); Q.append(untai(P, .36, .32, luar, m=70, k=11, puncak=.66, pangkal=.34, datar=.8, runcing=1.5))
        if tk.get('lentik'):
            for f, pj, w in ((.62, .62, .105), (.71, .84, .125), (.80, 1.05, .14), (.885, 1.22, .15), (.96, 1.28, .155), (.995, 1.0, .14)):
                a = np.array(M.titik([atas[min(int(f*len(atas)), len(atas)-1)]], .25)[0]); d = lnorm([s*(-.15+1.25*f), 1.55-1.25*f, .30]); Q.append(untai([a-d*.25, a+d*pj*.55+[0, .05, .10], a+d*pj+[0, .24, .16]], w, w*.9, np.tile([0, .2, 1.], (3, 1)), m=14, k=7, puncak=.2, pangkal=.9, datar=.8, runcing=.8))
            L2 = garis_mata(181, s, 1.02)
            for i, pj in ((106, .42), (112, .50), (118, .46), (124, .36)): a = M.titik([L2[i]], .02)[0]; d = lnorm([s*.8, -.7, .25]); Q.append(untai([a, a+d*pj*.5, a+d*pj], .062, .062, np.tile([0, 0, 1.], (3, 1)), m=8, k=6, puncak=.2, pangkal=.9, datar=.8))
    V, T, N, _ = gabung(Q); O.append(st.objek('bulu', V, T, hitam, N)); Q = []
    for s in (1, -1): A = np.array([(3.9, 19.10), (5.7, 19.42), (7.7, 19.20), (9.6, 18.25)] if tk.get('lentik') else [(3.6, 18.35), (5.4, 18.95), (7.6, 18.95), (9.9, 18.0)])+[0, alis]; A[:, 0] *= s; P = M.titik(A, .06); Q.append(untai(P, .23 if tk.get('lentik') else .30, .20 if tk.get('lentik') else .26, np.tile([s*.2, .2, 1.], (4, 1)), m=40, k=9, puncak=.30, pangkal=.50, datar=.8, runcing=.9))
    V, T, N, _ = untai(garis_mulut, .085, .06, np.tile([0, .1, 1.], (len(garis_mulut), 1)), m=50, k=9, puncak=.5, pangkal=.15, datar=.9, runcing=1.4); O.append(st.objek('mulut', V, T, st.bahan('mulut', '#8E3F39', kasar=.5, kilap=.3), N)); V, T, N, _ = gabung(Q); O.append(st.objek('alis', V, T, st.bahan('alis', tk['alis'], kasar=.6, kilap=.2), N)); return O, utuh
def jarak_garis(P, L):
    d = np.full(len(P), 1e9)
    for a, b in zip(L, L[1:]): ab = b-a; t = np.clip(((P-a)@ab)/max(ab@ab, 1e-9), 0, 1)[:, None]; d = np.minimum(d, np.linalg.norm(P-a-t*ab, axis=1))
    return d
