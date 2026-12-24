// Lima jari = lima level. Tangan kanan BISINDO, tangan kiri SIBI.
const hb = (s) => [...s].map((c) => 'hb-' + c.toLowerCase()), hs = (s) => [...s].map((c) => 'hs-' + c.toLowerCase());
const ab = (...n) => n.map((x) => 'ab-' + x), as = (...n) => n.map((x) => 'as-' + x), s = (...n) => n.map((x) => 's-' + x);
const P = (judul, isi, x = {}) => ({ judul, isi, ...x });

export const KALIMAT = [
  { id: 'k1', teks: 'Siapa nama kamu?', glos: ['nama', 'kamu', 'siapa'], muka: 'tanya', ket: 'Kata tanya umumnya muncul di akhir, dan alis berkerut sejak awal kalimat.' },
  { id: 'k2', teks: 'Dia siapa?', glos: ['dia', 'siapa'], muka: 'tanya', ket: 'Tunjuk orangnya dulu, baru bertanya.' },
  { id: 'k3', teks: 'Saya Tuli.', glos: ['saya', 'tuli'], ket: 'Tidak perlu kata “adalah”.' },
  { id: 'k4', teks: 'Kamu Tuli?', glos: ['kamu', 'tuli'], muka: 'yakin', ket: 'Tangannya sama seperti kalimat berita. Yang membuatnya jadi pertanyaan adalah alis yang naik.' },
  { id: 'k5', teks: 'Rumah kamu di mana?', glos: ['rumah', 'kamu', 'di-mana'], muka: 'tanya', ket: 'Benda dulu, pemiliknya, lalu kata tanya.' },
  { id: 'k6', teks: 'Kamu mau makan apa?', glos: ['kamu', 'mau', 'makan', 'apa'], muka: 'tanya', ket: 'Urutannya dekat dengan bahasa Indonesia sehari-hari.' },
  { id: 'k7', teks: 'Saya mau minum air.', glos: ['saya', 'mau', 'minum', 'air'], ket: 'Empat isyarat, satu alur. Usahakan tangan tidak turun di antara kata.' },
  { id: 'k8', teks: 'Kapan kamu datang?', glos: ['kamu', 'datang', 'kapan'], muka: 'tanya', ket: 'Lagi-lagi kata tanya di akhir.' },
  { id: 'k9', teks: 'Hari ini saya belajar.', glos: ['hari-ini', 'saya', 'belajar'], ket: 'Keterangan waktu biasanya disebut paling awal.' },
  { id: 'k10', teks: 'Maaf, saya tidak ingat.', glos: ['maaf', 'saya', 'ingat', 'tidak'], ket: 'Kata “tidak” sering diletakkan setelah kata kerjanya.' },
  { id: 'k11', teks: 'Senin pagi teman saya berangkat.', glos: ['senin', 'pagi', 'teman', 'saya', 'berangkat'], ket: 'Waktu dulu, lalu siapa, lalu melakukan apa.' },
  { id: 'k12', teks: 'Mengapa kamu tidak tidur?', glos: ['kamu', 'tidur', 'tidak', 'mengapa'], muka: 'tanya', ket: 'Gabungan dua kebiasaan tadi: “tidak” setelah kata kerja, kata tanya di akhir.' },
  { id: 'k13', teks: 'Keluarga saya cari rumah.', glos: ['keluarga', 'saya', 'cari', 'rumah'], ket: 'Jaga ruang gerakmu tetap di antara kepala dan pinggang.' },
  { id: 'k14', teks: 'Kamu ingat dia?', glos: ['kamu', 'ingat', 'dia'], muka: 'yakin', ket: 'Pertanyaan ya atau tidak: alis naik sampai kalimat selesai.' },
];

const LEVEL = [
  // ---------- BISINDO, tangan kanan ----------
  { id: 'b1', sistem: 'bisindo', jari: 'jempol', nama: 'Abjad', ket: 'Kenali 26 huruf, lalu eja namamu sendiri.', pelajaran: [
    P('A sampai D', hb('ABCD')), P('E sampai H', hb('EFGH')), P('I sampai L', hb('IJKL'), { eja: ['ADIL', 'BELI', 'KAKI', 'JEDA'] }), P('M sampai P', hb('MNOP'), { eja: ['MADINAH', 'POHON', 'KOPI', 'NAMA'].filter((w) => w !== 'MADINAH') }),
    P('Q sampai T', hb('QRST'), { eja: ['SATE', 'ROTI', 'KERETA', 'LAMPU'].filter((w) => w !== 'LAMPU') }), P('U sampai Z', hb('UVWXYZ'), { eja: ['WAYANG', 'BUKU', 'ZAMRUD'] }),
    P('Membaca ejaan', [], { eja: ['JAKARTA', 'BANDUNG', 'BUDI', 'SITI', 'PAPUA', 'MEDAN', 'RAJA', 'BALI'] }), P('Ujian abjad', hb('ABCDEFGHIJKLMNOPQRSTUVWXYZ'), { ujian: true })] },
  { id: 'b2', sistem: 'bisindo', jari: 'telunjuk', nama: 'Angka dan waktu', ket: 'Hitung sampai sepuluh, sebut hari, dan bedakan pagi dari malam.', pelajaran: [
    P('Satu sampai lima', ab(1, 2, 3, 4, 5)), P('Enam sampai sepuluh', ab(6, 7, 8, 9, 10)), P('Senin sampai Kamis', ['senin', 'selasa', 'rabu', 'kamis']), P('Jumat sampai Minggu', ['jumat', 'sabtu', 'minggu', 'hari']),
    P('Pagi sampai malam', ['pagi', 'siang', 'sore', 'malam']), P('Waktu dan hari ini', ['waktu', 'hari-ini', 'lagi']), P('Ujian angka dan waktu', [...ab(1, 2, 3, 4, 5, 6, 7, 8, 9, 10), 'senin', 'selasa', 'rabu', 'kamis', 'jumat', 'sabtu', 'minggu', 'pagi', 'siang', 'sore', 'malam', 'waktu'], { ujian: true })] },
  { id: 'b3', sistem: 'bisindo', jari: 'tengah', nama: 'Kenalan', ket: 'Menyapa, memperkenalkan diri, dan bertanya.', pelajaran: [
    P('Menyapa', ['halo', 'apa-kabar', 'terima-kasih', 'sama-sama']), P('Saya dan kamu', ['saya', 'kamu', 'dia', 'nama']), P('Menjawab', ['ya', 'tidak', 'betul', 'maaf']), P('Siapa, apa, di mana', ['siapa', 'apa', 'di-mana']),
    P('Kapan, mengapa, bagaimana', ['kapan', 'mengapa', 'bagaimana']), P('Orang terdekat', ['teman', 'keluarga', 'perempuan', 'laki-laki']), P('Ujian kenalan', ['halo', 'apa-kabar', 'terima-kasih', 'sama-sama', 'saya', 'kamu', 'dia', 'nama', 'ya', 'tidak', 'betul', 'maaf', 'siapa', 'apa', 'di-mana', 'kapan', 'mengapa', 'bagaimana', 'teman', 'keluarga'], { ujian: true })] },
  { id: 'b4', sistem: 'bisindo', jari: 'manis', nama: 'Sehari-hari', ket: 'Makan, pulang, belajar, dan semua yang kamu lakukan tiap hari.', pelajaran: [
    P('Makan dan minum', ['makan', 'minum', 'air', 'mau']), P('Di rumah', ['rumah', 'tidur', 'belajar', 'menulis']), P('Pergi dan datang', ['datang', 'berangkat', 'motor', 'cari']), P('Tuli dan dengar', ['tuli', 'dengar', 'ingat']),
    P('Warna', ['merah', 'kuning', 'hijau', 'hitam']), P('Cinta dan kuat', ['cinta', 'kuat', 'lagi']), P('Ujian sehari-hari', ['makan', 'minum', 'air', 'mau', 'rumah', 'tidur', 'belajar', 'menulis', 'datang', 'berangkat', 'motor', 'cari', 'tuli', 'dengar', 'ingat', 'merah', 'kuning', 'hijau', 'hitam', 'cinta', 'kuat'], { ujian: true })] },
  { id: 'b5', sistem: 'bisindo', jari: 'kelingking', nama: 'Bercakap', ket: 'Rangkai kata jadi kalimat, lengkap dengan ekspresi wajah.', pelajaran: [
    P('Berkenalan', [], { kalimat: ['k1', 'k2', 'k3'] }), P('Alis yang bertanya', [], { kalimat: ['k4', 'k14', 'k3'] }), P('Makan bersama', [], { kalimat: ['k6', 'k7', 'k5'] }), P('Janji bertemu', [], { kalimat: ['k8', 'k9', 'k11'] }),
    P('Menolak dan bertanya', [], { kalimat: ['k10', 'k12', 'k13'] }), P('Ujian akhir', [], { kalimat: ['k1', 'k4', 'k5', 'k6', 'k7', 'k8', 'k9', 'k10', 'k11', 'k12', 'k13', 'k14'], ujian: true })] },
  // ---------- SIBI, tangan kiri ----------
  { id: 's1', sistem: 'sibi', jari: 'jempol', nama: 'Abjad SIBI', ket: 'Semua huruf cukup dengan satu tangan.', pelajaran: [
    P('A sampai E', hs('ABCDE')), P('F sampai J', hs('FGHIJ')), P('K sampai O', hs('KLMNO'), { eja: ['KAMI', 'BOLA', 'IKAN', 'DOKO'].filter((w) => w !== 'DOKO') }), P('P sampai T', hs('PQRST'), { eja: ['PISANG', 'TARI', 'LEMARI'] }), P('U sampai Z', hs('UVWXYZ'), { eja: ['UBUD', 'YOGYA', 'KUDA'] }),
    P('Ujian abjad SIBI', hs('ABCDEFGHIJKLMNOPQRSTUVWXYZ'), { ujian: true })] },
  { id: 's2', sistem: 'sibi', jari: 'telunjuk', nama: 'Angka SIBI', ket: 'Sampai sepuluh dengan satu tangan saja.', pelajaran: [P('Satu sampai lima', as(1, 2, 3, 4, 5)), P('Enam sampai sepuluh', as(6, 7, 8, 9, 10)), P('Ujian angka SIBI', as(1, 2, 3, 4, 5, 6, 7, 8, 9, 10), { ujian: true })] },
  { id: 's3', sistem: 'sibi', jari: 'tengah', nama: 'Keluarga dan kerja', ket: 'Banyak isyaratnya dibangun dari huruf.', pelajaran: [
    P('Ayah, ibu, saudara', s('ayah', 'ibu', 'kakak', 'adik')), P('Keluarga besar', s('kakek', 'nenek', 'paman', 'bibi')), P('Anak dan keluarga', s('anak', 'keluarga')), P('Di sekolah dan klinik', s('guru', 'murid', 'dokter', 'pegawai')), P('Berseragam', s('polisi', 'tentara', 'pilot', 'buruh')),
    P('Ujian keluarga dan kerja', s('ayah', 'ibu', 'kakak', 'adik', 'kakek', 'nenek', 'paman', 'bibi', 'anak', 'keluarga', 'guru', 'murid', 'dokter', 'pegawai', 'polisi', 'tentara', 'pilot', 'buruh'), { ujian: true })] },
  { id: 's4', sistem: 'sibi', jari: 'manis', nama: 'Tempat dan perasaan', ket: 'Ke mana saja, dan bagaimana rasanya.', pelajaran: [
    P('Sekolah dan rumah', s('sekolah', 'rumah', 'kelas', 'tempat')), P('Taman, kebun, kolam', s('taman', 'kebun', 'kolam')), P('Pasar dan bank', s('pasar', 'bank')), P('Rasa senang', s('senang', 'bahagia', 'gembira')), P('Rasa tidak enak', s('sedih', 'marah', 'takut', 'kecewa', 'bingung')),
    P('Ujian tempat dan perasaan', s('sekolah', 'rumah', 'kelas', 'tempat', 'taman', 'kebun', 'kolam', 'pasar', 'bank', 'senang', 'bahagia', 'gembira', 'sedih', 'marah', 'takut', 'kecewa', 'bingung'), { ujian: true })] },
  { id: 's5', sistem: 'sibi', jari: 'kelingking', nama: 'Imbuhan', ket: 'Ciri khas SIBI: awalan dan akhiran punya isyarat sendiri.', pelajaran: [P('Awalan dan akhiran', s('ber', 'an', 'kah', 'nya')), P('Membaca', s('baca'), { eja: ['BACA', 'BUKU', 'GURU', 'KELAS'] }), P('Ujian akhir SIBI', s('ber', 'an', 'kah', 'nya', 'baca', 'guru', 'murid', 'sekolah', 'kelas', 'senang', 'sedih', 'ibu', 'ayah'), { ujian: true })] },
];
for (const l of LEVEL) l.pelajaran.forEach((p, i) => { p.id = `${l.id}-${i + 1}`; p.level = l; p.urut = i; });
export { LEVEL };
export const PELAJARAN = new Map(LEVEL.flatMap((l) => l.pelajaran).map((p) => [p.id, p]));
export const PETA_KALIMAT = new Map(KALIMAT.map((k) => [k.id, k]));
export const JUMLAH = { bisindo: LEVEL.filter((l) => l.sistem === 'bisindo').reduce((a, l) => a + l.pelajaran.length, 0), sibi: LEVEL.filter((l) => l.sistem === 'sibi').reduce((a, l) => a + l.pelajaran.length, 0) };
// Isyarat yang sudah pernah diperkenalkan sebelum pelajaran p (untuk pengecoh dan ulangan)
export function sebelumnya(p) { const a = []; for (const l of LEVEL) { if (l.sistem !== p.level.sistem) continue; for (const q of l.pelajaran) { if (q === p) return a; if (!q.ujian) a.push(...q.isi); } } return a; }
