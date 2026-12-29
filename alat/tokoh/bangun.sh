#!/bin/sh
# Membangun ulang ketiga peraga dari nol: baju, lengan, pahatan halus, cahaya, lalu berkas ringan untuk situs.
# Pakai: sh bangun.sh [raka lila naya]     (sekitar setengah jam, perlu memori 8 GB dan Node.js, tidak perlu kartu grafis)
set -e
cd "$(dirname "$0")"; mkdir -p simpan simpan/utuh; export KELUARAN="$PWD/simpan/utuh"
for n in ${@:-raka lila naya}; do
  python3 ${n}_baju.py; python3 lengan.py $n; python3 siap.py $n; ULANG=1 python3 ringan.py $n; python3 atlas.py $n
done
python3 kemas_tangan.py; python3 tempat.py
[ -d node_modules/meshoptimizer ] || npm install --no-save --no-package-lock meshoptimizer@1.3
node padatkan.mjs simpan/utuh ../../assets/tokoh tangan ${@:-raka lila naya}
