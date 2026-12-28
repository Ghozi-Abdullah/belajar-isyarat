"""Potret besar, dirender per pita mendatar supaya bisa dilanjutkan bila terhenti: python3 potret.py tokoh yaw W H sampel x,y,z,tinggi keluar.png"""
import sys, os, time, numpy as np, bpy
siapa, yaw, W, H, sp, sas, keluar = sys.argv[1], float(sys.argv[2]), *(int(v) for v in sys.argv[3:6]), [float(v) for v in sys.argv[6].split(',')], sys.argv[7]; sys.argv = ['x']
import adegan as A, studio as st
from PIL import Image
D = f'simpan/potret_{siapa}_{W}x{H}'; os.makedirs(D, exist_ok=True); PITA, LEBIH = 8, 40; t0 = time.time(); batas = [(max(0, round(i*H/PITA)-LEBIH), min(H, round((i+1)*H/PITA)+LEBIH)) for i in range(PITA)]; kurang = [i for i in range(PITA) if not os.path.exists(f'{D}/{i}.png')]
if kurang:
    st.mulai(sp, W, H); st.studio(); A.__dict__[siapa](.17); mj = st.meja(st.figur()); st.tampil(); mj.rotation_euler = (0, 0, -yaw); d = 260; st.kamera((sas[0], sas[1]+6, d), sas[:3], mm=36*d/sas[3]); r = bpy.context.scene.render; r.use_border = r.use_crop_to_border = True; r.border_min_x, r.border_max_x = 0, 1
    for i in kurang: a, b = batas[i]; r.border_min_y, r.border_max_y = 1-b/H, 1-a/H; st.render(f'{D}/t.png'); os.rename(f'{D}/t.png', f'{D}/{i}.png'); print(siapa, 'pita', i, round(time.time()-t0), 'dtk', flush=True)
C = np.zeros((H, W, 3), np.float32); B = np.zeros((H, 1, 1), np.float32)
for i, (a, b) in enumerate(batas):
    q = np.asarray(Image.open(f'{D}/{i}.png').convert('RGB'), np.float32); h = len(q); y = np.arange(h); w = np.minimum(1, np.minimum((y+1)/(2*LEBIH) if i else 1, (h-y)/(2*LEBIH) if i < PITA-1 else 1))*np.ones(h); C[a:a+h] += q*w[:, None, None]; B[a:a+h] += w[:, None, None]
Image.fromarray(np.clip(C/B+.5, 0, 255).astype(np.uint8)).save(keluar); print(siapa, 'selesai', round(time.time()-t0), 'dtk', flush=True)
