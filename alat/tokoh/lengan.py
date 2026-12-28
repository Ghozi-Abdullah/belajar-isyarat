"""Lengan baju untuk web: disimulasikan lurus sepanjang 20 cm, lalu dibuka menjadi peta (keliling x panjang): jari-jari, relief halus, dan warna."""
import sys, numpy as np, math, pickle, scipy.ndimage as ndi
import kain as kn, pola as pl, studio as st
from busana import *
from untai import Sinar
siapa = sys.argv[1]; PJ = 20.; LV, LU = 1024, 512
def bangun():
    s = Lemari('lengan_'+siapa); n = 96; m = 90; u = np.linspace(0, 1, m); C = np.stack([0*u, -PJ*u, 0*u], 1); g = Kisi((-6, -24, -6), (6, 3, 6), .3); g.tambah(ruas((0, 2, 0), 2.9, (0, -22, 0), 2.3)); kaku = g.jaring(3000, .8)[:2]
    RR = ([0, .12, .45, .78, .91, 1], [4.3, 4.65, 4.5, 4.35, 3.75, 3.1]) if siapa == 'raka' else ([0, .12, .45, .78, .91, 1], [4.3, 4.75, 4.85, 4.95, 4.1, 3.0]); R = np.interp(u, *RR); V, Q, U = kn.tabung(C, R, n, atas=(0, 0, 1)); ist, _, _ = kn.tabung(C*1.30, R*1.05, n, atas=(0, 0, 1)); V = V+riak(V, .16, dict(raka=4, lila=9, naya=13)[siapa]); V[:, 0] += .10*np.sin(V[:, 1]*.9+1); jp = np.where((U[:, 1] < .04) | (U[:, 1] > .965), 1., 0.); W = kn.simulasi(V, Q, jp, kaku, mekar=0., tekanan=.17 if siapa == 'raka' else .30, bingkai=48, berat=.35, lentur=.45 if siapa == 'raka' else .8, tegang=16, istirahat=ist, catat=True); S = Lembar(W.reshape(m, n, 3), True)
    if siapa == 'raka':
        K = S.rapat(4); s.lembar('lengan', K, 'denim', pudar(K, '#8A9DAF', '#C3CED6', '#677D91', 9, 2.4)); Ns = K.normal()
        for v in (.150, .172, .835, .857): s.J.append(pl.jahit(K, [(K.m*v, 0), (K.m*v, K.n-1)], Ns, rapat=500))
        P = S.V[-4]; ct = P.mean(0); Tg = np.array([0, -1., 0]); Nl = satuan((P-ct)*[1, 0, 1]); V, Q = pl.pita(P+Tg*.35-Nl*.05, Nl, np.tile(-Tg, (len(P), 1)), pl.bulat(.95, 1.35, .9, 8), True); s.tambah('manset', V, Q, 'domba', sub=1)
    else: s.lembar('lengan', pl.rajut(S.rapat(5), 40, .60, .18), 'wol'); manset(S.rapat(4), C, 'wol', s, 'manset', .55, 1.6, rib=46, amp=.12)
    if s.J: V, Q = pl.gabung(s.J); s.tambah('jahitan', V, Q, 'benang')
    return s.B
B = bangun(); import bpy, adegan as A
st.mulai(1, 32, 32); H = []
for b in B:
    V, Q = b['V'].astype(float), b['Q']; w = b['warna']; w = np.tile(st.lin(A.BAHAN[b['bahan']]['warna']), (len(V), 1)) if w is None else w
    if b['bahan'] == 'domba':
        o = st.objek('d', V, Q, st.bahan('d', '#ffffff')); md = o.modifiers.new('s', 'SUBSURF'); md.levels = md.render_levels = 2; bpy.context.view_layer.update(); me = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); W = np.empty(len(me.vertices)*3, 'f4'); me.vertices.foreach_get('co', W); W = W.reshape(-1, 3)/st.SK; W = np.stack([W[:, 0], W[:, 2], -W[:, 1]], 1).astype(float); me.calc_loop_triangles(); T = np.empty(len(me.loop_triangles)*3, 'i4'); me.loop_triangles.foreach_get('vertices', T); T = T.reshape(-1, 3); V, _ = pl.bulu_domba(W, pl.normal_titik(W, T)); w = np.tile(w[:1], (len(V), 1))
    else: T = np.r_[Q[:, [0, 1, 2]], Q[:, [0, 2, 3]]]; T = T[(T[:, 1] != T[:, 2]) & (T[:, 0] != T[:, 2])]
    H.append((b['bahan'], np.asarray(V, 'f4'), T, np.asarray(w, 'f4')))
yb = min(V[:, 1].min() for _, V, _, _ in H)+.12; yy = np.linspace(-.02, yb, LU); th = (np.arange(LV)+.5)/LV*2*np.pi; Y, TH = np.meshgrid(yy, th, indexing='ij'); D = np.stack([np.cos(TH), 0*TH, np.sin(TH)], -1).reshape(-1, 3).astype('f4'); O = D*9; O[:, 1] = Y.ravel(); r = np.zeros(len(O), 'f4'); C = np.zeros((len(O), 3), 'f4'); jn = np.zeros(len(O), int)
for i, (bh, V, T, w) in enumerate(H): q = Sinar(V, T).a.run(O, -D, output=1); k = (q['primID'] >= 0) & (q['tfar'] < 8.8); a = np.where(k, 9-q['tfar'], 0); g = a > r; p = q['primID'][g]; u, v = q['u'][g][:, None], q['v'][g][:, None]; C[g] = w[T[p, 0]]*(1-u-v)+w[T[p, 1]]*u+w[T[p, 2]]*v; r[g] = a[g]; jn[g] = i
r, C, jn = r.reshape(LU, LV), C.reshape(LU, LV, 3), jn.reshape(LU, LV); du, dv = -yb/LU, 2*np.pi*4.3/LV; gg = lambda a, s: ndi.gaussian_filter(a, (s/du, s/dv), mode=('nearest', 'wrap')); kosong = r < 1.5
if kosong.any(): j = ndi.distance_transform_edt(kosong, return_distances=False, return_indices=True); r, C = r[j[0], j[1]], C[j[0], j[1]]
rk = gg(r, .42); m = np.interp(r-gg(r, .22), [-.16, -.02, .12], [.55, .94, 1.06] if siapa != 'raka' else [.70, .97, 1.05]); lp = np.interp(rk-gg(r, 1.5), [-.55, -.05, .35], [.60, .93, 1.05]); C = C*(m*lp)[..., None]
if siapa == 'raka': uv = np.stack([TH*4.3, Y], -1); a = np.random.default_rng(3).random((257, 257)); d = lambda f: ndi.map_coordinates(a, np.stack([uv[..., 0]*f[0] % 256, uv[..., 1]*f[1] % 256]), order=1, mode='wrap')*2-1; dn = np.array([h[0] == 'denim' for h in H])[jn]; C = C*np.where(dn, 1+.085*np.sin(2*np.pi*4.4*(uv[..., 0]+uv[..., 1]))+.075*d((9., 1.1))+.05*d((1.2, 7.)), 1)[..., None]
NU, NV = 96, 64; iu = np.linspace(0, LU-1, NU); iv = np.arange(NV)*LV/NV; besar = ndi.map_coordinates(rk, np.meshgrid(iu, iv, indexing='ij'), order=1, mode='grid-wrap'); I, J = np.meshgrid(np.arange(LU)/(LU-1)*(NU-1), np.arange(LV)*NV/LV, indexing='ij'); relief = r-ndi.map_coordinates(besar, [I, J], order=1, mode='grid-wrap')
np.savez(f'simpan/{siapa}_lengan.npz', besar=besar, relief=relief, warna=C, panjang=-yb); print(siapa, 'lengan', 'panjang', round(-yb, 2), 'jari', r.min().round(2), r.max().round(2), 'relief', np.percentile(relief, [1, 50, 99]).round(3)); from PIL import Image
Image.fromarray(np.concatenate([(np.sqrt(np.clip(C, 0, 1))*255).astype('u1'), np.repeat((np.clip(relief/.8+.5, 0, 1)*255).astype('u1')[..., None], 3, 2)], 0)).save(f'/tmp/lengan_{siapa}.png')
