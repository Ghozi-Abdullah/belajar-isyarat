"""Tangan mungil, sepatu, dan pernik kecil. Tiap fungsi mengembalikan daftar (nama, V, T, bahan, warna, uv)."""
from pahat import *
import pola as pl, studio as st
from rambut import spl
def rangka(f, p):
    """f = arah jari, p = arah punggung tangan; hasil matriks kolom (samping, jari, punggung)"""
    f = lnorm(f); p = np.asarray(p, float); p = lnorm(p-(p@f)*f); s = np.cross(f, p); return np.stack([s, f, p], 1)
JARI = [(.98, 2.05, (1.02, .78, .60), .53), (.33, 2.28, (1.12, .84, .62), .55), (-.34, 2.18, (1.05, .80, .60), .53), (-.98, 1.82, (.85, .62, .52), .48)]      # samping, pangkal, ruas, jari-jari
def tangan(pos, f, p, z=1, lentik=(14, 22, 30, 38), ruas_=(26, 20), jempol=(.0, .0), skala=1., warna='#F8DCCB', rona='#EE8F82', kuku='#F6C9BE', h=.055, renggang=4):
    """Tangan santai dengan jari pendek gemuk. z=1 untuk tangan di sisi kanan penonton; jempol di sisi +samping*z"""
    M = rangka(f, p); K = []; g = Kisi((-3.4, -2.6, -2.6), (3.4, 5.4, 2.8), h); g.tambah(lonjong((0, .75, 0), (1.62, 1.72, .92), 2.5)); g.tambah(ruas((0, -2.2, 0), 1.12, (0, 0, 0), 1.18), .9)
    for i, (sx, y0, L, r) in enumerate(JARI):
        a = -math.radians(lentik[i]); miring = math.radians((sx*renggang)); P = [np.array([sx, y0, .06])]; 
        for j, l in enumerate(L): P.append(P[-1]+l*np.array([math.sin(miring)*math.cos(a), math.cos(a), math.sin(a)])); a -= math.radians(ruas_[min(j, 1)])
        jari = Kisi.__new__(Kisi); jari.lo, jari.h, jari.n = g.lo, g.h, g.n; jari.d = np.full(g.n, 50, F)
        for j in range(3): jari.tambah(ruas(P[j], r*(1-.03*j), P[j+1], r*(1-.05*(j+1))), .12)
        g.d = smin(g.d, jari.d, .30); K.append((P[2], P[3], r*.88))
    a, b = jempol; P = [np.array([1.15, .15, -.25]), np.array([2.0, 1.15, -.55]), np.array([2.42, 2.05+a, -.80-b]), np.array([2.50, 2.75+a, -.98-b])]; g.tambah(ruas(P[0], .82, P[1], .70), .5); g.tambah(ruas(P[1], .66, P[2], .60), .15); g.tambah(ruas(P[2], .60, P[3], .54), .12); K.append((P[2], P[3], .56))
    V, T, N = g.jaring(None, .9); c = np.tile(st.lin(warna), (len(V), 1)); r = st.lin(rona); kk = st.lin(kuku)
    for i, (A, B, rr) in enumerate(K):
        d = np.linalg.norm(V-(A*.15+B*.85), axis=1); q = (.30*np.exp(-(d/.75)**2))[:, None]; c = c*(1-q)+r*q; f_ = lnorm(B-A); naik = np.array([0, 0, 1.]) if i < 4 else lnorm([.55, 0, .85]); naik = lnorm(naik-(naik@f_)*f_); ss_ = np.cross(f_, naik); q = V-B; u, v, w = q@f_, q@ss_, q@naik; e = np.sqrt(((u-.02)/(rr*.86))**2+(v/(rr*.66))**2); m = (w > rr*.35); t = np.where(m, np.clip((1.05-e)/.10, 0, 1), 0); V = V+N*(.045*t-.05*np.exp(-((e-1.08)/.09)**2)*m)[:, None]; c = c*(1-t[:, None]*.8)+kk*t[:, None]*.8
    V = V*[z, 1, 1]; T = T if z > 0 else T[:, ::-1]; S = np.stack([M[:, 0]*1., M[:, 1], M[:, 2]], 1); V = np.asarray(pos)+skala*(V@S.T); return [('tangan', V, T, 'kulit', c, None)]
def alas(x, z, w=0.):
    a = np.sqrt((x+.05)**2+(z+2.5)**2)-(3.45+w); b = np.sqrt((x-.30)**2+(z-4.6)**2)-(4.05+w); q = np.clip((z+2.5)/7.1, 0, 1); c = np.abs(x-.35*q+.05)-(3.05+.75*q+w); c = np.maximum(c, np.maximum(-2.5-z, z-4.6)); return smin(smin(a, b, 2.4), c, 1.2)
def bot(z, pos=(5.4, -32, 1.0), putar=9, h=.10):
    """Sepatu bot bertali. Sumbu z ke arah ujung kaki, y dari lantai"""
    O = []; lo, hi = (-5.6, -.4, -7.2), (5.8, 11.5, 10.2)
    def baru(): return Kisi(lo, hi, h)
    # sol karet bergerigi
    s = baru(); S, x, y, q = s.ptg(); d2 = alas(x, q, .26); atas = 1.65+.45*np.clip((q-5.6)/3, 0, 1)**1.5; th = np.arctan2(x, q-1.)*9.0; gerigi = .30*np.clip(np.cos(th*2), 0, 1)**.5*(1-np.clip((y-.75)/.18, 0, 1)); d2 = d2+gerigi; r = .28; a = d2+r; b = np.maximum(-y+r, y-atas+r); s.d = (np.sqrt(np.maximum(a, 0)**2+np.maximum(b, 0)**2)+np.minimum(np.maximum(a, b), 0)-r).astype(F); s.d = smax(s.d, -(np.sqrt((alas(x, q, .26))**2+((y-1.12)*1.0)**2)-.11), .10).astype(F)
    # bagian atas kulit
    u = baru(); u.tambah(elips((.30, 3.1, 4.65), (3.72, 3.0, 3.95))); u.tambah(ruas((.12, 3.3, 2.0), 3.15, (0, 4.7, -1.4), 3.4), 2.4); u.tambah(elips((-.03, 3.5, -2.9), (3.32, 3.6, 3.2)), 1.8); u.tambah(ruas((0, 4.8, -1.9), 3.35, (0, 11.4, -2.1), 3.5), 2.); u.iris(lambda x, y, z: (1.45-y)+0*x+0*z, .25); u.iris(lambda x, y, z: (y-10.6)+0*x+0*z, .3); dasar = u.salin(); S, x, y, q = u.ptg()
    # potongan kulit: tutup jari, sisi, tumit (berlapis tipis)
    tutup = 6.45-.10*x*x*.55-.25*(y-3); f1 = tutup-q; u.d = np.minimum(u.d, smax(u.d-.17, f1, .16)).astype(F); f2 = (q+2.35)-.25*(y-4)+0*x; u.d = np.minimum(u.d, smax(u.d-.15, f2, .16)).astype(F); lubang = np.sqrt((x-.1)**2/1.25**2+0*y)+0*q-1; lidah = np.maximum(np.abs(x-.12)-1.15, -(y-4.2)); u.d = smax(u.d, -np.maximum(np.maximum(np.abs(x-.12)-1.12, q-5.9+.0*y), np.maximum(-(u.d+.42), 1.0-q)), .16).astype(F)
    li = dasar.salin(); S, x, y, q = li.ptg(); li.d = smax(li.d+.20, np.maximum(np.abs(x-.12)-1.25, np.maximum(q-6.1, .5-q)), .2).astype(F)
    # jahitan pinggir sol
    n = 240; t = np.linspace(0, 2*np.pi, n); P = []; 
    for a in t: ra, rb = 0, 12.; 
    A = np.stack([np.sin(t), np.cos(t)], 1); r0 = np.zeros(n); r1 = np.full(n, 14.)
    for _ in range(30): m = (r0+r1)/2; dd = alas(A[:, 0]*m, 1+A[:, 1]*m, .06); r1 = np.where(dd > 0, m, r1); r0 = np.where(dd > 0, r0, m)
    W = np.stack([A[:, 0]*r0, np.full(n, 1.78)+.45*np.clip((1+A[:, 1]*r0-5.6)/3, 0, 1)**1.5, 1+A[:, 1]*r0], 1); welt = pl.pita(W[:-1], np.stack([A[:-1, 0], 0*t[:-1], A[:-1, 1]], 1), np.tile([0, 1., 0], (n-1, 1)), pl.bulat(.30, .20, .16, 4), True); J = [pl.jahit_kurva(W+[0, .19, 0], np.tile([0, 1., 0], (n, 1)), .52, .34, .065)]
    def tempelkan(P, luar=.0, gg=None):
        gg = gg or u; P = np.array(P, float)
        for _ in range(14):
            d = gg.nilai(P)-luar; e = .06; G = np.stack([gg.nilai(P+[e, 0, 0])-gg.nilai(P-[e, 0, 0]), gg.nilai(P+[0, e, 0])-gg.nilai(P-[0, e, 0]), gg.nilai(P+[0, 0, e])-gg.nilai(P-[0, 0, e])], 1); G /= np.linalg.norm(G, axis=1, keepdims=True)+1e-9; P = P-G*d[:, None]
        return P, G
    for geser in (.32, .62):
        a = np.linspace(-1.25, 1.25, 60); P0 = np.stack([.2+3.9*np.sin(a), 2.0+4.2*np.cos(a), 0*a], 1); P0[:, 2] = 6.45-.055*P0[:, 0]**2-.25*(P0[:, 1]-3)+geser
        for _ in range(3): P0, G = tempelkan(P0); P0[:, 2] = 6.45-.055*P0[:, 0]**2-.25*(P0[:, 1]-3)+geser
        P0, G = tempelkan(P0, .02); ok = P0[:, 1] > 1.95; J.append(pl.jahit_kurva(P0[ok], G[ok], .46, .30, .058))
    # tali bersilang dan lubangnya
    tali, cincin = [], []; baris = [(5.55, 5.6), (4.65, 5.9), (3.75, 6.3)]; titik = []
    for zz, yy in baris: P, G = tempelkan([[-1.55, yy, zz], [1.80, yy, zz]], .05); titik.append((P, G))
    for P, G in titik:
        for a, b in zip(P, G): cincin.append(pl.pasang(pl.bubut([(.20, -.02), (.20, .07), (.27, .11), (.35, .07), (.37, -.04)], 18), a, b))
    def tabungan(C, r, m=26, k=10): import kain as kn; C = spl(C, np.linspace(0, 1, m)); return kn.tabung(C, np.full(m, r), k, atas=(0, 1, .3))[:2]
    for i in range(len(titik)):
        (a, b), (na, nb) = titik[i]; mid = (a+b)/2+lnorm(na+nb)*.52; tali.append(tabungan([a-na*.1, a+na*.24+(b-a)*.12, mid, b+nb*.24-(b-a)*.12, b-nb*.1], .20))
        if i+1 < len(titik): (c, d), (nc, nd) = titik[i+1]; m1 = (a+d)/2+lnorm(na+nd)*.60; m2 = (b+c)/2+lnorm(nb+nc)*.78; tali += [tabungan([a, a+na*.26+(d-a)*.12, m1, d+nd*.26-(d-a)*.12, d], .19), tabungan([b, b+nb*.26+(c-b)*.12, m2, c+nc*.26-(c-b)*.12, c], .19)]
    # simpul pita di depan
    (a, b), (na, nb) = titik[0]; m = (a+b)/2+lnorm(na+nb)*.75; n0 = lnorm(na+nb); kn_ = pl.bubut([(0, -.32), (.26, -.24), (.34, 0), (.26, .24), (0, .32)], 14); tali.append(pl.pasang(kn_, m, n0))
    for sx in (-1, 1): tali += [tabungan([m, m+[sx*.9, .35, .35], m+[sx*1.75, .05, .55], m+[sx*1.55, -.42, .45], m+[sx*.7, -.22, .35], m], .17, 40), tabungan([m, m+[sx*.45, -.35, .45], m+[sx*.95, -1.05, .75], m+[sx*1.15, -1.75, .95]], .16, 30)]
    a_ = math.radians(putar); R = np.array([[math.cos(a_), 0, math.sin(a_)], [0, 1, 0], [-math.sin(a_), 0, math.cos(a_)]])
    def taruh(V, T): V = np.asarray(V, float)@R.T+np.array([pos[0], pos[1], pos[2]]); V = V*[z, 1, 1]; return V, (T if z > 0 else np.asarray(T)[:, ::-1])
    for nama, gg, bh in (('sol', s, 'karet'), ('atasan', u, 'kulit_sepatu'), ('lidah', li, 'lidah')): V, T, N = gg.jaring(None, .7); V, T = taruh(V, T); O.append((f'{nama}{z}', V, T, bh, None, None))
    for nama, D, bh in (('welt', [welt], 'karet2'), ('jahit_sepatu', J, 'benang'), ('tali', tali, 'tali'), ('cincin', cincin, 'logam')): V, Q = pl.gabung(D); V, Q = taruh(V, Q); O.append((f'{nama}{z}', V, Q, bh, None, None))
    return O
def pin(P, N, atas=(0, 1, 0), r=1.):
    """Pin email berbentuk tangan lima warna, lambang Jemari"""
    O = []; piring = pl.bubut([(0, .16), (.78, .16), (.88, .12), (.92, .04), (.92, -.05)], 36); V, Q = pl.pasang(piring, P, N, atas, r); O.append(('pin', V, Q, 'pin_putih', None, None)); tepi = pl.bubut([(.88, .02), (.90, .17), (.96, .20), (1.02, .16), (1.03, 0), (1., -.06)], 36); V, Q = pl.pasang(tepi, P, N, atas, r); O.append(('pin_tepi', V, Q, 'logam', None, None))
    for i, (x0, y0, x1, y1, w) in enumerate(((-.42, -.18, -.60, .06, '#F0605E'), (-.24, -.06, -.30, .46, '#F5B62E'), (0, -.02, 0, .58, '#28B073'), (.24, -.06, .28, .46, '#4B8BF5'), (.44, -.14, .54, .26, '#9A6BF0'))):
        a, b = np.array([x0, y0]), np.array([x1, y1]); t = np.linspace(0, np.pi, 9); d = lnorm(b-a); n = np.array([-d[1], d[0]]); L = np.r_[[b+.105*(n*math.cos(k)+d*math.sin(k)) for k in t], [a+.105*(-n*math.cos(k)-d*math.sin(k)) for k in t]]; m = len(L); Vv = np.r_[np.c_[L, np.full(m, .15)], np.c_[(L-(a+b)/2)*.97+(a+b)/2, np.full(m, .23)], [[*(a+b)/2, .245]]]; Q = np.array([(j, (j+1) % m, m+(j+1) % m, m+j) for j in range(m)]+[(m+j, m+(j+1) % m, 2*m, 2*m) for j in range(m)]); V, Q = pl.pasang((Vv, Q), P, N, atas, r); O.append((f'pin{i}', V, Q, f'email{w}', None, None))
    return O
def maryjane(z, pos=(4.9, -32, .6), putar=9, h=.10, skala=.93):
    """Sepatu Mary Jane: sol tipis bertumit, bukaan bulat, tali punggung kaki berkancing, kaki berstoking di dalamnya"""
    O = []; lo, hi = (-5.6, -.4, -7.2), (5.8, 9.5, 10.2); baru = lambda: Kisi(lo, hi, h)
    def pelat(y0, y1, w, r=.25, zmaks=None): 
        s = baru(); S, x, y, q = s.ptg(); a = alas(x, q, w)+r; b = np.maximum(y0-y+r, y-y1+r); d = np.sqrt(np.maximum(a, 0)**2+np.maximum(b, 0)**2)+np.minimum(np.maximum(a, b), 0)-r
        if zmaks is not None: d = smax(d, q-zmaks+.02*x*x, .3)
        s.d = d.astype(F); return s
    s = pelat(.55, 1.35, .02, .22); tumit = pelat(0, .9, -.12, .2, -.6); s.d = np.minimum(s.d, tumit.d); depan = pelat(0, .75, -.05, .2); S, x, y, q = depan.ptg(); depan.d = smax(depan.d, 1.6-q, .3).astype(F); s.d = smin(s.d, depan.d, .15)
    kaki = baru(); kaki.tambah(elips((.28, 2.9, 4.4), (3.15, 2.2, 3.4))); kaki.tambah(ruas((.1, 3.0, 2.0), 2.75, (0, 4.2, -1.8), 2.95), 2.4); kaki.tambah(ruas((0, 4.2, -1.3), 2.75, (0, 9.4, -1.1), 2.6), 1.6); kaki.iris(lambda x, y, z: (1.2-y)+0*x+0*z, .2)
    u = baru(); u.tambah(elips((.30, 2.75, 4.9), (3.75, 2.75, 4.0))); u.tambah(ruas((.12, 2.9, 2.0), 3.12, (0, 3.6, -2.2), 3.30), 2.4); u.iris(lambda x, y, z: (1.15-y)+0*x+0*z, .2); S, x, y, q = u.ptg(); buka = np.sqrt(((x-.12)/2.62)**2+((q+.45)/3.95)**2); atas = 3.55+.42*np.clip((-q-1)/3.4, 0, 1)**2+.30*np.clip((q-2.5)/3, 0, 1); u.d = smax(u.d, np.minimum(y-atas+0*x, (3.1-q)*1.2-.10*x*x), .3).astype(F)
    u.d = smax(u.d, np.minimum((1.-buka)*2.8, y-1.6), .22).astype(F)
    # bibir bukaan: gulungan kulit tipis
    t = np.linspace(0, 2*np.pi, 200, endpoint=False); L = np.stack([.12+2.80*np.sin(t), 0*t, .35+4.42*np.cos(t)], 1); L[:, 1] = 3.52+.42*np.clip((-L[:, 2]-1)/3.4, 0, 1)**2+.30*np.clip((L[:, 2]-2.5)/3, 0, 1); 
    def ke(P, gg, luar=0.):
        P = np.array(P, float); e = .06
        for _ in range(14): d = gg.nilai(P)-luar; G = np.stack([gg.nilai(P+[e, 0, 0])-gg.nilai(P-[e, 0, 0]), gg.nilai(P+[0, e, 0])-gg.nilai(P-[0, e, 0]), gg.nilai(P+[0, 0, e])-gg.nilai(P-[0, 0, e])], 1); G /= np.linalg.norm(G, axis=1, keepdims=True)+1e-9; P = P-G*d[:, None]
        return P, G
    # tali punggung kaki
    a = np.linspace(-1.92, 1.92, 120); P0 = np.stack([.1+4.4*np.sin(a), 2.6+4.6*np.cos(a), .55+0*a], 1); gab = u.salin(); gab.d = smin(gab.d, kaki.d, .5)
    for _ in range(4): P0, G = ke(P0, gab, .05); P0[:, 2] = .55
    from scipy.ndimage import gaussian_filter1d as gf1
    P0 = np.stack([gf1(P0[:, k], 3, mode='nearest') for k in range(3)], 1); G = np.stack([gf1(G[:, k], 4, mode='nearest') for k in range(3)], 1); G /= np.linalg.norm(G, axis=1, keepdims=True); Tt = np.gradient(P0, axis=0); Tt /= np.linalg.norm(Tt, axis=1, keepdims=True); Sd = np.cross(Tt, G); tali = pl.pita(P0+G*.16, Sd, G, pl.bulat(.78, .20, .17, 5)); J = [pl.jahit_kurva(P0[4:-4]+G[4:-4]*.36+Sd[4:-4]*o, G[4:-4], .42, .27, .05) for o in (-.56, .56)]
    i = int(.80*len(P0)); kc = pl.pasang(pl.bubut([(0, .30), (.30, .28), (.44, .20), (.50, .06), (.50, -.06)], 28), P0[i]+G[i]*.36, G[i])
    # jahitan kap depan
    b = np.linspace(-1.15, 1.15, 70); Pk = np.stack([.25+4*np.sin(b), 1.7+4*np.cos(b), 6.35-.05*(4*np.sin(b))**2], 1)
    for _ in range(3): Pk, Gk = ke(Pk, u, .03); Pk[:, 2] = 6.35-.075*(Pk[:, 0]-.25)**2
    Pk, Gk = ke(Pk, u, .03); J.append(pl.jahit_kurva(Pk, Gk, .42, .27, .05))
    a_ = math.radians(putar); R = np.array([[math.cos(a_), 0, math.sin(a_)], [0, 1, 0], [-math.sin(a_), 0, math.cos(a_)]])
    def taruh(V, T): V = skala*np.asarray(V, float)@R.T+np.array(pos, float); V = V*[z, 1, 1]; return V, (T if z > 0 else np.asarray(T)[:, ::-1])
    for nama, gg, bh in (('sol', s, 'sol_mj'), ('atasan', u, 'kulit_mj'), ('kaki_mj', kaki, 'stoking')): V, T, N = gg.jaring(None, .7); V, T = taruh(V, T); O.append((f'{nama}{z}', V, T, bh, None, None))
    for nama, D, bh in (('tali_mj', [tali], 'kulit_mj'), ('jahit_mj', J, 'benang_mj'), ('kancing_mj', [kc], 'logam')): V, Q = pl.gabung(D); V, Q = taruh(V, Q); O.append((f'{nama}{z}', V, Q, bh, None, None))
    return O
