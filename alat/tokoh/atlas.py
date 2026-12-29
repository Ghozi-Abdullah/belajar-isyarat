"""Langkah 4: isi atlas (warna x cahaya, dari pahatan halus) lalu kemas tokoh untuk web.
Pakai: python3 atlas.py tokoh"""
import sys, os, time, pickle, math, ctypes, json, gzip, numpy as np, scipy.ndimage as ndi, scipy.sparse as sp, fast_simplification as fs
from scipy.spatial import cKDTree
sys.argv = [sys.argv[0], sys.argv[1]]; from pathlib import Path
siapa = sys.argv[1]; ATLAS = int(os.environ.get('ATLAS', 2048)); SITUS = Path(__file__).resolve().parents[2]; OUT = Path(os.environ.get('KELUARAN') or Path(__file__).resolve().parent/'simpan'/'utuh'); OUT.mkdir(parents=True, exist_ok=True)
exec(open('ringan.py').read().split('# ---------- langkah 2')[0].split('import cahaya as ch')[1].join(['import cahaya as ch', '']))
R = pickle.load(open(f'simpan/{siapa}_ringan.pkl', 'rb')); M = {m['nama']: m for m in pickle.load(open(f'simpan/{siapa}_sedang.pkl', 'rb'))}; H = {h['nama']: h for h in muat_halus()[0]}; hias = [h for h in H.values() if HIAS(h)]
K9 = np.array([[float(v) for v in l.split()] for l in open('lampu.txt')]).reshape(2, 9, 3).sum(0) if os.path.exists('lampu.txt') else None
if K9 is None:
    import re; js = open(SITUS/'js'/'mesin'/'gambar.js').read(); f = lambda n: np.array([[float(x) for x in v.split(',')] for v in re.findall(r'vec3\(([^)]*)\)', re.search(n+r" = '([^']*)'", js).group(1))]); K9 = f('LAMPU_KUNCI')+f('LAMPU_SISA')
def sinar(n): x, y, z = n.T; return np.maximum(np.stack([np.ones_like(x), y, z, x, x*y, y*z, 3*z*z-1, x*z, x*x-y*y], 1)@K9.mean(1), .02)
import gc; gc.collect()
U, T, V, N, bg, buang, L = (R[k] for k in ('U', 'T', 'V', 'N', 'bg', 'buang', 'L')); S2 = ATLAS*2; ident = np.full(S2*S2, -1, I4); b0, b1 = np.zeros(S2*S2, F4), np.zeros(S2*S2, F4); os.path.exists('raster.so') or __import__('subprocess').run(['cc', '-O3', '-shared', '-fPIC', '-o', 'raster.so', 'raster.c', '-lm'], check=True); lib = ctypes.CDLL('./raster.so'); ptr = lambda a, t: a.ctypes.data_as(ctypes.POINTER(t)); sah = np.flatnonzero(~buang); uv = U[sah].astype(F4).copy(); lib.raster(ptr(uv, ctypes.c_float), len(sah), S2, ptr(ident, ctypes.c_int32), ptr(b0, ctypes.c_float), ptr(b1, ctypes.c_float))
isi = np.flatnonzero(ident >= 0); tri = sah[ident[isi]]; w0, w1 = b0[isi], b1[isi]; W = np.stack([w0, w1, 1-w0-w1], 1); del ident, b0, b1; bagian = bg[tri]; kata('teksel', len(isi)); C = np.zeros((len(isi), 3), F4)
acak = np.random.default_rng(3); kisi = acak.random((257, 257)).astype(F4)
def derau(uv, f): q = uv*f; return ndi.map_coordinates(kisi, np.stack([q[:, 0] % 256, q[:, 1] % 256]), order=1, mode='wrap')*2-1
if hias: Vd = np.concatenate([h['V'] for h in hias]); Nd = np.concatenate([h['N'] for h in hias]); Cd = np.concatenate([h['warna'] for h in hias]); o = np.cumsum([0]+[len(h['V']) for h in hias]); Td = np.concatenate([h['T']+k for h, k in zip(hias, o)]); Ad = Sinar(Vd, Td)
campur = lambda A, T, i, u, v: A[T[i, 0]]*(1-u-v)[:, None]+A[T[i, 1]]*u[:, None]+A[T[i, 2]]*v[:, None]
for i, nm in enumerate(R['P']):
    s = np.flatnonzero(bagian == i)
    if not len(s): continue
    h, m = H[nm], M[nm]; bh = h['bahan']; P = np.einsum('ij,ijk->ik', W[s], V[T[tri[s]]]).astype(F4); n = np.einsum('ij,ijk->ik', W[s], N[T[tri[s]]]); n = (n/(np.linalg.norm(n, axis=1, keepdims=True)+1e-9)).astype(F4)
    Vh, Th, Nh = h['V'].astype(F4), h['T'], h['N']; jr = dict(wol=.55, korduroi=.38, voal=.45, domba=.95).get(bh, .36); A = Sinar(Vh, Th); k, u, v, t = tembak(A, P+n*jr, -n); ok = (k >= 0) & (t < jr*2.1); alb, nh, uvh = np.empty((len(s), 3), F4), np.empty((len(s), 3), F4), np.zeros((len(s), 2), F4)
    lk = None
    if bh in ('wol', 'korduroi'): Vs = taubin(h['V'].astype(float), Th, dict(wol=16).get(bh, 7)); lk = ((Vh-Vs)*Nh).sum(1).astype(F4)[:, None]; del Vs
    alb[ok] = campur(h['warna'], Th, k[ok], u[ok], v[ok]); nh[ok] = campur(Nh, Th, k[ok], u[ok], v[ok]); ck = np.zeros(len(s), F4)
    if lk is not None: ck[ok] = campur(lk, Th, k[ok], u[ok], v[ok])[:, 0]
    if h['uv'] is not None: uvh[ok] = campur(h['uv'], Th, k[ok], u[ok], v[ok])
    g = np.flatnonzero(~ok)
    if len(g): q = max(1, len(Vh)//200000); j = cKDTree(Vh[::q]).query(P[g])[1]*q; alb[g], nh[g] = h['warna'][j], n[g]; uvh[g] = h['uv'][j] if h['uv'] is not None else 0
    nh /= np.linalg.norm(nh, axis=1, keepdims=True)+1e-9
    # cahaya dari jaring sedang
    Am = Sinar(m['V'].astype(F4), m['T']); km, um, vm, tm = tembak(Am, P+n*.32, -n); okm = (km >= 0) & (tm < .8); E, nm_ = np.empty((len(s), 3), F4), np.empty((len(s), 3), F4); E[okm] = campur(m['E'], m['T'], km[okm], um[okm], vm[okm]); nm_[okm] = campur(m['N'], m['T'], km[okm], um[okm], vm[okm]); g = np.flatnonzero(~okm)
    if len(g): j = cKDTree(m['V']).query(P[g])[1]; E[g], nm_[g] = m['E'][j], m['N'][j]
    nm_ /= np.linalg.norm(nm_, axis=1, keepdims=True)+1e-9; f = np.ones(len(s), F4)
    if bh == 'wol': f *= np.interp(ck, [-.20, -.02, .14], [.50, .93, 1.07])
    elif bh == 'domba': q = np.where(ok, jr-t, 0); q = q-np.median(q); f *= np.interp(q, [-.32, -.06, .20], [.52, .92, 1.08])
    elif bh == 'korduroi': f *= np.interp(ck, [-.055, -.01, .035], [.66, .94, 1.05])
    if bh == 'denim': f *= 1+.085*np.sin(2*np.pi*4.4*(uvh[:, 0]+uvh[:, 1]))+.075*derau(uvh, np.array([9., 1.1]))+.05*derau(uvh, np.array([1.2, 7.]))
    elif bh == 'kepar': f *= 1+.045*np.sin(2*np.pi*4.0*(uvh[:, 0]+uvh[:, 1]))+.04*derau(uvh, np.array([5., 5.]))
    elif bh in ('krep', 'voal'): f *= 1+.022*derau(uvh, np.array([11., 11.]))
    if hias and bh in ('denim', 'kepar', 'korduroi', 'voal', 'krep', 'kulit_sepatu', 'kulit_tas', 'kulit_tas2', 'kulit_mj', 'kulit_ny'):      # jahitan dan pernik tipis di atas kain
        kd, ud, vd, td = tembak(Ad, P+n*.60, -n); kn = (kd >= 0) & (td < .74) & (td < np.where(ok, t, 9)+.60-jr+.06); alb[kn] = campur(Cd, Td, kd[kn], ud[kn], vd[kn]); q = campur(Nd, Td, kd[kn], ud[kn], vd[kn]); nh[kn] = q/(np.linalg.norm(q, axis=1, keepdims=True)+1e-9); f[kn] = 1.
        dekat = ndi  # bayangan tipis di sekeliling jahitan dikerjakan setelah atlas utuh
    if bh in ('voal', 'ciput'): alb = alb/DASAR[1].astype(F4)
    C[s] = alb*E*(np.clip(sinar(nh)/sinar(nm_), .34, 1.5)*f)[:, None]; kata(f'{nm:14s} {len(s):8d} teksel, kena {ok.mean():.3f}/{okm.mean():.3f}') if len(s) > 60000 else None
I = np.zeros((S2*S2, 3), F4); B = np.zeros(S2*S2, F4); I[isi] = C; B[isi] = 1; I = I.reshape(S2, S2, 3); B = B.reshape(S2, S2); kc = lambda a: a.reshape(ATLAS, 2, ATLAS, 2, *a.shape[2:]).sum((1, 3)); I, B = kc(I), kc(B); I = I/np.maximum(B, 1)[..., None]; j = ndi.distance_transform_edt(B == 0, return_distances=False, return_indices=True); I = I[j[0], j[1]]
# pita bawah: peta lengan (kiri warna, kanan relief)
from PIL import Image; import io, cv2
G = np.load(f'simpan/{siapa}_lengan.npz'); LJ, PT = 512, 16; kecil = lambda a: cv2.resize(a.astype(F4), (ATLAS//2-2*PT, LJ), interpolation=cv2.INTER_AREA); lipat = lambda a: np.concatenate([a[:, -PT:], a, a[:, :PT]], 1); I = np.concatenate([np.sqrt(np.clip(I/2, 0, 1)), np.concatenate([lipat(np.sqrt(np.clip(kecil(G['warna'])/2, 0, 1))), np.repeat(lipat(np.clip(kecil(G['relief'])/.8+.5, 0, 1))[..., None], 3, 2)], 1)], 0)
q = (I*255+acak.random(I.shape[:2])[..., None]*.6+.2).astype(np.uint8); Image.fromarray(q).save(f'simpan/{siapa}_atlas.png'); bf = io.BytesIO(); Image.fromarray(q).save(bf, 'WEBP', quality=int(os.environ.get('MUTU', 84)), method=6); atlas_b = bf.getvalue()
TK = dict(raka=('#1D3641', '#4F7F8A', '#B2D6D3'), lila=('#34213F', '#765697', '#D6C2E8'), naya=('#22130F', '#65402C', '#C08D66'))[siapa]; im = Image.open(wj.lukis_iris(f'/tmp/iris5_{siapa}.png', *TK)).convert('RGB').resize((640, 600), Image.LANCZOS); bf = io.BytesIO(); im.save(bf, 'WEBP', quality=88, method=6); mata_b = bf.getvalue(); kata('atlas', q.shape, len(atlas_b)//1024, 'KB, mata', len(mata_b)//1024, 'KB')
# ---------- kemas ----------
def urut(T, nv):
    peta = np.full(nv, -1); k = 0; T = T[np.argsort(T.min(1), kind='stable')]
    for i in T.ravel():
        if peta[i] < 0: peta[i] = k; k += 1
    return peta[T], np.argsort(peta)[np.sum(peta < 0):] if (peta < 0).any() else np.argsort(peta)
LO, UK = np.array([-30, -46, -30.]), np.array([60, 96, 60.]); enk = lambda E: np.round(np.sqrt(np.clip(E/2, 0, 1))*255).astype('u1'); badan = []; kp = dict(versi=2, lo=LO.tolist(), uk=UK.tolist(), bagian=[]); pos = 0; awal = np.cumsum([0]+[len(l['T']) for l in L if l['bahan'] in ATLAS_])
for grup in ('kepala', 'badan'):
    Vs, Ts, As = [], [], []; n = 0; ia = -1
    for l in L:
        at = l['bahan'] in ATLAS_; ia += at
        if (grup == 'kepala') != bool(DI_KEPALA(l)): continue
        def tambah(v, t, slot, ekor, s0):
            global n
            a = np.zeros((len(v), 16), 'u1'); a[:, :6] = np.round((l['V'][v]-LO)/UK*65535).astype('<u2').view('u1').reshape(-1, 6); a[:, 6] = slot; a[:, 7] = 255; a[:, 8:11] = np.round(np.clip(l['N'][v], -1, 1)*127).astype('i1').view('u1'); a[:, 11] = s0; a[:, 12:] = ekor; As.append(a); Ts.append(t+n); n += len(v)
        warnai = lambda v, slot: tambah(v, None, slot, np.c_[enk(l['E'][v]), np.round(np.clip(l['S'][v, 1], 0, 1)*255).astype('u1')], np.round(np.clip(l['S'][v, 0], 0, 1)*255).astype('u1'))
        T0 = l['T']
        if at:
            x0, x1 = awal[ia], awal[ia+1]; bu = buang[x0:x1]; u = np.round(np.clip(U[x0:x1][~bu]*[1, ATLAS/(ATLAS+LJ)], 0, 1)*65535).astype('<u2'); kunci = np.c_[T0[~bu].reshape(-1), u.reshape(-1, 2).astype(int)]; k, inv = np.unique(kunci, axis=0, return_inverse=True); slot = RAMBUT if l['bahan'] in ('voal', 'ciput') else ATLAS_[l['bahan']]
            if len(k): tambah(k[:, 0], inv.reshape(-1, 3), slot, k[:, 1:].astype('<u2').view('u1').reshape(-1, 4) if False else np.ascontiguousarray(k[:, 1:].astype('<u2')).view('u1').reshape(-1, 4), 0)
            T0 = T0[bu]; slot = TEPI if l['bahan'] in ('voal', 'ciput') else BULU
        else: slot = TITIK.get(l['bahan'], KACA)
        if len(T0): v, inv = np.unique(T0, return_inverse=True); tambah(v, inv.reshape(-1, 3), slot, np.c_[enk(l['E'][v]), np.round(np.clip(l['S'][v, 1], 0, 1)*255).astype('u1')], np.round(np.clip(l['S'][v, 0], 0, 1)*255).astype('u1'))
    A, T1 = np.concatenate(As), np.concatenate(Ts); kul = A[T1[:, 0], 6] == KULIT; T1 = np.concatenate([T1[kul], T1[~kul]]);
    peta = np.full(len(A), -1); k = 0
    for i in T1.ravel():
        if peta[i] < 0: peta[i] = k; k += 1
    o = np.argsort(peta); A = A[o]; T1 = peta[T1]; assert len(A) < 65536, len(A); d = np.diff(T1.ravel().astype(np.int32), prepend=0); z = ((d << 1) ^ (d >> 31)); assert z.max() < 65536; z = z.astype('<u2'); a = A.T.copy(); kp['bagian'].append(dict(nama=grup, n=len(A), i=T1.size, pos=pos)); badan += [a.tobytes(), z.view('u1').reshape(-1, 2).T.tobytes()]; pos += a.nbytes+z.nbytes; kata(grup, len(A), 'titik', len(T1), 'segitiga')
# titik sentuh untuk isyarat
def tuju(A, asal, u): u = u/np.linalg.norm(u); return [round(float(v), 2) for v in np.array(asal)+u*min(float(A.jarak([asal], [u])[0]), 60)]
def adegan(p): q = [l for l in L if p(l)]; o = np.cumsum([0]+[len(l['V']) for l in q]); return Sinar(np.concatenate([l['V'] for l in q]), np.concatenate([l['T']+k for l, k in zip(q, o)]))
KP, SM, KL = adegan(DI_KEPALA), adegan(lambda l: True), adegan(lambda l: l['nama'] == 'kepala'); dp = lambda A, x, y: tuju(A, (x, y, 40.), np.array([0, 0, -1.])); kp['tempat'] = dict(puncak=[0, round(float(np.quantile(np.concatenate([l['V'][:, 1] for l in L if DI_KEPALA(l)]), .994)), 1), 0], dahi=dp(KP, 0, 22.0), dahiKanan=dp(KP, -6.4, 22.2), pelipis=tuju(KP, (-40, 18.6, 14.0), np.array([.90, -.01, -.42])), telinga=tuju(KP, (-40, 12.6, -.8), np.array([1., 0, 0])), pipi=dp(KL, -8.6, 9.2), hidung=dp(KL, 0, 11.2), mata=dp(KL, -6.4, 13.2), mulut=dp(KL, 0, 8.1), dagu=dp(SM, 0, 5.3), leher=dp(SM, 0, 1.6), ubun=tuju(KP, (0, 60, 5.5), np.array([0, -1., 0])), bahu=dp(SM, -8.6, -2.2), bahuLain=dp(SM, 8.6, -2.2), dada=dp(SM, 0, -7.6), dadaKanan=dp(SM, -5.6, -6.8), dadaKiri=dp(SM, 5.6, -6.8), perut=dp(SM, 0, -13.6), pinggang=[-11.8, -14.2, 5.0])
for nm, by in (('atlas', atlas_b), ('mata', mata_b), ('lengan', np.round(np.clip((G['besar']-2)/5, 0, 1)*65535).astype('<u2').tobytes())): badan.append(by); kp.setdefault('gambar', {})[nm] = [pos, len(by)]; pos += len(by)
kp['lengan'] = [*G['besar'].shape[::-1]]
js = json.dumps(kp, separators=(',', ':')).encode(); js += b' '*(-len(js) % 4); b = len(js).to_bytes(4, 'little')+js+b''.join(badan); g = gzip.compress(b, 9, mtime=0); (OUT/f'{siapa}.bin').write_bytes(g); kata(siapa, 'mentah', len(b)//1024, 'KB, mampat', len(g)//1024, 'KB'); print(kp['tempat'])
