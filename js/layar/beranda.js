// Beranda: sapaan dengan peraga, peta tangan (lima jari = lima level), dan jalur pelajaran.
import { h, ikon, tombol, tautan, panggungUI, fotoFigur, gantiPeraga, lima, kabar } from '../komponen.js';
import { D, setel, bintang, kemajuan, terbuka, berikut, beruntun, hariIni } from '../simpan.js';
import { LEVEL, JUMLAH } from '../data/kurikulum.js';
import { PETA, HURUF } from '../data/katalog.js';
import { ejaan, muatPeraga } from '../mesin/panggung.js';
import { TOKOH } from '../mesin/orang.js';

// Titik pangkal, ujung, dan tebal tiap jari pada kanvas 400 x 470
const BENTUK = [
  { a: [138, 366], b: [42, 286], w: 50 }, { a: [142, 282], b: [106, 122], w: 47 }, { a: [194, 268], b: [185, 78], w: 49 }, { a: [246, 272], b: [262, 100], w: 47 }, { a: [294, 298], b: [336, 172], w: 42 },
];
const TELAPAK = 'M116 300C112 268 130 252 156 252L282 256C312 258 326 276 322 306L306 384C298 424 272 444 236 444L204 444C166 444 136 420 126 380Z';
function svgTangan(level, sistem) {
  const g = (isi) => isi.join('');
  // Cat mengalir dari ujung jari ke pangkal: makin banyak pelajaran selesai, makin penuh warnanya
  const jari = level.map((l, i) => { const { a, b, w } = BENTUK[i], n = l.pelajaran.length, k = kemajuan(l); const pj = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / pj, uy = (b[1] - a[1]) / pj, nx = b[0] - ux * w * 0.12, ny = b[1] - uy * w * 0.12, sud = (Math.atan2(uy, ux) * 180) / Math.PI + 90;
    const geser = `style="--dx:${(ux * 14).toFixed(1)}px;--dy:${(uy * 14).toFixed(1)}px"`;
    return { garis: `<line class="pj__tepi" data-i="${i}" ${geser} x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke-width="${w + 11}"/>`,
      isi: `<g class="pj ${l.jari}" data-i="${i}" ${geser}><line class="pj__dasar" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke-width="${w}"/><line class="pj__isi" pathLength="100" x1="${b[0]}" y1="${b[1]}" x2="${a[0]}" y2="${a[1]}" stroke-width="${w}" stroke-dasharray="${(8 + 92 * (k / n)).toFixed(1)} 300"/>${sistem === 'bisindo' ? `<rect class="pj__kuku" x="${(nx - w * 0.3).toFixed(1)}" y="${(ny - w * 0.4).toFixed(1)}" width="${w * 0.6}" height="${w * 0.8}" rx="${w * 0.27}" transform="rotate(${sud.toFixed(1)} ${nx.toFixed(1)} ${ny.toFixed(1)})"/>` : ''}<text class="pj__angka" x="${nx.toFixed(1)}" y="${ny.toFixed(1)}">${i + 1}</text></g>` }; });
  return `<svg viewBox="0 0 400 500" class="peta__svg" aria-hidden="true"><path d="M222 420V520" stroke="var(--tinta)" stroke-width="117"/>${g(jari.map((j) => j.garis))}<path d="${TELAPAK}" fill="var(--tinta)" stroke="var(--tinta)" stroke-width="11" stroke-linejoin="round"/><path d="M222 420V520" stroke="var(--kulit)" stroke-width="106"/><path d="${TELAPAK}" fill="var(--kulit)"/>${g(jari.map((j) => j.isi))}<path d="${TELAPAK}" fill="var(--kulit)"/>${sistem === 'sibi' ? '<path d="M152 318C190 290 246 284 302 296M136 352C160 358 178 392 182 438" fill="none" stroke="var(--kulit-gelap)" stroke-width="5" stroke-linecap="round"/>' : ''}</svg>`;
}

export function beranda({ level: idLevel } = {}) {
  const lepas = []; const d = D(); const pernah = Object.keys(d.selesai).length > 0;
  let sistem = idLevel ? (idLevel[0] === 's' ? 'sibi' : 'bisindo') : d.sistem;
  const daftar = () => LEVEL.filter((l) => l.sistem === sistem);
  let pilihan = Math.max(0, idLevel ? daftar().findIndex((l) => l.id === idLevel) : (() => { const i = daftar().findIndex((l) => berikut(l)); return i < 0 ? 4 : i; })());

  // ---------- Pembuka ----------
  const main = ['halo', 'apa-kabar', 'terima-kasih', 'teman', 'belajar', 'cinta'].map((i) => PETA.get(i)); let urutan = 0;
  const ket = h('p.pembuka__ket', { 'aria-live': 'off' }); let mode = 'main';
  const jeda = h('button.alat', { type: 'button', 'aria-label': 'Jeda', title: 'Jeda', onclick: () => (P.p.main ? P.p.jeda() : P.p.putar()) }, ikon('jeda')); let jalan = true;
  const P = panggungUI(main[0], { kendali: false, ulang: false, geser: true, min: 62, sisaBawah: 66, label: 'Peraga menyapa dengan bahasa isyarat', saat: (i) => { if (mode === 'eja' && P) sorot(i.langkah); if (i.main !== jalan) { jalan = i.main; const t = jalan ? 'Jeda' : 'Putar'; jeda.replaceChildren(ikon(jalan ? 'jeda' : 'main')); jeda.setAttribute('aria-label', t); jeda.title = t; } } }); lepas.push(P.lepas);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { P.p.t = P.p.waktuPotret(); P.p.jeda(); }
  const tulis = (x) => ket.replaceChildren('Isyarat ', h('strong', {}, x.kata.toLowerCase())); tulis(main[0]);
  // Rak figur: ketiga peraga berdiri di garis bawah pembuka, ketuk salah satu untuk naik panggung
  const rak = h('fieldset.rak', {}, h('legend', {}, 'Pilih peragamu'), h('div.rak__isi', {}, Object.entries(TOKOH).map(([n, t]) => { const r = h('input', { type: 'radio', name: 'peraga', value: n, checked: d.atur.tokoh === n, onchange: async () => { label.toggleAttribute('data-memuat', true); await gantiPeraga(n, P.p.kanvas); label.toggleAttribute('data-memuat', false); for (const x of rak.querySelectorAll('input')) x.checked = x.value === D().atur.tokoh; } }), label = h('label.rak__figur', { title: `${t.nama}, ${t.ket.toLowerCase()}`, onpointerenter: () => muatPeraga(n) }, r, fotoFigur(n).el, h('span.rak__nama', {}, ikon('centang'), t.nama, h('span.tersembunyi', {}, `, ${t.ket.toLowerCase()}`))); return label; })));
  P.p.saatSelesai = () => { if (mode === 'eja') { setTimeout(() => { if (mode === 'eja') P.p.putar(); }, 700); return; } urutan = (urutan + 1) % main.length; P.atur(main[urutan], { main: true }); tulis(main[urutan]); };
  const huruf = h('p.pembuka__eja', { 'aria-hidden': 'true' }); const sorot = (n) => [...huruf.children].forEach((e, i) => e.classList.toggle('kini', i === n));
  const masukan = h('input.masukan', { id: 'nama', type: 'text', maxlength: '14', autocomplete: 'given-name', placeholder: 'Namamu', value: d.nama || '', spellcheck: 'false' });
  const eja = (e) => { e?.preventDefault(); const t = masukan.value.normalize('NFD').replace(/[^a-zA-Z]/g, '').toUpperCase(); P.p.sisaBawah = t ? 108 : 66; if (!t) { mode = 'main'; huruf.replaceChildren(); tulis(main[urutan]); P.atur(main[urutan], { main: true }); masukan.focus(); return; } setel({ nama: masukan.value.trim() }); mode = 'eja'; huruf.replaceChildren(...[...t].map((c) => h('span', {}, c))); ket.textContent = 'Namamu dalam abjad BISINDO'; P.atur(ejaan(t, HURUF.bisindo), { main: true }); };
  const lanjut = (() => { const l = LEVEL.filter((q) => q.sistem === d.sistem).find((q) => berikut(q)); return l ? berikut(l) : null; })();
  const pembuka = h('section.pembuka' + (pernah ? '.pembuka--lanjut' : ''), { 'aria-labelledby': 'judul-utama' }, h('div.wadah.pembuka__isi', {},
    h('div.pembuka__teks', {},
      h('h1.judul-besar', { id: 'judul-utama', tabindex: '-1' }, pernah ? (d.nama ? `Lanjut belajar, ${d.nama}` : 'Lanjut belajar') : 'Belajar bahasa isyarat, satu jari demi satu jari'),
      pernah ? h('p.pengantar', {}, lanjut ? `Berikutnya: ${lanjut.judul}, level ${lanjut.level.nama.toLowerCase()}.` : 'Semua pelajaran sudah kamu selesaikan. Jaga ingatanmu lewat latihan harian.') : h('p.pengantar', {}, 'Lima jari, lima level. Mulai dari huruf pertama sampai bisa mengobrol dengan teman Tuli.'),
      h('div.baris-tombol', {}, lanjut ? tautan(pernah ? 'Lanjutkan' : 'Mulai dari huruf A', `#/pelajaran/${lanjut.id}`, 'tombol') : tautan('Buka latihan', '#/latihan', 'tombol'), pernah ? h('p.ringkas', {}, ikon('api'), h('span', {}, h('strong', {}, String(beruntun())), ' hari beruntun'), h('span', {}, h('strong', {}, `${hariIni()}/${d.atur.target}`), ' XP hari ini')) : null),
      h('form.eja-cepat', { onsubmit: eja }, h('label', { for: 'nama' }, 'Lihat namamu dalam bahasa isyarat'), h('div.eja-cepat__baris', {}, masukan, tombol('Eja', null, 'tombol--garis', { type: 'submit' })))),
    h('div.pembuka__panggung', {}, P.el, h('div.pembuka__label', {}, huruf, h('div.pembuka__baris', {}, ket, jeda))), rak));

  // ---------- Peta tangan ----------
  const peta = h('div.peta__tangan'), chip = h('div.level-chip', { role: 'tablist', 'aria-label': 'Pilih level' }), panel = h('div.level', { id: 'panel-level', role: 'tabpanel', tabindex: '-1' });
  const bagian = h('section.peta', { 'aria-labelledby': 'judul-peta' });
  const pilihSistem = h('div.saklar', { role: 'group', 'aria-label': 'Pilih bahasa isyarat' }, ...[['bisindo', 'Tangan kanan: BISINDO'], ['sibi', 'Tangan kiri: SIBI']].map(([s, t]) => h('button.saklar__opsi', { type: 'button', 'data-s': s, onclick: () => { sistem = s; setel({ sistem: s }); const i = daftar().findIndex((l) => berikut(l)); pilihan = i < 0 ? 4 : i; gambar(); } }, t)));
  let garis = null;
  function gambar() {
    const L = daftar(), l = L[pilihan]; bagian.className = 'peta ' + l.jari; for (const b of pilihSistem.children) b.setAttribute('aria-pressed', String(b.dataset.s === sistem));
    const total = L.reduce((a, q) => a + kemajuan(q), 0);
    peta.className = 'peta__tangan ' + sistem; peta.innerHTML = svgTangan(L, sistem);
    peta.append(h('p.peta__jumlah', {}, h('strong', {}, `${total}/${JUMLAH[sistem]}`), h('span', {}, 'pelajaran selesai')), ...BENTUK.map((q, i) => { const dx = q.b[0] - q.a[0], dy = q.b[1] - q.a[1], pj = Math.hypot(dx, dy) + q.w; const cx = (q.a[0] + q.b[0]) / 2, cy = (q.a[1] + q.b[1]) / 2; return h('button.peta__jari', { type: 'button', tabindex: '-1', 'aria-hidden': 'true', 'data-i': i, onclick: () => ganti(i), gaya: { left: `${((cx - q.w / 2) / 400) * 100}%`, top: `${((cy - pj / 2) / 500) * 100}%`, width: `${(q.w / 400) * 100}%`, height: `${(pj / 500) * 100}%`, transform: `rotate(${(Math.atan2(dy, dx) * 180) / Math.PI + 90}deg)` } }); }));
    peta.querySelectorAll('[data-i]').forEach((e) => e.classList.toggle('aktif', +e.dataset.i === pilihan));
    chip.replaceChildren(...L.map((q, i) => h('button.chip.' + q.jari, { type: 'button', role: 'tab', id: 'tab-' + q.id, 'aria-selected': String(i === pilihan), 'aria-controls': 'panel-level', tabindex: i === pilihan ? '0' : '-1', onclick: () => ganti(i), onkeydown: (e) => { const g = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (g) { ganti((pilihan + g + 5) % 5); chip.children[pilihan].focus(); } } }, h('span.chip__no', { 'aria-hidden': 'true' }, String(i + 1)), q.nama)));
    requestAnimationFrame(() => { const e = chip.children[pilihan]; chip.scrollTo({ left: e.offsetLeft - chip.offsetLeft - (chip.clientWidth - e.offsetWidth) / 2 }); });
    panel.setAttribute('aria-labelledby', 'tab-' + l.id);
    const kini = berikut(l); const geser = [0, 1, 1.6, 1, 0, -1, -1.6, -1];
    const jalur = h('ol.jalur', {}, ...l.pelajaran.map((p, i) => { const b = bintang(p.id), buka = terbuka(p), ini = p === kini && buka; const isi = p.ujian ? ikon('bintang') : b ? ikon('centang') : buka ? h('span', {}, String(i + 1)) : ikon('kunci');
      const nama = `${p.judul}${b ? ', selesai' : buka ? '' : ', terkunci'}`; const simpul = buka ? h('a.simpul', { href: `#/pelajaran/${p.id}`, 'aria-label': nama }, isi) : h('button.simpul', { type: 'button', 'aria-label': nama, onclick: () => kabar('Selesaikan pelajaran sebelumnya dulu, atau buka semua lewat Profil.') }, isi);
      const n = p.kalimat ? `${p.kalimat.length} kalimat` : p.ujian ? 'Ujian level' : p.isi.length ? `${p.isi.length} isyarat` : 'Latihan membaca';
      return h('li.jalur__butir' + (b ? '.selesai' : '') + (ini ? '.kini' : '') + (buka ? '' : '.kunci') + (p.ujian ? '.ujian' : ''), { gaya: { '--x': geser[i % 8] } }, simpul, h('div.simpul__teks', {}, h('strong', {}, p.judul), h('span', {}, p.ujian ? n : ini ? (p.kalimat ? 'Mulai di sini, ' : 'Mulai di sini, ') + n : n), b ? h('span.bintang', { role: 'img', 'aria-label': `${b} dari 3 bintang` }, ...[1, 2, 3].map((k) => h('i' + (k <= b ? '.ada' : '')))) : null)); }));
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'jalur__garis'); svg.setAttribute('aria-hidden', 'true'); jalur.prepend(svg);
    panel.replaceChildren(h('div.level__kepala', {}, h('h2.judul', { id: 'judul-peta' }, `Level ${pilihan + 1}: ${l.nama}`), h('p', {}, l.ket)), jalur);
    garis?.disconnect(); garis = new ResizeObserver(() => { const R = jalur.getBoundingClientRect(); const T = [...jalur.querySelectorAll('.simpul')].map((e) => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2 - R.left, r.top + r.height / 2 - R.top]; }); if (!T.length) return; svg.setAttribute('viewBox', `0 0 ${R.width} ${R.height}`); svg.setAttribute('width', R.width); svg.setAttribute('height', R.height); const jd = l.pelajaran.filter((p) => bintang(p.id)).length; const jalan = (A) => A.map((p, i) => (i ? `C${A[i - 1][0]} ${(A[i - 1][1] + p[1]) / 2} ${p[0]} ${(A[i - 1][1] + p[1]) / 2} ${p[0]} ${p[1]}` : `M${p[0]} ${p[1]}`)).join(''); svg.innerHTML = `<path class="jg1" d="${jalan(T)}"/>${jd ? `<path class="jg2" d="${jalan(T.slice(0, jd + 1))}"/>` : ''}`; }); garis.observe(jalur);
  }
  const ganti = (i) => { if (i === pilihan) return; pilihan = i; gambar(); };
  bagian.append(h('div.wadah.peta__isi', {}, h('div.peta__atas', {}, pilihSistem, chip), h('div.peta__kiri', {}, peta), panel));
  gambar(); lepas.push(() => garis?.disconnect());

  // ---------- Penjelasan ----------
  const beda = h('section.beda', { 'aria-labelledby': 'judul-beda' }, h('div.wadah.beda__isi', {},
    h('div', {}, h('h2.judul', { id: 'judul-beda' }, 'BISINDO atau SIBI?'), h('p', {}, 'Keduanya dipakai di Indonesia, tapi tidak sama. Kalau tujuanmu mengobrol dengan teman Tuli, mulai dari BISINDO.'), tautan('Baca selengkapnya', '#/tentang', 'tautan')),
    h('dl.beda__daftar', {}, h('div', {}, h('dt', {}, 'BISINDO'), h('dd', {}, 'Tumbuh dari percakapan sehari-hari komunitas Tuli. Banyak hurufnya memakai dua tangan, dan tiap daerah punya ragamnya.')), h('div', {}, h('dt', {}, 'SIBI'), h('dd', {}, 'Disusun untuk sekolah. Mengikuti tata bahasa Indonesia sampai ke imbuhan, dan abjadnya cukup satu tangan.')))));
  return { el: h('div.beranda', {}, pembuka, bagian, beda), judul: 'Belajar', lepas: () => lepas.forEach((f) => f()) };
}
export { lima };
