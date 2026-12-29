"""Mengemas jaring tangan bertulang menjadi simpan/utuh/tangan.bin, sebelum diringankan padatkan.mjs. Pakai: python kemas_tangan.py"""
from pahat import *
import tangan, json, gzip, os
from pathlib import Path
OUT = Path(os.environ.get('KELUARAN') or Path(__file__).resolve().parent/'simpan'/'utuh'); OUT.mkdir(parents=True, exist_ok=True)
def urut(T, nv):
    """Urutkan segitiga menurut simpul terkecil supaya berkas lebih mudah dimampatkan, dan nomori ulang simpul menurut pemakaian"""
    peta = np.full(nv, -1); k = 0; T = T[np.argsort(T.min(1), kind='stable')]
    for i in T.ravel():
        if peta[i] < 0: peta[i] = k; k += 1
    return peta[T], np.argsort(peta)[np.sum(peta < 0):] if (peta < 0).any() else np.argsort(peta)
g, Q = tangan.bangun(); V, T, N = g.jaring(9000, .5); I, w, jari, sj = tangan.tulang(V, Q, T); kuku = np.round(tangan.kuku(V, N, Q)*255).astype('u1'); T, o = urut(T, len(V)); V, N = V[o], N[o]; n = len(V); lo, uk = np.array([-11, -6, -6.]), np.array([23, 29, 13.])
a = np.zeros((n, 20), 'u1'); a[:, :6] = np.round((V-lo)/uk*65535).astype('<u2').view('u1').reshape(n, 6); a[:, 6] = jari[o].astype('u1'); a[:, 7] = np.clip(np.round((sj+8)*16), 0, 255).astype('u1')[o]; a[:, 8:11] = np.round(np.clip(N, -1, 1)*127).astype('i1').view('u1'); a[:, 11] = kuku[o]; a[:, 12:16] = I.astype('u1')[o]; b = np.floor(w[o]*255); b[:, 0] += 255-b.sum(1); a[:, 16:20] = b
t = T.ravel().astype(np.int32); d = np.diff(t, prepend=0); z = ((d << 1) ^ (d >> 31)).astype('<u2'); kp = dict(lo=lo.tolist(), uk=uk.tolist(), bagian=[dict(nama='tangan', n=n, i=len(t), pos=0)]); js = json.dumps(kp, separators=(',', ':')).encode(); js += b' '*(-len(js) % 4)
m = gzip.compress(len(js).to_bytes(4, 'little')+js+a.T.copy().tobytes()+z.view('u1').reshape(-1, 2).T.tobytes(), 9, mtime=0); (OUT/'tangan.bin').write_bytes(m); print('tangan', n, 'titik', len(T), 'segitiga', len(m)//1024, 'KB')
