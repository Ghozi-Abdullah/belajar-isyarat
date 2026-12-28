"""Memanggang cahaya studio ke tiap simpul dengan pelacak sinar Cycles, lalu merangkum lampunya untuk bagian yang bergerak."""
import bpy, numpy as np, math, warnings
warnings.filterwarnings('ignore')
SK = .1                                                             # 1 satuan Blender = 10 cm
bl = lambda p: (p[0]*SK, -p[2]*SK, p[1]*SK)                          # sumbu model (y ke atas, z ke depan) ke sumbu Blender
# lampu studio yang sama dengan potret (studio.py): posisi, arah, ukuran, daya, warna
LAMPU = dict(kunci=((-62, 84, 96), (0, 8, 0), 64, 1120., (1., .965, .925)), isi=((95, 30, 84), (0, 6, 0), 90, 170., (.95, .97, 1.)), tepi1=((-78, 58, -62), (0, 12, 0), 42, 900., (1., .96, .92)), tepi2=((84, 66, -58), (0, 14, 0), 42, 1000., (.95, .97, 1.)), latar=((0, 120, 10), (0, 30, -120), 90, 260., (1., .985, .965)))
ALBEDO = [(.76, .50, .38), (.56, .52, .49), (.58, .54, .50), (.60, .56, .51), (.46, .44, .40), (.44, .41, .37), (.60, .57, .54), (.42, .39, .35), (.45, .36, .24), (.56, .52, .47), (.52, .48, .42), (.62, .59, .56)]
def siapkan(sampel=192):
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.samples = sampel; s.cycles.max_bounces = 6; s.cycles.diffuse_bounces = 5; s.render.bake.target = 'VERTEX_COLORS'; s.cycles.use_denoising = False
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background']; bg.inputs['Color'].default_value = (.92, .94, 1., 1); bg.inputs['Strength'].default_value = .33
    from mathutils import Vector
    for n, (p, ke, uk, daya, warna) in LAMPU.items():
        L = bpy.data.lights.new(n, 'AREA'); L.shape = 'RECTANGLE'; L.size = L.size_y = uk*SK; L.energy = daya; L.color = warna; o = bpy.data.objects.new(n, L); s.collection.objects.link(o); o.location = bl(p); o.rotation_euler = (Vector(bl(ke))-o.location).to_track_quat('-Z', 'Y').to_euler()
    n, lantai, blk, r, lb = 24, -32.03, -120, 70, 420; P = [(160, lantai)]+[(blk+r-r*math.sin(a), lantai+r-r*math.cos(a)) for a in np.linspace(0, math.pi/2, n)]+[(blk, 330)]; V = [bl((x, y, z)) for z, y in P for x in (-lb, lb)]; me = bpy.data.meshes.new('latar'); me.from_pydata(V, [], [(2*i, 2*i+1, 2*i+3, 2*i+2) for i in range(len(P)-1)]); o = bpy.data.objects.new('latar', me); s.collection.objects.link(o); me.materials.append(bahan('latar', (.658, .624, .591)))
    return s
def bahan(i, warna):
    m = bpy.data.materials.new(f'b{i}'); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*warna, 1); b.inputs['Roughness'].default_value = 1.; b.inputs['Specular IOR Level'].default_value = 0.
    return m
def objek(nama, V, T, N, a=None):
    me = bpy.data.meshes.new(nama); me.vertices.add(len(V)); me.vertices.foreach_set('co', np.stack([V[:, 0], -V[:, 2], V[:, 1]], 1).astype(np.float32).ravel()*SK); me.loops.add(3*len(T)); me.loops.foreach_set('vertex_index', T.astype(np.int32).ravel()); me.polygons.add(len(T)); me.polygons.foreach_set('loop_start', np.arange(0, 3*len(T), 3, dtype=np.int32)); me.update(calc_edges=True); me.shade_smooth(); me.normals_split_custom_set_from_vertices(np.stack([N[:, 0], -N[:, 2], N[:, 1]], 1).astype(np.float32).tolist())
    o = bpy.data.objects.new(nama, me); bpy.context.scene.collection.objects.link(o); at = me.color_attributes.new('E', 'FLOAT_COLOR', 'POINT'); me.color_attributes.active_color = at
    if a is not None: me.polygons.foreach_set('material_index', a[T[:, 0]].astype(np.int32))
    return o
def panggang(o):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}); b = np.zeros(len(o.data.vertices)*4, np.float32); o.data.color_attributes['E'].data.foreach_get('color', b); return b.reshape(-1, 4)[:, :3].astype(float)
def cahaya(V, T, N, a, sampel=64, sela=(.31, .285, .275)):
    """Cahaya di tiap simpul (1 = putih penuh), termasuk pantulan antarbagian. Derau diratakan, dan di kulit cahaya merah dibiarkan merembes lebih jauh. sela = cahaya terendah di sela rambut"""
    import scipy.sparse as sp
    siapkan(sampel); o = objek('tokoh', V, T, N, a)
    for i, w in enumerate(ALBEDO): o.data.materials.append(bahan(i, w))
    o.data.update(); E = panggang(o); n = len(V); sah = E.mean(1) > .03; e = np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); e = np.concatenate([e, e[:, ::-1]]); L = np.linalg.norm(V[e[:, 0]]-V[e[:, 1]], axis=1); w = np.exp(-((1-(N[e[:, 0]]*N[e[:, 1]]).sum(1))/.25)**2)/np.maximum(L, .15)
    for _ in range(5):                                                                    # simpul yang tertimbun mengambil cahaya tetangganya, supaya tidak ada celah hitam
        B = sp.csr_matrix((w*sah[e[:, 1]], (e[:, 0], e[:, 1])), (n, n)); jml = np.asarray(B.sum(1)).ravel(); isi = ~sah & (jml > 0); E[isi] = (B@E)[isi]/jml[isi, None]*.88; sah = sah | isi
    A = sp.csr_matrix((w, (e[:, 0], e[:, 1])), (n, n)); A = sp.diags(1/np.maximum(np.asarray(A.sum(1)).ravel(), 1e-9))@A; E = .5*E+.5*(A@E); E = .6*E+.4*(A@E); kulit = (a == 0)[:, None]; F = E.copy()
    for c, kali in ((0, 16), (1, 5), (2, 3)):
        q = E[:, c].copy()
        for _ in range(kali): q = .4*q+.6*(A@q)
        F[:, c] = q
    k = np.clip(1-F.mean(1, keepdims=True), 0, 1); F = F*(1+k*np.array([[.10, -.02, -.07]]))+k**1.5*np.array([[.30, .215, .185]])      # teduh di kulit lebih hangat
    rb = (a == 1)[:, None]; q = np.clip(1-E.mean(1, keepdims=True), 0, 1); E = np.where(rb, E+q**2*np.array([sela]), E)      # sela rambut gelap lembut, bukan hitam
    kk = (a == 11)[:, None]; q = np.clip(1-E.mean(1, keepdims=True), 0, 1); E = np.where(kk, E+q**1.5*np.array([[.26, .24, .23]]), E)      # stoking di bawah rok jangan sampai kelabu
    return np.where(kulit, F, E)
def ringkas(sampel=384):
    """Lampu studio dirangkum menjadi harmonik bola untuk tangan dan lengan: lampu kunci terpisah dari sisanya"""
    n = 1500; i = np.arange(n)+.5; ph = np.arccos(1-2*i/n); th = np.pi*(1+5**.5)*i; hasil = []
    for mana in ('kunci', 'sisa'):
        s = siapkan(sampel); bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=.25, location=bl((0, 4, 8))); o = bpy.context.object; o.data.shade_smooth(); at = o.data.color_attributes.new('E', 'FLOAT_COLOR', 'POINT'); o.data.color_attributes.active_color = at; o.data.materials.append(bahan(0, (1., 1., 1.)))
        for l in [x for x in s.objects if x.type == 'LIGHT']:
            if (l.name == 'kunci') != (mana == 'kunci'): l.hide_render = True
        if mana == 'kunci': s.world.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.
        E = panggang(o); q = np.zeros(len(o.data.vertices)*3, np.float32); o.data.vertices.foreach_get('co', q); q = q.reshape(-1, 3)/.25; N = np.stack([q[:, 0], q[:, 2], -q[:, 1]], 1); x, y, z = N.T; B = np.stack([np.ones_like(x), y, z, x, x*y, y*z, 3*z*z-1, x*z, x*x-y*y], 1); K, *_ = np.linalg.lstsq(B, E, rcond=None); print(mana, 'galat', np.abs(B@K-E).mean().round(4), 'maks', E.max(0).round(3)); hasil.append(K)
    return hasil
if __name__ == '__main__':
    for K in ringkas(): print('['+', '.join(f'{v:.4f}' for v in K.ravel())+']')
