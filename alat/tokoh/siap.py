"""Langkah 1: ambil semua bagian pahatan halus (setelah pengubah bentuk) sebagai larik: titik, segitiga, warna, uv."""
import sys, time, pickle, numpy as np, bpy
siapa = sys.argv[1]; sys.argv = ['x']
import adegan as A, studio as st, wajah as wj
import rambut as rb
KR = {}
_o = rb.Rambut.objek
def _objek(s, *a, **q): KR.update(K=s.k+5, m=[len(v)//(s.k+5) for v in s.V], W=np.concatenate(s.W).astype('f4'), U=np.concatenate(s.U).astype('f4')); return _o(s, *a, **q)
rb.Rambut.objek = _objek
t0 = time.time(); st.mulai(1, 64, 64); A.__dict__[siapa](.17); deps = bpy.context.evaluated_depsgraph_get(); bpy.context.view_layer.update(); H = []
for o in [o for o in bpy.context.scene.objects if o.type == 'MESH']:
    e = o.evaluated_get(deps); me = e.to_mesh(); n = len(me.vertices); V = np.empty(n*3, 'f4'); me.vertices.foreach_get('co', V); V = V.reshape(-1, 3)/st.SK; V = np.stack([V[:, 0], V[:, 2], -V[:, 1]], 1)
    me.calc_loop_triangles(); k = len(me.loop_triangles); T = np.empty(k*3, 'i4'); me.loop_triangles.foreach_get('vertices', T); T = T.reshape(-1, 3); N = np.empty(n*3, 'f4'); me.vertices.foreach_get('normal', N); N = N.reshape(-1, 3); N = np.stack([N[:, 0], N[:, 2], -N[:, 1]], 1); m = o.data.materials[0]; b = m.node_tree.nodes['Principled BSDF']
    w = None
    if 'warna' in me.color_attributes: q = np.empty(n*4, 'f4'); me.color_attributes['warna'].data.foreach_get('color', q); w = q.reshape(-1, 4)[:, :3]
    elif not b.inputs['Base Color'].links: w = np.tile(np.array(b.inputs['Base Color'].default_value[:3], 'f4'), (n, 1))
    U = None
    if me.uv_layers: li = np.empty(len(me.loops), 'i4'); me.loops.foreach_get('vertex_index', li); q = np.empty(len(me.loops)*2, 'f4'); me.uv_layers[0].data.foreach_get('uv', q); U = np.zeros((n, 2), 'f4'); U[li] = q.reshape(-1, 2)
    H.append(dict(nama=o.name, bahan=m.name, V=V, T=T, N=N, warna=w, uv=U)); e.to_mesh_clear()
pickle.dump(dict(H=H, titik=A.TITIK, rambut=KR), open(f'simpan/{siapa}_halus.pkl', 'wb')); print(siapa, round(time.time()-t0, 1), 'dtk', sum(len(h['T']) for h in H), 'segitiga')
for h in H: print(f"  {h['nama']:18s} {h['bahan']:14s} {len(h['V']):8d} {len(h['T']):8d}  y {h['V'][:,1].min():.1f}..{h['V'][:,1].max():.1f} {'uv' if h['uv'] is not None else ''}")
