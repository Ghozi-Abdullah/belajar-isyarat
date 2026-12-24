// Kamus: cari, saring, dan buka peragaan lengkap dalam dialog.
import { h, ikon, panggungUI, potret } from '../komponen.js';
import { ISYARAT, PETA, TEMA, SUMBER, judul, unsur } from '../data/katalog.js';
import { D, setel } from '../simpan.js';

export function kamus({ id } = {}) {
  let sistem = (id && PETA.get(id)?.sistem) || D().sistem, tema = 'semua', kata = '', bersih = [], batas = 24;
  const kotak = h('input.masukan.masukan--cari', { id: 'cari', type: 'search', placeholder: 'Cari kata, huruf, atau angka', autocomplete: 'off', oninput: () => { kata = kotak.value.trim().toLowerCase(); batas = 24; gambar(); } });
  const saklar = h('div.saklar', { role: 'group', 'aria-label': 'Pilih bahasa isyarat' }, ...[['bisindo', 'BISINDO'], ['sibi', 'SIBI']].map(([s, t]) => h('button.saklar__opsi', { type: 'button', 'data-s': s, onclick: () => { sistem = s; setel({ sistem: s }); tema = 'semua'; batas = 24; gambar(); } }, t)));
  const saring = h('div.saring', { role: 'group', 'aria-label': 'Saring tema' }), kisi = h('ul.kisi'), info = h('p.kisi__info', { role: 'status' }), lagi = h('button.tombol.tombol--garis', { type: 'button', onclick: () => { batas += 24; gambar(true); } }, 'Tampilkan lebih banyak');
  function gambar(tambah) {
    for (const b of saklar.children) b.setAttribute('aria-pressed', String(b.dataset.s === sistem));
    const semua = ISYARAT.filter((x) => x.sistem === sistem), T = ['semua', ...new Set(semua.map((x) => x.tema))];
    saring.replaceChildren(...T.map((t) => h('button.saring__opsi', { type: 'button', 'aria-pressed': String(t === tema), onclick: () => { tema = t; batas = 24; gambar(); } }, t === 'semua' ? 'Semua' : TEMA[t])));
    const cocok = semua.filter((x) => (tema === 'semua' || x.tema === tema) && (!kata || judul(x).toLowerCase().includes(kata) || x.kata.toLowerCase().includes(kata) || TEMA[x.tema].toLowerCase().includes(kata)));
    if (!tambah) { bersih.forEach((f) => f()); bersih = []; kisi.replaceChildren(); }
    for (const x of cocok.slice(kisi.children.length, batas)) { const q = potret(x, { label: false }); bersih.push(q.lepas); kisi.append(h('li', {}, h('a.kartu', { href: '#/kamus/' + x.id, onpointerenter: (e) => { if (e.pointerType === 'mouse') q.hidupkan(); }, onpointerleave: q.matikan, onfocus: q.hidupkan, onblur: q.matikan }, q.el, h('strong', {}, judul(x)), ['huruf', 'angka'].includes(x.jenis) ? null : h('span', {}, TEMA[x.tema])))); }
    lagi.hidden = cocok.length <= batas; info.textContent = cocok.length ? `${cocok.length} isyarat` : `Belum ada isyarat “${kotak.value}” di ${sistem.toUpperCase()}. Coba kata dasarnya, atau eja hurufnya di menu Eja.`;
  }
  gambar();
  const el = h('div.halaman.telunjuk', {}, h('header.kepala-hal', {}, h('div.wadah', {}, h('h1.judul-besar', { tabindex: '-1' }, 'Kamus isyarat'), h('p.pengantar', {}, `${ISYARAT.length} peragaan. Ketuk kartu untuk melihat langkahnya satu per satu.`), h('div.cari-baris', {}, h('label.tersembunyi', { for: 'cari' }, 'Cari isyarat'), kotak, saklar))), h('div.wadah', {}, saring, info, kisi, h('div.rata-tengah', {}, lagi)));

  // Dialog peragaan
  let dlg = null; const tutup = () => { dlg?.lepas(); };
  function buka(x) {
    let L = []; const urutan = ISYARAT.filter((y) => y.sistem === x.sistem), i = urutan.indexOf(x), lain = (n) => urutan[(i + n + urutan.length) % urutan.length];
    const P = panggungUI(x, { saat: ({ langkah }) => L.forEach((b, j) => b.classList.toggle('kini', j === langkah)) }); const src = SUMBER[x.sumber];
    L = x.langkah.map(([t], j) => h('button.langkah', { type: 'button', onclick: () => P.p.keLangkah(j) }, h('span.langkah__no', { 'aria-hidden': 'true' }, String(j + 1)), h('span', {}, t)));
    const d = h('dialog.dialog', { 'aria-labelledby': 'judul-dialog' }, h('div.dialog__panggung', {}, P.el), h('div.dialog__isi', {},
      h('div.dialog__atas', {}, h('h2.soal__kata', { id: 'judul-dialog' }, judul(x)), h('form', { method: 'dialog' }, h('button.alat', { 'aria-label': 'Tutup', title: 'Tutup', autofocus: true }, ikon('tutup')))), h('p.soal__jenis', {}, `${x.sistem.toUpperCase()}, ${TEMA[x.tema].toLowerCase()}`),
      x.langkah.length > 1 ? h('ol.langkah-daftar', {}, L.map((b) => h('li', {}, b))) : h('p.langkah-satu', {}, x.langkah[0][0]), h('p.ingat', {}, h('strong', {}, 'Cara mengingat'), x.ingat),
      h('dl.rinci-dl', {}, unsur(x).map(([a, b]) => h('div', {}, h('dt', {}, a), h('dd', {}, b)))), h('p.rinci__sumber', {}, 'Sumber gerak: ', h('a', { href: src.url, target: '_blank', rel: 'noopener' }, src.nama), x.foto ? '. Sumbernya foto, jadi gerakannya disederhanakan.' : '.'),
      h('div.dialog__pindah', {}, h('a', { href: '#/kamus/' + lain(-1).id }, ikon('kiri'), judul(lain(-1))), h('a', { href: '#/kamus/' + lain(1).id }, judul(lain(1)), ikon('kanan')))));
    d.addEventListener('close', () => { P.lepas(); d.remove(); if (dlg?.d === d) { dlg = null; if (location.hash.startsWith('#/kamus/')) history.replaceState(null, '', '#/kamus'); } });
    d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
    document.body.append(d); const lama = dlg; dlg = { d, lepas: () => { P.lepas(); d.remove(); } }; lama?.lepas(); d.showModal();
  }
  if (id && PETA.get(id)) queueMicrotask(() => buka(PETA.get(id)));
  return { el, judul: 'Kamus', ganti: (q) => { if (q.id && PETA.get(q.id)) buka(PETA.get(q.id)); else if (dlg) dlg.d.close(); return true; }, lepas: () => { tutup(); bersih.forEach((f) => f()); } };
}
