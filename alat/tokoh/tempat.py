"""Menyalin titik sentuh dari berkas tokoh ke js/data/tempat.js, dengan ruang netral terbaru."""
import gzip, json
from pathlib import Path
SITUS = Path(__file__).resolve().parents[2]
RUANG = dict(netral=[-16.5, -9.5, 18.5], tengah=[0, -9.5, 21.5], samping=[-21, -4, 15]); D = {}
for n in ('raka', 'naya', 'lila'):
    b = gzip.decompress((SITUS/'assets'/'tokoh'/f'{n}.bin').read_bytes()); k = int.from_bytes(b[:4], 'little'); D[n] = {**json.loads(b[4:4+k])['tempat'], **RUANG}
s = "// Titik sentuh di permukaan tiap tokoh (cm), untuk tangan kanan. Dihitung dari jaring 3D-nya oleh alat pahat.\nexport const TEMPAT = {\n"+''.join(f"  {n}: {{ "+', '.join(f'{a}: {json.dumps(v)}' for a, v in t.items())+' },\n' for n, t in D.items())+'};\n'
(SITUS/'js'/'data'/'tempat.js').write_text(s, encoding='utf-8')
