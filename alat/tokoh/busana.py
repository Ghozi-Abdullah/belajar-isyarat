"""Alat bersama untuk baju ketiga tokoh: penampung bagian, tubuh penabrak, lengan, dan warna pudar."""
import numpy as np, math, pickle, time
import kain as kn, pola as pl, studio as st
from pola import Lembar, ss, ellip, satuan
from pahat import *
from rambut import spl
from scipy.ndimage import gaussian_filter as gfl, gaussian_filter1d as gf1
class Lemari:
    def __init__(s, nama): s.nama = nama; s.B = []; s.J = []; s.t = time.time()
    def tambah(s, nama, V, Q, bahan, uv=None, warna=None, tebal=0., sub=0): s.B.append(dict(nama=nama, V=np.asarray(V, 'f4'), Q=np.asarray(Q, 'i4'), bahan=bahan, uv=None if uv is None else np.asarray(uv, 'f4'), warna=None if warna is None else np.asarray(warna, 'f4'), tebal=tebal, sub=sub))
    def lembar(s, nama, L, bahan, warna=None, **q): s.tambah(nama, L.V.reshape(-1, 3), L.sisi(), bahan, L.cm().reshape(-1, 2), None if warna is None else np.broadcast_to(warna, L.V.shape).reshape(-1, 3), **q)
    def jahit(s, *a, **q): s.J.append(pl.jahit(*a, **q))
    def titik(s, nama, *P): s.tambah(nama, np.stack(P), np.zeros((0, 4)), 'titik')
    def simpan(s, benang='benang'):
        if s.J: V, Q = pl.gabung(s.J); s.tambah('jahitan', V, Q, benang)
        pickle.dump(s.B, open(f'simpan/{s.nama}_baju.pkl', 'wb')); print(s.nama, len(s.B), 'bagian', sum(len(b['Q']) for b in s.B), 'sisi', round(time.time()-s.t, 1), 'dtk')
def pudar(L, dasar, terang, gelap, k=5., kuat=2.2): a = np.clip(L.aus(k)*kuat, -1, 1)[..., None]; c, t, g = st.lin(dasar), st.lin(terang), st.lin(gelap); return np.where(a > 0, c+(t-c)*a, c+(g-c)*(-a))
BAHU, SIKU, PERGELANGAN = np.array([8.4, -3.5, -.3]), np.array([13.1, -9.6, -.5]), np.array([14.6, -15.6, 2.0])
def tubuh(h=.35, kaki=3.4, pinggul=9.6):
    g = Kisi((-20, -33, -11), (20, 5, 12), h); g.tambah(lonjong((0, -8.5, 0), (pinggul, 9.6, 6.3), 2.5)); g.tambah(ruas((0, -2, -.4), 3.6, (0, 4, -.4), 3.2), 2.); g.tambah(cermin(ruas(BAHU, 2.7, SIKU, 2.5)), 1.); g.tambah(cermin(ruas(SIKU, 2.5, PERGELANGAN, 2.0)), .8); g.tambah(cermin(ruas((4.4, -15, 0), 4.0 if kaki > 3 else kaki, (5.2, -29, .2), kaki)), 1.); return g.jaring(9000, .8)[:2]
def riak(V, a, biji):
    """Gangguan halus supaya kain mau terlipat, tidak sekadar mengempis rata"""
    r = np.random.default_rng(biji); out = np.zeros_like(V)
    for _ in range(9): k = r.normal(size=3)*1.1; out += a/3*np.sin(V@k+r.uniform(0, 6.28))[:, None]*lnorm(r.normal(size=3))
    return out
def badan_tabung(kaku, y, hs, rx, rz, n=130, zc=-.3, p=2.3, regang=1.02, mekar=.02, tekanan=.3, lentur=.6, leher=.9, atas=16, halus=1.2, **q):
    """Badan baju tanpa bukaan: tabung dari leher ke bawah"""
    m = len(y); th = np.linspace(0, 2*np.pi, n, endpoint=False); rx, rz = gf1(np.interp(-y, hs, rx), 2., mode='nearest'), gf1(np.interp(-y, hs, rz), 2., mode='nearest'); X, Z = ellip(th[None], rx[:, None], rz[:, None], p); V = np.stack([X, np.tile(y[:, None], (1, n))-leher*np.clip(np.cos(th), -1, 1)*ss(-1, 3, y)[:, None], Z+zc], -1); L = Lembar(V, True); jp = np.zeros((m, n)); jp[:atas] = np.linspace(1, .1, atas)[:, None]; jp[:3] = 1; jp[-2:] = 1; ist = V.copy(); ist[..., 1] = y[0]+(V[..., 1]-y[0])*regang
    W = kn.simulasi(V.reshape(-1, 3)+riak(V.reshape(-1, 3), .06, 5), L.sisi(), jp.ravel(), kaku, mekar=mekar, tekanan=tekanan, bingkai=36, berat=.6, lentur=lentur, istirahat=ist.reshape(-1, 3), catat=True, **q).reshape(m, n, 3); return Lembar(np.stack([gfl(W[..., k], (halus, halus), mode=('nearest', 'wrap')) for k in range(3)], -1), True)
def lengan(kaku, z, R, C=None, regang=1.22, n=96, m=66, biji=7, tekanan=.16, lentur=.45):
    mr = lambda A: A*np.array([z, 1, 1]); C = spl(C or [(6.9, -2.9, -.3), (9.9, -4.8, -.5), (12.6, -8.6, -.6), (14.0, -12.0, .2), (14.7, -14.9, 1.7)], np.linspace(0, 1, m)); u = np.linspace(0, 1, m); R = np.interp(u, *R); V, Q, U = kn.tabung(mr(C), R, n, atas=(0, 0, 1)); ist, _, _ = kn.tabung(mr(C*regang), R*1.05, n, atas=(0, 0, 1)); V = V+riak(V, .12, biji+z); jp = np.where((U[:, 1] < .04) | (U[:, 1] > .965), 1., 0.); W = kn.simulasi(V, Q, jp, kaku, mekar=0., tekanan=tekanan, bingkai=44, berat=.5, lentur=lentur, tegang=16, istirahat=ist, catat=True); return Lembar(W.reshape(m, n, 3), True), mr(C)
def manset(S, C, bahan_, lemari, nama, lebar=.5, tinggi=1.5, rib=0, masuk=.35, amp=.10):
    """Pita di ujung lengan; rib = jumlah garis rib"""
    P = S.V[-3]; ct = P.mean(0); Tg = satuan(C[-1]-C[-6]); Nl = satuan((P-ct)-((P-ct)@Tg)[:, None]*Tg); k = 26 if rib else 34; prof = pl.bulat(lebar, tinggi, min(lebar, .45), 7); V, Q = pl.pita(P+Tg*masuk-Nl*.05, Nl, np.tile(-Tg, (len(P), 1)), prof, True)
    if rib: a = np.linspace(0, 2*np.pi, len(P), endpoint=False); g = amp*(np.abs(np.cos(a*rib/2))**.7-.6); V = V.reshape(len(P), -1, 3)+(g[:, None]*(prof[None, :, 0] > -.1))[..., None]*Nl[:, None]; V = V.reshape(-1, 3)
    lemari.tambah(nama, V, Q, bahan_, sub=0 if rib else 1); return P, Nl, Tg
