"""Rakitan: memuat bagian yang sudah dibuat, memberi bahan, dan merender."""
import sys, time, pickle, math, os, numpy as np, bpy
import studio as st, wajah as wj, rambut as rb, pola as pl
def simpul_uv(m, sk): L = m.node_tree.links; a = st.simpul(m, 'ShaderNodeUVMap'); b = st.simpul(m, 'ShaderNodeMapping'); b.inputs['Scale'].default_value = (*sk, 1); L.new(a.outputs['UV'], b.inputs['Vector']); return b.outputs['Vector']
def _mat(m, op, a, b, c=None):
    n = st.simpul(m, 'ShaderNodeMath', operation=op); L = m.node_tree.links
    for i, v in enumerate((a, b, c)):
        if v is None: continue
        if isinstance(v, (int, float)): n.inputs[i].default_value = v
        else: L.new(v, n.inputs[i])
    return n.outputs[0]
def gelombang(m, sk, arah='DIAGONAL', kacau=0.): w = st.simpul(m, 'ShaderNodeTexWave', wave_type='BANDS', bands_direction=arah); w.inputs['Scale'].default_value = 1.; w.inputs['Distortion'].default_value = kacau; m.node_tree.links.new(simpul_uv(m, sk), w.inputs['Vector']); return w.outputs['Fac']
def derau(m, sk, rinci=3, skala=1., kasar=.5): n = st.simpul(m, 'ShaderNodeTexNoise'); n.inputs['Scale'].default_value = skala; n.inputs['Detail'].default_value = rinci; n.inputs['Roughness'].default_value = kasar; m.node_tree.links.new(simpul_uv(m, sk), n.inputs['Vector']); return n.outputs['Fac']
def kalikan(m, b, faktor):
    """Kalikan warna dasar dengan faktor (simpul skalar)"""
    L = m.node_tree.links; asal = b.inputs['Base Color'].links[0].from_socket if b.inputs['Base Color'].links else None; v = st.simpul(m, 'ShaderNodeVectorMath', operation='SCALE')
    if asal is None: v.inputs[0].default_value = b.inputs['Base Color'].default_value[:3]
    else: L.new(asal, v.inputs[0])
    L.new(faktor, v.inputs['Scale']); L.new(v.outputs[0], b.inputs['Base Color'])
def tenun(sk, kuat, jarak, belang=.0, arah='DIAGONAL', serat=(9, .8), benang=.0):
    def f(m, b):
        g = gelombang(m, (sk, sk), arah, .25)
        if belang or benang: n = derau(m, serat, 4); q = _mat(m, 'MULTIPLY_ADD', n, belang*2, 1-belang); q = _mat(m, 'MULTIPLY', q, _mat(m, 'MULTIPLY_ADD', g, benang, 1-benang*.5)); kalikan(m, b, q)
        st.benjol(m, b, g, kuat, jarak)
    return f
BAHAN = {
 'denim': dict(kasar=.82, kilap=.22, bulu=.25, bump=tenun(6.2, .42, .010, belang=.12, benang=.20)),
 'kepar': dict(kasar=.86, kilap=.20, bulu=.22, bump=tenun(5.6, .32, .008, belang=.05, benang=.06)),
 'kaus': dict(warna='#EDE6DC', kasar=.9, kilap=.18, bulu=.25, bump=tenun(6.4, .22, .006, arah='X')),
 'domba': dict(warna='#F1E8DB', kasar=.95, kilap=.10, bulu=.6, sss=.12, radius=(1, .8, .6)),
 'benang': dict(warna='#E2CDA6', kasar=.7, kilap=.25),
 'logam': dict(warna='#B08B5E', kasar=.32, logam=1.),
 'kulit_sepatu': dict(warna='#B58658', kasar=.50, kilap=.42, lapis=.12, lapis_kasar=.3), 'lidah': dict(warna='#A87A4E', kasar=.7, kilap=.25), 'karet': dict(warna='#EFE6D6', kasar=.62, kilap=.3), 'karet2': dict(warna='#E2D4BC', kasar=.6, kilap=.3), 'tali': dict(warna='#F1E9DC', kasar=.85, kilap=.15, bulu=.3), 'pin_putih': dict(warna='#FBF7F0', kasar=.2, kilap=.5, lapis=.8),
}
BAHAN.update({
 'wol': dict(warna='#EFE5D6', kasar=.93, kilap=.12, bulu=.55, sss=.10, radius=(1, .8, .6), bump=lambda m, b: st.benjol(m, b, derau(m, (7, 7), 4), .35, .02)),
 'korduroi': dict(kasar=.88, kilap=.16, bulu=.45, bump=lambda m, b: st.benjol(m, b, derau(m, (9, 9), 4), .22, .008)),
 'stoking': dict(warna='#F6F0E8', kasar=.8, kilap=.2, bulu=.3, sss=.08, radius=(1, .8, .7)), 'renda': dict(warna='#FBF6EF', kasar=.85, kilap=.15, bulu=.3),
 'kulit_tas': dict(warna='#7C4A5C', kasar=.42, kilap=.45, lapis=.18, lapis_kasar=.25), 'kulit_tas2': dict(warna='#8A5468', kasar=.42, kilap=.45, lapis=.18, lapis_kasar=.25),
 'kulit_mj': dict(warna='#6B3C50', kasar=.30, kilap=.5, lapis=.65, lapis_kasar=.10), 'sol_mj': dict(warna='#4A2D38', kasar=.6, kilap=.3), 'benang_mj': dict(warna='#C79BAC', kasar=.7, kilap=.25),
})
BAHAN.update({
 'voal': dict(kasar=.80, kilap=.20, bulu=.42, sss=.06, radius=(1, .6, .5), bump=lambda m, b: st.benjol(m, b, derau(m, (16, 16), 3), .16, .006)),
 'ciput': dict(warna='#B98283', kasar=.85, kilap=.18, bulu=.3, bump=tenun(7., .2, .006, arah='X')), 'krep': dict(kasar=.84, kilap=.18, bulu=.35, bump=lambda m, b: st.benjol(m, b, derau(m, (13, 13), 3), .22, .007)),
 'kayu': dict(warna='#A9764F', kasar=.38, kilap=.45, lapis=.25, lapis_kasar=.2), 'mutiara': dict(warna='#F6EDE6', kasar=.18, kilap=.6, lapis=.8, sss=.15, radius=(1, .8, .8)),
 'kulit_ny': dict(warna='#C99A92', kasar=.36, kilap=.5, lapis=.35, lapis_kasar=.15), 'sol_ny': dict(warna='#8D6A62', kasar=.6, kilap=.3), 'benang_ny': dict(warna='#F0DAD2', kasar=.7, kilap=.25), 'benang_mw': dict(warna='#F1D9D2', kasar=.7, kilap=.25),
})
TITIK = {}
def pasang(daftar, bahan=BAHAN):
    """Pasang keluaran anggota.py: (nama, V, T, bahan, warna, uv)"""
    O = []
    for nama, V, T, b, w, uv in daftar:
        m = bpy.data.materials.get(b)
        if m is None: q = dict(bahan.get(b) or dict(warna=b[-7:], kasar=.22, kilap=.5, lapis=.8)); m = st.bahan(b, q.pop('warna', None), **q)
        O.append(st.objek(nama, V, T, m, warna=w, uv=uv))
    return O
def muat(berkas, bahan=BAHAN):
    O = []; M = {}
    for b in pickle.load(open(berkas, 'rb')):
        n = b['bahan']
        if n == 'titik': TITIK[b['nama']] = b['V'].astype(float); continue
        if n not in M: q = dict(bahan[n]); M[n] = st.bahan(n, q.pop('warna', None), **q)
        V, Q = b['V'].astype(float), b['Q']; w = b['warna']; w = np.tile(st.lin('#CFCFCF'), (len(V), 1)) if w is None and 'warna' not in bahan[n] else w; mt = M[n]
        if n == 'domba':
            o = st.objek(b['nama'], V, Q, mt); md = o.modifiers.new('s', 'SUBSURF'); md.levels = md.render_levels = b['sub']+1; bpy.context.view_layer.update(); e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); me = e.to_mesh(); W = np.empty(len(me.vertices)*3, 'f4'); me.vertices.foreach_get('co', W); W = W.reshape(-1, 3)/st.SK; W = np.stack([W[:, 0], W[:, 2], -W[:, 1]], 1).astype(float); me.calc_loop_triangles(); T = np.empty(len(me.loop_triangles)*3, 'i4'); me.loop_triangles.foreach_get('vertices', T); T = T.reshape(-1, 3); e.to_mesh_clear(); bpy.data.objects.remove(o); W, _ = pl.bulu_domba(W, pl.normal_titik(W, T)); O.append(st.objek(b['nama'], W, T, mt)); continue
        o = st.objek(b['nama'], V, Q, mt, warna=w, uv=b['uv'])
        if b['tebal']: md = o.modifiers.new('t', 'SOLIDIFY'); md.thickness = b['tebal']*st.SK; md.offset = -1; md.use_rim = True; md.use_quality_normals = False
        if b['sub']: md = o.modifiers.new('s', 'SUBSURF'); md.levels = md.render_levels = b['sub']
        O.append(o)
    return O
RAKA = dict(nama='raka', kulit='#F8DCCB', rona='#EE8F82', iris=('#1D3641', '#4F7F8A', '#B2D6D3'), alis='#B39C8C', bulu='#4A322B', lentik=False)
def raka(h=.2):
    O, g = wj.kepala(RAKA, h=h); O.append(rb.raka().objek('rambut', '#F3EEE8', '#CFC3B8', '#FBF8F4')); V, T, N = rb.dasar(tebal=1.7).jaring(None, .8); O.append(st.objek('dasar', V, T, st.bahan('dasar', '#DCD3CA', kasar=.7, kilap=.2), N)); O += muat('simpan/raka_baju.pkl')
    from pahat import Kisi, ruas; q = Kisi((-6, -4, -6), (6, 9, 6), .2); q.tambah(ruas((0, -3, -.6), 3.5, (0, 8, -.2), 3.2)); V, T, N = q.jaring(None, .8); O.append(st.objek('leher', V, T, bpy.data.materials['kulit'], N, np.tile(st.lin('#F3CFBC'), (len(V), 1))))
    import anggota as ag
    for z in (1, -1): O += pasang(ag.bot(z)); O += pasang(ag.tangan((14.95*z, -16.6, 2.35), [.10*z, -.95, .28], (.46*z, .16, .88), z=z, lentik=(7, 11, 16, 22), ruas_=(15, 12), skala=1.02))
    P, M = TITIK['_pin']; O += pasang(ag.pin(P+M*.22, M, r=1.05)); return O
LILA = dict(nama='lila', kulit='#F7D6C2', rona='#EF8C84', iris=('#34213F', '#765697', '#D6C2E8'), alis='#9A7155', bulu='#4A2F28', lentik=True)
def lila(h=.2):
    from pahat import Kisi, ruas, rotasi, lnorm
    import anggota as ag, lila_baju as lb
    O, g = wj.kepala(LILA, h=h); R = rotasi((0, 0, 1), -13)@rotasi((1, 0, 0), -13); sk = 1.07; pusat = rb.C0+R@np.array([0, 8.1+4.35*sk, 0]); tr = lambda V: np.asarray(V)*sk@R.T+pusat
    o = rb.lila(); V = np.concatenate(o.V); q = (V-pusat)@R/sk; rr = np.hypot(q[:, 0], q[:, 2]); bt = np.interp(q[:, 1], [-14, -11, -8, -6.4, -5.3, -4.2, -2.9, -.9, 1.6, 3.6, 4.6, 5.1], [40, 18.9, 16.9, 15.2, 13.8, 13.1, 14.2, 15.3, 13.4, 9.6, 5.4, .5]); k = np.minimum(1, bt/np.maximum(rr, 1e-6)); q[:, 0] *= k; q[:, 2] *= k; q[:, 1] = np.minimum(q[:, 1], 4.4); V2 = q*sk@R.T+pusat; n = np.cumsum([0]+[len(v) for v in o.V]); o.V = [V2[a:b] for a, b in zip(n, n[1:])]
    O.append(o.objek('rambut', '#BD8F68', '#8C6045', '#D8B08A')); V, T, N = rb.dasar_lila().jaring(None, .8); q = (V-pusat)@R/sk; rr = np.hypot(q[:, 0], q[:, 2]); bt = np.interp(q[:, 1], [-14, -11, -8, -6.4, -5.3, -4.2, -2.9, -.9, 1.6, 3.6, 4.6, 5.1], [40, 18, 16, 14.6, 13.4, 12.8, 13.9, 15.0, 13.1, 9.3, 5.1, .4]); k = np.minimum(1, bt/np.maximum(rr, 1e-6)); q[:, 0] *= k; q[:, 2] *= k; q[:, 1] = np.minimum(q[:, 1], 4.2); O.append(st.objek('dasar', q*sk@R.T+pusat, T, st.bahan('dasar', '#8C6248', kasar=.7, kilap=.2)))
    O += muat('simpan/lila_baju.pkl'); q = Kisi((-6, -4, -6), (6, 9, 6), .2); q.tambah(ruas((0, -3, -.6), 3.4, (0, 8, -.2), 3.1)); V, T, N = q.jaring(None, .8); O.append(st.objek('leher', V, T, bpy.data.materials['kulit'], N, np.tile(st.lin('#F1C9B4'), (len(V), 1))))
    L = lb.baret(); wol = bpy.data.materials['wol']; O.append(st.objek('baret', tr(L.V.reshape(-1, 3)), L.sisi(), wol, uv=L.cm().reshape(-1, 2))); th = np.linspace(0, 2*np.pi, 520, endpoint=False); Nl = np.stack([np.sin(th), 0*th, np.cos(th)], 1); prof = pl.bulat(.55, .95, .5, 7); V, Q = pl.pita(Nl*13.75+[0, -4.75, 0], Nl, np.tile([0, 1., 0], (520, 1)), prof, True); gg = .12*(np.abs(np.cos(th*52))**.7-.6); V = V.reshape(520, -1, 3)+(gg[:, None]*(prof[None, :, 0] > -.2))[..., None]*Nl[:, None]; O.append(st.objek('pita_baret', tr(V.reshape(-1, 3)), Q, wol)); V, Q = pl.pasang(pl.bubut([(0, 1.5), (.24, 1.45), (.36, 1.2), (.34, .6), (.42, 0), (.6, -.3)], 24), np.array([0, 5.05, 0.]), np.array([.15, 1., .1])); O.append(st.objek('ekor_baret', tr(V), Q, wol))
    for z in (1, -1): O += pasang(ag.maryjane(z)); O += pasang(ag.tangan((14.85*z, -16.7, 2.45), [.10*z, -.95, .28], (.46*z, .16, .88), z=z, lentik=(7, 11, 16, 22), ruas_=(15, 12), skala=.96, warna='#F7D6C2', rona='#EF8C84', kuku='#D9A9C2'))
    n = L.normal(); d = np.abs(np.degrees(np.arctan2(L.V[..., 0], L.V[..., 2]))-34)+np.abs(L.V[..., 1]-1.0)*20+(L.V[..., 1] < -.5)*99; i, j = np.unravel_index(np.argmin(d), d.shape); P, M = tr(L.V[i, j]), R@n[i-6:i+7, j-10:j+11].mean((0, 1)); M = lnorm(M); O += pasang(ag.pin(P+M*.32, M, atas=R[:, 1], r=1.45)); return O
NAYA = dict(nama='naya', kulit='#F1CBB1', rona='#E5837A', iris=('#22130F', '#65402C', '#C08D66'), alis='#6A4B3C', bulu='#33211B', lentik=True)
def naya(h=.2):
    import anggota as ag
    O, g = wj.kepala(NAYA, h=h, telinga=False); O += muat('simpan/naya_baju.pkl')
    ganti = {'kulit_mj': 'kulit_ny', 'sol_mj': 'sol_ny', 'benang_mj': 'benang_ny'}
    for z in (1, -1): O += pasang([(a, b, c, ganti.get(d, d), e, f) for a, b, c, d, e, f in ag.maryjane(z, pos=(4.8, -32, 2.6))]); O += pasang(ag.tangan((14.85*z, -16.7, 2.45), [.10*z, -.95, .28], (.46*z, .16, .88), z=z, lentik=(7, 11, 16, 22), ruas_=(15, 12), skala=.96, warna='#F1CBB1', rona='#E5837A', kuku='#E3A79B'))
    P, M = TITIK['_bros']; O += pasang(ag.pin(P+M*.30, M, r=1.35)); e1 = np.cross([0, 1., 0], M); e1 /= np.linalg.norm(e1); e2 = np.cross(M, e1)
    for a in np.linspace(0, 2*np.pi, 13)[:-1]: V, Q = pl.pasang(pl.bubut([(0, .26), (.13, .225), (.225, .13), (.26, 0), (.225, -.13), (.13, -.225), (0, -.26)], 16), P+M*.40+(e1*math.cos(a)+e2*math.sin(a))*1.68, M); O += pasang([('mutiara', V, Q, 'mutiara', None, None)])
    return O
if __name__ == '__main__':
    t = time.time(); keluar, siapa = sys.argv[1:3]; yaw = [float(v) for v in sys.argv[3].split(',')]; w, h, sp = (int(v) for v in sys.argv[4:7]); sasaran = [float(v) for v in (sys.argv[7] if len(sys.argv) > 7 else '0,2,0,75').split(',')]; st.mulai(sp, w, h); st.studio(); O = globals()[siapa](); mj = st.meja(st.figur()); print('muat', round(time.time()-t, 1)); st.tampil(); d = 260; tinggi = sasaran[3]; mm = 36*d/tinggi; st.kamera((sasaran[0], sasaran[1]+6, d), sasaran[:3], mm=mm); I = []
    for i, a in enumerate(yaw): mj.rotation_euler = (0, 0, -a); f = keluar.replace('.png', f'_{i}.png'); st.render(f); I.append(f)
    from PIL import Image
    G = [Image.open(f).convert('RGB') for f in I]; c = Image.new('RGB', (w*len(G), h)); [c.paste(q, (i*w, 0)) for i, q in enumerate(G)]; c.save(keluar); print('selesai', round(time.time()-t, 1))
