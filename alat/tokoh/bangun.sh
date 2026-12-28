#!/bin/sh
# Membangun ulang ketiga peraga dari nol: baju, lengan, pahatan halus, cahaya, lalu berkas ringan untuk situs.
# Pakai: sh bangun.sh [raka lila naya]     (sekitar setengah jam, perlu memori 8 GB, tidak perlu kartu grafis)
set -e
cd "$(dirname "$0")"; mkdir -p simpan
for n in ${@:-raka lila naya}; do
  python3 ${n}_baju.py; python3 lengan.py $n; python3 siap.py $n; ULANG=1 python3 ringan.py $n; python3 atlas.py $n
done
python3 kemas_tangan.py; python3 tempat.py
