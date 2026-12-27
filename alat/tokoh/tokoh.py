"""Memahat Raka, Naya, dan Lila bergaya figur vinil chibi."""
from pahat import *
import sys, time
R = np.random.default_rng(4)
KC = np.array([0, 21., -1.]); KR = np.array([15.0, 14.0, 14.0])          # pusat dan jari-jari kulit kepala
def pt(az, el, k=1.): a, e = math.radians(az), math.radians(el); return KC+k*KR*np.array([math.cos(e)*math.sin(a), math.sin(e), math.cos(e)*math.cos(a)])

def kepala(h=.3, telinga=True):
    g = Kisi((-19, 2, -16), (19, 36.5, 17), h); g.tambah(lonjong((0, 19.6, -.3), (14.3, 14.0, 13.0), 2.35)); g.tambah(cermin(elips((6.2, 12.2, 3.3), (8.3, 6.9, 9.2))), 5.); g.tambah(elips((0, 7.9, 6.2), (5.6, 3.1, 6.2)), 4.)
    if telinga: g.tambah(cermin(elips((14.7, 15.0, -1.2), (2.2, 3.9, 2.7), rotasi((0, 0, 1), 9))), 1.1); g.potong(cermin(elips((16.5, 15.3, .1), (1.45, 2.5, 1.5), rotasi((0, 0, 1), 9))), .9)
    g.tambah(elips((0, 12.6, 13.0), (1.05, .85, 1.25)), 1.7); return g

def kulit_rambut(h, lo=(-24, -3, -24), hi=(24, 46, 24)):
    g = Kisi(lo, hi, h); return g
def rambut_raka(h=.24, biji=5):
    R = np.random.default_rng(biji); g = Kisi((-26, 2, -25), (26, 48, 26), h); H = []; j = lambda s: R.uniform(-s, s)
    g.tambah(elips((0, 21.6, -1.6), (15.2, 14.6, 14.4))); g.tambah(elips((0, 29.0, -1.6), (13.6, 10.2, 13.4)), 3.); g.potong(elips((0, 13.4, 13.6), (14.4, 15.6, 15)), 1.0); g.potong(cermin(elips((17, 13.2, .8), (5.4, 6.6, 6.2))), 1.); g.iris(lambda x, y, z: (9.5-y)+0*x+0*z, 1.5)
    # satu gumpalan: akar, terangkat, lalu ujungnya menjentik. Arah dan panjangnya sengaja tidak seragam.
    def lepas(a0, e0, a1, e1, k1, w, t, angkat=1.2, jentik=0., putar=0., **q):
        p0, p3 = pt(a0, e0, .96), pt(a1, e1, k1); p1 = pt(a0*.7+a1*.3, e0*.72+e1*.28+4, angkat); p2 = pt(a0*.25+a1*.75+putar, e0*.22+e1*.78+3-jentik, max(angkat, k1)*.99); H.append(Helai([p0, p1, p2, p3], w, t, KC-(0, 3, 0), **{**dict(puncak=.42, pangkal=.45, alur=.14), **q}))
    for i in range(8): lepas(180+(i-3.5)*24, 32, 180+(i-3.5)*25+j(9), -30+j(8), 1.13, 4.3, 1.9, 1.14)
    for s in (-1, 1):
        for a, e, k, w in ((57, -8, 1.08, 2.4), (69, -3, 1.16, 3.0), (83, 5, 1.27, 3.6), (97, -2, 1.29, 3.6), (112, -10, 1.25, 3.8), (127, -17, 1.18, 3.8)): lepas(s*(a-12), 44, s*(a+j(7)), e+j(7), k+j(.04), w+j(.4), 1.8, 1.18, jentik=6, putar=s*j(9))
    # gumpalan besar bertebaran di seluruh kepala: akar dari pusar, ujung di ketinggian yang berbeda-beda
    n = 52
    for i in range(n):
        a = -168+360*((i*.381966) % 1); e = 8+46*((i*.7548777+.31) % 1); depan_ = abs(a) < 50
        if depan_ and e < 24: e += 24
        lepas(a*.80+j(14), 78 if e > 30 else 66, a+j(10), e, 1.20+.0042*e+R.uniform(0, .13), 3.9+j(.7), 2.4, 1.27+R.uniform(0, .09), jentik=R.uniform(2, 13), putar=j(20))
    # poni: menyapu ke samping, dengan celah di atas mata kanan penonton
    for a0, e0, a1, e1, k1, w, p in ((-46, 60, -60, 1, 1.11, 3.6, 0), (-36, 66, -47, 14, 1.18, 4.4, -5), (-16, 70, -33, 18, 1.15, 4.7, -8), (0, 70, -18, 21, 1.21, 4.6, -9), (-2, 66, -5, 10, 1.13, 3.9, -4), (14, 64, 6, 18, 1.18, 3.7, -4), (20, 68, 26, 21, 1.20, 4.4, 9), (30, 66, 40, 16, 1.16, 4.7, 9), (44, 62, 56, 1, 1.10, 4.0, 5)): lepas(a0, e0, a1+j(2), e1+j(1.5), k1, w, 1.9, 1.24, putar=p)
    # puncak: gumpalan rebah ke segala arah, beberapa mencuat di garis luar
    for i in range(15): a = i*137.5+20; e = R.uniform(52, 70); lepas(a-60+j(30), 84, a, e, 1.42+R.uniform(0, .10), 3.7+j(.5), 2.3, 1.38, jentik=R.uniform(4, 12), putar=j(18))
    for a, e, k, w in ((-46, 50, 1.56, 3.2), (14, 63, 1.56, 3.2), (62, 45, 1.60, 3.3), (100, 34, 1.54, 3.3), (-72, 39, 1.57, 3.3), (-108, 29, 1.49, 3.2), (150, 45, 1.50, 3.4), (-150, 49, 1.51, 3.4), (-16, 76, 1.60, 2.5), (38, 78, 1.63, 2.2), (-95, 72, 1.60, 2.4), (120, 70, 1.58, 2.5)): lepas(a+j(50), 82, a, e, k, w, 1.9, 1.38, jentik=12, putar=j(18))
    for q in H: g.tambah(q, .30)
    return g
def rambut_lila(h=.24):
    g = Kisi((-23, -4, -22), (23, 48, 22), h); H = []; g.tambah(elips((0, 21.6, -1.2), (15.9, 14.7, 14.9))); g.tambah(lonjong((0, 11.5, -4.2), (15.6, 11.5, 11.4), 2.6), 3.); g.potong(elips((0, 12.6, 14.5), (13.4, 15.8, 15.5)), 1.2); g.iris(lambda x, y, z: (1.2-y)+0*x+0*z, 2.5); j = lambda s: R.uniform(-s, s)
    P = lambda az, y, r: np.array([r*math.sin(math.radians(az)), y, -1.6+r*.93*math.cos(math.radians(az))])
    for i in range(17):
        a = 180+(i-8)*15.4; y = 1.6+j(1.3)+(1.8 if abs(i-8) > 6 else 0); H.append(Helai([pt(a, 56, .99), P(a+j(3), 23, 19.6), P(a+j(4), 8, 20.2), P(a+j(6), y, 14.6+j(1.)+.4)], 3.7, 1.9, KC-(0, 6, 0), puncak=.55, pangkal=.6))
    for s in (-1, 1):
        for a, y, r, w in ((50, 4.6, 15.6, 2.7), (60, 3.0, 16.4, 3.0)): H.append(Helai([pt(s*(a-16), 58, .99), P(s*a, 24, 17.8), P(s*(a+3), 12, 18.2), P(s*(a-3), y, r)], w, 1.6, KC-(0, 6, 0), puncak=.5))
    for a0, a1, e1, k, w, m in ((-40, -53, -4, 1.10, 3.4, -3), (-34, -43, 12, 1.14, 4.4, -6), (-14, -29, 17, 1.13, 5.0, -9), (2, -15, 20, 1.16, 4.7, -9), (10, -2, 13, 1.13, 4.4, -7), (18, 11, 20, 1.16, 4.6, -5), (22, 24, 17.5, 1.13, 4.9, 2), (30, 38, 13, 1.14, 4.5, 5), (40, 53, -4, 1.10, 3.4, 3)): H.append(Helai([pt(a0, 70, .98), pt(a0, 50, 1.18), pt((a0+a1)/2+m, 24, 1.21), pt(a1, e1, k)], w, 1.8, KC-(0, 3, 0), puncak=.5, pangkal=.5, ujung=.12, alur=.13))
    for i in range(9): a = i*40+10; H.append(Helai([pt(a, 80, 1.0), pt(a+8, 66, 1.12), pt(a+14, 48, 1.10)], 4.2, 1.6, KC, puncak=.5))
    c = np.array([0, 40.2, -3.6]); g.tambah(elips(c, (6.2, 5.3, 6.0)), .6)                                     # cepol
    for i in range(7):
        a = i*51.4; Q = lambda da, dy, r: c+np.array([r*math.sin(math.radians(a+da)), dy, r*math.cos(math.radians(a+da))]); H.append(Helai([Q(0, -3.6, 5.2), Q(28, .8, 7.6), Q(66, 5.6, 3.6)], 2.7, 1.3, c, puncak=.5, pangkal=.6))
    for q in H: g.tambah(q, .28)
    return g
def ikat_lila(h=.24): g = Kisi((-9, 32, -13), (9, 40, 6), h); g.tambah(lambda x, y, z: np.sqrt((np.sqrt(x**2+(z+3.5)**2)-5.5)**2+((y-36.3)*.95)**2)-1.45-.24*np.sin(12*np.arctan2(x, z+3.5))); return g
def kerudung(h=.26):
    g = Kisi((-24, -15, -21), (24, 40, 21), h); K = kepala(.4, telinga=False); S, x, y, z = g.ptg(); P = np.stack(np.broadcast_arrays(x, y, z), -1).reshape(-1, 3); lekat = K.nilai(P).reshape(g.d.shape).astype(F); lekat = np.where(lekat < 40, lekat, 50)
    g.tambah(elips((0, 21.4, -1.4), (16.6, 15.9, 15.7))); g.d = smin(g.d, lekat-2.0, 2.).astype(F); g.tambah(elips((0, 11.0, -1.4), (16.4, 10.0, 14.6)), 4.); g.tambah(ruas((0, 6, -1.6), 12.6, (0, 1.0, -.6), 11.6), 5.); g.tambah(elips((0, -2.2, .2), (14.8, 7.6, 11.4)), 5.); g.tambah(elips((-1., -6.2, 4.4), (9.0, 5.8, 6.8)), 3.5)
    lp = np.clip((z+4)/8, 0, 1); lp = lp*lp*(3-2*lp); w = (y+.34*x+.030*x*x+.6*np.sin(.22*x+1.))/5.4+.30; f = w-np.floor(w); und = np.sin(np.pi*f**1.35)**1.3*f**.5; naung = np.clip((7.4-y)/4, 0, 1)*np.clip((y+12)/4, 0, 1); g.d = (g.d-lp*naung*(.45+.50*np.exp(-(x/9.)**2))*und).astype(F)      # lapisan kain menyilang
    az = np.degrees(np.arctan2(np.abs(x), z)); g.d = (g.d-.30*np.exp(-((az-66-.9*(y-20))/8.)**2)*np.clip((y-9)/6, 0, 1)*np.clip((34-y)/6, 0, 1)).astype(F)
    g.potong(lonjong((0, 17.3, 21.0), (12.6, 12.4, 20.4), 2.25), 2.2); g.potong(lonjong((0, 19.6, -.3), (14.0, 13.7, 12.7), 2.35), .2); return g
def ciput(h=.26): g = Kisi((-17, 12, -14), (17, 37, 18), h); g.tambah(elips((0, 20.4, -.9), (15.3, 14.6, 14.9))); g.potong(lonjong((0, 16.4, 18), (12.4, 12.1, 18.0), 2.2), .8); g.iris(lambda x, y, z: (19-y)+0*x+0*z, 1.); return g

# ---------- badan ----------
def badan_f(lebar=1.):
    a, b = ruas((-7.0*lebar, -3.9, -.2), 4.7, (7.0*lebar, -3.9, -.2), 4.7), lonjong((0, -13.4, .2), (11.0*lebar, 14.6, 7.8), 3.0, 2.3)
    return lambda x, y, z: smin(a(x, y, z), b(x, y, z), 3.2)
kotak2 = lambda cx, cy, a, b, r: (lambda x, y: np.sqrt(np.maximum(np.abs(np.abs(x)-cx)-a+r, 0)**2+np.maximum(np.abs(y-cy)-b+r, 0)**2)+np.minimum(np.maximum(np.abs(np.abs(x)-cx)-a+r, np.abs(y-cy)-b+r), 0)-r)
def jaket(h=.22, lebar=1., bawah=-24.6):
    g = Kisi((-15, bawah-2, -12), (15, 7, 13), h); S, x, y, z = g.ptg(); d = badan_f(lebar)(x, y, z); buka = 3.7+.035*np.maximum(0, -y); muka = z
    def tempel(f2, naik, k=.35): return smax(d-naik, smax(f2(x, y), 1.5-muka, .3), k)
    q = np.minimum.reduce([d, smax(d-.42, y+0*x-(bawah+2.6), .3), tempel(lambda x, y: np.abs(np.abs(x)-(buka+.85))-.85, .34), tempel(kotak2(7.5*lebar, -17.6, 2.75, 3.1, .7), .45), tempel(kotak2(7.5*lebar, -15.2, 3.0, 1.15, .5), .85), tempel(kotak2(7.3*lebar, -8.0, 2.6, .95, .45), .55)])
    q = smin(d, q, .25); q = smax(q, -(smax(np.abs(y+5.7+.02*np.abs(x)**1.5)-.17, 0*x+.0-(z-1), .1)+0*q)*1.0 if False else q, 0)
    q = smax(q, (bawah-y)+0*q, .8); q = smax(q, -smax(np.abs(x)-buka+0*y, 1.0-z, .4), .7); q = smax(q, -(d+1.25), .2) if False else q
    # kerah: lipatan tebal yang rebah ke bahu
    rho = np.sqrt(x**2+((z+.4)*1.12)**2); ph = np.degrees(np.arctan2(np.abs(x), z+.4)); jatuh = 1.5*np.exp(-(ph/60)**2); A, B = (6.3, 4.1), (10.4, .5); ax, ay = rho-A[0], y-(A[1]-jatuh*.6); bx, by = B[0]-A[0], (B[1]-jatuh)-(A[1]-jatuh*.6)
    t = np.clip((ax*bx+ay*by)/(bx*bx+by*by), 0, 1); k = np.sqrt((ax-bx*t)**2+(ay-by*t)**2)-(1.0-.12*t); tepi = np.radians((37-13*t)-ph)*rho; k = smax(k, tepi, .7); g.d = smin(q, k, .25).astype(F); return g
def kancing(h=.16, lebar=1.):
    g = Kisi((-10, -23, 0), (10, 2, 13), h); D = badan_f(lebar)
    for yy, sx in ((-4.6, 1), (-9.4, 1), (-14.2, 1), (-19, 1)):
        xx = sx*(3.7+.035*-yy+.85); zz = np.linspace(2, 12, 400); v = D(np.full(400, xx), np.full(400, yy), zz); z0 = zz[np.argmin(np.abs(v-.3))]; g.tambah(elips((xx, yy, z0), (.62, .62, .42)))
    for s in (-1, 1): zz = np.linspace(2, 12, 400); v = D(np.full(400, s*7.5*lebar), np.full(400, -15.4), zz); g.tambah(elips((s*7.5*lebar, -15.5, zz[np.argmin(np.abs(v-.8))]), (.5, .5, .4)))
    return g
def kaus(h=.3, lebar=1.):
    g = Kisi((-13, -26, -10), (13, 5, 11), h); S, x, y, z = g.ptg(); d = badan_f(lebar)(x, y, z)+1.15; d = smax(d, (-24.2-y)+0*d, .8); rho = np.sqrt(x**2+((z+.1)*1.05)**2); d = smin(d, ruas((0, -4, -.2), 6.6, (0, -.2, -.3), 5.4)(x, y, z), 2.); d = smax(d, (y-.35-.06*(-z))+0*d, .5); d = smin(d, np.sqrt((rho-5.05)**2+((y-.35+.10*z)*.9)**2)-.80, .35)
    lipat = .16*np.sin(1.1*y+.5*x+.8*np.sin(.5*x))*np.clip((-y-12)/8, 0, 1); g.d = (d+lipat).astype(F); return g
def leher(h=.35): g = Kisi((-7, -4, -7), (7, 10, 7), h); g.tambah(ruas((0, -2, -.8), 4.5, (0, 8.6, -.6), 4.2)); return g
def celana(h=.3, rok=False):
    g = Kisi((-14, -37, -11), (14, -19, 12), h); g.tambah(elips((0, -23.6, 0), (10.6, 5.4, 7.3)))
    for s in (-1, 1): g.tambah(ruas((s*5.0, -24, 0), 5.7, (s*5.5, -33, .1), 5.15), 1.2)
    S, x, y, z = g.ptg(); u = np.arctan2(np.abs(x)-5.3, z); g.d = (g.d-.30*np.sin(2.6*y+1.4*np.sin(u+.5))*np.exp(-((y+31)/2.4)**2)).astype(F); g.iris(lambda x, y, z: (-35.2-y)+0*x+0*z, .6); return g
def bot(h=.26, sol=False):
    g = Kisi((-14, -45, -9), (14, -30, 14), h); f = [ruas((5.6, -32.6, -.1), 5.75, (5.7, -37.5, -.1), 5.55), elips((5.9, -39.6, 2.9), (5.5, 4.9, 8.6))]
    S, x, y, z = g.ptg(); X = np.abs(x); d = smin(f[0](X, y, z), f[1](X, y, z), 2.6)
    if sol: d = smax(smax(d-.55, np.abs(y+42.0)-1.25, .5), -(d+1.2), .1)
    else: d = smax(d, (-42.2-y)+0*d, .3); d = np.maximum(d, -(np.abs(np.sqrt((X-5.9)**2*.55+(z-1.2)**2)-6.0)+np.maximum(0, -(y+44.6))*0-.16)-(0) ) if False else d; d = smax(d, (y+32.4)+0*d, .8); d = smin(d, smax(d-.38, np.abs(y+33.6)-1.0, .3), .2)
    g.d = d.astype(F); return g
