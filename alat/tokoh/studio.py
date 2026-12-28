"""Studio foto: bahan, lampu, kamera, dan render Cycles untuk figur. Satuan cm; 1 satuan Blender = 10 cm."""
import bpy, numpy as np, math, os
SK = .1
def bl(P): P = np.asarray(P, float); return np.stack([P[..., 0], -P[..., 2], P[..., 1]], -1)*SK
def lin(h):
    """'#rrggbb' ke linier"""
    c = np.array([int(h[i:i+2], 16)/255 for i in (1, 3, 5)]); return np.where(c <= .04045, c/12.92, ((c+.055)/1.055)**2.4)
def mulai(sampel=32, w=700, h=900):
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles; c.device = 'CPU'; c.samples = sampel; c.use_adaptive_sampling = True; c.adaptive_threshold = .02
    c.max_bounces = 8; c.diffuse_bounces = 4; c.glossy_bounces = 3; c.transmission_bounces = 4; c.transparent_max_bounces = 8; c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 6
    try: c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'
    except Exception as e: print('tanpa denoise', e)
    s.render.threads_mode = 'FIXED'; s.render.threads = 2; s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = w, h, 100; s.render.use_persistent_data = True; return s
def simpul(m, jenis, **q):
    n = m.node_tree.nodes.new(jenis)
    for k, v in q.items(): setattr(n, k, v)
    return n
def bahan(nama, warna=None, kasar=.5, kilap=.5, sss=0., radius=(1., .35, .2), lapis=0., lapis_kasar=.05, bulu=0., logam=0., bump=None, tekstur=None, pancar=0., ior=1.45):
    """warna None = pakai atribut 'warna' di tiap titik; bump = fungsi(m, bsdf) yang memasang normal"""
    m = bpy.data.materials.new(nama); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; L = m.node_tree.links; I = b.inputs
    if tekstur: t = simpul(m, 'ShaderNodeTexImage'); t.image = bpy.data.images.load(tekstur, check_existing=False); t.interpolation = 'Cubic'; L.new(t.outputs['Color'], I['Base Color'])
    elif warna is None: a = simpul(m, 'ShaderNodeVertexColor', layer_name='warna'); L.new(a.outputs['Color'], I['Base Color'])
    else: I['Base Color'].default_value = (*(lin(warna) if isinstance(warna, str) else warna), 1)
    I['Roughness'].default_value = kasar; I['Specular IOR Level'].default_value = kilap; I['Metallic'].default_value = logam; I['IOR'].default_value = ior; I['Coat Weight'].default_value = lapis; I['Coat Roughness'].default_value = lapis_kasar; I['Sheen Weight'].default_value = bulu; I['Sheen Roughness'].default_value = .45
    if sss: b.subsurface_method = 'BURLEY'; I['Subsurface Weight'].default_value = sss; I['Subsurface Radius'].default_value = radius; I['Subsurface Scale'].default_value = SK*1.0
    if bump: bump(m, b)
    return m
def benjol(m, b, tinggi, kuat=.5, jarak=.02):
    n = simpul(m, 'ShaderNodeBump'); n.inputs['Strength'].default_value = kuat; n.inputs['Distance'].default_value = jarak; m.node_tree.links.new(tinggi, n.inputs['Height']); m.node_tree.links.new(n.outputs['Normal'], b.inputs['Normal'])
def objek(nama, V, T, mat, N=None, warna=None, uv=None, halus=True):
    me = bpy.data.meshes.new(nama); V = np.asarray(V, float); T = np.asarray(T); _cepat(me, bl(V), T); me.update()
    if halus: me.shade_smooth()
    if warna is not None:
        w = np.asarray(warna, float); w = np.broadcast_to(w, (len(V), 3)); a = me.color_attributes.new('warna', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.c_[w, np.ones(len(V))].astype('f4').ravel())
    if uv is not None: u = me.uv_layers.new(name='uv'); u.data.foreach_set('uv', np.asarray(uv, 'f4')[_sudut(me)].ravel())
    if N is not None: me.normals_split_custom_set_from_vertices(bl(np.asarray(N))/SK)
    o = bpy.data.objects.new(nama, me); bpy.context.scene.collection.objects.link(o); me.materials.append(mat); return o
def _sudut(me): i = np.empty(len(me.loops), 'i4'); me.loops.foreach_get('vertex_index', i); return i
def _cepat(me, V, T):
    T = np.asarray(T, 'i4'); me.vertices.add(len(V)); me.vertices.foreach_set('co', V.astype('f4').ravel()); n = np.full(len(T), T.shape[1], 'i4')
    if T.shape[1] == 4: n[T[:, 3] == T[:, 2]] = 3                                   # sisi penutup ditulis sebagai segi empat berujung ganda
    isi = T.ravel()[(np.arange(T.shape[1])[None] < n[:, None]).ravel()]; me.loops.add(len(isi)); me.loops.foreach_set('vertex_index', isi); me.polygons.add(len(T)); me.polygons.foreach_set('loop_start', np.r_[0, np.cumsum(n)[:-1]].astype('i4')); me.update(calc_edges=True); me.validate()
def lampu(nama, pos, ke, ukuran, daya, warna=(1, 1, 1), bentuk='RECTANGLE', y=None, sebar=180):
    d = bpy.data.lights.new(nama, 'AREA'); d.shape = bentuk; d.size = ukuran*SK; d.size_y = (y or ukuran)*SK; d.energy = daya; d.color = warna; d.spread = math.radians(sebar); o = bpy.data.objects.new(nama, d); bpy.context.scene.collection.objects.link(o); arah(o, pos, ke); return o
def arah(o, pos, ke):
    from mathutils import Vector
    p, k = Vector(bl(pos)), Vector(bl(ke)); o.location = p; o.rotation_euler = (k-p).to_track_quat('-Z', 'Y').to_euler()
def dunia(warna=(.8, .8, .82), kuat=.35):
    w = bpy.data.worlds.new('dunia'); bpy.context.scene.world = w; w.use_nodes = True; b = w.node_tree.nodes['Background']; b.inputs[0].default_value = (*warna, 1); b.inputs[1].default_value = kuat
def latar(lantai=-32., warna='#DAD6D2', lebar=420, belakang=-120, r=70):
    """Kertas latar melengkung"""
    n = 24; P = [(160, lantai)]+[(belakang+r-r*math.sin(a), lantai+r-r*math.cos(a)) for a in np.linspace(0, math.pi/2, n)]+[(belakang, 330)]; V = np.array([(x, y, z) for z, y in P for x in (-lebar, lebar)], float); T = np.array([(2*i, 2*i+1, 2*i+3, 2*i+2) for i in range(len(P)-1)]); return objek('latar', V, T, bahan('latar', warna, kasar=.9, kilap=.15))
def kamera(pos, ke, mm=85, fokus=None, f=8.):
    d = bpy.data.cameras.new('kam'); o = bpy.data.objects.new('kam', d); s = bpy.context.scene; s.collection.objects.link(o); s.camera = o; d.lens = mm; d.sensor_width = 36; d.sensor_fit = 'VERTICAL'; d.sensor_height = 36; arah(o, pos, ke); d.clip_end = 1000
    if fokus is not None: d.dof.use_dof = True; d.dof.focus_distance = float(np.linalg.norm(np.array(pos)-np.array(fokus)))*SK; d.dof.aperture_fstop = f
    return o
def studio(lantai=-32., tema='terang'):
    """Lampu studio: softbox utama kiri atas, pengisi kanan, dua lampu tepi, dan latar netral"""
    if tema == 'terang':
        latar(lantai, '#D4CFCA'); dunia((.92, .94, 1.), .33)
        lampu('utama', (-62, 84, 96), (0, 8, 0), 64, 1120, (1., .965, .925)); lampu('isi', (95, 30, 84), (0, 6, 0), 90, 170, (.95, .97, 1.)); lampu('tepi1', (-78, 58, -62), (0, 12, 0), 42, 900, (1., .96, .92)); lampu('tepi2', (84, 66, -58), (0, 14, 0), 42, 1000, (.95, .97, 1.)); lampu('latar', (0, 120, 10), (0, 30, -120), 90, 260, (1., .985, .965))
def meja(O):
    """Induk putar: semua objek figur ikut berputar bila meja diputar"""
    e = bpy.data.objects.new('meja', None); bpy.context.scene.collection.objects.link(e)
    for o in O: o.parent = e
    return e
def figur(): return [o for o in bpy.context.scene.objects if o.type == 'MESH' and o.name != 'latar' and o.parent is None]
def tampil(tampilan='Khronos PBR Neutral', look='None', eksposur=.16):
    v = bpy.context.scene.view_settings; v.view_transform = tampilan; v.exposure = eksposur
    try: v.look = look
    except Exception: pass
def render(jalur):
    s = bpy.context.scene; s.render.filepath = jalur; s.render.image_settings.file_format = 'PNG'; bpy.ops.render.render(write_still=True)
