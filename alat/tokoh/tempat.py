"""Menyalin titik sentuh dari berkas tokoh ke js/data/tempat.js, dengan ruang netral terbaru."""
import gzip, json, os
from pathlib import Path
SITUS = Path(os.environ.get('SITUS') or Path(__file__).resolve().parents[2])
RUANG = dict(netral=[-15.6, -7.8, 18.0], tengah=[0, -7.8, 21.0], samping=[-20.5, -3, 15]); D = {}
for n in ('raka', 'naya', 'lila'):
    # berkas yang baru dibangun, atau kalau belum ada, berkas ringan yang sudah terpasang di situs
    f = Path(os.environ.get('KELUARAN') or Path(__file__).resolve().parent/'simpan'/'utuh')/f'{n}.bin'; f = f if f.exists() else SITUS/'assets'/'tokoh'/f'{n}.v3.bin'; b = gzip.decompress(f.read_bytes()); k = int.from_bytes(b[:4], 'little'); j = json.loads(b[4:4+k]); D[n] = {**(j['tempat'] if j.get('versi', 0) >= 2 else D['raka']), **RUANG}
s = "// Titik sentuh di permukaan tiap tokoh (cm), untuk tangan kanan. Dihitung dari jaring 3D-nya oleh alat pahat.\nexport const TEMPAT = {\n"+''.join(f"  {n}: {{ "+', '.join(f'{a}: {json.dumps(v)}' for a, v in t.items())+' },\n' for n, t in D.items())+'};\n'
(SITUS/'js'/'data'/'tempat.js').write_text(s, encoding='utf-8')
