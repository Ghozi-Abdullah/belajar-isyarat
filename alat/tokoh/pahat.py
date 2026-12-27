"""Alat pahat: bentuk halus dari medan jarak (SDF) di atas kisi, lalu dijadikan jaring segitiga.
Koordinat (cm): x ke kanan penonton, y ke atas, z ke penonton. Titik nol di pangkal leher."""
import numpy as np, math
from skimage import measure
from scipy import ndimage as ndi
import fast_simplification as fs
F = np.float32
def lnorm(v): v = np.asarray(v, float); return v/np.linalg.norm(v)

# ---------- bentuk dasar: menerima x, y, z (boleh bersiaran) ----------
def elips(c, r, putar=None):
    R = None if putar is None else np.array(putar, float)
    def f(x, y, z):
        a, b, d = x-c[0], y-c[1], z-c[2]
        if R is not None: a, b, d = R[0, 0]*a+R[0, 1]*b+R[0, 2]*d, R[1, 0]*a+R[1, 1]*b+R[1, 2]*d, R[2, 0]*a+R[2, 1]*b+R[2, 2]*d
        k0 = np.sqrt((a/r[0])**2+(b/r[1])**2+(d/r[2])**2); k1 = np.sqrt((a/r[0]**2)**2+(b/r[1]**2)**2+(d/r[2]**2)**2)+1e-9
        return k0*(k0-1)/k1
    return f
def lonjong(c, r, n=2.4, m=2.):
    """Superelips: n > 2 membuat penampang xy lebih mengotak"""
    def f(x, y, z):
        a, b, d = x-c[0], y-c[1], z-c[2]; g = ((np.abs(a/r[0])**n+np.abs(b/r[1])**n)**(m/n)+np.abs(d/r[2])**m)**(1/m)+1e-9
        return np.sqrt(a*a+b*b+d*d)*(1-1/g)
    return f
def ruas(a, ra, b, rb):
    a, b = np.array(a, float), np.array(b, float); ab = b-a; l2 = max(ab@ab, 1e-6)
    def f(x, y, z):
        px, py, pz = x-a[0], y-a[1], z-a[2]; t = np.clip((px*ab[0]+py*ab[1]+pz*ab[2])/l2, 0, 1); return np.sqrt((px-ab[0]*t)**2+(py-ab[1]*t)**2+(pz-ab[2]*t)**2)-(ra+(rb-ra)*t)
    return f
def smin(a, b, k): 
    if k <= 0: return np.minimum(a, b)
    h = np.maximum(k-np.abs(a-b), 0)/k; return np.minimum(a, b)-h*h*k*.25
def smax(a, b, k): return -smin(-a, -b, k)
def cermin(f): return lambda x, y, z: f(np.abs(x), y, z)
def rotasi(sumbu, der):
    u = lnorm(sumbu); a = math.radians(der); K = np.array([[0, -u[2], u[1]], [u[2], 0, -u[0]], [-u[1], u[0], 0]]); return np.eye(3)+math.sin(a)*K+(1-math.cos(a))*K@K

class Helai:
    """Helai rambut: pita melengkung (Bezier) yang menebal di tengah dan meruncing di ujung"""
    def __init__(s, P, w, t, luar, m=16, puncak=.34, pangkal=.55, ujung=.05, alur=.10, pilin=0.):
        P = [np.array(p, float) for p in P]; u = np.linspace(0, 1, m+1); n = len(P)-1
        s.C = sum(math.comb(n, i)*((1-u)**(n-i)*u**i)[:, None]*P[i] for i in range(n+1)); T = np.gradient(s.C, axis=0); s.T = T/np.linalg.norm(T, axis=1, keepdims=True)
        L = s.C-np.array(luar, float); L = L/np.linalg.norm(L, axis=1, keepdims=True); N = L-(L*s.T).sum(1, keepdims=True)*s.T; N /= np.linalg.norm(N, axis=1, keepdims=True)+1e-9
        if pilin: B = np.cross(s.T, N); a = np.radians(pilin)*u[:, None]; N = N*np.cos(a)+B*np.sin(a)
        s.N = N; s.B = np.cross(s.T, N); bentuk = np.where(u < puncak, pangkal+(1-pangkal)*np.sin(u/puncak*np.pi/2), np.maximum(np.cos((u-puncak)/(1-puncak)*np.pi/2), 0)**.82)
        s.w = np.maximum(w*bentuk, ujung); s.t = np.maximum(t*(bentuk*.75+.25*(1-u)), ujung); s.alur = alur; r = max(w, t)+.8; s.lo = s.C.min(0)-r; s.hi = s.C.max(0)+r
    def __call__(s, x, y, z):
        x, y, z = np.broadcast_arrays(x, y, z); P = np.stack([x, y, z], -1).reshape(-1, 3).astype(F); best = np.full(len(P), 1e9, F)
        for i in range(len(s.C)-1):
            a, b = s.C[i], s.C[i+1]; ab = b-a; q = P-a; k = np.clip(q@ab/(ab@ab), 0, 1)[:, None]; q = q-k*ab
            Tt, Nt, Bt = (A[i]*(1-k)+A[i+1]*k for A in (s.T, s.N, s.B)); w = s.w[i]*(1-k[:, 0])+s.w[i+1]*k[:, 0]; t = s.t[i]*(1-k[:, 0])+s.t[i+1]*k[:, 0]
            u = (q*Bt).sum(1)/w; r = np.minimum(w, t); t2 = t*(1-s.alur*(1-np.cos(2*np.pi*1.5*np.clip(u, -1, 1)))); e = np.sqrt(u*u+((q*Nt).sum(1)/t2)**2+((q*Tt).sum(1)/r)**2); best = np.minimum(best, (e-1)*r)
        return best.reshape(x.shape)

class Kisi:
    def __init__(s, lo, hi, h): s.lo = np.array(lo, float); s.h = h; s.n = np.ceil((np.array(hi)-s.lo)/h).astype(int)+1; s.d = np.full(s.n, 50, F)
    def ptg(s, lo=None, hi=None):
        a = np.zeros(3, int) if lo is None else np.clip(np.floor((np.array(lo)-s.lo)/s.h).astype(int), 0, s.n-1); b = s.n if hi is None else np.clip(np.ceil((np.array(hi)-s.lo)/s.h).astype(int)+1, a+1, s.n)
        S = tuple(slice(i, j) for i, j in zip(a, b)); ax = [(s.lo[i]+s.h*np.arange(a[i], b[i])).astype(F) for i in range(3)]; return S, ax[0][:, None, None], ax[1][None, :, None], ax[2][None, None, :]
    def _op(s, f, k, op):
        lo, hi = getattr(f, 'lo', None), getattr(f, 'hi', None); S, x, y, z = s.ptg(None if lo is None else lo-k, None if hi is None else hi+k); s.d[S] = op(s.d[S], f(x, y, z).astype(F), k); return s
    def tambah(s, f, k=0.): return s._op(f, k, smin)
    def potong(s, f, k=0.): return s._op(f, k, lambda a, b, k: smax(a, -b, k))
    def iris(s, f, k=0.): return s._op(f, k, smax)
    def nilai(s, P): return ndi.map_coordinates(s.d, ((np.asarray(P)-s.lo)/s.h).T, order=1, mode='nearest')
    def salin(s): q = Kisi.__new__(Kisi); q.lo, q.h, q.n, q.d = s.lo, s.h, s.n, s.d.copy(); return q
    def kosong(s): q = s.salin(); q.d[:] = 50; return q
    def jaring(s, sasaran=None, halus=.6, aturan=6.):
        """Marching cubes, haluskan sedikit, lalu sederhanakan ke jumlah segitiga sasaran"""
        d = ndi.gaussian_filter(s.d, halus) if halus else s.d; V, T, _, _ = measure.marching_cubes(d, 0., spacing=(s.h,)*3, gradient_direction='ascent'); V = V+s.lo
        if sasaran and len(T) > sasaran: V, T = fs.simplify(V.astype(F), T.astype(np.int32), target_reduction=1-sasaran/len(T), agg=aturan)
        V = np.asarray(V, float); G = np.stack([ndi.map_coordinates(g, ((V-s.lo)/s.h).T, order=1, mode='nearest') for g in np.gradient(d)], 1); N = G/(np.linalg.norm(G, axis=1, keepdims=True)+1e-9); T = np.asarray(T)
        n = np.cross(V[T[:, 1]]-V[T[:, 0]], V[T[:, 2]]-V[T[:, 0]]); balik = (n*N[T].mean(1)).sum(1).sum() < 0
        return V, (T[:, ::-1] if balik else T), N
