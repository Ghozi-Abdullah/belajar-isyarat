"""Mengemas pahatan menjadi berkas biner kecil untuk web, lengkap dengan bayangan lipatan (AO) dan titik sentuh tubuh.
Pakai: python alat/tokoh/kemas.py [raka naya lila tangan]"""
from tokoh import *
import tangan, json, gzip, sys, os
from pathlib import Path
OUT = Path(os.environ.get('KELUARAN') or Path(__file__).resolve().parents[2]/'assets'/'tokoh'); OUT.mkdir(parents=True, exist_ok=True)
MAT = dict(kulit=0, rambut=1, hias=2, jaket=3, kaus=4, celana=5, bot=6, sol=7, kancing=8)
BADAN = [('leher', leher, 'kulit', 420), ('jaket', jaket, 'jaket', 7600), ('kancing', kancing, 'kancing', 620), ('kaus', kaus, 'kaus', 1500), ('celana', celana, 'celana', 1700), ('bot', bot, 'bot', 2100), ('sol', lambda: bot(sol=True), 'sol', 900)]
KEPALA = dict(raka=[('kepala', kepala, 'kulit', 3600), ('rambut', rambut_raka, 'rambut', 12500)], naya=[('kepala', lambda: kepala(telinga=False), 'kulit', 2600), ('kerudung', kerudung, 'rambut', 6500), ('ciput', ciput, 'hias', 900)], lila=[('kepala', kepala, 'kulit', 3600), ('rambut', rambut_lila, 'rambut', 11500), ('ikat', ikat_lila, 'hias', 900)])
simpan = {}
def kisi(nama, f):
    if nama not in simpan: simpan[nama] = f()
    return simpan[nama]
def ruang(daftar, h=.4):
    """Jarak ke permukaan terdekat dari gabungan semua bagian, di luar badan"""
    U = Kisi((-27, -44, -26), (27, 49, 27), h); S, x, y, z = U.ptg(); X = np.stack(np.broadcast_arrays(x, y, z), -1).reshape(-1, 3); d = np.full(len(X), 50, F)
    for g in daftar: hi = g.lo+(g.n-1)*g.h; m = np.all((X >= g.lo) & (X <= hi), 1); d[m] = np.minimum(d[m], g.nilai(X[m]))
    isi = d.reshape(U.n) < 0; U.d = (ndi.distance_transform_edt(~isi)*h-.5*h).astype(F); return U
def teduh(U, V, N):
    a = np.where(np.abs(N[:, 1:2]) < .9, np.array([[0, 1., 0]]), np.array([[1., 0, 0]])); T = np.cross(a, N); T /= np.linalg.norm(T, axis=1, keepdims=True); B = np.cross(N, T); jml = np.zeros(len(V)); bb = 0
    for miring, n in ((0, 1), (38, 6), (64, 8)):
        for i in range(n):
            f = 2*math.pi*i/max(n, 1)+miring; c, s = math.cos(math.radians(miring)), math.sin(math.radians(miring)); D = c*N+s*(math.cos(f)*T+math.sin(f)*B); lihat = np.ones(len(V))
            for t in (.7, 1.3, 2.2, 3.5, 5.5, 8.5, 12.5): lihat = np.minimum(lihat, np.clip((U.nilai(V+N*.25+D*t)+.12*t)/(t*.52), 0, 1))
            jml += lihat*c; bb += c
    return np.clip(jml/bb, 0, 1)
def urut(T, nv):
    """Urutkan segitiga menurut simpul terkecil supaya berkas lebih mudah dimampatkan, dan nomori ulang simpul menurut pemakaian"""
    peta = np.full(nv, -1); k = 0; T = T[np.argsort(T.min(1))]
    for i in T.ravel():
        if peta[i] < 0: peta[i] = k; k += 1
    return peta[T], np.argsort(peta)[np.sum(peta < 0):] if (peta < 0).any() else np.argsort(peta)
def tulis(nama, potong, info, ekstra=None):
    lo = np.array([-27, -46, -27.]) if ekstra is None else np.array([-11, -6, -6.]); uk = np.array([54, 96, 54.]) if ekstra is None else np.array([23, 29, 13.]); badan = []; kepala_ = dict(info, lo=lo.tolist(), uk=uk.tolist(), bagian=[]); s = 0
    for p in potong:
        V, T, N = p['V'], p['T'], p['N']; T, o = urut(T, len(V)); V, N = V[o], N[o]; n = len(V); q = np.round((V-lo)/uk*65535).astype('<u2'); a = np.zeros((n, 12 if ekstra is None else 20), 'u1'); a[:, :6] = q.view('u1').reshape(n, 6); a[:, 6] = p['a'][o]; a[:, 7] = p['b'][o]; a[:, 8:11] = np.round(np.clip(N, -1, 1)*127).astype('i1').view('u1')
        if ekstra is not None: a[:, 12:16] = p['I'][o]; w = np.floor(p['w'][o]*255); w[:, 0] += 255-w.sum(1); a[:, 16:20] = w
        t = T.ravel().astype(np.int32); d = np.diff(t, prepend=0); z = ((d << 1) ^ (d >> 31)).astype('<u2'); assert n < 32768
        va = a.T.copy()                                                                      # disimpan per kolom supaya mampat
        kepala_['bagian'].append(dict(nama=p['nama'], n=n, i=len(t), pos=s)); badan += [va.tobytes(), z.view('u1').reshape(-1, 2).T.tobytes()]; s += va.nbytes+z.nbytes
    js = json.dumps(kepala_, separators=(',', ':')).encode(); js += b' '*(-len(js) % 4); isi = len(js).to_bytes(4, 'little')+js+b''.join(badan); m = gzip.compress(isi, 9, mtime=0); open(f'{OUT}/{nama}.bin', 'wb').write(m); print(nama, 'mentah', len(isi)//1024, 'KB, mampat', len(m)//1024, 'KB', [(b['nama'], b['n'], b['i']//3) for b in kepala_['bagian']], flush=True)
def tempat(kp, bd, kl):
    """Titik sentuh untuk tangan kanan: tembak sinar ke permukaan"""
    def sinar(G, asal, arah):
        p = np.array(asal, float); u = lnorm(arah)
        for _ in range(900):
            d = min(float(g.nilai(p[None])[0]) if np.all((p >= g.lo) & (p <= g.lo+(g.n-1)*g.h)) else 50 for g in G)
            if d < .03: break
            p = p+u*min(max(d*.6, .03), .5)
        return [round(float(v), 2) for v in p]
    depan = lambda G, x, y: sinar(G, (x, y, 26), (0, 0, -1)); semua = kp+bd
    return dict(dahi=depan(kp, 0, 24.6), dahiKanan=depan(kp, -6.6, 24.6), pelipis=sinar(kp, (-26, 22.8, 9.5), (.86, -.02, -.42)), telinga=sinar(kp, (-26, 15.2, -.6), (1, 0, 0)), pipi=depan([kl], -8.0, 11.6), hidung=depan([kl], 0, 12.7), mata=depan([kl], -6.5, 17.2), mulut=depan([kl], 0, 9.3), dagu=depan(semua, 0, 6.3), leher=depan(semua, 0, 1.6), ubun=sinar(kp, (0, 48, 5.5), (0, -1, 0)), bahu=depan(semua, -9.0, -2.2), bahuLain=depan(semua, 9.0, -2.2), dada=depan(semua, 0, -9), dadaKanan=depan(semua, -5.8, -8), dadaKiri=depan(semua, 5.8, -8), perut=depan(semua, 0, -18), pinggang=[-12.5, -19, 5], netral=[-16.5, -9.5, 18.5], tengah=[0, -9.5, 21.5], samping=[-21, -4, 15])
if __name__ == '__main__':
    pilih = sys.argv[1:] or ['raka', 'naya', 'lila', 'tangan']; t0 = time.time()
    if 'tangan' in pilih:
        g, Q = tangan.bangun(); V, T, N = g.jaring(6000, .5); I, w, jari, sj = tangan.tulang(V, Q, T); print('tangan segitiga', len(T)); tulis('tangan', [dict(nama='tangan', V=V, T=T, N=N, a=jari.astype('u1'), b=np.clip(np.round((sj+8)*16), 0, 255).astype('u1'), I=I.astype('u1'), w=w)], {}, True)
    for n in [p for p in pilih if p != 'tangan']:
        K = [(a, kisi((n if a in ('rambut', 'kepala') else '')+a, f), m, t) for a, f, m, t in KEPALA[n]]; B = [(a, kisi(a, f), m, t) for a, f, m, t in BADAN]; U = ruang([q[1] for q in K+B]); potong = []
        for nama, isi in (('kepala', K), ('badan', B)):
            VV, TT, NN, A, M = [], [], [], [], []; s = 0
            for a, g, m, t in isi:
                V, T, N = g.jaring(t, .5 if a in ('rambut', 'jaket', 'kancing') else .7); ao = teduh(U, V, N); d = U.nilai(V+N*.9); VV.append(V); TT.append(T+s); NN.append(N); A.append(ao); M.append(np.full(len(V), MAT[m])); s += len(V)
            potong.append(dict(nama=nama, V=np.concatenate(VV), T=np.concatenate(TT), N=np.concatenate(NN), a=np.concatenate(M).astype('u1'), b=np.round(np.concatenate(A)*255).astype('u1')))
        tulis(n, potong, dict(tempat=tempat([q[1] for q in K], [q[1] for q in B], K[0][1]))); print('   ', n, round(time.time()-t0, 1), 's', flush=True)
