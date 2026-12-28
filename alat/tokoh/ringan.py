"""Langkah 2: jaring sedang + cahaya. Langkah 3: jaring ringan, peta UV, dan satu gambar atlas berisi warna x cahaya.
Pakai: python3 ringan.py tokoh"""
import sys, os, time, pickle, math, ctypes, json, gzip, numpy as np
import fast_simplification as fs, scipy.sparse as sp, scipy.ndimage as ndi
from scipy.spatial import cKDTree
from pathlib import Path
siapa = sys.argv[1]; ATLAS = int(os.environ.get('ATLAS', 2048)); SAMPEL = int(os.environ.get('SAMPEL', 48)); ULANG = os.environ.get('ULANG', ''); OUT = Path(os.environ.get('KELUARAN') or Path(__file__).resolve().parents[2]/'assets'/'tokoh'); OUT.mkdir(parents=True, exist_ok=True)
import cahaya as ch, wajah as wj, studio as st
from untai import Sinar
from pahat import Kisi, elips
F4, I4 = np.float32, np.int32; t0 = time.time(); kata = lambda *a: print(f'[{time.time()-t0:6.1f}]', *a, flush=True)
KULIT, RAMBUT, KAIN, KILAP, LOGAM, KARET, KACA, TEPI, BULU = range(9)      # TEPI = tepi dan sisi dalam kerudung (warna pilihan), BULU = kain berwarna per titik
ATLAS_ = {**{b: KAIN for b in 'denim kepar kaus wol korduroi voal ciput krep stoking domba'.split()}, **{b: KILAP for b in 'kulit_sepatu kulit_tas kulit_tas2 kulit_mj kulit_ny'.split()}}
TITIK = {'renda': BULU, 'pita': BULU, 'tali': BULU, 'lidah': BULU, 'logam': LOGAM, 'mutiara': KACA, 'pin_putih': KACA, 'kayu': KACA, **{b: KARET for b in 'karet karet2 sol_mj sol_ny'.split()}, 'kulit': KULIT, 'rambut': RAMBUT, 'dasar': RAMBUT}
DASAR = dict(raka=('#F8DCCB', '#F3EEE8'), lila=('#F7D6C2', '#BD8F68'), naya=('#F1CBB1', '#D6ABA3'))[siapa]; DASAR = [st.lin(w) for w in DASAR]
LEWAT = ('mata', 'bulu', 'mulut', 'alis', 'tangan', 'lengan', 'manset'); HIAS = lambda h: h['bahan'].startswith('benang') or h['nama'].startswith(('cincin1', 'cincin-1', 'pita0.'))
DI_KEPALA = lambda h: h['nama'] in ('kepala', 'rambut', 'dasar', 'baret', 'pita_baret', 'ekor_baret', 'kerudung', 'ciput') or (siapa == 'lila' and h['nama'].startswith('pin'))
RAJUT = ('wol', 'korduroi', 'domba')
def normal(V, T): n = np.cross(V[T[:, 1]]-V[T[:, 0]], V[T[:, 2]]-V[T[:, 0]]); N = np.zeros((len(V), 3)); [np.add.at(N, T[:, k], n) for k in range(3)]; return N/(np.linalg.norm(N, axis=1, keepdims=True)+1e-12)
def tetangga(V, T, arah=None, s=.16):
    e = np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); e = np.concatenate([e, e[:, ::-1]]); w = 1/np.maximum(np.linalg.norm(V[e[:, 0]]-V[e[:, 1]], axis=1), .02)
    if arah is not None: w = w*np.exp(-((1-(arah[e[:, 0]]*arah[e[:, 1]]).sum(1))/s)**2)
    A = sp.csr_matrix((w, (e[:, 0], e[:, 1])), (len(V), len(V))); return sp.diags(1/np.maximum(np.asarray(A.sum(1)).ravel(), 1e-9))@A
def taubin(V, T, n): A = tetangga(V, T); V = V.astype(float); [V := V+k*(A@V-V) for _ in range(n) for k in (.55, -.57)]; return V
def ringkas(V, T, n):
    """Sederhanakan jaring dengan pengubah Decimate Blender: jauh lebih setia pada bentuk daripada penyederhana cepat"""
    if len(T) <= n: return np.asarray(V, float), np.asarray(T, I4)
    import bpy; me = bpy.data.meshes.new('a'); me.vertices.add(len(V)); me.vertices.foreach_set('co', np.asarray(V, F4).ravel()); me.loops.add(3*len(T)); me.loops.foreach_set('vertex_index', np.asarray(T, I4).ravel()); me.polygons.add(len(T)); me.polygons.foreach_set('loop_start', np.arange(0, 3*len(T), 3, dtype=I4)); me.update(calc_edges=True); o = bpy.data.objects.new('a', me); bpy.context.scene.collection.objects.link(o); m = o.modifiers.new('d', 'DECIMATE'); m.ratio = n/len(T); m.use_collapse_triangulate = True
    e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); q = e.to_mesh(); W = np.empty(len(q.vertices)*3, F4); q.vertices.foreach_get('co', W); q.calc_loop_triangles(); Q = np.empty(len(q.loop_triangles)*3, I4); q.loop_triangles.foreach_get('vertices', Q); e.to_mesh_clear(); bpy.data.objects.remove(o); bpy.data.meshes.remove(me); return W.reshape(-1, 3).astype(float), Q.reshape(-1, 3)
luas = lambda V, T: float(np.linalg.norm(np.cross(V[T[:, 1]]-V[T[:, 0]], V[T[:, 2]]-V[T[:, 0]]), axis=1).sum()/2)
def tembak(A, O, D):
    """Nomor segitiga, barisentrik, dan jarak titik kena pertama"""
    idx, u, v, t = np.empty(len(O), I4), np.empty(len(O), F4), np.empty(len(O), F4), np.empty(len(O), F4)
    for i in range(0, len(O), 1500000): r = A.a.run(O[i:i+1500000].astype(F4), D[i:i+1500000].astype(F4), output=1); idx[i:i+1500000], u[i:i+1500000], v[i:i+1500000], t[i:i+1500000] = r['primID'], r['u'], r['v'], r['tfar']
    return idx, u, v, t
def lapis_dalam(h, jarak=.62):
    """Kain tipis berlapis dua: lapis dalam dimundurkan supaya tidak menembus lapis luar setelah disederhanakan"""
    n = len(h['V'])//2
    if not h.get('tebal') or len(h['V']) != 2*n or h['bahan'] == 'domba': return h['V'].astype(float)
    V = h['V'].astype(float).copy(); d = V[n:]-V[:n]; l = np.linalg.norm(d, axis=1, keepdims=True); t = np.median(l); V[n:] = V[:n]+d/np.maximum(l, 1e-6)*max(t, jarak if t > .1 else .28); return V
def arahkan(h):
    """Pastikan semua sisi menghadap keluar: komponen yang isinya negatif dibalik"""
    from scipy.sparse.csgraph import connected_components
    V, T = h['V'].astype(float), h['T']; n = len(V); g = sp.coo_matrix((np.ones(2*len(T)), (np.r_[T[:, 0], T[:, 1]], np.r_[T[:, 1], T[:, 2]])), (n, n)); c = connected_components(g, False)[1]; k = c.max()+1; m = np.bincount(c, minlength=k); ct = np.stack([np.bincount(c, V[:, i], k)/m for i in range(3)], 1); q = V-ct[c]; vol = np.bincount(c[T[:, 0]], np.einsum('ij,ij->i', q[T[:, 0]], np.cross(q[T[:, 1]], q[T[:, 2]])), k); b = vol[c] < 0
    if b.any(): t = b[T[:, 0]]; T = T.copy(); T[t] = T[t][:, ::-1]; N = h['N'].copy(); N[b] *= -1; return dict(h, T=T, N=N)
    return h
def muat_halus():
    D = pickle.load(open(f'simpan/{siapa}_halus.pkl', 'rb')); H = [h for h in D['H'] if not h['nama'].startswith(LEWAT)]; KR = D['rambut']; del D; TB = {b['nama']: b['tebal'] for b in pickle.load(open(f'simpan/{siapa}_baju.pkl', 'rb'))}
    if siapa == 'naya': V, T, N = (lambda g: (g.tambah(elips((0, 3.4, -.8), (9.0, 6.6, 8.6))), g.jaring(3000, .8))[1])(Kisi((-11, -5, -11), (11, 12, 10), .4)); H.append(dict(nama='leher', bahan='kulit', V=V.astype(F4), T=T.astype(I4), N=N.astype(F4), warna=np.tile(st.lin('#8E5E52').astype(F4), (len(V), 1)), uv=None))      # pengisi gelap di celah dagu
    for i, h in enumerate(H):
        h['tebal'] = TB.get(h['nama'], 0.)
        if len(h['T']) > 900000:
            if h['tebal']: continue
            V, T = fs.simplify(h['V'].astype(F4), h['T'].astype(I4), target_reduction=1-560000/len(h['T']), agg=4); j = cKDTree(h['V'][::2]).query(V)[1]*2; H[i] = h = dict(h, V=np.asarray(V, F4), T=np.asarray(T, I4), N=normal(np.asarray(V, float), T).astype(F4), warna=h['warna'][j], uv=None if h['uv'] is None else h['uv'][j])
    H = [h if h['nama'] in ('rambut', 'kepala', 'dasar') else arahkan(h) for h in H]; return H, KR
# ---------- langkah 2: jaring sedang dan cahaya ----------
H, KR = muat_halus()
def kisi_rambut(baris):
    """Ambil sebagian baris dan kolom tiap bilah rambut; mengembalikan titik, segitiga, (lintang, lebar nisbi), warna, nomor bilah"""
    h = next(h for h in H if h['nama'] == 'rambut'); K = KR['K']; k = K-5; kol = np.r_[np.round(np.linspace(0, k-1, 8)).astype(int), k+2]; o = 0; V, T, S, W, B = [], [], [], [], []; n = 0
    for b, m in enumerate(KR['m']):
        G, C = h['V'][o:o+m*K].reshape(m, K, 3), h['warna'][o:o+m*K].reshape(m, K, 3); o += m*K; lb = np.linalg.norm(G[:, 0]-G[:, k-1], axis=1)
        if lb.max() < .62: continue      # helai lepas setipis kawat hanya untuk potret
        g = ndi.gaussian_filter1d(G[:, k//2], 1.2, axis=0, mode='nearest'); d = np.diff(g, axis=0); l = np.linalg.norm(d, axis=1)+1e-6; d /= l[:, None]; lk = np.r_[0, np.degrees(np.arccos(np.clip((d[1:]*d[:-1]).sum(1), -1, 1))), 0]; s = np.r_[0, np.cumsum(l*.42+.5*(lk[:-1]+lk[1:])/13.)]; q = int(np.clip(round(s[-1]*baris/24)+4, 7, baris*1.5)); bi = np.interp(np.linspace(0, s[-1], q), s, np.arange(m)); bi = np.unique(np.round(bi).astype(int)); q = len(bi); c = len(kol); V.append(G[bi][:, kol].reshape(-1, 3)); W.append(ndi.uniform_filter1d(C, 3, axis=1, mode='nearest')[bi][:, kol].reshape(-1, 3)); lin = np.r_[np.linspace(0, 1, 8), .5]; S.append(np.stack([np.tile(lin, (q, 1)), np.tile((lb[bi]/max(lb.max(), 1e-6))[:, None], (1, c))], -1).reshape(-1, 2)); i, j = np.meshgrid(np.arange(q-1), np.arange(c), indexing='ij'); j2 = (j+1) % c; a, d, e, f = i*c+j, (i+1)*c+j, (i+1)*c+j2, i*c+j2; T.append(np.concatenate([np.stack([a, d, e], -1).reshape(-1, 3), np.stack([a, e, f], -1).reshape(-1, 3)])+n); B.append(np.full(q*c, b)); n += q*c
    V, T = np.concatenate(V).astype(float), np.concatenate(T); N = normal(V, T); T = T[:, ::-1] if np.mean((h['N'][cKDTree(h['V'][::5]).query(V)[1]*5]*N).sum(1)) < 0 else T; return V, T, normal(V, T), np.concatenate(S), np.concatenate(W), np.concatenate(B)
berkas = Path(f'simpan/{siapa}_sedang.pkl')
if berkas.exists() and not ULANG: M = pickle.load(open(berkas, 'rb')); kata('jaring sedang dari simpanan')
else:
    M = []
    for h in H:
        V, T = lapis_dalam(h), h['T']
        if h['nama'] == 'kepala': V, T, N = wj.bentuk_kepala(.2, telinga=siapa != 'naya').jaring(24000, .8); M.append(dict(nama='kepala', bahan='kulit', V=V, T=T.astype(I4), N=N, warna=np.tile(DASAR[0], (len(V), 1)))); continue
        if h['nama'] == 'rambut': V, T, N, S, W, B = kisi_rambut(24); M.append(dict(nama='rambut', bahan='rambut', V=V, T=T, N=N, warna=W, S=S)); continue
        if HIAS(h): continue
        if h['bahan'] == 'domba': V, T = ringkas(V, T, 50000)
        Vs = taubin(V, T, dict(wol=16, korduroi=6, domba=45).get(h['bahan'], 2)) if len(V) > 15000 or h['bahan'] == 'wol' else V.astype(float); n = int(np.clip(luas(V, T)*14, 300, 46000)); Vm, Tm = ringkas(Vs, T, n); i = cKDTree(Vs).query(Vm)[1]; N = normal(Vs, T)[i]; Nm = normal(Vm, Tm); N = np.where((N*Nm).sum(1, keepdims=True) > .2, N, Nm); M.append(dict(nama=h['nama'], bahan=h['bahan'], V=Vm, T=Tm, N=N, warna=h['warna'][cKDTree(h['V'][::3]).query(Vm)[1]*3]))
    n0 = np.cumsum([0]+[len(m['V']) for m in M]); V, N, C = (np.concatenate([m[k] for m in M]).astype(float) for k in ('V', 'N', 'warna')); T = np.concatenate([m['T']+o for m, o in zip(M, n0)]); B = sorted({m['bahan'] for m in M}); a = np.concatenate([np.full(len(m['V']), B.index(m['bahan'])) for m in M]); kata(siapa, 'jaring sedang', len(V), 'titik', len(T), 'sisi')
    import bpy; ch.siapkan(SAMPEL); o = ch.objek('tokoh', V, T, N, a)
    for i, b in enumerate(B): o.data.materials.append(ch.bahan(i, tuple(float(x) for x in np.clip(C[a == i].mean(0), 0, .85))))
    o.data.update(); E = ch.panggang(o); kata('cahaya terpanggang, rata', E.mean(0).round(3))
    sah = E.mean(1) > .02; A0 = tetangga(V, T)
    for _ in range(6): q = A0@sah.astype(float); isi = ~sah & (q > 0); E[isi] = ((A0@(E*sah[:, None]))[isi]/q[isi, None])*.9; sah |= isi
    A = tetangga(V, T, N, .2); lembut = lambda E, k: [E := .4*E+.6*(A@E) for _ in range(k)][-1]; F = lembut(E, 3); kl, rb = (a == B.index('kulit'))[:, None], np.isin(a, [B.index(b) for b in ('rambut', 'dasar') if b in B])[:, None]
    Q = lembut(E, 3); 
    for c, kali in ((0, 22), (1, 6), (2, 3)): Q[:, c] = lembut(Q[:, c], kali)
    k = np.clip(1-Q.mean(1, keepdims=True), 0, 1); Q = Q*(1+k*np.array([[.06, -.01, -.04]]))+k**1.5*np.array([[.10, .072, .064]]); F = np.where(kl, Q, F); k = np.clip(1-F.mean(1, keepdims=True), 0, 1); F = np.where(rb, F+k**2*np.array([[.31, .285, .275]])*.45, F); k2 = np.clip(1-F.mean(1, keepdims=True), 0, 1); F = np.where(kl | rb, F, F+k2**2*np.array([[.05, .045, .042]]))      # teduh kain tidak sampai hitam
    for m, o0, o1 in zip(M, n0, n0[1:]): m['E'] = F[o0:o1]
    pickle.dump(M, open(berkas, 'wb')); kata('tersimpan')
# ---------- langkah 3a: jaring ringan ----------
if siapa == 'naya':      # pita di ujung gamis: cahayanya diambil dari rok di belakangnya
    rk = next(m for m in M if m['nama'] == 'rok'); pohon = cKDTree(rk['V'])
    for h in H:
        if h['nama'].startswith('pita0.'): V, T = ringkas(h['V'], h['T'], 1500); i = cKDTree(h['V']).query(V)[1]; M.append(dict(nama=h['nama'].replace('0.', 'x'), bahan='pita', V=V, T=T, N=h['N'][i].astype(float), warna=h['warna'][i], E=rk['E'][pohon.query(V, k=6)[1]].mean(1)*1.08))
PADAT = dict(renda=18., domba=6., wol=5.5, voal=9., korduroi=5.5, denim=6.5, kepar=7., krep=6., kaus=4., kulit_sepatu=9., kulit_mj=8., kulit_ny=8.); L = []
for m in M:
    if m['nama'] == 'rambut': V, T, N, S, W, B = kisi_rambut(17 if siapa == 'lila' else 15); b = next(x for x in M if x['nama'] == 'rambut'); d, i = cKDTree(b['V']).query(V, k=3); w = 1/(d+.05); w /= w.sum(1, keepdims=True); E = (b['E'][i]*w[..., None]).sum(1)*np.clip(W/DASAR[1], .35, 1.5); L.append(dict(nama='rambut', bahan='rambut', V=V, T=T, N=N, E=E, S=S, bilah=B)); continue
    a = luas(m['V'], m['T']); n = {'kepala': 9000, 'dasar': 2600, 'leher': 700}.get(m['nama']) or int(np.clip(a*PADAT.get(m['bahan'], 6.), 56, 16000))
    if m['bahan'] in ('logam', 'mutiara', 'pin_putih', 'kayu'): n = 400
    if m['bahan'] == 'tali': n = 1100
    if m['bahan'] == 'pita': n = 1500
    if m['nama'] in ('pin', 'pin_tepi'): n = 400
    V, T = (m['V'], m['T']) if m['bahan'].startswith('email') else ringkas(m['V'], m['T'], n); i = cKDTree(m['V']).query(V)[1]; N = m['N'][i]; q = dict(nama=m['nama'], bahan=m['bahan'], V=V, T=T, N=N, E=m['E'][i], S=np.tile([.5, 1.], (len(V), 1)))
    if m['bahan'] == 'voal' or m['bahan'] == 'ciput': q['E'] = q['E']*np.clip(m['warna'][i]/DASAR[1], .3, 1.4)
    elif m['bahan'] in ('kulit', 'dasar'): q['E'] = q['E']*(1 if m['nama'] == 'kepala' else np.clip(m['warna'][i]/DASAR[m['nama'] == 'dasar'], .3, 1.4))
    else: q['E'] = q['E']*m['warna'][i]
    L.append(q)
def terlihat(L):
    """Buang segitiga yang tidak mungkin terlihat dari sudut kamera yang diizinkan"""
    n0 = np.cumsum([0]+[len(l['V']) for l in L]); A = Sinar(np.concatenate([l['V'] for l in L]), np.concatenate([l['T']+o for l, o in zip(L, n0)]))
    for l in L:
        V, T = l['V'], l['T']; c = V[T]; n = np.cross(c[:, 1]-c[:, 0], c[:, 2]-c[:, 0]); n /= np.linalg.norm(n, axis=1, keepdims=True)+1e-12; ada = np.zeros(len(T), bool); maks = 128 if DI_KEPALA(l) else 97
        luas_ = np.linalg.norm(np.cross(c[:, 1]-c[:, 0], c[:, 2]-c[:, 0]), axis=1)/2; Br = [(1/3, 1/3, 1/3), (.7, .15, .15), (.15, .7, .15), (.15, .15, .7), (.46, .46, .08), (.08, .46, .46), (.46, .08, .46), (.9, .05, .05), (.05, .9, .05), (.05, .05, .9), (.25, .7, .05), (.7, .25, .05), (.05, .25, .7), (.05, .7, .25), (.25, .05, .7), (.7, .05, .25), (.5, .25, .25), (.25, .5, .25), (.25, .25, .5)]; P = [np.tensordot(b, c, (0, 1)) for b in Br]
        for p in (-14, 0, 14, 30, 50):
            for y in np.linspace(-maks, maks, 15):
                d = np.array([math.sin(math.radians(y))*math.cos(math.radians(p)), math.sin(math.radians(p)), math.cos(math.radians(y))*math.cos(math.radians(p))]); k = np.flatnonzero(~ada & (n@d > .01))
                for iq, q in enumerate(P):
                    if iq == 4: k = k[luas_[k] > .16]
                    if not len(k): break
                    t = A.jarak(q[k]+n[k]*.03, np.tile(d, (len(k), 1))); kena = t > 200; ada[k[kena]] = True; k = k[~kena]
        v = np.zeros(len(V), bool); v[T[ada]] = True; ada |= v[T].any(1); T = T[ada]; pakai = np.unique(T); peta = np.full(len(V), -1); peta[pakai] = np.arange(len(pakai)); l['T'] = peta[T]
        for k in ('V', 'N', 'E', 'S', 'bilah'):
            if k in l: l[k] = l[k][pakai]
    return [l for l in L if len(l['T'])]
j0 = sum(len(l['T']) for l in L); L = terlihat(L); kata('jaring ringan', j0, '->', sum(len(l['T']) for l in L), {l['nama']: len(l['T']) for l in L if len(l['T']) > 600})
# ---------- langkah 3b: peta UV ----------
import bpy
P = [l for l in L if l['bahan'] in ATLAS_]; n0 = np.cumsum([0]+[len(l['V']) for l in P]); V, N = (np.concatenate([l[k] for l in P]) for k in ('V', 'N')); T = np.concatenate([l['T']+o for l, o in zip(P, n0)]); bg = np.concatenate([np.full(len(l['T']), i) for i, l in enumerate(P)])
bpy.ops.wm.read_factory_settings(use_empty=True); me = bpy.data.meshes.new('u'); me.from_pydata(V.tolist(), [], T.tolist()); o = bpy.data.objects.new('u', me); bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.objects.active = o; o.select_set(True); me.uv_layers.new(name='uv')
def uv_alami(l, h):
    """UV asli pola kain (cm) untuk sisi luar; tepi dan sisi dalam dibiarkan untuk pemetaan otomatis"""
    q = max(1, len(h['V'])//120000); Vh, Nh, Uh = h['V'][::q].astype(float), h['N'][::q].astype(float), h['uv'][::q].astype(float); i = cKDTree(np.c_[Vh, Nh*1.2]).query(np.c_[l['V'], l['N']*1.2])[1]; U = Uh[i][l['T']]
    for k in (0, 1):
        lb = np.ptp(Uh[:, k]); lo = U[..., k].max(1)-U[..., k].min(1) > lb*.5; U[lo, :, k] += np.where(U[lo, :, k] < Uh[:, k].min()+lb*.5, lb, 0)
    c = l['V'][l['T']]; n = np.cross(c[:, 1]-c[:, 0], c[:, 2]-c[:, 0]); a3 = np.linalg.norm(n, axis=1)/2; a, b = U[:, 1]-U[:, 0], U[:, 2]-U[:, 0]; a2 = (a[:, 0]*b[:, 1]-a[:, 1]*b[:, 0])/2; tanda = np.sign(a2.sum()); r = a2*tanda/np.maximum(a3, 1e-9); return U, (r > .10) & (r < 8)
HN = {h['nama']: h for h in H}; Ua = np.zeros((len(T), 3, 2)); alami = np.zeros(len(T), bool); j = 0
for l in P:
    k = len(l['T']); h = HN[l['nama']]
    if h['uv'] is not None and k > 40: Ua[j:j+k], alami[j:j+k] = uv_alami(l, h)
    j += k
POLA = np.concatenate([np.full(len(l['T']), HN[l['nama']]['uv'] is not None and len(l['T']) > 40) for l in P]); buang = POLA & ~alami; o_ = 0
for l in P:      # segitiga tepi diterangi per titik: ambil nilai tengah sekitarnya supaya tidak ada bercak gelap
    k = len(l['T']); v = np.unique(l['T'][(POLA & ~alami)[o_:o_+k]]); o_ += k
    if len(v): m = next(x for x in M if x['nama'] == l['nama']); i = cKDTree(m['V']).query(l['V'][v], k=min(18, len(m['V'])))[1]; md = np.median(m['E'][i], axis=1); w = m['warna'][i].mean(1); md = md*(np.clip(w/DASAR[1], .3, 1.4) if l['bahan'] in ('voal', 'ciput') else w); l['E'][v] = np.maximum(l['E'][v], md*.72)
kata('segitiga ber-UV pola', alami.sum(), 'otomatis', (~POLA).sum(), 'tepi', buang.sum())
me.polygons.foreach_set('select', ~POLA); me.edges.foreach_set('select', np.zeros(len(me.edges), bool)); me.vertices.foreach_set('select', np.zeros(len(me.vertices), bool)); bpy.context.tool_settings.mesh_select_mode = (False, False, True); me.uv_layers[0].data.foreach_set('uv', (Ua*.01).astype(F4).ravel())
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.uv.smart_project(angle_limit=math.radians(74), island_margin=0., area_weight=.2, correct_aspect=False, scale_to_bounds=False); bpy.ops.object.mode_set(mode='OBJECT')
U = np.empty(len(me.loops)*2, F4); me.uv_layers[0].data.foreach_get('uv', U); U = U.reshape(-1, 3, 2).astype(float); print('periksa alami tetap:', np.abs(U[alami]-Ua[alami]*.01).max() if alami.any() else '-')
def silang(U): a, b = U[:, 1]-U[:, 0], U[:, 2]-U[:, 0]; return np.abs(a[:, 0]*b[:, 1]-a[:, 1]*b[:, 0])/2
def pulau(U, T):
    """Nomor pulau tiap segitiga: segitiga yang berbagi rusuk dengan UV yang sama"""
    k = np.c_[T.reshape(-1), np.round(U.reshape(-1, 2)*1e5).astype(np.int64)]; _, w = np.unique(k, axis=0, return_inverse=True); w = w.reshape(-1, 3); n = w.max()+1; g = sp.coo_matrix((np.ones(len(w)*2), (np.r_[w[:, 0], w[:, 1]], np.r_[w[:, 1], w[:, 2]])), (n, n)); from scipy.sparse.csgraph import connected_components; return connected_components(g, False)[1][w[:, 0]]
pl_ = pulau(U, T); np_ = pl_.max()+1; c = V[T]; n = np.cross(c[:, 1]-c[:, 0], c[:, 2]-c[:, 0]); a3 = np.linalg.norm(n, axis=1)/2; a2 = silang(U); nz = np.bincount(pl_, n[:, 2]/2, np_)/np.maximum(np.bincount(pl_, a3, np_), 1e-9); s3, s2 = np.bincount(pl_, a3, np_), np.bincount(pl_, a2, np_); tp = np.bincount(pl_, buang, np_) > 0; skala = np.sqrt(s3/np.maximum(s2, 1e-12))*np.interp(nz, [-.9, -.3, .1, .6], [.35, .5, .85, 1.]); 
ct = np.stack([np.bincount(pl_, U.mean(1)[:, k], np_)/np.bincount(pl_, minlength=np_) for k in (0, 1)], 1); U = (U-ct[pl_][:, None])*skala[pl_][:, None, None]*.01+ct[pl_][:, None]; U[buang] = 0; U[buang, 1, 0] = 1e-6; U[buang, 2, 1] = 1e-6; kata('pulau', np_-tp.sum(), 'luas', round(s3[~tp].sum()), 'cm2')
me.uv_layers[0].data.foreach_set('uv', U.astype(F4).ravel()); me.polygons.foreach_set('select', ~buang); me.edges.foreach_set('select', np.zeros(len(me.edges), bool)); me.vertices.foreach_set('select', np.zeros(len(me.vertices), bool)); bpy.ops.object.mode_set(mode='EDIT');  bpy.ops.uv.pack_islands(rotate=True, scale=True, margin_method='FRACTION', margin=3.2/ATLAS, shape_method='CONCAVE'); bpy.ops.object.mode_set(mode='OBJECT')
U = np.empty(len(me.loops)*2, F4); me.uv_layers[0].data.foreach_get('uv', U); U = U.reshape(-1, 3, 2).astype(float); a2 = silang(U); kata('peta terisi', round(a2.sum()*100, 1), '%, piksel per cm', round(math.sqrt(a2[~buang].sum()/a3[~buang].sum())*ATLAS, 1), 'rentang', U.min().round(3), U.max().round(3)); pickle.dump(dict(L=L, P=[l['nama'] for l in P], U=U, T=T, V=V, N=N, bg=bg, buang=buang), open(f'simpan/{siapa}_ringan.pkl', 'wb'))
