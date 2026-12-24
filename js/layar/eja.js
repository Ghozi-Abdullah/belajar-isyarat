// Eja: ketik apa saja, peraga mengejanya huruf demi huruf. Hasilnya bisa dibagikan lewat tautan.
import { h, ikon, tombol, panggungUI, kabar } from '../komponen.js';
import { HURUF } from '../data/katalog.js';
import { ejaan } from '../mesin/panggung.js';
import { D, setel } from '../simpan.js';

export function eja({ kata, sistem: s0 } = {}) {
  let sistem = s0 === 'sibi' ? 'sibi' : s0 === 'bisindo' ? 'bisindo' : D().sistem, teks = (kata || D().nama || 'Jemari').slice(0, 24);
  const bersih = (t) => t.normalize('NFD').replace(/[^a-zA-Z0-9 ]/g, '').toUpperCase(); let huruf = [];
  const baris = h('div.huruf-baris', { role: 'group', 'aria-label': 'Huruf yang dieja' });
  const P = panggungUI(ejaan(bersih(teks) || 'A', HURUF[sistem]), { min: 54, saat: ({ langkah }) => huruf.forEach((b, i) => b.classList.toggle('kini', i === langkah)) });
  const m = h('input.masukan.masukan--besar', { id: 'kata', type: 'text', maxlength: '24', value: teks, autocomplete: 'off', spellcheck: 'false', oninput: () => { teks = m.value; clearTimeout(m.w); m.w = setTimeout(gambar, 260); } });
  const saklar = h('div.saklar', { role: 'group', 'aria-label': 'Pilih abjad' }, ...[['bisindo', 'BISINDO'], ['sibi', 'SIBI']].map(([s, t]) => h('button.saklar__opsi', { type: 'button', 'data-s': s, onclick: () => { sistem = s; setel({ sistem: s }); gambar(); } }, t)));
  const ket = h('p.soal__bantu', { role: 'status' });
  function gambar() {
    for (const b of saklar.children) b.setAttribute('aria-pressed', String(b.dataset.s === sistem));
    const t = bersih(teks); const ada = [...t].filter((c) => HURUF[sistem].has(c)); huruf = [];
    baris.replaceChildren(...[...t].map((c) => { if (!HURUF[sistem].has(c)) return h('span.huruf-jeda'); const n = huruf.length; const b = h('button.huruf', { type: 'button', 'aria-label': `Huruf ${c}`, onclick: () => P.p.keLangkah(n) }, c); huruf.push(b); return b; }));
    ket.textContent = ada.length ? `${ada.length} ${/\d/.test(ada.join('')) ? 'huruf dan angka' : 'huruf'}. Ketuk salah satu untuk melihatnya saja.` : 'Ketik huruf atau angka untuk mulai.';
    P.atur(ejaan(ada.length ? t : 'A', HURUF[sistem]), { main: true });
  }
  gambar();
  const bagi = async () => { const url = `${location.origin}${location.pathname}#/eja/${sistem}/${encodeURIComponent(m.value.trim())}`; try { if (navigator.share && matchMedia('(pointer: coarse)').matches) await navigator.share({ title: 'Jemari', text: `Lihat “${m.value.trim()}” dalam bahasa isyarat`, url }); else { await navigator.clipboard.writeText(url); kabar('Tautan disalin'); } } catch (e) { if (e.name !== 'AbortError') kabar('Tautan tidak bisa disalin. Salin dari bilah alamat.'); } };
  const el = h('div.halaman.tengah', {}, h('div.wadah.belah.belah--eja', {}, h('div.belah__panggung', {}, P.el), h('div.belah__panel', {}, h('h1.judul-besar', { tabindex: '-1' }, 'Eja apa saja'), h('div.isian', {}, h('label', { for: 'kata' }, 'Kata yang mau dieja'), m), saklar, baris, ket, h('p', {}, 'Nama orang, nama tempat, atau kata yang belum kamu tahu isyaratnya bisa dieja huruf demi huruf.'), h('div.baris-tombol', {}, tombol([ikon('tautan'), 'Bagikan tautan'], bagi)))));
  return { el, judul: 'Eja', lepas: P.lepas };
}
