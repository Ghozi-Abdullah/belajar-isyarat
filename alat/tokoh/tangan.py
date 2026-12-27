"""Tangan kanan sebagai satu jaring menyatu dengan bobot tulang. Kerangkanya sama persis dengan js/mesin/tangan.js.
Lokal: +x sisi jempol, +y arah jari, +z arah telapak. Pose diam: jari lurus agak terbuka, jempol ke samping."""
from pahat import *
JARI = [([2.95, 8.95, 0], [4.5, 2.75, 2.2], [1.16, 1.08, 1.00, .88]), ([.95, 9.35, 0], [5.0, 3.05, 2.25], [1.18, 1.10, 1.02, .90]), ([-1.05, 8.95, 0], [4.6, 2.85, 2.2], [1.13, 1.06, .98, .86]), ([-2.9, 8.05, 0], [3.6, 2.15, 1.9], [1.02, .94, .87, .77])]
JEMPOL = ([2.15, 1.9, .55], [3.75, 3.0, 2.35], [1.8, 1.42, 1.25, 1.04])
TELAPAK = [([1.35, 1.1, 0], 1.5, [2.95, 8.95, 0], 1.16), ([.5, 1.0, 0], 1.55, [.95, 9.35, 0], 1.18), ([-.4, 1.0, 0], 1.5, [-1.05, 8.95, 0], 1.13), ([-1.2, 1.1, 0], 1.4, [-2.9, 8.05, 0], 1.02), ([-1.7, 2.2, .6], 1.35, [-2.55, 5.6, .45], 1.1), ([0, .2, 0], 1.95, [0, 1.6, .1], 1.95)]
SEBAR = [13, 3, -8, -20]; AZ, EL = 52, 14           # pose diam (derajat); jempol lurus ke samping atas
def rangka():
    out = []; c = lambda d: math.cos(math.radians(d)); n = lambda d: math.sin(math.radians(d))
    f = np.array([n(AZ)*c(EL), c(AZ)*c(EL), n(EL)]); p = [np.array(JEMPOL[0], float)]
    for l in JEMPOL[1]: p.append(p[-1]+f*l)
    out.append((p, f, JEMPOL[2]))
    for (a, L, r), s in zip(JARI, SEBAR):
        f = np.array([n(s), c(s), 0.]); p = [np.array(a, float)]
        for l in L: p.append(p[-1]+f*l)
        out.append((p, f, r))
    return out
def bangun(h=.17):
    g = Kisi((-9.5, -4.6, -3.4), (10.5, 21.5, 4.2), h); Q = rangka()
    for a, ra, b, rb in TELAPAK: g.tambah(ruas(a, ra, b, rb), 1.7)
    g.tambah(ruas((0, -4.4, 0), 2.05, (0, .6, 0), 2.0), 1.6)                                             # pergelangan masuk ke manset
    g.tambah(elips((-2.1, 3.6, .75), (1.5, 3.0, 1.0)), 1.2)                                               # bantalan kelingking
    p, f, r = Q[0]; g.tambah(ruas(p[0], r[0], p[1], r[1]), 2.0); g.tambah(ruas((2.4, 3.2, .4), 1.25, (3.2, 6.4, .1), 1.0), 1.8)      # pangkal jempol dan selaputnya
    g.tambah(ruas(p[1], r[1], p[2], r[2]), .35); g.tambah(ruas(p[2], r[2], p[3], r[3]*.98), .3)
    for p, f, r in Q[1:]:
        k = g.kosong()
        for i in range(3): k.tambah(ruas(p[i], r[i], p[i+1], r[i+1]), .25)
        S, x, y, z = g.ptg(); dekat = np.clip(1-((x-p[0][0])*f[0]+(y-p[0][1])*f[1]+(z-p[0][2])*f[2]-.2)/2.2, 0, 1); K = .12+1.15*dekat; hh = np.maximum(K-np.abs(g.d-k.d), 0)/K; g.d = (np.minimum(g.d, k.d)-hh*hh*K*.25).astype(F)     # menyatu di pangkal, terpisah di ujung
    return g, Q
def tulang(V, Q, T=None):
    """0 = telapak. Tiap jari i (0..4): 6 tulang: sendi setengah dan ruas berselang (1+6i .. 6+6i)"""
    n = len(V); W = np.zeros((n, 33)); jari = np.zeros(n, int); sepanjang = np.zeros(n); D = []
    for p, f, r in Q:
        t = (V-p[0])@f; pj = np.linalg.norm(p[3]-p[0]); t2 = np.clip(t, 0, pj); D.append(np.linalg.norm(V-(p[0]+t2[:, None]*f), axis=1)-np.interp(t2, np.cumsum([0]+[np.linalg.norm(p[i+1]-p[i]) for i in range(3)]), r))
    D = np.array(D); telapak = np.min([ruas(a, ra, b, rb)(V[:, 0], V[:, 1], V[:, 2]) for a, ra, b, rb in TELAPAK]+[ruas((0, -4.4, 0), 2.05, (0, .6, 0), 2.0)(V[:, 0], V[:, 1], V[:, 2])], axis=0)
    halus = lambda x: np.clip(x, 0, 1)**2*(3-2*np.clip(x, 0, 1))
    for i, (p, f, r) in enumerate(Q):
        s = (V-p[0])@f; S = np.cumsum([0]+[np.linalg.norm(p[k+1]-p[k]) for k in range(3)])
        lain = np.min(np.delete(D, i, 0), axis=0); milik = halus(.5+(lain-D[i])/(.9 if i else 1.1))        # jari tetangga berbagi kulit di sela jari
        if i == 0: ikut = halus((s+1.5)/3.6)*halus(.5+(np.minimum(telapak, D[1:].min(0))-D[0])/1.7+.15)      # jempol membawa bantalan pangkalnya
        else: ikut = halus((s+.95*r[0])/(1.9*r[0]))
        m = milik*ikut; b = [m]
        for k in (1, 2): b.append(m*halus((s-S[k]+.95*r[k])/(1.9*r[k])))
        # pecah tiap transisi menjadi tulang sendi setengah: bobot 0 -> .5 -> 1
        def dua(x, dasar): u = np.divide(x, dasar, out=np.zeros(n), where=dasar > 1e-9); a = np.where(u < .5, 2*u, 2-2*u); return dasar*a, dasar*np.where(u < .5, 0, 2*u-1)
        s0, p0 = dua(b[0], np.maximum(milik, 1e-9)*1.); s1, p1 = dua(b[1], p0); s2, p2 = dua(b[2], p1)
        W[:, 1+6*i] = s0; W[:, 2+6*i] = p0-s1-p1; W[:, 3+6*i] = s1; W[:, 4+6*i] = p1-s2-p2; W[:, 5+6*i] = s2; W[:, 6+6*i] = p2
        pilih = D[i] <= D.min(0)+1e-9; jari[pilih] = i; sepanjang[pilih] = s[pilih]-S[3]                     # jarak dari pusat ujung jari
    x = halus((1.3-V[:, 1])/3.4)*np.maximum(0, 1-W.sum(1)); W[:, 31] = np.where(x < .5, 2*x, 2-2*x); W[:, 32] = np.where(x < .5, 0, 2*x-1)
    W = np.maximum(W, 0); W[:, 0] = np.maximum(0, 1-W[:, 1:].sum(1))
    if T is not None:       # haluskan bobot di sekitar pangkal jempol dan selaputnya
        from scipy.sparse import coo_matrix, diags
        e = np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); A = coo_matrix((np.ones(len(e)*2), (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), shape=(n, n)).tocsr(); A.data[:] = 1; A = diags(1/np.maximum(np.asarray(A.sum(1)).ravel(), 1))@A
        c = np.array([3.3, 5.0, .4]); m = halus(1.5-np.linalg.norm((V-c)*[1, .8, .8], axis=1)/3.4)[:, None]
        for _ in range(14): W = W*(1-.8*m)+.8*m*(A@W)
    I = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, I, 1); w /= w.sum(1, keepdims=True); return I, w, jari, sepanjang
def kuku(V, N, Q):
    """Kuku di punggung ruas ujung: 0..1, tepinya di .5"""
    K = np.zeros(len(V))
    for i, (p, f, r) in enumerate(Q):
        naik = np.array([0, 0, -1.]) if i else .72*np.array([.616, -.788, 0])+.69*np.array([0, 0, -1.]); naik = lnorm(naik-(naik@f)*f); sisi = np.cross(f, naik); d = V-p[3]; a, l = d@f, d@sisi; R = r[3]
        q = np.sqrt(np.abs((a-.02*R)/(.98*R))**2.6+np.abs(l/(.70*R))**2.6)**(1/1.3); K = np.maximum(K, np.where((N@naik > .12) & (d@naik > 0), np.clip(1-.5*q, 0, 1), 0))
    return K
