// Layar pelajaran: perkenalan isyarat, berbagai jenis latihan, dan ringkasan di akhir.
import { h, ikon, tombol, tautan, panggungUI, potret, getar } from '../komponen.js';
import { racik, HURUF } from '../soal.js';
import { PELAJARAN, PETA_KALIMAT, LEVEL } from '../data/kurikulum.js';
import { PETA, judul, unsur, SUMBER } from '../data/katalog.js';
import { rangkai, ejaan, TEPUK } from '../mesin/panggung.js';
import { nilai, selesaikan, tambahXP, beruntun, bintang, D } from '../simpan.js';

const kalimatIsyarat = (kid) => { const k = PETA_KALIMAT.get(kid); return rangkai(k.glos.map((g) => PETA.get(g)), { muka: k.muka || null, id: kid }); };

export function pelajaran({ id }) {
  const p = PELAJARAN.get(id); if (!p) return null;
  return sesi({ daftar: racik(p), jari: p.level.jari, nama: p.judul, kembali: '#/level/' + p.level.id, pelajaran: p });
}

// Mesin sesi, dipakai juga oleh halaman Latihan
export function sesi({ daftar, jari, nama, kembali, pelajaran: pl = null }) {
  const antre = [...daftar], total = daftar.length; let ke = 0, selesai = 0, benarPertama = 0, dinilai = 0, bersih = [], jawabTombol = null;
  const isi = h('div.sesi__isi'), bilah = h('div.sesi__batang', { role: 'progressbar', 'aria-label': 'Kemajuan pelajaran', 'aria-valuemin': '0', 'aria-valuemax': String(total), 'aria-valuenow': '0' }, h('span')), umpan = h('div.umpan', { role: 'status' }), cta = tombol('Lanjut', () => lanjut(), 'tombol--lebar');
  const bawah = h('footer.sesi__bawah', {}, h('div.wadah.sesi__baris', {}, umpan, cta));
  const el = h('section.sesi.' + jari, { 'aria-label': nama }, h('header.sesi__atas', {}, h('div.wadah.sesi__baris', {}, h('a.alat', { href: kembali, 'aria-label': 'Keluar dari pelajaran', title: 'Keluar' }, ikon('tutup')), bilah)), isi, bawah);
  const bersihkan = () => { bersih.forEach((f) => f()); bersih = []; jawabTombol = null; };
  let aksi = null; const lanjut = () => aksi?.();
  const setCTA = (teks, f, mati = false) => { cta.textContent = teks; aksi = f; cta.disabled = mati; bawah.classList.toggle('tunggu', mati && !f); };
  const maju = () => { selesai++; bilah.firstChild.style.inlineSize = `${Math.min(100, (selesai / total) * 100)}%`; bilah.setAttribute('aria-valuenow', String(Math.min(selesai, total))); };
  function tampil() {
    bersihkan(); umpan.replaceChildren(); el.classList.remove('benar', 'salah'); bawah.classList.remove('sembunyi');
    const s = antre[ke]; if (!s) return akhir();
    const B = JENIS[s.jenis](s); isi.replaceChildren(B); isi.scrollTo?.(0, 0); scrollTo(0, 0); B.querySelector('h1,h2')?.focus({ preventScroll: true });
  }
  const berikut = () => { ke++; tampil(); };
  // Menilai jawaban; yang salah ditanyakan lagi di akhir
  function hasil(s, ok, pesan, ids = [s.id]) {
    if (!s.ulangan) { dinilai++; if (ok) benarPertama++; }
    for (const i of ids) if (i) nilai(i, ok);
    if (ok) maju(); else antre.push({ ...s, ulangan: true });
    getar(ok ? 30 : [40, 60, 40]); el.classList.add(ok ? 'benar' : 'salah');
    umpan.replaceChildren(h('span.umpan__ikon', {}, ikon(ok ? 'centang' : 'silang')), h('div', {}, h('strong', {}, ok ? ['Tepat', 'Benar', 'Betul'][Math.floor(Math.random() * 3)] : 'Belum tepat'), pesan ? h('p', {}, pesan) : null));
    setCTA('Lanjut', berikut); cta.focus({ preventScroll: true });
  }
  const judulSoal = (t) => h('h1.soal__judul', { tabindex: '-1' }, t);
  const panggung = (isy, o = {}) => { const P = panggungUI(isy, { ...o }); bersih.push(P.lepas); return P; };
  const belah = (kiri, ...kanan) => h('div.belah.wadah', {}, h('div.belah__panggung', {}, kiri), h('div.belah__panel', {}, ...kanan));
  // Deret pilihan teks dengan pintasan angka
  function pilihanTeks(opsi, teks, saat, ringkas = false) {
    const T = opsi.map((o, i) => h('button.pilihan', { type: 'button', onclick: () => pilih(i) }, h('span.pilihan__no', { 'aria-hidden': 'true' }, String(i + 1)), h('span', {}, teks(o))));
    let usai = false; const pilih = (i) => { if (usai || !T[i]) return; usai = true; T.forEach((b) => (b.disabled = true)); saat(opsi[i], (j, k) => T[j].classList.add(k), i); }; jawabTombol = pilih;
    return h('div.pilihan-daftar' + (ringkas ? '.pilihan-daftar--ringkas' : ''), {}, T);
  }

  const JENIS = {
    kenal(s) {
      const x = PETA.get(s.id); let L = [];
      const P = panggung(x, { saat: ({ langkah }) => L.forEach((b, i) => { b.classList.toggle('kini', i === langkah); }) });
      L = x.langkah.map(([t], i) => h('button.langkah', { type: 'button', onclick: () => P.p.keLangkah(i) }, h('span.langkah__no', { 'aria-hidden': 'true' }, String(i + 1)), h('span', {}, t)));
      const src = SUMBER[x.sumber];
      setCTA('Saya sudah coba', () => { maju(); berikut(); });
      return belah(P.el, h('p.soal__jenis', {}, 'Isyarat baru'), h('h1.soal__kata', { tabindex: '-1' }, judul(x)),
        x.langkah.length > 1 ? h('ol.langkah-daftar', {}, L.map((b) => h('li', {}, b))) : h('p.langkah-satu', {}, x.langkah[0][0]),
        h('p.ingat', {}, h('strong', {}, 'Cara mengingat'), x.ingat),
        h('details.rinci', {}, h('summary', {}, 'Rincian bentuk dan arah'), h('dl', {}, unsur(x).map(([a, b]) => h('div', {}, h('dt', {}, a), h('dd', {}, b)))), h('p.rinci__sumber', {}, `Disusun dari ${src.nama}. `, x.foto ? 'Sumbernya foto, jadi gerakannya disederhanakan. ' : '', 'Ragam di daerahmu bisa berbeda.')));
    },
    arti(s) {
      const x = PETA.get(s.id), P = panggung(x, { langkahan: false }); setCTA('Pilih satu jawaban', null, true);
      return belah(P.el, judulSoal('Apa arti isyarat ini?'), pilihanTeks(s.opsi, (o) => judul(PETA.get(o)), (o, tandai, i) => { const ok = o === s.id; tandai(s.opsi.indexOf(s.id), 'benar'); if (!ok) tandai(i, 'salah'); hasil(s, ok, ok ? x.ingat : `Ini “${judul(x)}”. ${x.ingat}`); }, true));
    },
    pilih(s) {
      const x = PETA.get(s.id); setCTA('Pilih satu isyarat', null, true); let usai = false;
      const K = s.opsi.map((o, i) => { const q = potret(PETA.get(o), { label: false, hidup: PETA.get(o).jenis !== 'huruf' || PETA.get(o).langkah[0][1].length > 1 }); bersih.push(q.lepas); return h('button.kartu-pilih', { type: 'button', 'aria-label': `Pilihan ${i + 1}`, onclick: () => pilih(i) }, q.el, h('span.pilihan__no', { 'aria-hidden': 'true' }, String(i + 1))); });
      const pilih = (i) => { if (usai || !K[i]) return; usai = true; K.forEach((b) => (b.disabled = true)); const ok = s.opsi[i] === s.id; K[s.opsi.indexOf(s.id)].classList.add('benar'); if (!ok) K[i].classList.add('salah'); hasil(s, ok, ok ? x.ingat : `Yang kamu pilih berarti “${judul(PETA.get(s.opsi[i]))}”.`); }; jawabTombol = pilih;
      return h('div.wadah.soal-lebar', {}, judulSoal(['Mana isyarat untuk ', '“' + judul(x) + '”', '?'].join('')), h('div.kartu-daftar.n' + K.length, {}, K));
    },
    pasang(s) {
      setCTA('Pasangkan semuanya', null, true); const kata = [...s.ids].sort(() => Math.random() - 0.5); let a = null, b = null, sisa = s.ids.length, salah = 0;
      const cek = () => { if (!a || !b) return; const [x, y] = [a, b]; a = b = null; x.classList.remove('dipilih'); y.classList.remove('dipilih'); if (x.dataset.id === y.dataset.id) { x.classList.add('benar'); y.classList.add('benar'); x.disabled = y.disabled = true; getar(20); nilai(x.dataset.id, true); if (!--sisa) { if (!s.ulangan) { dinilai++; if (!salah) benarPertama++; } maju(); el.classList.add('benar'); umpan.replaceChildren(h('span.umpan__ikon', {}, ikon('centang')), h('div', {}, h('strong', {}, 'Semua berpasangan'))); setCTA('Lanjut', berikut); cta.focus({ preventScroll: true }); } } else { salah++; getar([30, 40, 30]); for (const e of [x, y]) { e.classList.add('goyang'); setTimeout(() => e.classList.remove('goyang'), 420); } } };
      const G = s.ids.map((id) => { const q = potret(PETA.get(id), { label: false, hidup: PETA.get(id).langkah.length > 1 }); bersih.push(q.lepas); const t = h('button.kartu-pilih', { type: 'button', 'data-id': id, 'aria-label': 'Isyarat', onclick: () => { a?.classList.remove('dipilih'); a = t; t.classList.add('dipilih'); cek(); } }, q.el); return t; });
      const T = kata.map((id) => { const t = h('button.pilihan', { type: 'button', 'data-id': id, onclick: () => { b?.classList.remove('dipilih'); b = t; t.classList.add('dipilih'); cek(); } }, judul(PETA.get(id))); return t; });
      return h('div.wadah.soal-lebar', {}, judulSoal('Pasangkan isyarat dengan artinya'), h('div.kartu-daftar.n' + G.length, {}, G), h('div.pilihan-daftar.pilihan-daftar--baris', {}, T));
    },
    urut(s) {
      const x = PETA.get(s.id), P = panggung(x, { langkahan: false }); const susunan = []; const baris = h('ol.urut'), bank = h('div.pilihan-daftar');
      const tgl = () => { baris.replaceChildren(...x.langkah.map((_, i) => h('li.urut__slot' + (susunan[i] !== undefined ? '.isi' : ''), {}, susunan[i] !== undefined ? h('button.pilihan', { type: 'button', onclick: () => { susunan.splice(i, 1); tgl(); } }, x.langkah[susunan[i]][0]) : h('span', {}, `Langkah ${i + 1}`)))); bank.replaceChildren(...s.opsi.filter((i) => !susunan.includes(i)).map((i) => h('button.pilihan', { type: 'button', onclick: () => { susunan.push(i); tgl(); } }, x.langkah[i][0]))); setCTA('Periksa', () => { const ok = susunan.every((v, i) => v === i); [...baris.querySelectorAll('button')].forEach((b, i) => { b.disabled = true; b.classList.add(susunan[i] === i ? 'benar' : 'salah'); }); hasil(s, ok, ok ? '' : 'Perhatikan peraganya sekali lagi: ' + x.langkah[0][0].toLowerCase()); }, susunan.length < x.langkah.length); };
      tgl(); return belah(P.el, judulSoal(`Urutkan gerakan “${judul(x)}”`), baris, bank);
    },
    eja(s) {
      const P = panggung(ejaan(s.kata, HURUF[s.sistem]), { langkahan: false, min: 54 }); setCTA('Pilih satu jawaban', null, true);
      return belah(P.el, judulSoal('Kata apa yang dieja?'), h('p.soal__bantu', {}, `${s.kata.length} huruf. Putar ulang sebanyak yang kamu perlu.`), pilihanTeks(s.opsi, (o) => o[0] + o.slice(1).toLowerCase(), (o, tandai, i) => { const ok = o === s.kata; tandai(s.opsi.indexOf(s.kata), 'benar'); if (!ok) tandai(i, 'salah'); hasil(s, ok, ok ? '' : `Yang dieja: ${[...s.kata].join(' ')}`, []); }, true));
    },
    kenalKalimat(s) {
      const k = PETA_KALIMAT.get(s.kid); let G = []; const P = panggung(kalimatIsyarat(s.kid), { saat: ({ langkah }) => G.forEach((e, i) => e.classList.toggle('kini', i === langkah)) });
      G = k.glos.map((g, i) => h('button.glos', { type: 'button', onclick: () => P.p.keLangkah(i) }, judul(PETA.get(g)))); setCTA('Saya sudah coba', () => { maju(); berikut(); });
      return belah(P.el, h('p.soal__jenis', {}, 'Kalimat baru'), h('h1.soal__kata', { tabindex: '-1' }, k.teks), h('div.glos-baris', { 'aria-label': 'Urutan isyarat' }, G), h('p.ingat', {}, h('strong', {}, 'Perhatikan'), k.ket), k.muka ? h('p.soal__bantu', {}, k.muka === 'tanya' ? 'Wajah: alis berkerut dari awal sampai akhir.' : 'Wajah: alis naik dari awal sampai akhir.') : null);
    },
    maksud(s) {
      const k = PETA_KALIMAT.get(s.kid), P = panggung(kalimatIsyarat(s.kid), { langkahan: false }); setCTA('Pilih satu jawaban', null, true);
      return belah(P.el, judulSoal('Apa maksud kalimat ini?'), pilihanTeks(s.opsi, (o) => PETA_KALIMAT.get(o).teks, (o, tandai, i) => { const ok = o === s.kid; tandai(s.opsi.indexOf(s.kid), 'benar'); if (!ok) tandai(i, 'salah'); hasil(s, ok, ok ? k.ket : `Isyaratnya: ${k.glos.map((g) => judul(PETA.get(g)).toLowerCase()).join(', ')}.`, k.glos); }));
    },
    susun(s) {
      const k = PETA_KALIMAT.get(s.kid), pakai = []; const baris = h('div.susun__baris', { 'aria-label': 'Susunanmu' }), bank = h('div.susun__bank'), P = panggung(kalimatIsyarat(s.kid), { langkahan: false, main: false, panah: false });
      const kp = (i, f) => h('button.keping', { type: 'button', onclick: f }, judul(PETA.get(s.opsi[i])));
      const tgl = () => { baris.replaceChildren(...(pakai.length ? pakai.map((i) => kp(i, () => { pakai.splice(pakai.indexOf(i), 1); tgl(); })) : [h('span.susun__kosong', {}, 'Ketuk isyarat di bawah sesuai urutannya')])); bank.replaceChildren(...s.opsi.map((_, i) => i).filter((i) => !pakai.includes(i)).map((i) => kp(i, () => { pakai.push(i); tgl(); }))); setCTA('Periksa', () => { const jw = pakai.map((i) => s.opsi[i]), ok = jw.join() === k.glos.join(); [...baris.children].forEach((b, i) => { b.disabled = true; b.classList.add(jw[i] === k.glos[i] ? 'benar' : 'salah'); }); bank.replaceChildren(); P.p.putar(); hasil(s, ok, ok ? k.ket : `Urutannya: ${k.glos.map((g) => judul(PETA.get(g)).toLowerCase()).join(', ')}. ${k.ket}`, k.glos); }, !pakai.length); };
      tgl(); return belah(P.el, judulSoal(`Susun jadi: “${k.teks}”`), baris, bank);
    },
    tiru(s) {
      const x = s.kid ? kalimatIsyarat(s.kid) : PETA.get(s.id), nm = s.kid ? PETA_KALIMAT.get(s.kid).teks : judul(x), P = panggung(x, {}); setCTA('Sudah mirip', () => { maju(); if (s.id) nilai(s.id, true); berikut(); });
      return belah(P.el, h('p.soal__jenis', {}, 'Giliranmu'), judulSoal(`Peragakan “${nm}”`), kotakKamera(bersih), h('p.soal__bantu', {}, 'Bandingkan bentuk tangan, arah telapak, gerak, dan ekspresimu dengan peraga.'));
    },
    ejaSendiri() {
      const m = h('input.masukan', { id: 'eja-sendiri', type: 'text', maxlength: '12', value: D().nama || '', placeholder: 'Namamu', autocomplete: 'given-name' }), P = panggung(ejaan(D().nama || 'JEMARI', HURUF.bisindo), { min: 54 });
      const f = (e) => { e.preventDefault(); const t = m.value.replace(/[^a-zA-Z]/g, ''); if (t) P.atur(ejaan(t, HURUF.bisindo), { main: true }); }; setCTA('Selesai', () => { maju(); berikut(); });
      return belah(P.el, h('p.soal__jenis', {}, 'Giliranmu'), judulSoal('Eja namamu sendiri'), h('form.eja-cepat', { onsubmit: f }, h('label', { for: 'eja-sendiri' }, 'Tulis namamu, lalu ikuti peraganya'), h('div.eja-cepat__baris', {}, m, tombol('Eja', null, 'tombol--garis', { type: 'submit' }))), kotakKamera(bersih));
    },
  };

  function akhir() {
    bersihkan(); bawah.classList.add('sembunyi'); el.classList.remove('benar', 'salah');
    const nilaiAkhir = dinilai ? benarPertama / dinilai : 1, lulus = !pl?.ujian || nilaiAkhir >= 0.7, b = nilaiAkhir >= 0.9 ? 3 : nilaiAkhir >= 0.7 ? 2 : 1, xp = 10 + benarPertama * 2 + (pl?.ujian && lulus ? 20 : 0), baru = pl && lulus && !bintang(pl.id);
    tambahXP(xp); if (pl && lulus) selesaikan(pl.id, b);
    const P = panggung(lulus ? TEPUK : PETA.get('lagi'), { kendali: false, min: 66, label: lulus ? 'Peraga bertepuk tangan dalam bahasa isyarat' : 'Peraga mengisyaratkan lagi' });
    let next = null; if (pl) { const q = pl.level.pelajaran[pl.urut + 1]; if (q) next = q; else { const L = LEVEL.filter((l) => l.sistem === pl.level.sistem), m = L[L.indexOf(pl.level) + 1]; next = m?.pelajaran[0] || null; } }
    const usaiLevel = baru && pl.level.pelajaran.every((q) => bintang(q.id));
    isi.replaceChildren(h('div.akhir.wadah', {}, h('div.akhir__panggung', {}, P.el), h('div.akhir__teks', {},
      h('h1.judul-besar', { tabindex: '-1' }, !lulus ? 'Hampir lulus' : usaiLevel ? `Jari ${pl.level.jari} sudah penuh` : 'Selesai'),
      h('p.pengantar', {}, !lulus ? 'Butuh 70% untuk lulus. Ulangi beberapa isyarat dulu, lalu coba lagi.' : usaiLevel ? `Kamu menamatkan level ${pl.level.nama}. Peraga memberi tepuk tangan ala Tuli: angkat dan goyangkan kedua tangan.` : 'Peraga memberi tepuk tangan ala Tuli: angkat dan goyangkan kedua tangan. Balas, yuk.'),
      h('dl.angka-akhir', {}, ...[['Langsung tepat', `${Math.round(nilaiAkhir * 100)}%`], ['XP', `+${xp}`], ['Hari beruntun', String(beruntun())]].map(([a, c]) => h('div', {}, h('dt', {}, a), h('dd', {}, c)))),
      h('div.baris-tombol', {}, !lulus ? tombol('Coba lagi', () => { location.hash = ''; setTimeout(() => (location.hash = `#/pelajaran/${pl.id}`), 0); }) : next ? tautan(next.level === pl.level ? 'Pelajaran berikutnya' : 'Level berikutnya', `#/pelajaran/${next.id}`) : tautan('Kembali', kembali), next || !lulus ? tautan('Kembali ke peta', kembali, 'tombol.tombol--garis') : null))));
    isi.querySelector('h1').focus({ preventScroll: true }); scrollTo(0, 0);
  }

  const papanKetik = (e) => { if (e.target.closest('input,textarea') || e.ctrlKey || e.metaKey || e.altKey) return; if (/^[1-6]$/.test(e.key) && jawabTombol) { jawabTombol(+e.key - 1); e.preventDefault(); } else if (e.key === 'Enter' && !cta.disabled && !e.target.closest('button,a,summary')) { lanjut(); e.preventDefault(); } };
  addEventListener('keydown', papanKetik);
  queueMicrotask(tampil);
  return { el, judul: nama, polos: true, lepas: () => { bersihkan(); removeEventListener('keydown', papanKetik); } };
}

// Cermin kamera. Gambar hanya tampil di layar, tidak direkam atau dikirim.
function kotakKamera(bersih) {
  const v = h('video', { playsInline: true, muted: true, autoplay: true, hidden: true, 'aria-label': 'Cermin kamera' }), teks = h('p', {}, 'Nyalakan kamera untuk bercermin. Gambarnya hanya tampil di layarmu, tidak direkam dan tidak dikirim.');
  let aliran = null; const mati = () => { aliran?.getTracks().forEach((t) => t.stop()); aliran = null; v.hidden = true; teks.hidden = false; tb.textContent = 'Nyalakan kamera'; kotak.classList.remove('nyala'); };
  const tb = tombol('Nyalakan kamera', async () => { if (aliran) return mati(); try { aliran = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 640 } }, audio: false }); v.srcObject = aliran; v.hidden = false; teks.hidden = true; tb.textContent = 'Matikan kamera'; kotak.classList.add('nyala'); await v.play().catch(() => {}); } catch { teks.textContent = 'Kamera tidak bisa dibuka. Cek izin kamera di peramban, atau pakai cermin biasa.'; } }, 'tombol--garis');
  const kotak = h('div.cermin', {}, v, teks, tb); bersih.push(mati); return kotak;
}
