"""Bentuk Raka, Naya, dan Lila: figur chibi dengan rambut per helai, baju berlipat, dan wajah halus. Satuan cm."""
from untai import *

# ---------- kepala ----------
def kepala(h=.28, telinga=True):
    g = Kisi((-19, 2, -16), (19, 36.5, 17), h); g.tambah(lonjong((0, 20.4, -1.0), (14.7, 13.7, 13.5), 2.2)); g.tambah(cermin(elips((5.6, 13.0, 2.6), (8.6, 7.4, 9.6))), 6.); g.tambah(elips((0, 9.6, 4.4), (8.0, 4.9, 7.6)), 5.); g.tambah(elips((0, 6.7, 8.0), (2.6, 1.7, 2.6)), 2.6)
    if telinga: g.tambah(cermin(elips((14.6, 14.4, -1.4), (2.0, 3.6, 2.5), rotasi((0, 0, 1), 9))), 1.0); g.potong(cermin(elips((16.3, 14.7, -.1), (1.35, 2.3, 1.4), rotasi((0, 0, 1), 9))), .8)
    g.tambah(elips((0, 11.9, 12.7), (.85, .7, 1.25)), 1.5); return g
def leher(h=.35): g = Kisi((-7, -4, -7), (7, 10, 7), h); g.tambah(ruas((0, -2, -.8), 4.3, (0, 8.6, -.6), 3.9)); return g

def helai(d0, d1, k, w, t, lateral=0., jentik=0., ekor=0., m=18, k_=9, **q):
    """Helai di kulit kepala: d0 akar, d1 ujung (azimut, elevasi); k = pengali jari-jari di akar, tengah, ujung.
    lateral: lengkung ke samping (cm), jentik: ujung terangkat keluar (cm), ekor: ujung membelok ke samping (cm)"""
    a, b = arah(*d0), arah(*d1); sm = np.cross(a, b); sm = sm/(np.linalg.norm(sm)+1e-9); P = []
    for u in np.linspace(0, 1, 9):
        d = lnorm(busur(a, b, u)); r = np.interp(u, [0, .28, .60, 1.], [k[0], k[1], k[1]*.55+k[2]*.45, k[2]]); n = lnorm(d/KR); P.append(KC+r*KR*d+sm*(lateral*math.sin(math.pi*u)+ekor*u**3)+n*jentik*u**3.2)
    return untai(P, w, t, KC, m=m, k=k_, **q)

# ---------- Raka ----------
def dasar_raka(h=.26):
    g = Kisi((-18, 2, -18), (18, 38, 17), h); g.tambah(lonjong((0, 21.4, -1.8), (15.2, 14.2, 14.3), 2.1)); g.potong(elips((0, 14.6, 14.0), (16.2, 17.4, 14.8)), 1.0); g.potong(cermin(elips((17, 12.6, .6), (5.2, 6.4, 5.2))), 1.); g.iris(lambda x, y, z: (9.2-y)+0*x+0*z, 1.6); return g
class Sisir:
    """Menyusun gumpalan rambut: satu helai utama ditemani beberapa helai kecil yang ujungnya memencar"""
    def __init__(s, biji): s.R = np.random.default_rng(biji); s.H = []
    def j(s, a): return s.R.uniform(-a, a)
    def satu(s, akar, ujung, w, t=1.7, k=1.17, kt=1.12, lat=0., jen=1., ek=0., m=28, **q): s.H.append(helai(akar, ujung, (1.02, k, kt), w, t, lateral=lat, jentik=jen, ekor=ek, m=m, **{**dict(puncak=.50, pangkal=.40, runcing=.95), **q}))
    def gumpal(s, akar, ujung, w, t=2.0, k=1.2, kt=1.15, lat=0., jen=1.2, ek=0., anak=((-1, .86, .55), (1, .80, .58)), lebar=8., **q):
        a0, e0 = akar; a, e = ujung; s.satu(akar, ujung, w, t, k, kt, lat, jen, ek, **q)
        for sisi, panjang, kecil in anak:
            f = 1/max(.35, math.cos(math.radians(min(70, abs(e))))); u = (a+sisi*lebar*f+s.j(1.5), e0+(e-e0)*panjang+s.j(1.5)) if e0 <= 90 else ujung
            s.satu((a0+sisi*4, e0-2), u, w*kecil, t*.80, k-.022, kt-.012, lat+sisi*.5, jen*.9, ek+sisi*1.1+s.j(.4), m=22, k_=8, **{**q, 'puncak': .55, 'sudut': q.get('sudut', 0)-sisi*16})
def rambut_raka(biji=5):
    """Rambut berantakan yang rapi: belahan samping, poni menyapu dalam gumpalan, ujung menjentik"""
    s = Sisir(biji); j = s.j
    # tengkuk
    for i in range(8): a = 180+(i-3.5)*22; s.gumpal((a, 30), (a+j(3), -31+abs(i-3.5)*2.0), 2.9, 1.4, 1.09, 1.05, lat=j(.5), jen=.5, ek=j(1.), anak=((1, .84, .55),))
    # belakang: gumpalan besar dari pusar
    for a0, a, e, ek in ((150, 128, -8, 1.6), (165, 152, -16, 1.2), (180, 178, -12, -.8), (195, 205, -17, -1.2), (210, 231, -8, -1.6)): s.gumpal((a0, 74), (a, e), 3.9, 2.2, 1.23, 1.18, lat=ek*.8, jen=1.5, ek=ek)
    # samping
    for sg in (-1, 1):
        s.gumpal((sg*62, 62), (sg*66, -10), 2.2, 1.5, 1.15, 1.11, lat=-sg*.4, jen=.7, ek=sg*.8, anak=((-sg, .74, .55),), lebar=6); s.gumpal((sg*84, 64), (sg*84, -3), 3.0, 1.8, 1.21, 1.18, lat=-sg*.6, jen=1.4, ek=sg*1.4, lebar=7); s.gumpal((sg*110, 66), (sg*106, 0), 3.4, 2.0, 1.24, 1.20, lat=sg*.6, jen=1.7, ek=sg*1.6)
        for a, e, w in ((70, 4, 2.4), (80, 5, 2.6), (92, 3, 2.8), (104, -5, 3.0), (117, -12, 3.0)): s.satu((sg*a, 44), (sg*(a+j(2)), e+j(2)), w, 1.3, 1.135, 1.10, lat=j(.6), jen=.5, ek=j(1.2), m=16)
    # poni: menyapu miring dari belahan di kiri penonton ke kanan, terbuka di atas alis
    for a0, e0, a, e, w, k, l, ek, an in ((-50, 50, -61, -4, 2.3, 1.15, -1.0, -1.6, ((1, .80, .6),)), (-44, 54, -47, 9, 2.7, 1.20, -1.6, -2.4, ((1, .82, .62),)), (-34, 58, 55, 5, 2.9, 1.19, 3.6, 2.6, ((-1, .86, .6),)), (-33, 60, 41, 11, 3.3, 1.22, 4.4, 3.2, ((-1, .88, .6), (1, .90, .45))), (-34, 61, 24, 14, 3.4, 1.25, 4.6, 3.4, ((-1, .87, .62), (1, .88, .5))), (-36, 60, 6, 13, 3.2, 1.262, 3.8, 3.2, ((-1, .85, .62), (1, .90, .45))), (-39, 58, -12, 15, 2.8, 1.25, 2.4, 2.4, ((-1, .84, .6),)), (-42, 57, -30, 13, 2.3, 1.225, .8, 1.0, ((-1, .88, .55),))): s.gumpal((a0, e0), (a, e), w, 2.0, k, k-.055, lat=l, jen=.8, ek=ek, anak=an, lebar=6., sudut=13 if a > -35 else -13)
    # atas: menyapu dari belahan ke sisi kanan dan belakang
    for a0, e0, a, e, w, k, l, ek in ((-30, 66, 74, 18, 3.6, 1.29, 4.2, 3.0), (-28, 74, 98, 22, 3.8, 1.315, 4.0, 3.0), (0, 80, 134, 16, 3.9, 1.32, 3.2, 2.6), (-60, 62, -78, 16, 3.3, 1.27, -1.6, -2.6), (-72, 70, -106, 19, 3.6, 1.30, -2.4, -3.0), (-110, 78, -146, 15, 3.9, 1.32, -2.8, -2.6), (170, 80, 176, 12, 3.8, 1.31, 1.5, 1.8)): s.gumpal((a0, e0), (a, e), w, 2.3, k, k-.05, lat=l, jen=1.8, ek=ek, sudut=12 if l > 0 else -12)
    # helai aksen dan jambul kecil
    for a0, e0, a, e, w, k, l, ek in ((-33, 58, 15, 4, .9, 1.275, 4.4, 2.6), (-46, 52, -54, -9, .8, 1.215, -2.4, -2.2), (60, 60, 92, -12, 1.1, 1.27, 1.8, 3.0), (-76, 58, -98, -12, 1.1, 1.27, -1.8, -3.0)): s.satu((a0, e0), (a, e), w, .85, k, k-.03, lat=l, jen=1.5, ek=ek, puncak=.5)
    for a0, a, e, w, k, ek in ((-150, 52, 56, 1.9, 1.40, 2.8), (150, -80, 50, 1.8, 1.39, -2.6), (60, 170, 44, 1.9, 1.38, 2.6)): s.satu((a0, 80), (a, e), w, 1.4, 1.35, k, lat=ek*.6, jen=1.3, ek=ek, puncak=.42)
    return gabung(s.H)

# ---------- Lila: rambut panjang bergelombang dan baret ----------
def putar_xyz(ax, ay, az): return rotasi((1, 0, 0), ax)@rotasi((0, 1, 0), ay)@rotasi((0, 0, 1), az)
def dasar_lila(h=.26):
    g = Kisi((-19, 0, -19), (19, 37, 16), h); g.tambah(lonjong((0, 21.0, -1.6), (15.7, 14.0, 14.4), 2.15)); g.tambah(lonjong((0, 11.5, -5.0), (15.0, 11.0, 10.4), 2.5), 3.); g.potong(elips((0, 13.0, 14.6), (15.3, 17.2, 15.4)), 1.2); g.iris(lambda x, y, z: (3.0-y)+0*x+0*z, 2.5); return g
def ombak(az, akhir, w, t, gelombang=1.6, amp=2.2, fase=0., el=34, kk=(1.04, 1.17, 1.20), pilin=0., m=44, **q):
    """Helai panjang: menempel di kepala, lalu turun bergelombang sampai titik akhir"""
    P = [pt(az, el+26, kk[0]), pt(az, el, kk[1]), pt(az, 4, kk[2]), pt(az, -16, kk[2]*1.0)]; A = P[-1]; B = np.array(akhir, float); d = B-A; sm = lnorm(np.cross(lnorm(d), lnorm((A-KC)*[1, 0, 1]))); lu = lnorm(np.cross(sm, lnorm(d))); n = 11
    if lu@((A-KC)*[1, 0, 1]) < 0: lu = -lu
    for i in range(1, n+1): u = i/n; s = amp*u**.7; f = 2*math.pi*gelombang*u+fase; P.append(A+d*(u**.96)+sm*s*(math.sin(f)-math.sin(fase)*(1-u))+lu*s*.55*(math.cos(f)-math.cos(fase)*(1-u)))
    P = np.array(P); L = np.array([p-KC if p[1] > 8 else (p-np.array([0, p[1], -2.])) for p in P]); L /= np.linalg.norm(L, axis=1, keepdims=True); return untai(P, w, t, L, m=m, pilin=pilin, **{**dict(puncak=.42, pangkal=.50, runcing=1.0), **q})
def rambut_lila(biji=3):
    s = Sisir(biji); j = s.j; H = s.H
    # belakang: dua lapis gelombang panjang
    for i in range(7): x = (i-3)*5.0; H.append(ombak(180+(i-3)*-17, (x*1.25+j(1.), -31+abs(i-3)*1.4+j(1.5), -13.5+abs(i-3)*.9), 3.9, 2.4, 1.7, 2.0, fase=i*1.7, pilin=j(20)))
    for i in range(6): x = (i-2.5)*6.0; H.append(ombak(180+(i-2.5)*-23, (x*1.22+j(1.), -24+abs(i-2.5)*1.6+j(1.5), -16.0+abs(i-2.5)*1.3), 3.7, 2.3, 1.5, 2.4, fase=i*2.1+1, kk=(1.05, 1.22, 1.26), pilin=j(25)))
    # samping: melebar ke luar dengan ujung mengikal
    for sg in (-1, 1):
        for az, X, Y, Z, w, a, f, gl in ((112, 22.5, -18, -9.0, 3.9, 3.8, .6, 1.45), (124, 24.5, -26, -11.0, 4.1, 4.0, 2.2, 1.65), (101, 19.5, -10, -6.0, 3.4, 3.2, 3.4, 1.3), (136, 19.5, -32, -12.5, 4.1, 3.6, 4.4, 1.85), (90, 18.0, -4.0, -2.0, 3.0, 2.2, 1.2, 1.1)): H.append(ombak(sg*az, (sg*(X+j(.6)), Y+j(1.2), Z), w, 2.1, gl, a, fase=f+(0 if sg > 0 else .9), kk=(1.05, 1.20, 1.23), pilin=sg*30))
        # untaian tipis di depan telinga, menjuntai sampai rahang
        z = sg; P = [pt(z*26, 48, 1.06), pt(z*46, 34, 1.155), pt(z*62, 14, 1.18), (z*15.6, 13.4, 5.4), (z*17.6, 7.0, 4.6), (z*15.4, 1.2, 6.2), (z*17.4, -3.6, 6.6), (z*15.2, -7.4, 8.0)]; H.append(untai(P, 2.5, 1.5, KC*[1, .6, 1], m=40, puncak=.45, pangkal=.45, runcing=.95, sudut=z*8, pilin=z*25)); P = [pt(z*36, 48, 1.05), pt(z*56, 32, 1.14), pt(z*73, 10, 1.165), (z*16.6, 9.0, 2.6), (z*19.0, 2.0, 1.6), (z*17.0, -4.6, 2.8), (z*19.4, -10.0, 2.0)]; H.append(untai(P, 2.8, 1.6, KC*[1, .6, 1], m=38, puncak=.45, pangkal=.45, pilin=-z*25))
    # poni tirai: terbelah di tengah, beberapa helai tipis jatuh ke dahi
    for sg in (-1, 1):
        for a0, e0, a, e, w, k, l, ek in ((13, 50, 50, 0, 2.7, 1.165, 2.8, 2.4), (9, 49, 37, 10, 2.9, 1.19, 3.0, 2.6), (5, 48, 22, 15, 2.6, 1.20, 2.4, 2.0)): s.gumpal((sg*a0+3, e0), (sg*a+2, e), w, 1.8, k, k-.05, lat=sg*l, jen=.8, ek=sg*ek, anak=((-sg, .86, .55),), lebar=5.5, sudut=sg*13)
    for a0, a, e, w, l, ek in ((4, 9, 10, 1.3, .9, .8), (2, -6, 7, 1.4, -.9, -.9), (1, 1, 13, 1.2, .3, .3)): s.satu((a0, 47), (a, e), w, 1.0, 1.185, 1.15, lat=l, jen=.4, ek=ek, m=20)
    return gabung(H)
def baret(h=.27):
    g = Kisi((-20, 22, -24), (24, 45, 16), h); M = putar_xyz(-9, 0, 11); c = np.array([1.5, 34.9, -3.0]); S, x, y, z = g.ptg(); X = np.stack(np.broadcast_arrays(x, y, z), -1)-c; q = X@M.T; a, b, d = q[..., 0], q[..., 1], q[..., 2]; th = np.arctan2(a, d); r = np.sqrt(a*a+d*d)
    b2 = np.where(b < 0, b*1.5, b); f = lonjong((0, 0, 0), (17.6, 6.4, 17.2), 2.0, 2.2)(a, b2, d); kerut = .26*np.sin(th*17+1.3*np.sin(th*3))*np.exp(-((b+3.0)/1.8)**2)*np.clip((r-8)/5, 0, 1); f = f+kerut*1.0+.10*np.sin(th*5+.7)*np.clip(r/12, 0, 1)
    tepi = np.sqrt(((r-14.9)/1.1)**2+((b+3.9)/1.55)**2)-1.0; f = smin(f, tepi, 1.6); f = smin(f, ruas((0, 5.6, 0), .55, (.5, 7.6, -.3), .42)(a, b, d), .7); g.d = np.minimum(f, 50).astype(F); g.potong(lonjong((0, 20.6, -1.4), (14.9, 13.6, 13.8), 2.15), .3); g.potong(elips((1.5, 25.2, 15.0), (15.5, 7.4, 9.5)), .8); return g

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
    g.potong(lonjong((0, 16.9, 21.0), (12.7, 11.9, 20.6), 2.2), 2.0); g.potong(lonjong((0, 20.2, -.8), (14.5, 13.5, 13.2), 2.2), .2); return g
def ciput(h=.26): g = Kisi((-17, 12, -14), (17, 37, 18), h); g.tambah(elips((0, 20.9, -1.2), (15.4, 14.4, 14.9))); g.potong(lonjong((0, 16.2, 18), (12.4, 11.7, 18.2), 2.2), .8); g.iris(lambda x, y, z: (18-y)+0*x+0*z, 1.); return g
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
    for sg in (-1, 1): g.tambah(ruas((sg*4.9, -24, 0), 5.6, (sg*5.35, -34.6, .2), 5.05), 1.6)
    g.tambah(ruas((0, -26, .2), 3.6, (0, -31.0, .2), 2.6), 2.2)                                          # selangkangan tertutup
    S, x, y, z = g.ptg(); lx = np.abs(x); u = np.arctan2(lx-5.4, z); lip = np.sin(1.75*y+1.5*np.sin(u+.6)+.5*np.sin(2.3*u))*np.exp(-((y+34.4)/3.2)**2)*.42+.18*np.sin(.9*y+1.4*lx)*np.clip((-y-22)/4, 0, 1); lip = lip*np.clip((lx-1.0)/2.5, 0, 1); g.d = (g.d-lip).astype(F); g.iris(lambda x, y, z: (-37.0-y)+0*x+0*z, .7); saku = smax(smax(np.abs(lx-9.6)-1.6, np.abs(y+29.5)-2.4, .6), g.d-.42, .3); g.d = np.minimum(g.d, smin(g.d, saku.astype(F), .15)).astype(F); return g
def bot(h=.24, sol=False, tali=False):
    g = Kisi((-14, -46, -9), (14, -33, 14), h); S, x, y, z = g.ptg(); X = np.abs(x); d = smin(ruas((5.6, -35.0, -.2), 4.9, (5.7, -39.0, -.2), 4.7)(X, y, z), elips((5.8, -40.8, 3.0), (4.75, 3.9, 7.7))(X, y, z), 2.4)
    if sol: d = smax(smax(d-.50, np.abs(y+43.1)-1.05, .45), -50+0*d, .1); d = d+.12*np.abs(np.sin(1.9*np.arctan2(X-5.8, z-2)*3))*(np.abs(y+43.1) < .7)
    elif tali:
        d2 = np.full(g.d.shape, 50, F)
        for i in range(4): yy, zz = -36.9-i*1.0, 4.4+i*1.15; q = smax(d-.30, np.sqrt((y-yy+.0*X)**2+(z-zz)**2*.6)-.42, .1); d2 = np.minimum(d2, smax(q, np.abs(X-5.7)-(1.7-.0*i), .3))
        d = d2
    else: d = smax(d, (-42.6-y)+0*d, .3); d = smax(d, (y+34.6)+0*d, .6); d = smin(d, smax(d-.34, np.abs(y+35.6)-.75, .3), .2); lidah = smax(smax(d-.30, np.abs(X-5.7)-1.9, .3), 2.2-z, .3); d = smin(d, lidah, .15)
    g.d = d.astype(F); return g
