// Profil: kemajuan, pilihan peraga, dan pengaturan.
import { h, tombol, tautan, panggungUI, kabar, lima } from '../komponen.js';
import { D, setel, aturLain, beruntun, tujuhHari, dikenal, kuat, kemajuan, hapusSemua } from '../simpan.js';
import { LEVEL } from '../data/kurikulum.js';
import { PETA } from '../data/katalog.js';
import { KULIT, TOKOH } from '../mesin/orang.js';
import { aturGaya } from '../mesin/panggung.js';

export function profil() {
  const d = D(), P = panggungUI(PETA.get('halo'), { kendali: false, min: 62 });
  const pilihan = (nama, isi, nilai, ubah) => h('fieldset.pilih-set', {}, h('legend', {}, nama), h('div.pilih-set__isi', {}, isi.map(([v, teks, warna]) => h('label.pil' + (warna ? '.pil--warna' : ''), {}, h('input', { type: 'radio', name: nama, value: v, checked: v === nilai, onchange: () => ubah(v) }), h('span', { gaya: warna ? { '--w': warna } : {} }, warna ? h('i', { 'aria-hidden': 'true' }) : null, teks)))));
  const saklar = (teks, ket, kunci) => h('label.sakelar', {}, h('span', {}, h('strong', {}, teks), h('small', {}, ket)), h('input', { type: 'checkbox', role: 'switch', checked: D().atur[kunci], onchange: (e) => { aturLain({ [kunci]: e.target.checked }); if (kunci === 'kidal') aturGaya({ kidal: e.target.checked }); } }));
  const maks = Math.max(40, ...tujuhHari().map((x) => x.xp));
  const grafik = h('div.pekan', { role: 'img', 'aria-label': 'XP tujuh hari terakhir: ' + tujuhHari().map((x) => `${x.nama} ${x.xp}`).join(', ') }, tujuhHari().map((x) => h('div.pekan__hari' + (x.kini ? '.kini' : ''), {}, h('span.pekan__batang', {}, h('i', { gaya: { height: `${(x.xp / maks) * 100}%` } })), h('span', {}, x.nama))));
  const kemajuanLevel = (s) => h('ul.maju', {}, LEVEL.filter((l) => l.sistem === s).map((l, i) => h('li.' + lima[i], {}, h('span', {}, l.nama), h('span.maju__batang', {}, h('i', { gaya: { width: `${(kemajuan(l) / l.pelajaran.length) * 100}%` } })), h('span', {}, `${kemajuan(l)}/${l.pelajaran.length}`))));
  const nm = h('input.masukan', { id: 'nama-profil', type: 'text', maxlength: '14', value: d.nama, autocomplete: 'given-name', placeholder: 'Namamu', onchange: () => { setel({ nama: nm.value.trim() }); kabar('Nama disimpan'); } });
  const hapus = h('dialog.dialog.dialog--kecil', { 'aria-labelledby': 'judul-hapus' }, h('form.dialog__isi', { method: 'dialog' }, h('h2.judul', { id: 'judul-hapus' }, 'Hapus semua progres?'), h('p', {}, 'XP, bintang, dan catatan ulanganmu di perangkat ini akan hilang dan tidak bisa dikembalikan.'), h('div.baris-tombol', {}, h('button.tombol', { value: 'batal', autofocus: true }, 'Simpan progres'), h('button.tombol.tombol--garis', { value: 'hapus' }, 'Hapus progres'))));
  hapus.addEventListener('close', () => { if (hapus.returnValue === 'hapus') { hapusSemua(); aturGaya({ ...D().atur }); kabar('Progres dihapus'); location.hash = '#/'; } hapus.returnValue = ''; });
  const el = h('div.halaman.manis', {}, h('div.wadah.belah.belah--profil', {}, h('div.belah__panggung', {}, P.el), h('div.belah__panel', {},
    h('h1.judul-besar', { tabindex: '-1' }, d.nama ? `Halo, ${d.nama}` : 'Profilmu'),
    h('dl.angka-akhir', {}, ...[['Total XP', d.xp], ['Hari beruntun', beruntun()], ['Isyarat dikenal', dikenal().length], ['Sudah kuat', kuat()]].map(([a, b]) => h('div', {}, h('dt', {}, a), h('dd', {}, String(b))))),
    pilihan('Peraga', Object.entries(TOKOH).map(([k, t]) => [k, t.nama]), d.atur.tokoh, (v) => { aturLain({ tokoh: v }); aturGaya({ tokoh: v }); }),
    pilihan('Warna kulit', [['langsat', 'Langsat'], ['kuning', 'Kuning langsat'], ['sawo', 'Sawo matang'], ['gelap', 'Gelap']].map(([k, t]) => [k, t, KULIT[k]]), d.atur.kulit, (v) => { aturLain({ kulit: v }); aturGaya({ kulit: v }); }))),
    h('div.wadah.profil-bawah', {}, h('section', {}, h('h2.judul', {}, 'Tujuh hari terakhir'), grafik), h('section', {}, h('h2.judul', {}, 'Level'), h('h3.maju__judul', {}, 'BISINDO'), kemajuanLevel('bisindo'), h('h3.maju__judul', {}, 'SIBI'), kemajuanLevel('sibi')),
      h('section.atur', {}, h('h2.judul', {}, 'Pengaturan'), h('label', { for: 'nama-profil' }, 'Nama panggilan'), nm, saklar('Balik kiri dan kanan', 'Untuk yang kidal, atau kalau kamu lebih mudah meniru seperti bercermin.', 'kidal'), saklar('Buka semua pelajaran', 'Cocok kalau kamu sudah punya dasar.', 'bukaSemua'), h('p.soal__bantu', {}, 'Progres disimpan di perangkat ini saja, tanpa akun.'), h('div.baris-tombol', {}, tombol('Hapus progres', () => hapus.showModal(), 'tombol--garis'), tautan('Tentang dan sumber', '#/tentang', 'tautan')))), hapus);
  return { el, judul: 'Profil', lepas: P.lepas };
}
