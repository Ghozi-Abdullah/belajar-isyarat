"""Bentuk Raka, Naya, dan Lila: figur chibi dengan rambut per helai, baju berlipat, dan wajah halus. Satuan cm."""
from untai import *

# ---------- kepala ----------
def kepala(h=.26, telinga=True):
    """Kepala chibi: pipi penuh dan rendah, dagu kecil, hidung mungil"""
    g = Kisi((-21, 0, -20), (21, 38.5, 18), h); g.tambah(lonjong((0, 20.0, -1.2), (14.7, 13.6, 13.6), 2.15)); g.tambah(cermin(elips((6.0, 12.4, 2.2), (9.1, 7.3, 9.9))), 6.); g.tambah(elips((0, 8.9, 3.8), (8.6, 4.3, 7.9)), 5.); g.tambah(elips((0, 6.35, 7.2), (2.4, 1.5, 2.6)), 3.)
    if telinga: g.tambah(cermin(elips((14.7, 13.4, -1.4), (1.9, 3.3, 2.4), rotasi((0, 0, 1), 9))), 1.0); g.potong(cermin(elips((16.2, 13.6, -.1), (1.25, 2.0, 1.3), rotasi((0, 0, 1), 9))), .8)
    g.tambah(elips((0, 11.0, 12.7), (.70, .58, 1.05)), 1.4); return g
def leher(h=.35): g = Kisi((-7, -4, -7), (7, 10, 7), h); g.tambah(ruas((0, -2, -.8), 4.0, (0, 8.6, -.6), 3.7)); return g

# ---------- Raka ----------
class Kubah:
    """Volume rambut yang mulus. Helai dipahat menempel di permukaannya dan baru memisah menjelang ujung"""
    def __init__(s, c, r, biji=1): s.c, s.r = np.array(c, float), np.array(r, float); s.R = np.random.default_rng(biji); s.H = []
    def j(s, a): return s.R.uniform(-a, a)
    def titik(s, d, n=0.): d = lnorm(d); p = s.c+s.r*d; return p+lnorm(d/s.r)*n
    def helai(s, d0, d1, w, t=1.5, h=(-.9, -.15, .45, .1), lateral=0., ekor=0., turun=0., m=34, k=11, **q):
        """d0 akar, d1 ujung (azimut, elevasi pada kubah); h = jarak dari permukaan di pangkal, tengah, 3/4, dan ujung; turun: ujung memanjang ke bawah (cm)"""
        a, b = arah(*d0), arah(*d1); sm = np.cross(a, b); sm = sm/(np.linalg.norm(sm)+1e-9); P = []
        for u in np.linspace(0, 1, 11): P.append(s.titik(busur(a, b, u), np.interp(u, [0, .45, .75, 1.], h))+sm*(lateral*math.sin(math.pi*u)+ekor*u**3)-np.array([0, turun*u**4, 0]))
        s.H.append(untai(P, w, t, s.c, m=m, k=k, **{**dict(puncak=.55, pangkal=.62, runcing=1.0, tebal0=.30, datar=.7), **q}))
    def rumpun(s, d0, d1, w, anak=((-1, .90, .55), (1, .86, .55)), jarak=8., **q):
        s.helai(d0, d1, w, **q); a0, e0 = d0; a, e = d1
        for sisi, panjang, kecil in anak:
            f = 1/max(.4, math.cos(math.radians(min(66, abs(e))))); s.helai((a0+sisi*5, e0-3), (a+sisi*jarak*f+s.j(1.5), e0+(e-e0)*panjang+s.j(1.5)), w*kecil, **{**q, 't': q.get('t', 1.5)*.8, 'h': tuple(x-.28 for x in q.get('h', (-.9, -.15, .45, .1))), 'ekor': q.get('ekor', 0)+sisi*.9, 'turun': q.get('turun', 0)*.7, 'm': 28, 'k': 9})
KUBAH_RAKA = ((0, 21.6, -1.9), (17.4, 16.4, 17.0))
def dasar_raka(h=.25):
    c, r = KUBAH_RAKA; g = Kisi((-20, 2, -21), (20, 41, 18), h); g.tambah(lonjong(c, tuple(q-.35 for q in r), 2.0)); g.tambah(elips((0, 12.6, -6.8), (13.2, 9.0, 9.6)), 3.); g.potong(elips((0, 12.6, 15.0), (15.4, 15.4, 13.0)), 1.2); g.potong(cermin(elips((18.6, 9.6, 2.0), (5.6, 5.4, 6.0))), 1.2); g.iris(lambda x, y, z: (7.0-y)+0*x+0*z, 1.6); return g
def rambut_raka(biji=6):
    """Potongan berlapis yang mengembang: kubah mulus, poni menyapu, ujung melengkung, tengkuk lebih panjang"""
    s = Kubah(*KUBAH_RAKA, biji); j = s.j; P = (158, 66)                                     # pusar rambut sedikit ke kanan belakang
    # tengkuk
    for a in (112, 131, 150, 169, 188, 207, 226, 247): s.helai((a, 8), (a+j(3), -46), 3.4, 1.7, h=(-1.2, -.3, .1, .9), ekor=(1.6 if a < 180 else -1.6)+j(.6), turun=1.4, k=9, m=22)
    # belakang dan samping, dua lapis
    for a0, a, e, ek in ((140, 116, -24, 2.0), (152, 140, -30, 1.4), (170, 164, -26, 1.), (190, 188, -31, -1.), (204, 212, -26, -1.4), (218, 238, -29, -2.)): s.rumpun((a0, 62), (a, e), 4.0, h=(-.9, -.1, .6, 1.5), ekor=ek)
    for sg in (-1, 1):
        s.helai((sg*52, 46), (sg*63, -34), 2.5, 1.5, h=(-.8, -.1, .2, -.4), lateral=-sg*.6, ekor=-sg*1.4, turun=1.2); s.helai((sg*66, 50), (sg*77, -27), 3.1, 1.6, h=(-.8, 0, .5, .8), lateral=-sg*.8, ekor=sg*1.0, turun=.6); s.rumpun((sg*84, 54), (sg*95, -28), 3.7, h=(-.8, 0, .7, 1.7), lateral=-sg*.6, ekor=sg*2.0)
    # poni: mengalir dari pusar melewati puncak, memisah menjelang ujung
    akar = lambda a: (P[0]+(a-P[0])*.16 if a > -30 else P[0]+(a+360-P[0])*.16, 80)
    for a, e, w, l, ek, tr in ((-53, -11, 2.9, -2.0, -1.0, .9), (-38, -4, 3.3, -2.6, 1.2, .4), (-22, -9, 3.1, -2.6, 2.0, .6), (-8, -2, 2.9, -1.2, 1.4, .4), (2, -12, 2.2, .2, -.8, .4), (13, -8, 3.1, 1.4, -1.6, .6), (28, -3, 3.4, 2.6, -1.5, .5), (46, -10, 3.2, 2.2, 1.3, .8)): s.helai(akar(a), (a, e), w, 1.8, h=(-.5, .15, .45, -1.25), lateral=l, ekor=ek, turun=tr, sudut=9 if a > -8 else -9, puncak=.68, pangkal=.42, m=44)
    for a, e, w, l, ek, h3 in ((-46, -9, 1.5, -2.4, .6, -.9), (-30, -11, 1.4, -2.5, 1.9, -1.2), (6, -8, 1.3, .8, 1.0, -1.35), (20, -11, 1.4, 1.8, -1.2, -1.3), (38, -9, 1.5, 2.5, .4, -1.0)): s.helai(akar(a), (a, e), w, 1.2, h=(-.7, -.05, .22, h3), lateral=l, ekor=ek, k=9, m=30, puncak=.72, pangkal=.40, runcing=.85)
    # puncak: helai panjang dari pusar ke samping dan belakang, rebah di permukaan
    for a, e, w, l, ek in ((64, 2, 3.6, 2.6, 1.8), (82, -6, 3.7, 2.4, 2.2), (102, -10, 3.8, 2.0, 2.2), (124, -14, 3.8, 1.4, 1.8), (150, -16, 3.8, .8, 1.2), (178, -14, 3.8, -.4, -.8), (206, -16, 3.8, -1.2, -1.4), (232, -13, 3.8, -1.8, -2.0), (258, -8, 3.8, -2.2, -2.2), (-82, -3, 3.7, -2.6, -2.2), (-66, 3, 3.5, -2.6, -1.8)): s.helai(akar(a if a < 200 else a), (a, e), w, 1.6, h=(-.5, .10, .55, 1.3), lateral=l, ekor=ek, puncak=.64, pangkal=.40, m=38)
    # beberapa ujung mencuat di garis luar
    for a0, a, e, w, ek in ((60, 80, 22, 1.5, 2.4), (-70, -92, 18, 1.5, -2.4), (110, 132, 14, 1.6, 2.2), (-118, -146, 16, 1.6, -2.2)): s.helai((a0, 60), (a, e), w, 1.1, h=(-.6, .5, 1.2, 2.3), ekor=ek, k=9, m=24)
    # pusar: helai pendek yang rebah, menutup pertemuan akar
    for a, e, w, ek in ((-24, 44, 2.0, -.9), (24, 42, 2.1, .6), (76, 46, 2.0, 1.0), (128, 44, 2.1, .8), (-150, 46, 2.1, -.8), (-84, 46, 2.0, -1.0)): s.helai((P[0]+(a-P[0])*.12, 82), (a, e), w, 1.0, h=(-.25, .30, .42, .10), ekor=ek, k=9, m=22, puncak=.5, pangkal=.35, runcing=.8)
    return gabung(s.H)

# ---------- Lila: rambut panjang bergelombang dan baret ----------
def putar_xyz(ax, ay, az): return rotasi((1, 0, 0), ax)@rotasi((0, 1, 0), ay)@rotasi((0, 0, 1), az)
KUBAH_LILA = ((0, 21.4, -1.9), (16.9, 15.6, 16.5))
class Jurai:
    """Rambut panjang sebagai satu volume: kubah di kepala yang menyambung ke tirai di belakang bahu.
    Posisi = (azimut, q): q > 0 elevasi di kubah (derajat), q < 0 jarak ke bawah dari garis tengah kubah (cm)"""
    PY = [21.4, 14., 7., 1., -5., -12., -20., -29.]; RX = [16.9, 17.2, 17.0, 16.0, 15.0, 14.4, 13.4, 11.4]; RZ = [16.5, 15.0, 12.2, 9.0, 6.8, 5.6, 5.0, 4.2]; ZC = [-1.9, -3.2, -5.8, -8.2, -9.8, -10.6, -10.8, -10.4]
    def __init__(s, biji): s.R = np.random.default_rng(biji); s.H = []; s.f = [CubicSpline(s.PY[::-1], k[::-1]) for k in (s.RX, s.RZ, s.ZC)]
    def j(s, a): return s.R.uniform(-a, a)
    def permukaan(s, az, q):
        a = math.radians(az); sx, cz = math.sin(a), math.cos(a); sx, cz = np.sign(sx)*abs(sx)**.92, np.sign(cz)*abs(cz)**.92; (x0, y0, z0), (rx, ry, rz) = KUBAH_LILA
        if q >= 0: e = math.radians(q); return np.array([rx*math.cos(e)*sx, y0+ry*math.sin(e), z0+rz*math.cos(e)*cz])
        y = y0+q; rx, rz, zc = (float(f(max(y, s.PY[-1]))) for f in s.f); return np.array([rx*sx, y, zc+rz*cz])
    def normal(s, az, q): d = .5; k = 2. if q > 3 else .6; return lnorm(np.cross(s.permukaan(az, q+k)-s.permukaan(az, q-k), s.permukaan(az+d, q)-s.permukaan(az-d, q)))*-1
    def helai(s, a0, e0, a1, y1, w, t, h=(-.6, .2, .5, .6), gel=1.3, panjang=13., fase=0., ikal=0., cuat=0., m=46, k=11, **q):
        """a0, e0 akar; a1, y1 ujung; gel = simpangan gelombang (cm); ikal/cuat = ujung membelok ke belakang/keluar (cm). Kiri dan kanan bercermin"""
        cer = 1 if a1 % 360 <= 180 else -1; Q = [float(v) for v in np.linspace(e0, 6, 4)]+[float(v) for v in np.arange(-2.5, y1-21.4-1e-6, -2.6)]+[y1-21.4]; P, L = [], []; L0 = np.cumsum([0]+[.27*abs(b-a) if a > 0 else abs(b-a) for a, b in zip(Q, Q[1:])]); L0 /= L0[-1]
        for i, (q_, u) in enumerate(zip(Q, L0)):
            az = a0+(a1-a0)*min(1, u*1.25)**.8; p = s.permukaan(az, q_); n = s.normal(az, q_); sm = lnorm(np.cross([0, 1., 0], n))*cer; y = p[1]; am = gel*np.clip((17-y)/14, 0, 1); f = 2*math.pi*(21.4-y)/panjang+fase
            P.append(p+n*(np.interp(u, [0, .35, .75, 1.], h)+.55*am*math.cos(f)+cuat*u**5)+sm*(am*math.sin(f)+ikal*u**5)); L.append(n)
        s.H.append(untai(P, w, t, np.array(L), m=m, k=k, **{**dict(puncak=.52, pangkal=.42, runcing=.86, tebal0=.35, datar=.8), **q}))
def dasar_lila(h=.27):
    """Volume di bawah helai: kubah kepala dan tirai belakang, dengan lubang untuk wajah"""
    c, r = KUBAH_LILA; g = Kisi((-19, -27, -19), (19, 38, 17), h); S, x, y, z = g.ptg(); J = Jurai(0); Y = np.clip(y, -29, 21.4); rx, rz, zc = (f(Y)-.9 for f in J.f); zc = zc+.9; n = 2.15
    d = (np.power(np.abs(x/rx)**n+np.abs((z-zc)/rz)**n, 1/n)-1)*np.minimum(rx, rz); d = smax(d, y-21.4, 2.); d = smax(d, (-25-y)+0*d, 2.5); g.d = d.astype(F); g.tambah(lonjong(c, tuple(q-.7 for q in r), 2.05), 1.5)
    g.potong(elips((0, 11.6, 14.8), (15.6, 16.6, 15.8)), 1.4); g.potong(elips((0, -6, 7.5), (30, 12.5, 14.6)), 1.5); return g
def rambut_lila(biji=4):
    s = Jurai(biji); j = s.j
    # belakang: lapis bawah panjang, lapis atas lebih pendek dan mengisi sela
    for i, a in enumerate(np.linspace(94, 266, 14)): b = a-180; s.helai(180+b*.86, 62, 180+b*(.98), -26.5+abs(b)*.050+j(.8), 3.2, 2.1, h=(-.8, .0, .1, .1), gel=1.35, fase=-.10*abs(b)/6+j(.15), ikal=1.6 if i % 2 else -1.2, cuat=.9, m=50)
    for i, a in enumerate(np.linspace(100, 260, 9)): b = a-180; s.helai(180+b*.86, 66, 180+b*1.0, -13.5+abs(b)*.045+j(1.2), 3.7, 2.2, h=(-.6, .55, 1.15, 1.3), gel=1.5, fase=-.10*abs(b)/6+.9+j(.15), ikal=-1.8 if i % 2 else 1.6, cuat=1.5, m=44)
    # samping: menutup telinga lalu jatuh ke belakang bahu
    for sg in (-1, 1):
        for a0, a1, y1, w, h, g_, fs, ik, cu in ((92, 101, -21., 3.4, (-.7, .2, .4, .4), 1.4, 2.4, -1.4, 1.0), (74, 95, -17., 3.4, (-.6, .35, .75, .9), 1.5, 1.6, 2.0, 1.4), (66, 80, 1.5, 3.0, (-.7, .3, .5, .2), 1.0, 1.0, -1.0, .4), (60, 86, -7.5, 3.3, (-.5, .75, 1.35, 1.5), 1.4, .4, 1.6, 1.8)): s.helai(sg*a0, 60, sg*a1, y1, w, 2.1, h=h, gel=g_, fase=fs+math.pi, ikal=-ik, cuat=cu, m=46)
        # untaian pembingkai wajah: dari belahan, lewat pelipis, melengkung di samping rahang
        p = s.permukaan; z = sg
        for A, w in (([p(z*30, 58), p(z*46, 42), p(z*58, 24), p(z*65, 6)+[z*.6, 0, .5], (z*16.6, 15.5, 6.6), (z*16.9, 9.8, 5.4), (z*15.9, 4.4, 6.2), (z*16.6, -.6, 6.4), (z*15.0, -3.6, 7.6)], 2.7), ([p(z*24, 56), p(z*38, 42), p(z*49, 25)+[0, 0, .5], p(z*54, 8)+[z*.5, 0, .7], (z*14.6, 16.6, 9.4), (z*15.6, 11.8, 8.4), (z*14.9, 7.6, 9.2), (z*15.8, 4.2, 8.8)], 1.9)):
            A = np.array([np.array(v, float) for v in A]); L = A-np.array([0, 0, -2.])-np.stack([0*A[:, 0], np.where(A[:, 1] > 20, 20, A[:, 1]), 0*A[:, 0]], 1); L /= np.linalg.norm(L, axis=1, keepdims=True); s.H.append(untai(A, w, 1.7, L, m=46, k=11, puncak=.46, pangkal=.40, runcing=.86, tebal0=.35, datar=.8, pilin=z*14))
    # poni tirai: terbelah sedikit di kanan, menyapu ke dua sisi, ujungnya ringan
    k = Kubah(*KUBAH_LILA, 5)
    for a0, a, e, w, l, ek, tr, h3 in ((-4, -47, -15, 2.7, -2.6, -.8, .6, -.7), (-1, -34, -8, 2.9, -2.8, -1.0, .3, -.7), (2, -20, -3, 2.7, -2.2, .9, .2, -.8), (5, -7, -3.5, 2.3, -1.2, .8, .2, -.9), (9, 6, -5, 2.2, .6, -.8, .2, -.9), (12, 19, -2, 2.7, 1.8, -.9, .2, -.8), (15, 33, -7, 2.9, 2.6, 1.0, .3, -.7), (18, 46, -14, 2.7, 2.6, .9, .6, -.7)):
        k.helai((a0, 62), (a, e), w, 1.7, h=(-.5, .35, .75, h3), lateral=l, ekor=ek, turun=tr, sudut=8 if a > 0 else -8, puncak=.66, pangkal=.42, runcing=.88, m=40); k.helai((a0, 60), (a+(5 if a < 0 else -5), e-3.5), w*.46, 1.2, h=(-.7, -.25, .05, h3-.15), lateral=l*.9, ekor=ek*1.3, puncak=.7, pangkal=.40, runcing=.8, m=28, k=9)
    return gabung(s.H+k.H)
def baret(h=.27):
    """Baret rajut yang empuk, miring ke satu sisi, pita bawahnya menjepit rambut"""
    g = Kisi((-20, 26, -23), (22, 47, 17), h); M = putar_xyz(-13, 0, 12); c = np.array([1.2, 36.3, -3.6]); S, x, y, z = g.ptg(); X = np.stack(np.broadcast_arrays(x, y, z), -1)-c; q = X@M.T; a, b, d = q[..., 0], q[..., 1], q[..., 2]; th = np.arctan2(a, d); r = np.sqrt(a*a+d*d)
    b2 = np.where(b < 0, b*1.25, b+.10*np.clip(r-6, 0, 8)); f = lonjong((0, 0, 0), (16.7, 5.1, 16.5), 2.0, 2.25)(a, b2, d); kerut = .30*np.sin(th*15+1.3*np.sin(th*3))*np.exp(-((b+3.2)/1.4)**2)*np.clip((r-8)/5, 0, 1); f = f+kerut+.16*np.sin(th*5+.7)*np.clip(r/12, 0, 1)+.12*np.sin(th*3+.45*r)*np.clip(r/9, 0, 1)
    kubah = lonjong(KUBAH_LILA[0], KUBAH_LILA[1], 2.05)(x, y, z); isi = lonjong((0, -1.5, 0), (13.9, 3.0, 13.7), 2.0, 2.4)(a, b, d); f = smin(f, isi, 1.2); pita = smax(np.abs(kubah-1.6)-1.45, np.abs(b+2.7)-2.35, 1.2); f = smin(f, pita, 1.0); f = f+.16*np.exp(-((b+3.0)/.35)**2)*(kubah > 1.6); f = smin(f, ruas((0, 4.4, 0), .55, (.5, 6.3, -.3), .42)(a, b, d), .7); g.d = np.minimum(f, 50).astype(F); g.potong(lonjong(KUBAH_LILA[0], tuple(v-.9 for v in KUBAH_LILA[1]), 2.05), .3); return g

# ---------- baju Lila: sweter rajut berkerah tinggi dan rok pinafore ----------
def badan_lila(): a, b = ruas((-6.9, -3.9, -.2), 4.6, (6.9, -3.9, -.2), 4.6), lonjong((0, -10.6, .2), (9.2, 13.4, 7.0), 2.6, 2.2); return lambda x, y, z: smin(a(x, y, z), b(x, y, z), 3.4)
def sweter(h=.27):
    g = Kisi((-14, -20, -11), (14, 7, 12), h); S, x, y, z = g.ptg(); d = badan_lila()(x, y, z); d = smax(d, (-18-y)+0*d, .8); g.d = (d+.10*np.sin(.9*y+.6*x)*np.clip((-y-3)/6, 0, 1)).astype(F); return g
def kerah_tinggi(h=.24):
    g = Kisi((-10, -4, -10), (10, 7, 10), h); S, x, y, z = g.ptg(); rho = np.sqrt(x**2+((z+.5)*1.04)**2); d = np.abs(rho-(5.9-.12*(y-1.5)))-.95; d = smax(d, np.abs(y-1.7+.06*z)-2.5, 1.5); d = d+.16*np.exp(-((y-1.4+.06*z)/.45)**2); g.d = d.astype(F); return g
def badan_f(lebar=1.):
    a, b = ruas((-7.0*lebar, -3.9, -.2), 4.7, (7.0*lebar, -3.9, -.2), 4.7), lonjong((0, -13.4, .2), (11.0*lebar, 14.6, 7.8), 3.0, 2.3); return lambda x, y, z: smin(a(x, y, z), b(x, y, z), 3.2)
def rok_f(x, y, z, atas=-13.0, bawah=-31., r0=(9.1, 7.2), r1=(12.4, 10.8), lipit=9, dalam=.62):
    t = np.clip((atas-y)/(atas-bawah), 0, 1.2); th = np.arctan2(x, z); k = t**.85; rx, rz = r0[0]+(r1[0]-r0[0])*k, r0[1]+(r1[1]-r0[1])*k; g = dalam*k*(np.sin(lipit*th+.6*np.sin(2*th))+.35*np.sin(2*lipit*th+1.1)); rx, rz = rx+g, rz+g; q = np.sqrt((x/rx)**2+(z/rz)**2); return (q-1)*np.minimum(rx, rz)
def pinafore(h=.25):
    g = Kisi((-15, -33, -13), (15, 3, 14), h); S, x, y, z = g.ptg(); b = badan_lila()(x, y, z); rok = smax(smax(rok_f(x, y, z), y+12.0, .6), -31.2-y, .8)
    pinggang = smax(b-.55, np.abs(y+12.6)-1.9, .5); lx = np.abs(x); bib = smax(b-.62, smax(lx-(5.0-.06*(y+9)), np.abs(y+8.4)-3.5, .8), .4); bib = np.where(z > -1, bib, 50)
    tali = smax(b-.72, smax(np.abs(lx-(4.6-.02*y+.35*np.clip(-z, 0, 6)))-1.05, -(y+12), .4), .3); saku = smax(smax(np.abs(lx-5.4)-2.3, np.abs(y+20.5)-2.5, .8), rok_f(x, y, z)-.45, .3); saku = np.where(z > 0, saku, 50); bibir = smax(smax(np.abs(lx-5.4)-2.45, np.abs(y+18.3)-.55, .4), rok_f(x, y, z)-.75, .2); bibir = np.where(z > 0, bibir, 50)
    d = smin(rok, pinggang, 1.0); 
    for q in (bib, tali): d = smin(d, q, .25)
    for q in (saku, bibir): d = smin(d, q, .15)
    g.d = d.astype(F); return g
def tempel(D, x, y, naik): zz = np.linspace(1, 14, 500); v = D(np.full(500, x), np.full(500, y), zz); return zz[np.argmin(np.abs(v-naik))]
def kancing_lila(h=.15):
    g = Kisi((-8, -15, 0), (8, -3, 12), h)
    for sg in (-1, 1): z = tempel(badan_lila(), sg*4.55, -6.3, .95); g.tambah(elips((sg*4.55, -6.3, z), (.85, .85, .40)))
    return g
def kaki(h=.28, bawah=-41.):
    g = Kisi((-11, -43, -8), (11, -26, 8), h); 
    for sg in (-1, 1): g.tambah(ruas((sg*4.7, -28, -.2), 3.5, (sg*4.9, -40, 0), 2.75))
    return g
def sepatu(h=.24, sol=False, pita=False, atas=None):
    g = Kisi((-11, -45, -8), (11, -34, 12), h); S, x, y, z = g.ptg(); X = np.abs(x); f = smin(elips((5.1, -41.0, 2.2), (4.1, 3.5, 6.6))(X, y, z), ruas((5.0, -39.4, -1.2), 3.6, (5.0, -40.6, -1.2), 3.7)(X, y, z), 1.6)
    if sol: f = smax(smax(f-.42, np.abs(y+43.0)-.75, .4), -50+0*f, .1)
    elif pita: f = smax(f-.38, np.abs(y+38.2-.55*(z-1.5))-.62, .3); f = np.where(z > -1.5, f, 50)
    else: f = smax(f, (-42.9-y)+0*f, .3); f = smax(f, -elips((5.0, -36.4, 1.4), (2.95, 3.0, 4.4))(X, y, z), .5)
    if atas is not None: f = smax(f, (y-atas)+0*f, .3)
    g.d = f.astype(F); return g

# ---------- Naya: pasmina berlapis, kardigan rajut, dan gamis ----------
def kerudung(h=.24):
    g = Kisi((-24, -15, -21), (24, 40, 21), h); K = kepala(.4, telinga=False); S, x, y, z = g.ptg(); P = np.stack(np.broadcast_arrays(x, y, z), -1).reshape(-1, 3); lekat = K.nilai(P).reshape(g.d.shape).astype(F); lekat = np.where(lekat < 40, lekat, 50)
    g.tambah(elips((0, 22.0, -1.8), (16.6, 15.5, 15.6))); g.d = smin(g.d, lekat-1.9, 2.).astype(F); g.tambah(elips((0, 10.6, -1.8), (16.0, 9.6, 14.2)), 4.); g.tambah(ruas((0, 5.4, -1.6), 12.2, (0, .6, -.6), 11.8), 5.); g.tambah(elips((0, -2.6, .3), (14.9, 7.4, 11.6)), 5.); g.tambah(elips((-1.2, -6.4, 4.8), (8.8, 5.6, 6.8)), 3.5)
    halus = lambda t: np.clip(t, 0, 1)**2*(3-2*np.clip(t, 0, 1)); depan = halus((z+5)/9); az = np.degrees(np.arctan2(np.abs(x), z))
    # lapisan atas menyilang dari rahang ke bahu, tepinya terlihat; lapisan bawah menjuntai berbentuk U
    garis = y+.50*x+.016*x*x-1.0+.45*np.sin(.22*x+.4); lapis = halus(garis/.6+.5)*halus((8.4-y)/3.0)*depan
    def lipat(w, tajam): f = w-np.floor(w); return np.sin(np.pi*f**tajam)
    besar = lipat((garis+.6*np.sin(.17*x+.8)+.25*np.sin(.9*garis))/4.6+.12, 1.35); u = y-.036*(x-1.8)**2; kecil = lipat((u+.5*np.sin(.55*u+1.)+.25*np.sin(.4*x))/4.1+.30, 1.45); kena = halus((8.0-y)/3.5)*halus((y+12.5)/4.5)*depan
    g.d = (g.d-lapis*(.60+.42*besar)-(1-lapis)*kena*.66*kecil).astype(F)
    # kerutan halus memancar dari pelipis, dan lipatan belakang
    ku = np.radians(az)*15; kerut = np.sin(1.15*(y-19)+.55*ku)*np.exp(-((az-74)/20.)**2)*halus((y-8)/6)*halus((31-y)/8); g.d = (g.d-.20*kerut-.30*np.exp(-((az-64-.8*(y-20))/7.)**2)*halus((y-9)/6)*halus((34-y)/6)).astype(F); blk = halus((-z-4)/6)*halus((12-y)/8); g.d = (g.d-blk*.38*np.sin(.95*x+.5*np.sin(.3*y))).astype(F)
    g.potong(lonjong((0, 16.7, 21.0), (14.3, 12.0, 20.4), 2.25), 1.8); g.potong(lonjong((0, 20.2, -.8), (14.5, 13.5, 13.2), 2.2), .2); return g
def ciput(h=.26): g = Kisi((-17, 12, -14), (17, 37, 18), h); g.tambah(elips((0, 20.9, -1.2), (15.4, 14.4, 14.9))); g.potong(lonjong((0, 16.0, 18), (14.0, 11.8, 18.0), 2.25), .8); g.iris(lambda x, y, z: (18-y)+0*x+0*z, 1.); return g
def badan_naya(): a, b = ruas((-7.0, -3.9, -.2), 4.6, (7.0, -3.9, -.2), 4.6), lonjong((0, -11.4, .2), (9.7, 14.0, 7.3), 2.6, 2.2); return lambda x, y, z: smin(a(x, y, z), b(x, y, z), 3.4)
def gamis(h=.27):
    g = Kisi((-15, -43, -13), (15, 3, 14), h); S, x, y, z = g.ptg(); r = lambda b: rok_f(x, y, z, -11., -41., (9.4, 7.3), (11.2, 10.2), 7, .85)+b; d = smin(badan_naya()(x, y, z), smax(r(0), y+10, .6), 1.6); d = smax(d, (-41.2-y)+0*d, .7); d = smax(d, -smax(r(1.4), y+40.2, .3), .3); g.d = d.astype(F); return g
def buka_kardigan(y): return 3.3+.085*np.maximum(0, -y-2)
def kardigan_f(x, y, z, naik=0.): b = badan_naya()(x, y, z)-.85-naik; r = rok_f(x, y, z, -11., -32., (10.5, 8.2), (11.9, 10.9), 6, .40)-naik; return smin(smax(b, -14-y, .8), smax(r, y+10.5, .8), 1.4)
def kardigan(h=.25):
    g = Kisi((-15, -34, -13), (15, 4, 14), h); S, x, y, z = g.ptg(); d = kardigan_f(x, y, z)+.22*np.sin(.75*y+.5*x+.6*np.sin(.4*x))*np.clip((-y-12)/8, 0, 1)*.5; d = smax(d, (-30.4-y)+0*d, .5); d = smax(d, -smax(np.abs(x)-buka_kardigan(y)-.5, .6-z, .4), .5); lx = np.abs(x)
    saku = smax(smax(lx-0*y-9.0, 4.9-lx, .5), np.abs(y+21.4)-3.0, .7); saku = np.where(z > 0, smax(saku, kardigan_f(x, y, z, .55), .3), 50); g.d = smin(d, saku, .15).astype(F); return g
def tepi_kardigan(h=.22):
    g = Kisi((-15, -34, -13), (15, 7, 14), h); S, x, y, z = g.ptg(); d = kardigan_f(x, y, z, .30); lx = np.abs(x); b = buka_kardigan(y); pita = smax(np.abs(lx-b-1.0)-1.0, .4-z, .3); pita = smax(pita, -31.6-y, .4); hem = smax(np.abs(y+31.0)-1.3, -smax(lx-b, .6-z, .3), .3); saku = smax(smax(lx-9.15, 4.75-lx, .4), np.abs(y+18.2)-.95, .4); q = smax(d, np.minimum(pita, hem), .35); s2 = np.where(z > 0, smax(saku, kardigan_f(x, y, z, .85), .3), 50); g.d = np.minimum(q, s2).astype(F); return g
def bros(h=.12):
    """Jarum mutiara di tepi lipatan"""
    g = Kisi((-11, -2, 2), (-3, 7, 17), h); D = kerudung(.3)
    for x, y, r in ((-6.4, 4.4, .78), (-7.35, 3.25, .50), (-5.55, 3.15, .40)): zz = np.linspace(17, 3, 700); v = D.nilai(np.stack([np.full(700, x), np.full(700, y), zz], 1)); g.tambah(elips((x, y, zz[np.argmax(v < .1)]+r*.35), (r, r, r)))
    return g

# ---------- Raka: jaket katun berkerah, kaus, celana longgar, sepatu bot ----------
kotak2 = lambda cx, cy, a, b, r: (lambda x, y: np.sqrt(np.maximum(np.abs(np.abs(x)-cx)-a+r, 0)**2+np.maximum(np.abs(y-cy)-b+r, 0)**2)+np.minimum(np.maximum(np.abs(np.abs(x)-cx)-a+r, np.abs(y-cy)-b+r), 0)-r)
def buka_jaket(y): return 3.5+.045*np.maximum(0, -y)
def jaket(h=.22, bawah=-23.6):
    g = Kisi((-15, bawah-2, -12), (15, 7, 13), h); S, x, y, z = g.ptg(); d = badan_f()(x, y, z)-.15; lx = np.abs(x); buka = buka_jaket(y); lip = (.26*np.sin(.95*y+.85*lx+.7*np.sin(.5*x))*np.clip((-y-9)/8, 0, 1)+.16*np.sin(1.3*y-1.1*lx+1.)*np.exp(-((lx-9.5)/3.)**2)*np.clip((-y-2)/4, 0, 1)); d = d+lip*.7
    def tempel_(f2, naik, k=.3): return smax(d-naik, smax(f2(x, y), 1.5-z, .3), k)
    q = np.minimum.reduce([d, tempel_(lambda x, y: np.abs(np.abs(x)-(buka+.95))-.95, .34), tempel_(kotak2(7.6, -9.6, 2.55, 2.75, .7), .34), tempel_(kotak2(7.6, -7.3, 2.75, .95, .45), .72), tempel_(kotak2(7.9, -18.2, .55, 2.6, .5), .40)]); q = smin(d, q, .22)
    for yy in (-5.0,): q = q+.16*np.exp(-((y-yy+.10*lx)/.16)**2)*(z > 0)                                    # jahitan bahu
    q = smax(q, (bawah-y)+0*q, .8); q = smax(q, -smax(lx-buka+0*y, 1.0-z, .4), .6)
    # kerah rebah berujung
    rho = np.sqrt(x**2+((z+.4)*1.12)**2); ph = np.degrees(np.arctan2(lx, z+.4)); jatuh = 1.7*np.exp(-(ph/58)**2); A, B = (6.2, 4.3), (10.2, .4); ax, ay = rho-A[0], y-(A[1]-jatuh*.6); bx, by = B[0]-A[0], (B[1]-jatuh)-(A[1]-jatuh*.6); t = np.clip((ax*bx+ay*by)/(bx*bx+by*by), 0, 1); k = np.sqrt((ax-bx*t)**2+(ay-by*t)**2)-(.86-.16*t); tepi = np.radians((36-15*t)-ph)*rho; k = smax(k, tepi, .6); g.d = smin(q, k, .22).astype(F); return g
def rib_jaket(h=.24, bawah=-23.6):
    g = Kisi((-14, bawah-4, -11), (14, bawah+2, 12), h); S, x, y, z = g.ptg(); d = badan_f()(x, bawah*.88+0*y, z)+.28*((y-bawah+1.0)/1.6)**2-.30; d = smax(d, np.abs(y-bawah+1.0)-1.75, .7); d = smax(d, -smax(np.abs(x)-buka_jaket(bawah), 1.0-z, .4), .5); g.d = d.astype(F); return g
def kancing_jaket(h=.15):
    g = Kisi((-11, -23, 0), (11, 2, 13), h); D = badan_f()
    for yy in (-4.4, -9.0, -13.6, -18.2): xx = buka_jaket(yy)+.95; g.tambah(elips((xx, yy, tempel(D, xx, yy, .55)), (.62, .62, .38)))
    for sg in (-1, 1): g.tambah(elips((sg*7.6, -7.55, tempel(D, sg*7.6, -7.55, .95)), (.48, .48, .34)))
    return g
def kaus(h=.28):
    g = Kisi((-13, -26, -10), (13, 5, 11), h); S, x, y, z = g.ptg(); d = badan_f()(x, y, z)+1.05; d = smax(d, (-24.2-y)+0*d, .8); rho = np.sqrt(x**2+((z+.1)*1.05)**2); d = smin(d, ruas((0, -4, -.2), 6.6, (0, -.2, -.3), 5.4)(x, y, z), 2.); d = smax(d, (y-.35+.06*z)+0*d, .5); d = smin(d, np.sqrt((rho-5.05)**2+((y-.35+.10*z)*.9)**2)-.74, .30); g.d = (d+.20*np.sin(.95*y+.35*x+.8*np.sin(.45*x))*np.clip((-y-6)/8, 0, 1)).astype(F); return g
def celana(h=.28):
    g = Kisi((-14, -40, -11), (14, -19, 12), h); g.tambah(elips((0, -23.6, 0), (10.4, 5.4, 7.2)))
    for sg in (-1, 1): g.tambah(ruas((sg*4.9, -24, 0), 5.6, (sg*5.5, -35.4, .1), 5.35), 1.6)
    g.tambah(ruas((0, -26, .2), 3.6, (0, -31.0, .2), 2.6), 2.2)                                          # selangkangan tertutup
    S, x, y, z = g.ptg(); lx = np.abs(x); u = np.arctan2(lx-5.4, z); lip = np.sin(1.75*y+1.5*np.sin(u+.6)+.5*np.sin(2.3*u))*np.exp(-((y+34.4)/3.2)**2)*.42+.18*np.sin(.9*y+1.4*lx)*np.clip((-y-22)/4, 0, 1); lip = np.maximum(lip, -.12)*np.clip((lx-1.0)/2.5, 0, 1)*np.clip((y+35.2)/1.2, 0, 1); g.d = (g.d-lip).astype(F); g.iris(lambda x, y, z: (-36.6-y)+0*x+0*z, .5); rho = np.sqrt((lx-5.5)**2+(z-.1)**2); gulung = smax(rho-5.98-.10*np.sin(3*u+.8), np.abs(y+36.0+.12*np.sin(2*u))-1.25, .7); g.d = smin(g.d, gulung.astype(F), .12).astype(F); saku = smax(smax(np.abs(lx-9.6)-1.6, np.abs(y+29.5)-2.4, .6), g.d-.42, .3); g.d = np.minimum(g.d, smin(g.d, saku.astype(F), .15)).astype(F); return g
def bot(h=.24, sol=False, tali=False):
    g = Kisi((-14, -46, -9), (14, -33, 14), h); S, x, y, z = g.ptg(); X = np.abs(x); d = smin(ruas((5.55, -35.0, -.1), 4.35, (5.7, -39.0, -.2), 4.6)(X, y, z), elips((5.8, -40.8, 3.0), (4.75, 3.9, 7.7))(X, y, z), 2.4)
    if sol: d = smax(smax(d-.50, np.abs(y+43.1)-1.05, .45), -50+0*d, .1); d = d+.12*np.abs(np.sin(1.9*np.arctan2(X-5.8, z-2)*3))*(np.abs(y+43.1) < .7)
    elif tali:
        d2 = np.full(g.d.shape, 50, F)
        for i in range(4): yy, zz = -36.9-i*1.0, 4.4+i*1.15; q = smax(d-.30, np.sqrt((y-yy+.0*X)**2+(z-zz)**2*.6)-.42, .1); d2 = np.minimum(d2, smax(q, np.abs(X-5.7)-(1.7-.0*i), .3))
        d = d2
    else: d = smax(d, (-42.6-y)+0*d, .3); d = smax(d, (y+34.6)+0*d, .6); d = smin(d, smax(d-.34, np.abs(y+35.6)-.75, .3), .2); lidah = smax(smax(d-.30, np.abs(X-5.7)-1.9, .3), 2.2-z, .3); d = smin(d, lidah, .15)
    g.d = d.astype(F); return g
