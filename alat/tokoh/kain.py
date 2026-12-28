"""Kain: pola tabung/lembar disimulasikan supaya lipatannya jatuh alami, lalu ditebalkan. Dijalankan di adegan terpisah."""
import bpy, numpy as np, math, time
from studio import bl, SK, _cepat
def bersih():
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; s.gravity = (0, 0, -9.8); return s
def jaring(nama, V, Q):
    me = bpy.data.meshes.new(nama); _cepat(me, bl(V), np.asarray(Q)); o = bpy.data.objects.new(nama, me); bpy.context.scene.collection.objects.link(o); return o
def simulasi(V, Q, jepit, tubuh=None, mekar=.08, tekanan=0., bingkai=40, berat=1., lentur=.25, tegang=14., geser=6., jarak=.12, diri=False, mutu=7, redam=6., gesek=8., catat=False, istirahat=None):
    """jepit: bobot 0..1 per titik; mekar: kain dibuat lebih besar sekian (0.08 = 8%) supaya berkerut; tubuh = (V, T) yang ditabrak"""
    import hashlib, os; kunci = hashlib.md5(b''.join(np.ascontiguousarray(np.asarray(a, 'f4')).tobytes() for a in (V, jepit, *(tubuh or ()), istirahat if istirahat is not None else 0, [mekar, tekanan, bingkai, berat, lentur, tegang, geser, jarak, diri, mutu, redam, gesek]))).hexdigest()[:16]; os.makedirs('simpan', exist_ok=True); berkas = f'simpan/kain_{kunci}.npy'
    if os.path.exists(berkas): return np.load(berkas)
    s = bersih(); s.gravity = (0, 0, -9.8*berat); s.frame_start, s.frame_end = 1, bingkai
    if tubuh is not None: b = jaring('tubuh', *tubuh); b.modifiers.new('t', 'COLLISION'); b.collision.thickness_outer = jarak*SK; b.collision.cloth_friction = gesek; b.collision.damping = .8
    o = jaring('kain', V, Q); vg = o.vertex_groups.new(name='jepit'); jepit = np.asarray(jepit, float); 
    for w in np.unique(np.round(jepit, 2)):
        if w > 0: vg.add(np.nonzero(np.round(jepit, 2) == w)[0].tolist(), float(w), 'REPLACE')
    vm = o.vertex_groups.new(name='mekar'); vm.add(np.nonzero(jepit < .5)[0].tolist(), 1., 'REPLACE')
    if istirahat is not None: o.shape_key_add(name='Basis', from_mix=False); sk = o.shape_key_add(name='diam', from_mix=False); sk.data.foreach_set('co', bl(istirahat).astype('f4').ravel()); sk.value = 0.
    m = o.modifiers.new('kain', 'CLOTH'); c = m.settings; c.quality = mutu; c.mass = .25; c.tension_stiffness = c.compression_stiffness = tegang; c.shear_stiffness = geser; c.bending_stiffness = lentur; c.tension_damping = c.compression_damping = redam; c.shear_damping = redam; c.bending_damping = .6; c.air_damping = 1.5; c.vertex_group_mass = 'jepit'; c.pin_stiffness = 1.; c.shrink_min = -mekar; c.shrink_max = -mekar
    if istirahat is not None: c.rest_shape_key = sk
    if tekanan: c.use_pressure = True; c.uniform_pressure_force = tekanan
    k = m.collision_settings; k.use_collision = tubuh is not None; k.distance_min = jarak*SK; k.collision_quality = 3; k.use_self_collision = diri; k.self_distance_min = .10*SK; m.point_cache.frame_start = 1; m.point_cache.frame_end = bingkai; t = time.time()
    for f in range(1, bingkai+1): s.frame_set(f)
    e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); me = e.to_mesh(); W = np.empty(len(me.vertices)*3, 'f4'); me.vertices.foreach_get('co', W); W = W.reshape(-1, 3)/SK; W = np.stack([W[:, 0], W[:, 2], -W[:, 1]], 1).astype(float)
    if catat: print(f'  simulasi {len(V)} titik, {bingkai} bingkai, {time.time()-t:.1f} dtk, gerak rata-rata {np.linalg.norm(W-V, axis=1).mean():.2f} cm')
    np.save(berkas, W); return W
def tabung(C, R, n=72, atas=None, putar=0., tutup=False):
    """Tabung mengikuti kurva C (m,3) dengan jari-jari R (m,) atau (m,2). Hasil V, Q, (u, v) per titik"""
    C = np.asarray(C, float); m = len(C); R = np.asarray(R, float); R = np.stack([R, R], 1) if R.ndim == 1 else R; T = np.gradient(C, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True); a = np.array(atas if atas is not None else [0, 0, 1.], float); X = np.zeros((m, 3)); x = a-(a@T[0])*T[0]; x /= np.linalg.norm(x)
    for i in range(m): x = x-(x@T[i])*T[i]; x /= np.linalg.norm(x); X[i] = x
    Y = np.cross(T, X); th = np.linspace(0, 2*np.pi, n, endpoint=False)+putar; V = C[:, None]+R[:, :1, None]*np.cos(th)[None, :, None]*X[:, None]+R[:, 1:, None]*np.sin(th)[None, :, None]*Y[:, None]; i, j = np.meshgrid(np.arange(m-1), np.arange(n), indexing='ij'); j2 = (j+1) % n; Q = np.stack([i*n+j, i*n+j2, (i+1)*n+j2, (i+1)*n+j], -1).reshape(-1, 4)
    return V.reshape(-1, 3), Q, np.stack([np.tile(th/(2*np.pi), (m, 1)), np.tile(np.linspace(0, 1, m)[:, None], (1, n))], -1).reshape(-1, 2)
