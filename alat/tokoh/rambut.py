"""Rambut pahatan: tiap helai adalah bilah yang mengalir, beralur halus, lalu pecah menjadi beberapa ujung runcing."""
from pahat import *
from scipy.interpolate import CubicSpline
import studio as st
C0 = np.array([0, 21.2, -1.8]); R0 = np.array([15.2, 15.0, 14.4])
def arah(az, el): a, e = np.radians(az), np.radians(el); return np.stack([np.cos(e)*np.sin(a), np.sin(e)+0*a, np.cos(e)*np.cos(a)], -1)
def ss(a, b, v): q = np.clip((np.asarray(v, float)-a)/(b-a), 0, 1); return q*q*(3-2*q)
def spl(P, u):
    P = np.asarray(P, float); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P[:, :3], axis=0), axis=1)**.6)]; return CubicSpline(d/d[-1], P, bc_type='natural')(u)
def jalur(G, m=90):
    """Titik pandu (azimut, elevasi, tinggi di atas kulit) menjadi kurva 3D dan arah luarnya"""
    G = np.asarray(G, float); Q = np.c_[G[:, 0]*.24*np.cos(np.radians(G[:, 1])), G[:, 1]*.24, G[:, 2]*.3]; d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(Q, axis=0), axis=1)**.7)]; q = CubicSpline(d/d[-1], G, bc_type='natural')(np.linspace(0, 1, m*3)); A = arah(q[:, 0], q[:, 1]); P = C0+A*(R0+q[:, 2:3]); N = A/R0; N /= np.linalg.norm(N, axis=1, keepdims=True); return rata(P, N, m)
def rata(P, N, m):
    s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; s /= s[-1]; u = np.linspace(0, 1, m); return np.stack([np.interp(u, s, P[:, i]) for i in range(3)], 1), np.stack([np.interp(u, s, N[:, i]) for i in range(3)], 1)
def kerangka(P, N, pilin=0., sudut=0.):
    T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True)+1e-9; N = N-(N*T).sum(1, keepdims=True)*T; N /= np.linalg.norm(N, axis=1, keepdims=True)+1e-9; B = np.cross(T, N); u = np.linspace(0, 1, len(P)); a = np.radians(sudut+pilin*u*u)[:, None]; return T, N*np.cos(a)+B*np.sin(a), B*np.cos(a)-N*np.sin(a)
def alir(d0, d1, H, lengkung=0., kait=0., es=0., m=90):
    """Kurva dari pusar ke tujuan lewat busur terpendek di kepala, dengan lengkung ke samping (derajat) dan ujung berkait"""
    a, b = arah(*map(float, d0)), arah(*map(float, d1)); w = math.acos(np.clip(a@b, -1, 1)); u = np.linspace(0, 1, m*3); D = (np.sin((1-u)*w)[:, None]*a+np.sin(u*w)[:, None]*b)/math.sin(w); n = lnorm(np.cross(a, b)); D = D+n*np.radians(lengkung*np.sin(np.pi*u)+es*np.sin(2*np.pi*u)+kait*u**5)[:, None]; D /= np.linalg.norm(D, axis=1, keepdims=True); h = CubicSpline(np.linspace(0, 1, len(H)), H, bc_type='natural')(u); P = C0+D*(R0+h[:, None]); N = D/R0; N /= np.linalg.norm(N, axis=1, keepdims=True); return rata(P, N, m)
class Rambut:
    def __init__(s, biji=1, k=22): s.r = np.random.default_rng(biji); s.V, s.Q, s.U, s.W = [], [], [], []; s.n = 0; s.k = k
    def bilah(s, P, N, w, t, puncak=.42, pangkal=.40, a=1.25, b=1.10, alur=4, dalam=.20, pilin=0., sudut=0., datar=.45, lapis=.5, akar=.25):
        """Satu bilah: w setengah lebar, t tebal, alur = jumlah guratan, lapis = 0 (dalam) .. 1 (luar) untuk warna"""
        m = len(P); u = np.linspace(0, 1, m); T, N, B = kerangka(P, N, pilin, sudut); bentuk = np.where(u < puncak, pangkal+(1-pangkal)*np.sin(np.clip(u/puncak, 0, 1)*np.pi/2), np.maximum(1-np.clip((u-puncak)/(1-puncak), 0, 1)**a, 0)**b); W = np.maximum(w*bentuk, .012); H = np.maximum(t*(akar+(1-akar)*ss(.0, .35, u))*np.minimum(1, bentuk*1.12), .010)
        k = s.k; th = np.r_[np.linspace(0, np.pi, k), np.linspace(np.pi, 2*np.pi, 7)[1:-1]]; c, z = np.cos(th), np.sin(th); y = np.where(z >= 0, np.abs(z)**.85, -datar*np.abs(z)**.9)
        g = np.zeros((m, len(th)))
        for _ in range(alur): x0 = s.r.uniform(-.78, .78); wd = s.r.uniform(.07, .15); dp = dalam*s.r.uniform(.45, 1.); g += dp*np.exp(-((c[None]-x0-.10*np.sin(u*3+x0*9)[:, None])/wd)**2)*(ss(.02, .2, u)*(1-ss(.72, .98, u)))[:, None]
        y = y[None]*np.where(z[None] >= 0, 1-np.clip(g, 0, .75), 1); V = P[:, None]+(W[:, None]*c[None])[..., None]*B[:, None]+(H[:, None]*y)[..., None]*N[:, None]; K = len(th); i, j = np.meshgrid(np.arange(m-1), np.arange(K), indexing='ij'); j2 = (j+1) % K; q = np.stack([i*K+j, (i+1)*K+j, (i+1)*K+j2, i*K+j2], -1).reshape(-1, 4)
        s.V.append(V.reshape(-1, 3)); s.Q.append(q+s.n); s.n += m*K; s.U.append(np.stack([np.tile((c*.5+.5)*w/3+s.r.uniform(0, 9), (m, 1)), np.tile(u[:, None]*np.linalg.norm(np.diff(P, axis=0), axis=1).sum()/10, (1, K))], -1).reshape(-1, 2)); s.W.append(np.stack([np.tile(u[:, None], (1, K)), np.full((m, K), lapis)], -1).reshape(-1, 2)); return s
    def gugus(s, G, w, t, cabang=3, sebar=.9, beda=.16, liuk=.0, lapis=.5, m=90, luar=None, **q):
        """Satu gugus: beberapa bilah menyatu di pangkal lalu memisah di ujung. G = titik pandu (az, el, h), atau titik 3D bila luar diberikan"""
        P, N = G if isinstance(G, tuple) and isinstance(G[0], np.ndarray) else jalur(G, m*2) if luar is None else rata(spl(G, np.linspace(0, 1, m*3)), spl(luar, np.linspace(0, 1, m*3)), m*2); T, N1, B = kerangka(P, N); pj = np.linalg.norm(np.diff(P, axis=0), axis=1).sum(); r = s.r; O = np.linspace(-1, 1, cabang) if cabang > 1 else np.array([0.]); utama = int(r.integers(0, cabang)) if cabang > 1 else 0
        for i, o in enumerate(O):
            l = 1-(0 if i == utama else beda*r.uniform(.35, 1.)); n = max(12, int(m*2*l)); u = np.linspace(0, 1, n); geser = w*o*(.42+sebar*.55*ss(.35, 1., u)**1.2)+liuk*w*np.sin(u*np.pi*2+r.uniform(-.6, .6))*ss(.3, 1, u)*r.uniform(.5, 1.); naik = r.uniform(-.10, .16)*t+t*.10*(1-abs(o))+r.uniform(-.5, .9)*t*ss(.6, 1, u)
            Pj = P[:n]+B[:n]*geser[:, None]+N1[:n]*naik[:, None]; Pj, Nj = rata(Pj, N[:n], m); wb = w*(.80 if cabang == 1 else (.78 if i == utama else r.uniform(.46, .68))); s.bilah(Pj, Nj, wb, t*(1. if i == utama else r.uniform(.72, .95)), lapis=np.clip(lapis+r.uniform(-.14, .14), 0, 1), pilin=q.get('pilin', 0)+o*r.uniform(4, 16), sudut=o*q.get('miring', 10), **{k: v for k, v in q.items() if k not in ('pilin', 'miring')})
        return s
    def lepas(s, G, w=.22, **q): P, N = jalur(G, 70); return s.bilah(P, N, w, w*.8, alur=0, puncak=.3, pangkal=.35, **q)
    def objek(s, nama, warna, dalam, ujung=None, kasar=.40, kilap=.42):
        """warna: hex rambut; dalam: warna di sela dan pangkal; ujung: warna di ujung"""
        V, Q, U, W = np.concatenate(s.V), np.concatenate(s.Q), np.concatenate(s.U), np.concatenate(s.W); a, b, e = st.lin(warna), st.lin(dalam), st.lin(ujung or warna); u, l = W[:, :1], W[:, 1:]; c = b+(a-b)*np.clip(ss(.0, .38, u)*.55+.45+.35*(l-.5), 0, 1); c = c+(e-c)*ss(.55, 1., u)
        def serat(m, bs): tc = st.simpul(m, 'ShaderNodeUVMap'); mp = st.simpul(m, 'ShaderNodeMapping'); mp.inputs['Scale'].default_value = (34, .50, 1); n = st.simpul(m, 'ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 3.2; n.inputs['Detail'].default_value = 3; L = m.node_tree.links; L.new(tc.outputs['UV'], mp.inputs['Vector']); L.new(mp.outputs['Vector'], n.inputs['Vector']); st.benjol(m, bs, n.outputs['Fac'], .38, .018)
        return st.objek(nama, V, Q, st.bahan(nama, None, kasar=kasar, kilap=kilap, sss=.10, radius=(1., .75, .6), bulu=.05, bump=serat), warna=c, uv=U)
def raka(biji=3):
    s = Rambut(biji); r = s.r; A = (16, 70)
    def g(pts, w, t=1.5, **q): return s.gugus([(*A, .2)]+pts if q.pop('akar_', True) else pts, w, t, **q)
    # belakang: lapis bawah sampai tengkuk, lapis atas lebih pendek, ujungnya terangkat
    for az in (100, 118, 136, 154, 172, 190, 208, 226, 244, 262): e = abs(az-180); el = -58+e*.16; g([(az+r.uniform(-3, 3), 20, 1.0), (az, -6, 1.3), (az+r.uniform(-4, 4), -28, 2.3), (az+r.uniform(-5, 5), -44, 4.0), (az+r.uniform(-8, 8), el+4, 6.8+r.uniform(0, 1.6))], 3.3, 1.6, lapis=.15, sebar=1.0, liuk=.12, akar_=False)
    for az in (92, 113, 134, 155, 176, 197, 218, 239, 260): e = abs(az-180); s.gugus(alir(A, (az+r.uniform(-4, 4), -33+e*.17+r.uniform(-4, 4)), (.2, 2.6, 3.3, 3.2, 4.6+r.uniform(0, 1.4)), r.uniform(-7, 7), r.uniform(-9, 9), 2.5, 180), 3.7, 1.7, lapis=.6, sebar=1.25, liuk=.15)
    for az in (112, 138, 164, 190, 216, 242): s.gugus(alir(A, (az+r.uniform(-5, 5), 2+r.uniform(-6, 6)), (.2, 3.2, 4.4, 4.6, 5.6+r.uniform(0, 1.2)), r.uniform(-9, 9), r.uniform(-10, 10), 2, 160), 3.2, 1.6, lapis=.9, sebar=1.2, liuk=.14, m=80)
    # samping: menutup sebagian telinga, ujung menjentik keluar
    for z, D in ((-1, ((-84, -34, 3.0), (-98, -30, 3.2), (-70, -26, 2.8))), (1, ((86, -34, 3.0), (100, -30, 3.2), (73, -27, 2.8)))):
        for az, el, w in D: g([(az*.72, 50, 1.8), (az*.94, 26, 2.9), (az, 2, 2.5), (az-z*3, el*.62, 1.7), (az+z*r.uniform(2, 9), el, 2.7+r.uniform(0, 1.3))], w, 1.6, lapis=.5, sebar=1.15, liuk=.14)
    # poni lapis dalam: menutup garis rambut
    for az in (-52, -39, -27, -15, -3, 9, 21, 33, 45, 57): g([(az*.55+7, 48, 1.0), (az*.85+2, 26, 1.7), (az, 8, 1.2), (az+r.uniform(-5, 5), -4-abs(az-6)*.14+r.uniform(-3, 2), .9)], 2.5, 1.2, lapis=.15, cabang=2, sebar=.9)
    # poni: disapu ke kiri penonton, beberapa ujung berbalik arah
    g([(-14, 52, 2.0), (-40, 32, 3.0), (-54, 10, 2.6), (-59, -10, 1.6), (-56, -26, 1.2), (-61, -35, 1.9)], 3.0, 1.6, lapis=.6, cabang=3, sebar=1.0)
    g([(38, 52, 2.0), (56, 32, 3.0), (65, 10, 2.6), (68, -10, 1.6), (64, -25, 1.2), (69, -34, 1.9)], 3.0, 1.6, lapis=.6, cabang=3, sebar=1.0)
    g([(6, 50, 2.1), (-6, 28, 2.9), (-15, 8, 2.1), (-17, -7, 1.3), (-12, -17, 1.4)], 2.9, 1.6, lapis=.7, cabang=3, sebar=.95)
    g([(20, 50, 2.0), (24, 28, 2.7), (23, 8, 2.0), (17, -6, 1.3), (14, -14, 1.5)], 2.7, 1.5, lapis=.7, cabang=3, sebar=.95)
    g([(0, 52, 2.6), (-20, 32, 3.7), (-34, 12, 3.1), (-42, -6, 2.0), (-46, -18, 2.4)], 3.3, 1.7, lapis=.95, cabang=3, sebar=1.1)
    g([(30, 52, 2.5), (42, 32, 3.6), (49, 12, 3.0), (50, -5, 2.0), (55, -17, 2.4)], 3.1, 1.7, lapis=.95, cabang=3, sebar=1.1)
    g([(12, 52, 2.8), (6, 32, 3.8), (-2, 14, 3.1), (-4, 0, 2.3), (3, -10, 2.5)], 2.3, 1.5, lapis=1., cabang=2, sebar=1.0)
    # cambang di depan telinga
    for z in (-1, 1):
        g([(z*58, 40, 1.4), (z*72, 18, 1.9), (z*77, -4, 1.2), (z*75, -22, .9), (z*78, -36, 1.4)], 2.4, 1.3, lapis=.35, cabang=3, sebar=.9, akar_=False)
        g([(z*46, 42, 1.4), (z*60, 20, 1.9), (z*64, -2, 1.2), (z*62, -16, 1.0), (z*66, -27, 1.5)], 2.4, 1.3, lapis=.35, cabang=3, sebar=.9, akar_=False)
    # mahkota: gugus pendek yang mengembang dari pusar dan memberi gerak
    for az, el, w, k in ((-62, 40, 2.7, 6), (-25, 44, 2.4, -6), (72, 42, 2.7, -6), (104, 38, 2.8, 5), (150, 40, 2.8, -6), (200, 42, 2.8, 6), (262, 40, 2.8, -5)): s.gugus(alir(A, (az, el), (.4, 3.0, 3.7, 3.7+r.uniform(0, .6)), k, k, 0, 140), w, 1.5, lapis=1., sebar=1.2, m=70)
    # helai lepas
    for G in ([(16, 72, .4), (-6, 60, 3.4), (-26, 44, 4.8), (-40, 28, 5.2), (-46, 16, 4.6)], [(20, 72, .4), (48, 58, 3.6), (66, 40, 4.9), (76, 24, 5.6)], [(10, 70, .4), (-20, 40, 3.8), (-26, 12, 3.6), (-20, -8, 2.6), (-24, -16, 2.6)], [(24, 70, .4), (34, 36, 3.7), (36, 10, 3.2), (30, -8, 2.3), (33, -15, 2.6)], [(-60, 58, 3.6), (-84, 40, 5.0), (-94, 22, 6.2)], [(96, 58, 3.8), (112, 38, 5.2), (118, 20, 6.6)]): s.lepas(G, r.uniform(.16, .26), lapis=1.)
    return s
def dasar(h=.22, turun=-9., muka=(0, 10.5, 15.0), rm=(15.2, 13.4, 15.5), tebal=1.0, bawah=6.5):
    """Volume di bawah helai supaya kulit kepala tidak kelihatan"""
    g = Kisi((-19, 3, -20), (19, 39, 17), h); g.tambah(lonjong(tuple(C0), tuple(R0+tebal), 2.05)); g.tambah(elips((0, 12.8, -4.6), (12.6, 9.6, 9.8)), 3.); g.potong(elips(muka, rm), 1.0); g.potong(elips((0, 23.5, 15.5), (15.5, 7.5, 6.5)), 1.0); g.iris(lambda x, y, z: (bawah-y)+0*x+0*z, 1.5); return g
# ---------- rambut panjang bergelombang ----------
def ombak(P, N, lam=9., amp=1.2, fase=0., mulai=9., jalan=7., naik=.6, sisi=1.):
    """Gelombang besar pada kurva yang jatuh: makin ke bawah makin lebar. fase dihitung dari ketinggian supaya helai bersebelahan kompak"""
    T, N1, B = kerangka(P, N); y = P[:, 1]; A = amp*ss(0, jalan, mulai-y); f = 2*np.pi*(mulai-y)/lam+fase; return P+(A*np.sin(f)*sisi)[:, None]*B+(A*naik*(np.cos(f)-.2))[:, None]*N1
def ikal(P, N, r=1.9, sudut=190, arah_=None, sempit=.45, n=60):
    """Ujung melingkar: busur yang mengecil, menyambung mulus dari ujung kurva"""
    T, N1, B = kerangka(P, N); t = lnorm(P[-1]-P[-4]); D = N1[-1] if arah_ is None else np.asarray(arah_, float); D = lnorm(D-(D@t)*t); a = np.linspace(0, math.radians(sudut), n+1); rr = r*(1-sempit*a/a[-1]); da = np.diff(a); am = (a[1:]+a[:-1])/2; rm_ = (rr[1:]+rr[:-1])/2; L = (rm_*da)[:, None]*(np.cos(am)[:, None]*t+np.sin(am)[:, None]*D); Q = P[-1]+np.cumsum(L, 0); M = -np.sin(am)[:, None]*t*1.+np.cos(am)[:, None]*D; s = 1. if N1[-1]@D > 0 else -1.; M = M*s if abs(N1[-1]@D) > .5 else np.tile(N1[-1], (n, 1)); return np.r_[P, Q], np.r_[N, M]
def jatuh(G, L, m, lam, amp, fase=0., mulai=9., jalan=7., naik=.6, sisi=1., gulung=None):
    """Titik pandu 3D dan arah luar menjadi kurva bergelombang berujung ikal; hasilnya siap dipakai gugus"""
    u = np.linspace(0, 1, m*3); GL = spl(np.c_[np.asarray(G, float), np.asarray(L, float)], u); P, N = rata(GL[:, :3], GL[:, 3:], m*3); P = ombak(P, N, lam, amp, fase, mulai, jalan, naik, sisi)
    if gulung: P, N = ikal(P, N, **gulung)
    P, N = rata(P, N, m*2); N /= np.linalg.norm(N, axis=1, keepdims=True); return P, N
def lila(biji=5):
    """Rambut Lila: poni tipis tembus pandang, helai tirai di pipi, gelombang besar sampai dada dengan ujung ikal"""
    s = Rambut(biji, k=22); r = s.r; m = 96; bola = lambda az, el, h: C0+arah(az, el)*(R0+h); luar = lambda az, el=0.: arah(az, el); hel = dict(alur=6, dalam=.17, b=.92)
    def kunci(az, w, t, bawah, melebar=1., lapis=.5, fase=0., el0=50, amp=1.6, lam=11.5, cabang=3, sebar=.85, depan=None, gulung=(1.9, 200), h=1.4, mulai=17., jalan=15., **q):
        """Helai besar dari bawah baret, menyusuri kepala, lalu jatuh. depan = titik 3D lanjutan bila melewati bahu"""
        z = 1 if math.sin(math.radians(az)) >= 0 else -1; G = [bola(az*.93 if abs(az) < 90 else az, el0, .2), bola(az, 26, h*.7), bola(az, 6, h)]; L = [luar(az, 30), luar(az, 14), luar(az, 0)]
        if depan is None:
            A = arah(az, 0)
            for y, k in ((9, 1.03), (1, .99*melebar), (-6, .92*melebar), (bawah, .84*melebar)):
                if y < bawah-.1: continue
                G.append(np.array([A[0]*(15.2+h*.8)*k, y, A[2]*(14.6+h*.8)*k-1.8+(0. if A[2] > 0 else .20*(9-y))])); L.append(luar(az, 0))
        else:
            for p, a in depan: G.append(np.array(p, float)); L.append(luar(a, 0))
        g = None if gulung is None else dict(r=gulung[0]*r.uniform(.9, 1.12), sudut=gulung[1]*r.uniform(.9, 1.1), arah_=gulung[2] if len(gulung) > 2 else None); P = jatuh(G, L, m, lam*r.uniform(.97, 1.03), amp, fase+r.uniform(-.2, .2), mulai=mulai, jalan=jalan, sisi=z, gulung=g); s.gugus(P, w, t, cabang=cabang, sebar=sebar, lapis=lapis, liuk=.05, beda=.10, m=m, miring=14, **{**hel, **q})
    # punggung: lapis dalam yang rapat, lalu lapis luar bergelombang
    for i, az in enumerate(np.linspace(108, 252, 11)): kunci(az, 3.2, 1.5, -9.5-1.6*math.cos((az-180)*math.pi/140), lapis=.10, fase=1.2+.5*(i % 2), amp=1.0, h=.6, gulung=(1.6, 150))
    for i, az in enumerate(np.linspace(102, 258, 10)): kunci(az+r.uniform(-3, 3), 3.7, 1.9, -8.2-2.6*math.cos((az-180)*math.pi/150)+r.uniform(-.8, .8), lapis=.6, fase=.5*(i % 2), amp=1.7, h=1.5, melebar=1.06, gulung=(2.2, 215))
    for i, az in enumerate(np.linspace(116, 244, 7)): kunci(az+r.uniform(-4, 4), 3.0, 1.7, -2.6-2.4*math.cos((az-180)*math.pi/150)+r.uniform(-.8, .8), lapis=.95, fase=2.0+.6*(i % 2), amp=1.6, h=2.3, melebar=1.10, gulung=(2.0, 225))
    for z in (1, -1):
        # samping: jatuh di luar bahu, ujungnya melingkar
        kunci(z*98, 3.3, 1.8, -4.6, lapis=.4, fase=.2, melebar=1.05, h=1.1, gulung=(2.1, 210)); kunci(z*88, 3.0, 1.8, -1.6, lapis=.75, fase=1.1, melebar=1.10, h=1.7, gulung=(2.1, 235)); kunci(z*108, 2.6, 1.6, .4, lapis=.95, fase=2.2, melebar=1.12, h=2.2, gulung=(1.9, 240))
        # depan bahu: helai besar membingkai wajah sampai dada
        kunci(z*79, 3.0, 1.7, 0, lapis=.22, fase=1.5, amp=1.3, h=.9, gulung=(1.9, 200, (z*.8, 0, .6)), depan=[((z*15.0, 7, 3.2), 72*z), ((z*13.6, 1, 7.0), 58*z), ((z*11.6, -5, 9.2), 46*z), ((z*10.4, -9.6, 9.8), 42*z)])
        kunci(z*69, 3.3, 1.8, 0, lapis=.6, fase=.5, amp=1.55, h=1.4, gulung=(2.2, 225, (z*.7, 0, .7)), depan=[((z*14.6, 7, 5.2), 66*z), ((z*12.4, .6, 9.2), 50*z), ((z*9.9, -5.4, 11.0), 34*z), ((z*8.7, -10.6, 11.2), 30*z)])
        kunci(z*61, 2.3, 1.5, 0, lapis=.95, fase=-.5, amp=1.45, h=1.9, gulung=(1.9, 235, (z*.8, 0, .6)), depan=[((z*13.9, 7.6, 7.2), 60*z), ((z*12.8, 2.2, 10.2), 48*z), ((z*11.4, -2.6, 11.9), 40*z), ((z*10.8, -6.2, 12.2), 36*z)])
        # lapis dekat pipi
        s.gugus([(z*40-6, 52, .8), (z*52-2, 32, 1.7), (z*61, 10, 1.6), (z*65, -12, .9), (z*67, -30, 1.0), (z*72, -44, 2.4)], 2.5, 1.3, lapis=.25, cabang=3, sebar=.8, **hel)
    # helai tirai: dari belahan menyapu pelipis lalu melengkung keluar di pipi
    s.gugus([(-13, 57, .9), (-27, 42, 2.3), (-43, 23, 2.6), (-54, 3, 2.0), (-59, -14, 1.4), (-66, -27, 1.9), (-76, -34, 3.6)], 2.9, 1.6, lapis=.72, cabang=3, sebar=.75, **hel)
    s.gugus([(-9, 57, .9), (12, 43, 2.5), (34, 25, 2.8), (49, 4, 2.1), (57, -14, 1.4), (65, -27, 1.9), (75, -34, 3.6)], 3.1, 1.6, lapis=.72, cabang=3, sebar=.75, **hel)
    s.gugus([(-13, 57, 1.2), (-23, 43, 2.9), (-35, 27, 3.2), (-45, 11, 2.5), (-50, -3, 1.9), (-58, -12, 2.6)], 2.0, 1.4, lapis=1., cabang=2, sebar=.8, **hel)
    s.gugus([(-10, 57, 1.2), (6, 44, 3.1), (23, 29, 3.4), (36, 12, 2.6), (43, -3, 2.0), (52, -12, 2.7)], 2.2, 1.4, lapis=1., cabang=2, sebar=.8, **hel)
    # poni tipis: beberapa helai melengkung lembut di dahi
    for a, b, c, el, w, k in ((-15, -27, -32, -4, 1.30, 2), (-14, -20, -23, -8, 1.10, 2), (-13, -12, -12, -7, 1.15, 2), (-12, -4, -1, -10, 1.20, 2), (-11, 4, 9, -8, 1.10, 2), (-10, 12, 18, -10, 1.20, 2), (-9, 20, 28, -5, 1.25, 2), (-9, 27, 36, -1, 1.2, 2)): s.gugus([(a, 56, .8), ((a+b)/2, 39, 2.0), (b, 20, 2.3), (c, 5, 1.6), (c+(c+4)*.10, el*.6-1, 1.3), (c+(c+4)*.34, el, 1.7)], w, 1.05, lapis=.55+.3*r.uniform(-1, 1), cabang=k, sebar=.95, beda=.22, **{**hel, 'alur': 3, 'a': 1.05})
    for G in ([(-13, 54, 1.6), (-22, 34, 2.9), (-25, 15, 2.2), (-24, 0, 1.7)], [(-8, 54, 2), (8, 34, 3.4), (12, 14, 2.5), (10, -1, 1.8)], [(-60, 40, 2.4), (-76, 14, 3.6), (-82, -8, 4.4), (-80, -22, 4.0)], [(62, 40, 2.4), (78, 12, 3.8), (85, -10, 4.6), (82, -26, 4.0)]): s.lepas(G, .20, lapis=1.)
    return s
def dasar_lila(h=.22):
    g = dasar(h, tebal=1.0); g2 = Kisi((-19, -13, -20), (19, 39, 17), h); S, x, y, z = g.ptg(); i = np.round((g.lo-g2.lo)/h).astype(int); n = np.array(g.d.shape); g2.d[i[0]:i[0]+n[0], i[1]:i[1]+n[1], i[2]:i[2]+n[2]] = g.d; k = Kisi((-19, -13, -20), (19, 39, 17), h); k.tambah(lonjong((0, 5, -9.2), (12.6, 14.5, 4.6), 2.4)); g2.d = smin(g2.d, k.d, 3.).astype(F); return g2
