"""Baju Naya: gamis berlipit, kardigan rajut panjang, dan pasmina berlapis dengan bros mutiara."""
from busana import *
import wajah as wj
MAWAR, MAWAR_T, MAWAR_G = '#D6ABA3', '#EBCDC5', '#B08079'; UNGU, UNGU_T, UNGU_G = '#A4899A', '#C6AFBD', '#7E6474'
O0 = np.array([0, 14.5, -1.0])
def halus(L, a, b=None): return Lembar(np.stack([gfl(L.V[..., k], (a, b or a), mode=('nearest', 'wrap' if L.tutup else 'nearest')) for k in range(3)], -1), L.tutup)
def gelombang_lipat(t, tajam=1.35): f = t-np.floor(t); return np.sin(np.pi*f**tajam)
def dasar_hijab(h=.3):
    k = wj.bentuk_kepala(h, telinga=False); g = Kisi((-22, -9, -22), (22, 41, 20), h); S, x, y, z = g.ptg(); P = np.stack(np.broadcast_arrays(x, y, z), -1).reshape(-1, 3); d = k.nilai(P).reshape(g.d.shape).astype(F); lo, hi = k.lo, k.lo+k.h*(np.array(k.n)-1); luar = np.maximum(np.maximum(lo-P, P-hi).max(1), 0).reshape(g.d.shape); g.d = np.where(luar > 0, 50, d-.55).astype(F)
    g.tambah(elips((0, 21.8, -2.3), (16.2, 15.2, 15.6)), 1.5); g.tambah(elips((0, 11.0, -3.2), (15.3, 9.8, 13.4)), 4.); g.tambah(elips((0, 2.6, -.8), (10.8, 7.2, 9.9)), 4.5); return g
def sorot(g, D, t0=3., t1=34.):
    """Titik terluar permukaan g sepanjang arah D dari O0"""
    lo, hi = np.full(len(D), t0), np.full(len(D), t1)
    for _ in range(30): m = (lo+hi)/2; d = g.nilai(O0+D*m[:, None]); lo = np.where(d < 0, m, lo); hi = np.where(d < 0, hi, m)
    return (lo+hi)/2
def bukaan(f, dx=12.5, atas=10.3, bawah=10.6, yc=14.4, p=2.3): s, c = np.sin(f), np.cos(f); return dx*np.sign(s)*np.abs(s)**(2/p), yc+np.where(c > 0, atas, bawah)*np.sign(c)*np.abs(c)**(2/p)
def pasmina(s, kaku):
    g = dasar_hijab(); n = 720; f = np.linspace(0, 2*np.pi, n, endpoint=False); xe, ye = bukaan(f); lo, hi = np.zeros(n), np.full(n, 19.)
    for _ in range(28): m = (lo+hi)/2; d = g.nilai(np.stack([xe, ye, m], 1)); lo = np.where(d < 0, m, lo); hi = np.where(d < 0, hi, m)
    E = np.stack([xe, ye, (lo+hi)/2], 1); De = satuan(E-O0); pol = satuan(np.array([0, -.46, -1.])); m = 420; w = np.arccos(np.clip(De@pol, -1, 1)); v = np.linspace(0, 1, m)**1.25; D = (np.sin((1-v[:, None])*w[None])[..., None]*De[None]+np.sin(v[:, None]*w[None])[..., None]*pol)/np.sin(w)[None, :, None]; T = sorot(g, D.reshape(-1, 3)).reshape(m, n); P = O0+D*T[..., None]; P = np.stack([gfl(P[..., k], (1.5, 1.5), mode=('nearest', 'wrap')) for k in range(3)], -1); L = Lembar(P, True); N = L.normal(); N = N if (N[30, 0]@D[30, 0]) > 0 else -N; jr = np.r_[np.zeros((1, n)), np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=2), 0)]
    # lipatan mengikuti bukaan wajah: rapat di rahang, renggang dan hampir rata di ubun-ubun
    sd = np.abs(np.degrees((f+np.pi) % (2*np.pi)-np.pi)); lam = np.interp(sd, [0, 50, 95, 130, 160, 180], [5.4, 4.6, 3.0, 2.0, 1.5, 1.4]); amp = np.interp(sd, [0, 45, 80, 110, 140, 180], [.10, .20, .44, .56, .52, .45]); t = jr/lam[None]+.35*np.sin(1.7*f+.8)[None]+.20*np.sin(.35*jr+2*f[None]); jauh = np.interp(jr, [0, .5, 1.6, 9, 17, 26], [0, .35, 1, .85, .32, .16]); lip = gelombang_lipat(t, 1.45)*amp[None]*jauh
    panjang = .22*np.sin(2.6*np.sin(f)[None]*3+.22*jr+1.)*ss(8, 18, jr)*np.interp(sd, [0, 40, 100, 180], [.5, .8, 1, 1])[None]; tepi = .16*np.exp(-((jr-.30)/.26)**2); kutub = ss(.04, .55, (1-v[:, None])*w[None]); naik = .50*ss(0, 1.4, jr)+(lip+panjang-.10)*kutub+.10+tepi-.22; K = Lembar(P+N*naik[..., None], True); K = halus(K, .8, .8); s.lembar('kerudung', K, 'voal', pudar(K, MAWAR, MAWAR_T, MAWAR_G, 7, 1.5), tebal=.16)
    e = K.V[5]; en = K.normal()[5]; en = en*np.sign((en*N[5]).sum(1))[:, None]; e2 = K.V[9]; s.J.append(pl.jahit_kurva(np.r_[e2, e2[:1]], np.r_[en, en[:1]], .52, .30, .045))
    # ciput: pita tipis di balik bukaan
    fc = np.radians(np.linspace(-112, 112, 460)); q = np.linspace(-1, 1, 26); lebar = 1.05*np.cos(np.clip(fc/2/np.radians(62)*np.pi/2, -np.pi/2, np.pi/2))**.7; kp = wj.Muka(wj.bentuk_kepala(.25, telinga=False)); C = []
    for a in q: x1, y1 = bukaan(fc, 12.5-.0, 10.3, 10.6); k = 1-(lebar*(1-(a+1)/2)+0*fc)/11.; X, Y = x1*k*(1+.02*(a+1)/2), 14.4+(y1-14.4)*k*(1+.02*(a+1)/2); C.append(np.stack([X, Y, kp(X, Y, .20+.16*(1-a**6))], 1))
    C = Lembar(np.stack(C)); s.lembar('ciput', C, 'ciput', tebal=.10); return g, K
def ponco(s, g, kaku):
    """Lapisan bawah pasmina: jatuh menutupi bahu dan dada lewat simulasi kain"""
    m, n = 46, 230; v = np.linspace(0, 1, m); th = np.linspace(0, 2*np.pi, n, endpoint=False); c = np.cos(th); r0 = np.array([8.6, 8.0]); lb = np.where(c > 0, 1+.30*c**2, 1+.12*c**2); rx, rz = r0[0]+9.6*v[:, None]**.9*np.ones(n), r0[1]+(7.6*lb)[None]*v[:, None]**.9; X, Z = np.sin(th)[None]*rx, c[None]*rz; Y = 3.6-(5.2+5.4*np.clip(c, 0, 1)**1.5+2.5*np.clip(-c, 0, 1))[None]*v[:, None]**1.3; lp = .45*v[:, None]*np.sin(9*th+1.2*np.sin(2*th))[None]; V = np.stack([X*(1+lp/14), Y, Z*(1+lp/11)-.6], -1); L = Lembar(V, True); jp = np.zeros((m, n)); jp[:3] = 1; ist = V.copy(); ist[..., 0] *= 1+.16*v[:, None]; ist[..., 2] *= 1+.16*v[:, None]
    W = kn.simulasi(V.reshape(-1, 3)+riak(V.reshape(-1, 3), .14, 4), L.sisi(), jp.ravel(), kaku, mekar=0, tekanan=.0, bingkai=60, berat=.75, lentur=.45, tegang=14, istirahat=ist.reshape(-1, 3), catat=True).reshape(m, n, 3); K = halus(Lembar(W, True), .8, 1.0).rapat(4); s.lembar('ponco', K, 'voal', pudar(K, MAWAR, MAWAR_T, MAWAR_G, 10, 1.4), tebal=.18); N = K.normal(); e = K.m-6; s.J.append(pl.jahit_kurva(np.r_[K.V[e], K.V[e][:1]], np.r_[N[e], N[e][:1]], .52, .30, .045)); return K
def selendang(s, kaku_luar):
    """Lapisan atas: kain menyilang di bawah dagu, berlipat bentuk U dari rahang kiri ke bros di bahu kanan, lalu ekornya jatuh di depan"""
    m, n = 230, 420; v = np.linspace(0, 1, m)[:, None]; a = np.pi*(np.linspace(0, 1, n)[None]-.5); lp = lambda p, q, k: np.asarray(p, float)+(np.asarray(q, float)-np.asarray(p, float))*k[..., None]; kv = np.broadcast_to(v, (m, n)); A = lp((-12.6, 9.4, -4.0), (-15.2, -2.6, -3.0), kv); B = lp((11.4, 6.2, 1.2), (12.6, 2.3, 2.2), kv); M = lp((.4, 3.2, 9.7), (-.8, -9.2, 10.2), kv); M[..., 2] += 1.9*np.sin(np.pi*kv)**.8; sn = (np.sin(a)+1)/2; cs = np.cos(a); end = A*(1-sn[..., None])+B*sn[..., None]; ky, kz = cs**1.25, cs**.72; P = end.copy(); P[..., 0] = end[..., 0]+(M[..., 0]-end[..., 0]*1.0)*cs**6*.25; P[..., 1] = end[..., 1]+(M[..., 1]-(A[..., 1]+B[..., 1])/2)*ky; P[..., 2] = end[..., 2]+(M[..., 2]-(A[..., 2]+B[..., 2])/2)*kz
    L = Lembar(P); N = L.normal(); N = N if N[m//2, n//2, 2] > 0 else -N; u = np.linspace(0, 1, n)[None]; t = 5.2*v+.22*np.sin(3.1*u+.6)+.10*np.sin(9*v+4*u); am = (.30+.75*np.sin(np.pi*np.clip(v*1.02, 0, 1))**.6)*np.interp(u, [0, .12, .5, .85, 1], [.45, .75, 1., .72, .34]); lip = gelombang_lipat(t, 1.55)*am; P = P+N*lip[..., None]; P[..., 1] -= .35*lip
    # tidak menembus lapisan di bawahnya
    for _ in range(3): d = kaku_luar.nilai(P.reshape(-1, 3)).reshape(m, n); d = np.where(d > 40, 9, d); P[..., 2] += np.clip(.25-d, 0, 1.2)*np.clip(N[..., 2], .3, 1); P[..., 1] += np.clip(.25-d, 0, 1.2)*np.clip(N[..., 1], 0, 1)*.6
    K = halus(Lembar(P), 1.2, 2.0); s.lembar('selendang', K, 'voal', pudar(K, MAWAR, MAWAR_T, MAWAR_G, 8, 1.4), tebal=.18); Nk = K.normal(); Nk = Nk if Nk[m//2, n//2, 2] > 0 else -Nk
    for e in (m-6, 5): s.J.append(pl.jahit_kurva(K.V[e], Nk[e], .52, .30, .045))
    # ekor di depan bahu kanan penonton
    m, n = 220, 170; v = np.linspace(0, 1, m); C = spl([(11.6, 4.6, 3.4), (11.2, 1.4, 7.4), (9.8, -3.2, 10.5), (8.9, -8.6, 11.3), (8.8, -14.6, 11.0)], v); Tt = satuan(np.gradient(C, axis=0)); luar = satuan(np.stack([np.interp(v, [0, .3, 1], [.8, .62, .50]), np.interp(v, [0, .3, 1], [.35, .2, .05]), np.full(m, 1.)], 1)); S = satuan(np.cross(luar, Tt)); Nn = np.cross(Tt, S); u = np.linspace(-1, 1, n); wd = np.interp(v, [0, .12, .5, 1], [1.2, 2.2, 3.5, 4.3]); lj = np.interp(v, [0, .2, 1], [.30, .58, .70]); fz = np.sin(3.1*np.pi*u[None]+.5+.6*np.sin(2.2*v)[:, None])*lj[:, None]+.18*np.sin(6.5*u[None]+3*v[:, None]); P = C[:, None]+(wd[:, None]*u[None])[..., None]*S[:, None]+(fz-.55*u[None]**2)[..., None]*Nn[:, None]; P[..., 1] -= (.9*v[:, None]**3*(u[None]*.9+.4*np.sin(4*u[None])))
    for _ in range(3): d = kaku_luar.nilai(P.reshape(-1, 3)).reshape(m, n); d = np.where(d > 40, 9, d); P += (np.clip(.55-d, 0, 1.2)*.8)[..., None]*Nn[:, None]
    E = halus(Lembar(P), 1.2, 1.2); s.lembar('ekor', E, 'voal', pudar(E, MAWAR, MAWAR_T, MAWAR_G, 7, 1.4), tebal=.18); Ne = E.normal(); Ne = Ne if Ne[m//2, n//2, 2] > 0 else -Ne; s.J.append(pl.jahit_kurva(E.V[m-7], Ne[m-7], .52, .30, .045))
    P0 = np.array([10.6, 3.9, 0.]); zz = np.linspace(14, 0, 500); Pt = np.r_[K.V.reshape(-1, 3), E.V.reshape(-1, 3)]; dk = np.hypot(Pt[:, 0]-P0[0], Pt[:, 1]-P0[1]) < 1.3; P0[2] = np.quantile(Pt[dk, 2], .97); s.titik('_bros', P0, satuan(np.array([.62, .12, .78])))
def jalankan():
    s = Lemari('naya'); kaku = tubuh(kaki=3.2, pinggul=9.6)
    # ---------- gamis ----------
    y = np.linspace(1.6, -13.4, 52); hs = [-1.6, -.4, 1.2, 3, 6, 10, 13.4]; B = badan_tabung(kaku, y, hs, [4.6, 5.8, 8.6, 9.7, 10.1, 9.9, 9.6], [4.3, 5.1, 6.1, 6.6, 7.0, 6.9, 6.8], regang=1.05, tekanan=.4, lentur=.5).rapat(3); s.lembar('atasan', B, 'krep', pudar(B, UNGU, UNGU_T, UNGU_G, 8, 1.5))
    m, n = 84, 210; y = np.linspace(-10.6, -28.6, m); t = np.linspace(0, 1, m); th = np.linspace(0, 2*np.pi, n, endpoint=False); rx, rz = 9.9+1.9*t**.8, 7.2+2.7*t**.8; lp = .60*t[:, None]**.6*np.sin(12*th+.7*np.sin(3*th))[None]; X, Z = ellip(th[None], 1., 1., 2.15); yy = np.tile(y[:, None], (1, n))+(.9*t[:, None]**2*np.clip(np.cos(th), 0, 1)[None]); V = np.stack([X*(rx[:, None]+lp), yy, Z*(rz[:, None]+lp)], -1); L = Lembar(V, True); jp = np.zeros((m, n)); jp[:3] = 1; ist = V.copy(); ist[..., 0] *= 1+.14*t[:, None]; ist[..., 2] *= 1+.14*t[:, None]; W = kn.simulasi(V.reshape(-1, 3), L.sisi(), jp.ravel(), kaku, mekar=0, tekanan=.22, bingkai=50, berat=.9, lentur=.9, tegang=18, istirahat=ist.reshape(-1, 3), catat=True).reshape(m, n, 3); R = halus(Lembar(W, True), 1.2, 1.2).rapat(4); s.lembar('rok', R, 'krep', pudar(R, UNGU, UNGU_T, UNGU_G, 10, 1.5), tebal=.26); Nr = R.normal(); e = int(.958*R.m); s.J.append(pl.jahit_kurva(np.r_[R.V[e], R.V[e][:1]], np.r_[Nr[e], Nr[e][:1]], .56, .34, .055))
    # renda halus dua susun di dekat ujung gamis
    for v0 in (.80, .845): i = int(v0*R.m); P = R.V[i]; Nl = Nr[i]; V, Q = pl.pita(P+Nl*.03, Nl, np.tile([0, 1., 0], (len(P), 1)), pl.bulat(.10, .16, .08, 4), True); s.tambah(f'pita{v0}', V, Q, 'krep', warna=np.tile(st.lin(UNGU_T), (len(V), 1)))
    # ---------- kardigan ----------
    m, n = 100, 176; y = np.linspace(1.6, -20.6, m); a0 = np.radians(np.interp(-y, [-2, 2, 9, 21], [40, 31, 23, 19])); q = np.linspace(0, 1, n); th = a0[:, None]+(2*np.pi-2*a0[:, None])*q[None]; hs = [-1.6, -.5, 1., 2.8, 5.4, 9.4, 14, 20.6]; rx = gf1(np.interp(-y, hs, [5.6, 7.2, 9.8, 11.2, 11.7, 11.9, 12.4, 13.0]), 2.5, mode='nearest'); rz = gf1(np.interp(-y, hs, [5.3, 6.1, 7.2, 7.9, 8.4, 8.7, 9.3, 10.2]), 2.5, mode='nearest'); X, Z = ellip(th, rx[:, None], rz[:, None], 2.3); V = np.stack([X, np.tile(y[:, None], (1, n)), Z-.3], -1); L = Lembar(V); jp = np.zeros((m, n)); jp[:3] = 1; jp[:14] = np.maximum(jp[:14], np.linspace(.9, .2, 14)[:, None]); jp[:, :3] = np.maximum(jp[:, :3], .8); jp[:, -3:] = np.maximum(jp[:, -3:], .8); jp[-2:] = np.maximum(jp[-2:], .5); ist = V.copy(); ist[..., 1] = 1.6+(V[..., 1]-1.6)*1.06; ist[..., 0] *= 1.03; ist[..., 2] *= 1.03
    W = kn.simulasi(V.reshape(-1, 3), L.sisi(), jp.ravel(), kaku, mekar=.03, tekanan=.45, bingkai=44, berat=.6, lentur=1.6, tegang=16, istirahat=ist.reshape(-1, 3), catat=True).reshape(m, n, 3); J = halus(Lembar(W), 1.6, 1.6).rapat(5); Jk = pl.rajut(J, 84, .62, .19); s.lembar('kardigan', Jk, 'wol'); Nj = J.normal(); mm, nn = J.m, J.n
    # pita rib menerus: ujung bawah, naik ke leher, turun lagi
    def rib_pita(P, Nl, nama, lebar=.42, tinggi=1.05, jarak=.46):
        T = satuan(np.gradient(P, axis=0)); Sd = satuan(np.cross(T, Nl)); prof = pl.bulat(tinggi, lebar, min(lebar, .4), 9); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; V, Q = pl.pita(P, Sd, Nl, prof); k = len(prof); gg = .10*(np.abs(np.cos(np.pi*d/jarak))**.7-.6); W_ = V[:len(P)*k].reshape(len(P), k, 3)+(gg[:, None]*(prof[None, :, 1] > 0))[..., None]*Nl[:, None]; V = np.r_[W_.reshape(-1, 3), V[len(P)*k:]]; s.tambah(nama, V, Q, 'wol')
    for z, j in ((1, 4), (-1, nn-5)): P, Nl = J.V[:, j], Nj[:, j]; u = np.linspace(0, 1, 700); P, Nl = spl(P[::8], u), satuan(spl(Nl[::8], u)); rib_pita(P+Nl*.12, Nl, f'lajur{z}')
    P, Nl = J.V[-7], Nj[-7]; u = np.linspace(0, 1, 1400); P, Nl = spl(P[::8], u), satuan(spl(Nl[::8], u)); rib_pita(P+Nl*.05-[0, .2, 0], Nl, 'ujung', .46, 1.0)
    for v0 in (.40, .56, .72, .88): i, j = v0*(mm-1), nn-5; P, M = J.ambil(J.V, [i], [j])[0], J.ambil(Nj, [i], [j])[0]; V, Q = pl.pasang(pl.bubut([(0, .10), (.30, .10), (.42, .20), (.52, .24), (.62, .18), (.66, .04), (.64, -.10)], 30), P+M*.50, M, skala=1.05); s.tambah(f'kancing{v0}', V, Q, 'kayu')
    # saku tempel berbibir rib
    ix = lambda i, j: (i*(mm-1), j*(nn-1))
    for z in (0, 1):
        f = (lambda v: v) if z == 0 else (lambda v: 1-v); s4 = [ix(.66, f(.075)), ix(.66, f(.205)), ix(.90, f(.200)), ix(.90, f(.075))]; s4 = s4 if z == 0 else [s4[1], s4[0], s4[3], s4[2]]; T, _ = pl.tempel(J.geser(np.full((mm, nn), .12)), s4, .30, k=(150, 150), N=Nj); s.lembar(f'saku{z}', pl.rajut(T, 11, .60, .15), 'wol'); Nt = T.normal(); u = np.linspace(.02, .98, 160); P = T.ambil(T.V, np.full(160, 4.), u*(T.n-1)); Nl = satuan(T.ambil(Nt, np.full(160, 6.), u*(T.n-1))); rib_pita(P+Nl*.10, Nl, f'bibir_saku{z}', .34, .62, .42)
    for z in (1, -1): S, C = lengan(kaku, z, ([0, .14, .5, .82, .93, 1], [3.6, 4.4, 4.8, 4.6, 3.7, 3.0]), C=[(5.8, -3.9, -.3), (9.1, -4.8, -.5), (12.3, -8.4, -.6), (13.9, -12.0, .2), (14.7, -14.9, 1.7)], regang=1.22, tekanan=.28, lentur=.8, biji=11); s.lembar(f'lengan{z}', pl.rajut(S.rapat(5), 38, .62, .19), 'wol'); manset(S.rapat(4), C, 'wol', s, f'manset{z}', .55, 1.6, rib=46, amp=.12)
    # ---------- pasmina ----------
    g, K = pasmina(s, kaku); t = Kisi((-21, -24, -14), (21, 9, 15), .4); t.tambah(lonjong((0, -8.5, 0), (12.2, 12.5, 8.6), 2.5)); t.tambah(ruas((0, -2, -.4), 6.2, (0, 5, -.4), 7.2), 3.); t.tambah(cermin(ruas(BAHU, 3.9, SIKU, 4.5)), 1.5); t.tambah(cermin(ruas(SIKU, 4.5, PERGELANGAN, 3.0)), 1.); V, T = t.jaring(12000, .8)[:2]; Kp = ponco(s, g, (V, T)); 
    # penahan untuk lapisan atas: badan + ponco sebagai medan jarak kasar
    from scipy.spatial import cKDTree
    class Penahan:
        def __init__(z, K): z.P = K.V.reshape(-1, 3)[::3]; N = K.normal(); N = N if (N[..., 1].mean() > 0) else -N; z.N = N.reshape(-1, 3)[::3]; z.k = cKDTree(z.P)
        def nilai(z, Q): d, i = z.k.query(Q, k=4); w = 1/(d+.05); w /= w.sum(1, keepdims=True); jr = ((Q[:, None]-z.P[i])*z.N[i]).sum(2); return np.where(d[:, 0] < 3., (jr*w).sum(1), 50.)
    selendang(s, Penahan(Kp)); s.simpan()
if __name__ == '__main__': jalankan()
