"""Mengemas pahatan menjadi berkas biner kecil untuk web, lengkap dengan bayangan lipatan dan titik sentuh tubuh.
Pakai: python alat/tokoh/kemas.py [raka naya lila tangan]"""
from tokoh import *
import tangan, json, gzip, sys, os, time, cahaya
from pathlib import Path
OUT = Path(os.environ.get('KELUARAN') or Path(__file__).resolve().parents[2]/'assets'/'tokoh'); OUT.mkdir(parents=True, exist_ok=True)
def urut(T, nv):
    """Urutkan segitiga menurut simpul terkecil supaya berkas lebih mudah dimampatkan, dan nomori ulang simpul menurut pemakaian"""
    peta = np.full(nv, -1); k = 0; T = T[np.argsort(T.min(1), kind='stable')]
    for i in T.ravel():
        if peta[i] < 0: peta[i] = k; k += 1
    return peta[T], np.argsort(peta)[np.sum(peta < 0):] if (peta < 0).any() else np.argsort(peta)
def pangkas(p, A):
    """Buang segitiga yang tertimbun: tidak ada sinar yang lolos dari ketiga sudut maupun titik tengahnya, jadi tidak mungkin terlihat"""
    T = p['T']; ada = (p['lolos'][T] > 0).any(1); c = np.flatnonzero(~ada); V, N = p['V'], p['N']
    for b in ((1/3, 1/3, 1/3), (.6, .2, .2), (.2, .6, .2), (.2, .2, .6)): n = np.tensordot(b, N[T[c]], (0, 1)); n /= np.linalg.norm(n, axis=1, keepdims=True)+1e-9; ada[c] |= teduh(A, np.tensordot(b, V[T[c]], (0, 1)), n, 64)[1] > 0
    for _ in range(1): v = np.zeros(len(V), bool); v[T[ada]] = True; ada |= v[T].any(1)      # sisakan pinggiran supaya tidak ada celah
    T = T[ada]; pakai = np.unique(T); peta = np.full(len(V), -1); peta[pakai] = np.arange(len(pakai)); return dict(p, T=peta[T], **{k: p[k][pakai] for k in 'VNabsE'})
def tulis(nama, potong, info, tangan_=False):
    lo, uk = (np.array([-11, -6, -6.]), np.array([23, 29, 13.])) if tangan_ else (np.array([-30, -46, -30.]), np.array([60, 96, 60.])); badan = []; kp = dict(info, lo=lo.tolist(), uk=uk.tolist(), bagian=[]); s = 0
    for p in potong:
        V, T, N = p['V'], p['T'], p['N']; T, o = urut(T, len(V)); V, N = V[o], N[o]; n = len(V); assert n < 65536 and V.min() > -46; q = np.round((V-lo)/uk*65535).astype('<u2'); a = np.zeros((n, 20 if tangan_ else 16), 'u1'); a[:, :6] = q.view('u1').reshape(n, 6); a[:, 6] = p['a'][o]; a[:, 7] = p['b'][o]; a[:, 8:11] = np.round(np.clip(N, -1, 1)*127).astype('i1').view('u1')
        if tangan_: a[:, 11] = p['k'][o]; a[:, 12:16] = p['I'][o]; w = np.floor(p['w'][o]*255); w[:, 0] += 255-w.sum(1); a[:, 16:20] = w
        else: a[:, 11:13] = p['s'][o]; a[:, 13:16] = p['E'][o]
        t = T.ravel().astype(np.int32); d = np.diff(t, prepend=0); z = ((d << 1) ^ (d >> 31)); assert z.max() < 65536, z.max(); z = z.astype('<u2'); va = a.T.copy(); kp['bagian'].append(dict(nama=p['nama'], n=n, i=len(t), pos=s)); badan += [va.tobytes(), z.view('u1').reshape(-1, 2).T.tobytes()]; s += va.nbytes+z.nbytes
    js = json.dumps(kp, separators=(',', ':')).encode(); js += b' '*(-len(js) % 4); isi = len(js).to_bytes(4, 'little')+js+b''.join(badan); m = gzip.compress(isi, 9, mtime=0); (OUT/f'{nama}.bin').write_bytes(m); print(nama, 'mentah', len(isi)//1024, 'KB, mampat', len(m)//1024, 'KB', [(b['nama'], b['n'], b['i']//3) for b in kp['bagian']], flush=True)
def tempat(KP, SM, KL):
    """Titik sentuh untuk tangan kanan: tembak sinar ke permukaan. KP kepala, SM semua, KL kulit wajah"""
    def sinar(A, asal, u): u = lnorm(u); d = float(A.jarak([asal], [u])[0]); return [round(float(v), 2) for v in np.array(asal)+u*min(d, 60)]
    depan = lambda A, x, y: sinar(A, (x, y, 40), (0, 0, -1))
    return dict(dahi=depan(KP, 0, 22.4), dahiKanan=depan(KP, -6.6, 22.8), pelipis=sinar(KP, (-40, 20.4, 14.5), (.90, -.01, -.42)), telinga=sinar(KP, (-40, 13.6, -.8), (1, 0, 0)), pipi=depan(KL, -8.2, 10.4), hidung=depan(KL, 0, 11.0), mata=depan(KL, -6.6, 15.0), mulut=depan(KL, 0, 8.5), dagu=depan(SM, 0, 5.9), leher=depan(SM, 0, 1.6), ubun=sinar(KP, (0, 60, 5.5), (0, -1, 0)), bahu=depan(SM, -9.0, -2.2), bahuLain=depan(SM, 9.0, -2.2), dada=depan(SM, 0, -9), dadaKanan=depan(SM, -5.8, -8), dadaKiri=depan(SM, 5.8, -8), perut=depan(SM, 0, -18), pinggang=[-12.5, -19, 5])
if __name__ == '__main__':
    pilih = sys.argv[1:] or ['raka', 'naya', 'lila', 'tangan']; t0 = time.time(); import rupa
    if 'tangan' in pilih:
        g, Q = tangan.bangun(); V, T, N = g.jaring(9000, .5); I, w, jari, sj = tangan.tulang(V, Q, T); tulis('tangan', [dict(nama='tangan', V=V, T=T, N=N, a=jari.astype('u1'), b=np.clip(np.round((sj+8)*16), 0, 255).astype('u1'), I=I.astype('u1'), w=w, k=np.round(tangan.kuku(V, N, Q)*255).astype('u1'))], {}, True)
    for n in [p for p in pilih if p != 'tangan']:
        bagian = {k: [(m, M) for m, M in rupa.rupa(n, k)] for k in ('kepala', 'badan')}; semua = [M for k in bagian for m, M in bagian[k]]; VA, TA, NA, _ = gabung(semua); A = Sinar(VA, TA); potong = []; aa = np.concatenate([np.full(len(M[0]), m) for k in bagian for m, M in bagian[k]])
        E = cahaya.cahaya(VA, TA, NA, aa, int(os.environ.get('SAMPEL', 64)), **(dict(sela=(.17, .155, .15)) if n == 'naya' else {})); E = np.round(np.sqrt(np.clip(E/2, 0, 1))*255).astype('u1'); m0 = 0   # kepala dan badan sekaligus, supaya bayangan dan pantulannya saling mengenai
        for k, isi in bagian.items():
            V, T, N, S = gabung([M for m, M in isi]); a = np.concatenate([np.full(len(M[0]), m) for m, M in isi]); ao, lolos = teduh(A, V, N, 160); potong.append(dict(lolos=lolos, E=E[m0:m0+len(V)], nama=k, V=V, T=T, N=N, a=a.astype('u1'), b=np.round(ao*255).astype('u1'), s=np.round(np.clip(S, 0, 1)*255).astype('u1'))); potong[-1] = pangkas(potong[-1], A); m0 += len(V)
        q = lambda L: Sinar(*gabung(L)[:2]); tulis(n, potong, dict(tempat=dict(puncak=[0, round(float(max(M[0][:, 1].max() for m, M in bagian['kepala'])), 1), 0], **tempat(q([M for m, M in bagian['kepala']]), A, q([bagian['kepala'][0][1]]))))); print('   ', n, round(time.time()-t0, 1), 's', flush=True)
