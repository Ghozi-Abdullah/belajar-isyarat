"""Pola baju: lembar berparameter, jahitan, saku tempel, pita, kancing, dan bulu domba. Semua ukuran cm."""
import numpy as np, math
from scipy import ndimage as ndi
from scipy.spatial import cKDTree
import studio as st
def ss(a, b, v): q = np.clip((np.asarray(v, float)-a)/(b-a), 0, 1); return q*q*(3-2*q)
def satuan(v): return v/(np.linalg.norm(v, axis=-1, keepdims=True)+1e-9)
def ellip(th, rx, rz, p=2.3): s, c = np.sin(th), np.cos(th); return rx*np.sign(s)*np.abs(s)**(2/p), rz*np.sign(c)*np.abs(c)**(2/p)
class Lembar:
    """Permukaan (m baris, n kolom). tutup = kolom terakhir bersambung ke kolom pertama"""
    def __init__(s, V, tutup=False): s.V = np.asarray(V, float); s.tutup = tutup; s.m, s.n = s.V.shape[:2]
    def _p(s, A): return np.concatenate([A[:, -6:], A, A[:, :6]], 1) if s.tutup else A
    def normal(s):
        A = s._p(s.V); N = satuan(np.cross(np.gradient(A, axis=1), np.gradient(A, axis=0))); N = N[:, 6:-6] if s.tutup else N; c = s.V.mean(1, keepdims=True); return N if ((s.V-c)*N).sum(-1).mean() > 0 else -N
    def ambil(s, A, i, j, order=1): B = s._p(A); j = np.asarray(j, float); q = np.stack([np.ravel(i), np.ravel(np.mod(j, s.n) if s.tutup else j)+(6 if s.tutup else 0)]); return np.stack([ndi.map_coordinates(B[..., k], q, order=order, mode='nearest') for k in range(A.shape[-1])], -1).reshape(*np.shape(i), A.shape[-1])
    def sisi(s): i, j = np.meshgrid(np.arange(s.m-1), np.arange(s.n if s.tutup else s.n-1), indexing='ij'); j2 = (j+1) % s.n; Q = np.stack([i*s.n+j, i*s.n+j2, (i+1)*s.n+j2, (i+1)*s.n+j], -1).reshape(-1, 4); V = s.V.reshape(-1, 3); f = np.cross(V[Q[:, 1]]-V[Q[:, 0]], V[Q[:, 3]]-V[Q[:, 0]]); return Q if (f*s.normal().reshape(-1, 3)[Q[:, 0]]).sum() > 0 else Q[:, ::-1]
    def cm(s):
        """UV dalam cm"""
        a = np.r_[0, np.cumsum(np.linalg.norm(np.diff(s.V, axis=1), axis=2).mean(0))]; b = np.r_[0, np.cumsum(np.linalg.norm(np.diff(s.V, axis=0), axis=2).mean(1))]; return np.stack(np.meshgrid(b, a, indexing='ij')[::-1], -1)
    def rapat(s, k):
        """Perhalus k kali dengan spline"""
        m, n = (s.m-1)*k+1, (s.n*k if s.tutup else (s.n-1)*k+1); i, j = np.meshgrid(np.arange(m)/k, np.arange(n)/k, indexing='ij'); return Lembar(s.ambil(s.V, i, j, 3), s.tutup)
    def aus(s, k=5.):
        """Punggung lipatan (+) dan lembahnya (-), untuk warna pudar"""
        A = s._p(s.V); B = np.stack([ndi.gaussian_filter(A[..., q], k, mode='nearest') for q in range(3)], -1); B = B[:, 6:-6] if s.tutup else B; return ((s.V-B)*s.normal()).sum(-1)
    def geser(s, d): return Lembar(s.V+s.normal()*np.asarray(d)[..., None], s.tutup)
def kubus_jahit():
    """Pola satu tusuk: kapsul pipih sepanjang sumbu x"""
    a = np.array([-1, -.72, 0, .72, 1.]); r = np.array([.12, .8, 1, .8, .12]); t = np.arange(6)*math.pi/3; V = np.array([(x, q*math.cos(k), q*math.sin(k)) for x, q in zip(a, r) for k in t]); F = [(i*6+j, i*6+(j+1) % 6, (i+1)*6+(j+1) % 6, (i+1)*6+j) for i in range(4) for j in range(6)]; return V, np.array(F)
def jahit_kurva(P, N, jarak=.60, panjang=.40, r=.070, naik=.02, awal=.3):
    """Deretan tusuk sepanjang kurva P dengan arah luar N"""
    P, N = np.asarray(P, float), np.asarray(N, float); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]
    if d[-1] < jarak: return np.zeros((0, 3)), np.zeros((0, 4), int)
    k = np.arange(awal*jarak, d[-1]-.2*jarak, jarak); f = lambda q, A: np.stack([np.interp(q, d, A[:, i]) for i in range(3)], 1); a, b = f(np.clip(k-panjang/2, 0, d[-1]), P), f(np.clip(k+panjang/2, 0, d[-1]), P); n = satuan(f(k, N)); t = satuan(b-a); n = satuan(n-(n*t).sum(1, keepdims=True)*t); c = np.cross(t, n); V0, F0 = kubus_jahit(); L = np.linalg.norm(b-a, axis=1)/2
    V = (a+b)[:, None]/2+V0[None, :, :1]*L[:, None, None]*t[:, None]+V0[None, :, 1:2]*r*c[:, None]+(V0[None, :, 2:]*r*.85+naik)*n[:, None]; return V.reshape(-1, 3), (F0[None]+np.arange(len(k))[:, None, None]*len(V0)).reshape(-1, 4)
def jahit(L, garis, N=None, rapat=60, **q):
    """garis: titik (baris, kolom) di lembar L"""
    G = np.asarray(garis, float); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(G, axis=0), axis=1))]; u = np.linspace(0, d[-1], rapat*max(1, len(G)-1)); i, j = np.interp(u, d, G[:, 0]), np.interp(u, d, G[:, 1]); return jahit_kurva(L.ambil(L.V, i, j), L.ambil(L.normal() if N is None else N, i, j), **q)
def gabung(D):
    V, Q = [], []; o = 0
    for v, q in D:
        if len(v): V.append(v); Q.append(q+o); o += len(v)
    return np.concatenate(V), np.concatenate(Q)
def tempel(L, sudut, tebal=.24, bawah=None, atas=None, k=(48, 48), tepi=.05, N=None):
    """Kain tempel (saku, penutup): sudut = 4 titik (baris, kolom) searah jarum jam dari kiri atas; bawah(q)/atas(q) = geseran baris di tepi"""
    p, q = np.meshgrid(np.linspace(0, 1, k[0]), np.linspace(0, 1, k[1]), indexing='ij'); a, b, c, d = (np.array(v, float) for v in sudut); G = (1-p)[..., None]*((1-q)[..., None]*a+q[..., None]*b)+p[..., None]*((1-q)[..., None]*d+q[..., None]*c); i, j = G[..., 0], G[..., 1]
    if bawah is not None: i = i+p*bawah(q)
    if atas is not None: i = i+(1-p)*atas(q)
    N = L.normal() if N is None else N; P, M = L.ambil(L.V, i, j), L.ambil(N, i, j); e = np.minimum(np.minimum(p, 1-p)*1.0, np.minimum(q, 1-q)*1.0); h = tebal*np.sqrt(np.clip(1-(1-np.clip(e/tepi, 0, 1))**2, 0, 1)); h = np.where(e <= 0, -.12, h+.02); return Lembar(P+M*h[..., None]), (i, j)
def tepi_dalam(T, k=.06):
    """Garis jahit sejajar tepi kain tempel: indeks (baris, kolom) pada lembar tempel T"""
    m, n = T.m-1, T.n-1; a, b = k*m, k*n; return [(a, b), (a, n-b), (m-a, n-b), (m-a, b), (a, b)]
def pita(P, Nl, Na, prof, tutup=False):
    """Sapuan profil tertutup (a ke luar, b ke atas) sepanjang P. tutup = P melingkar penuh"""
    P, Nl, Na = (np.asarray(v, float) for v in (P, Nl, Na)); prof = np.asarray(prof, float); a, b = (prof[..., 0], prof[..., 1]) if prof.ndim == 3 else (np.tile(prof[:, 0], (len(P), 1)), np.tile(prof[:, 1], (len(P), 1))); V = P[:, None]+a[..., None]*Nl[:, None]+b[..., None]*Na[:, None]; m, k = V.shape[:2]; i, j = np.meshgrid(np.arange(m if tutup else m-1), np.arange(k), indexing='ij'); Q = np.stack([i*k+j, i*k+(j+1) % k, ((i+1) % m)*k+(j+1) % k, ((i+1) % m)*k+j], -1).reshape(-1, 4); V = V.reshape(-1, 3)
    if not tutup:
        for e, balik in ((0, False), (m-1, True)):
            c = len(V); V = np.r_[V, [V[e*k:(e+1)*k].mean(0)]]; f = [(e*k+(j+1) % k, e*k+j, c, c) for j in range(k)]; Q = np.r_[Q, np.array(f)[:, ::-1] if balik else np.array(f)]
    return V, Q
def bulat(w, h, r=.3, n=5):
    """Profil persegi bersudut bulat, setengah lebar w (keluar), setengah tinggi h"""
    r = min(r, w, h); O = []
    for cx, cy, a0 in ((w-r, h-r, 0), (-w+r, h-r, 90), (-w+r, -h+r, 180), (w-r, -h+r, 270)): O += [(cx+r*math.cos(math.radians(a0+90*i/n)), cy+r*math.sin(math.radians(a0+90*i/n))) for i in range(n+1)]
    return np.array(O)
def bubut(prof, n=28):
    """Benda bubut mengelilingi sumbu z; prof = (r, z)"""
    prof = np.asarray(prof, float); t = np.linspace(0, 2*np.pi, n, endpoint=False); V = np.stack([prof[:, :1]*np.cos(t), prof[:, :1]*np.sin(t), np.tile(prof[:, 1:], (1, n))], -1).reshape(-1, 3); m = len(prof); return V, np.array([(i*n+j, i*n+(j+1) % n, (i+1)*n+(j+1) % n, (i+1)*n+j) for i in range(m-1) for j in range(n)])
def pasang(VQ, P, N, atas=(0, 1, 0), skala=1.):
    """Letakkan benda bersumbu z di titik P menghadap N"""
    V, Q = VQ; n = satuan(np.asarray(N, float)); a = np.asarray(atas, float); a = satuan(a-(a@n)*n); b = np.cross(a, n); return np.asarray(P)+skala*(V[:, :1]*b+V[:, 1:2]*a+V[:, 2:]*n), Q
KANCING = bubut([(0, .10), (.16, .10), (.22, .17), (.30, .20), (.38, .16), (.42, .06), (.42, -.06)])
def bulu_domba(V, N, amp=.34, ukuran=.60, biji=2):
    """Permukaan berbintil seperti bulu domba"""
    r = np.random.default_rng(biji); lo, hi = V.min(0)-1, V.max(0)+1; out = np.zeros(len(V))
    for a, u in ((amp, ukuran), (amp*.45, ukuran*.5)): n = int(np.prod(hi-lo)/u**3*1.15); n = min(n, 900000); X = r.uniform(lo, hi, (n, 3)); rr = r.uniform(.62, .98, n)*u; d, i = cKDTree(X).query(V, k=4); out += a*np.sqrt(np.clip(1-(d/rr[i])**2, 0, 1)).max(1)
    return V+N*(out-amp*.4)[:, None], out
def normal_titik(V, Q):
    T = np.concatenate([Q[:, [0, 1, 2]], Q[:, [0, 2, 3]]]) if Q.shape[1] == 4 else Q; f = np.cross(V[T[:, 1]]-V[T[:, 0]], V[T[:, 2]]-V[T[:, 0]]); N = np.zeros_like(V)
    for k in range(3): np.add.at(N, T[:, k], f)
    return satuan(N)
def rajut(L, kolom, tinggi=.56, amp=.15, mulai=0., pudar=None):
    """Tusuk rajut berbentuk V sebagai bentuk sungguhan. kolom = jumlah tusuk sekeliling lembar"""
    i, j = np.meshgrid(np.arange(L.m), np.arange(L.n), indexing='ij'); b = np.r_[0, np.cumsum(np.linalg.norm(np.diff(L.V, axis=0), axis=2).mean(1))]; x = j/(L.n if L.tutup else L.n-1)*kolom+mulai; y = b[i]/tinggi; cx = x-np.floor(x)-.5; ax = np.abs(cx); q = y-ax*1.25; f = q-np.floor(q)-.5; h = np.sqrt(np.clip(1-(f/.52)**2*.92-((ax-.25)/.275)**2, 0, 1)); h = amp*(h-.55)
    return L.geser(h if pudar is None else h*pudar)
def rib(L, kolom, amp=.12): j = np.arange(L.n)/(L.n if L.tutup else L.n-1)*kolom; g = np.abs(np.cos(np.pi*j))**.7; return L.geser(np.tile(amp*(g-.6), (L.m, 1)))
def korduroi(L, jarak=.40, amp=.05):
    a = np.r_[0, np.cumsum(np.linalg.norm(np.diff(L.V, axis=1), axis=2).mean(0))]; n = max(1, round(a[-1]/jarak)); g = np.sqrt(np.abs(np.sin(np.pi*a/a[-1]*n))); return L.geser(np.tile(amp*(g-.6), (L.m, 1)))
