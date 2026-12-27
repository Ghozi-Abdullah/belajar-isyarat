"""Untaian: helai rambut dan pita sebagai jaring sapuan yang mulus, dengan ujung runcing dan garis pertemuan yang tegas."""
from pahat import *
from scipy.interpolate import CubicSpline
KC = np.array([0, 21., -1.]); KR = np.array([15.0, 14.0, 14.0])          # pusat dan jari-jari kulit kepala
def arah(az, el): a, e = math.radians(az), math.radians(el); return np.array([math.cos(e)*math.sin(a), math.sin(e), math.cos(e)*math.cos(a)])
def pt(az, el, k=1.): return KC+k*KR*arah(az, el)
def busur(d0, d1, u):
    """Interpolasi bola antara dua arah"""
    d0, d1 = lnorm(d0), lnorm(d1); w = math.acos(max(-1, min(1, float(d0@d1)))); return d0 if w < 1e-4 else (math.sin((1-u)*w)*d0+math.sin(u*w)*d1)/math.sin(w)
def kurva(P, m, bezier=False):
    P = np.array(P, float); n = len(P)-1; u = np.linspace(0, 1, 200)
    if bezier: C = sum(math.comb(n, i)*((1-u)**(n-i)*u**i)[:, None]*P[i] for i in range(n+1))
    else: s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1)**.7)]; C = CubicSpline(s/s[-1], P, bc_type='natural')(u)
    s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]; s /= s[-1]; q = np.linspace(0, 1, m+1); return np.stack([np.interp(q, s, C[:, i]) for i in range(3)], 1)
def untai(P, w, t, luar=KC, m=18, k=9, puncak=.35, pangkal=.45, datar=.5, pilin=0., belah=0., runcing=1.0, bezier=False, sudut=0.):
    """Satu helai. luar: titik pusat atau vektor arah-luar per titik; pilin: puntiran (derajat); belah: alur di tengah. Hasil: V, T, N, S"""
    C = kurva(P, m, bezier); u = np.linspace(0, 1, m+1); T = np.gradient(C, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True)+1e-9
    L = C-np.asarray(luar, float) if np.ndim(luar) == 1 else np.stack([np.interp(u, np.linspace(0, 1, len(luar)), np.asarray(luar, float)[:, i]) for i in range(3)], 1)
    N = L-(L*T).sum(1, keepdims=True)*T; N /= np.linalg.norm(N, axis=1, keepdims=True)+1e-9; B = np.cross(T, N); a = np.radians(sudut+pilin*u)[:, None]; N, B = N*np.cos(a)+B*np.sin(a), B*np.cos(a)-N*np.sin(a)
    naik = np.clip(u/puncak, 0, 1); turun = np.clip((u-puncak)/(1-puncak), 0, 1); bentuk = np.where(u < puncak, pangkal+(1-pangkal)*np.sin(naik*np.pi/2)**.9, np.maximum(1-turun**(1.55*runcing), 0)**.88)
    W = np.maximum(w*bentuk, .015); H = np.maximum(t*(bentuk*.8+.2*(1-u)*(u < .98)), .012); th = np.r_[np.linspace(0, np.pi, k), np.pi*1.33, np.pi*1.67]; k = len(th); c, s = np.cos(th), np.sin(th)
    y = np.where(s > 0, np.abs(s)**.92*(1-belah*np.exp(-(c/.22)**2)), -datar*np.abs(s)**.9)
    V = C[:, None]+W[:, None, None]*c[None, :, None]*B[:, None]+H[:, None, None]*y[None, :, None]*N[:, None]; du = np.gradient(V, axis=0); dt = (np.roll(V, -1, 1)-np.roll(V, 1, 1)); n = np.cross(dt, du); n /= np.linalg.norm(n, axis=2, keepdims=True)+1e-9
    if ((n[m//2]*(V[m//2]-C[m//2])).sum()) < 0: n = -n; balik = True
    else: balik = False
    n[-1] = lnorm(T[-1]+.4*N[-1]); S = np.stack([np.tile(np.where(th <= np.pi, th/np.pi, 2-th/np.pi), (m+1, 1)), np.tile(np.minimum(W/5, 1)[:, None], (1, k))], -1); i, j = np.meshgrid(np.arange(m), np.arange(k), indexing='ij'); j2 = (j+1) % k; q = np.stack([i*k+j, i*k+j2, (i+1)*k+j2, (i+1)*k+j], -1).reshape(-1, 4); F3 = np.concatenate([q[:, [0, 1, 2]], q[:, [0, 2, 3]]])
    V = V.reshape(-1, 3); n = n.reshape(-1, 3); f = np.cross(V[F3[:, 1]]-V[F3[:, 0]], V[F3[:, 2]]-V[F3[:, 0]]); 
    if (f*n[F3].mean(1)).sum() < 0: F3 = F3[:, ::-1]
    return V, F3, n, S.reshape(-1, 2)
def gabung(daftar):
    V, T, N, S = [], [], [], []; o = 0
    for v, t, n, s in daftar: V.append(v); T.append(t+o); N.append(n); S.append(s); o += len(v)
    return np.concatenate(V), np.concatenate(T), np.concatenate(N), np.concatenate(S)
def dari_kisi(g, sasaran, halus=.6): V, T, N = g.jaring(sasaran, halus); return V, T, N, np.full((len(V), 2), [.5, 1.])
def cermin_jaring(M): V, T, N, S = M; k = np.array([-1, 1, 1.]); return V*k, T[:, ::-1], N*k, S

class Sinar:
    """Adegan untuk menembak sinar (embree)"""
    def __init__(s, V, T):
        from embreex import rtcore_scene as rs; from embreex.mesh_construction import TriangleMesh
        s.a = rs.EmbreeScene(); s.m = TriangleMesh(s.a, V[T].astype(np.float32)); s.V, s.T = V, T
    def jarak(s, O, D): return np.asarray(s.a.run(np.asarray(O, np.float32), np.asarray(D, np.float32), query='DISTANCE'))
def teduh(adegan, V, N, n=96, R=15., biji=3):
    """Bayangan lipatan (AO): sinar berbobot kosinus, pengaruhnya meluruh menurut jarak"""
    r = np.random.default_rng(biji); a = np.where(np.abs(N[:, 1:2]) < .9, [[0, 1., 0]], [[1., 0, 0]]); T = np.cross(a, N); T /= np.linalg.norm(T, axis=1, keepdims=True)+1e-9; B = np.cross(N, T); jml = np.zeros(len(V)); lolos = np.zeros(len(V), int); fase = r.uniform(0, 2*np.pi, len(V))
    for i in range(n): q = math.sqrt((i+.5)/n); f = fase+i*2.39996; D = (q*np.cos(f))[:, None]*T+(q*np.sin(f))[:, None]*B+math.sqrt(1-q*q)*N; d = adegan.jarak(V+N*.06, D); jml += np.clip(1-d/R, 0, 1)**1.3; lolos += d > 200
    return np.clip(1-jml/n, 0, 1), lolos
