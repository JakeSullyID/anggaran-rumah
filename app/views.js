// Anggaran Rumah — views: satu fungsi render per halaman (hash route).
// Semua angka dihitung lewat planner.js; views hanya menyusun HTML.

import { BPS, CATEGORIES, GROUPS, GOAL_PRESETS, formatRp, formatSingkat, formatPersen } from './data.js';
import { aturan503020, kesehatanAnggaran, perKapita, bandingNasional, hitungTujuan, bulanSelesai, kategoriTerbesar, ringkasanGrup, totalBelanja } from './planner.js';
import { donutSVG, dialSVG, barBandingSVG, barKategori } from './charts.js';

function navAktif(route) {
  return route;
}

export function viewDashboard(state, opts = {}) {
  const a = aturan503020(state);
  const sehat = kesehatanAnggaran(state);
  const pk = perKapita(state);
  const top = kategoriTerbesar(state);
  const ring = ringkasanGrup(state);
  const banding = bandingNasional(state);
  const totalTxt = banding.total.persen >= 0 ? `${formatPersen(Math.abs(banding.total.persen))} di atas rata-rata nasional` : `${formatPersen(Math.abs(banding.total.persen))} di bawah rata-rata nasional`;
  return `
  <section class="hero">
    <div>
      <p class="kicker">Perencana anggaran keluarga · Indonesia</p>
      <h1>Uang keluarga, akhirnya kelihatan.</h1>
      <p class="lede">Masukkan penghasilan dan belanja bulananmu — Anggaran Rumah menghitung
      kesehatan anggaranmu, membandingkannya dengan rata-rata nasional dari BPS, dan
      menunjukkan ke mana setiap rupiah pergi.</p>
    </div>
    <div class="hero-card">
      <div class="hero-angka"><span>Penghasilan</span><strong id="d-penghasilan">${formatRp(state.penghasilan)}</strong></div>
      <div class="hero-angka"><span>Total belanja</span><strong id="d-belanja">${formatRp(totalBelanja(state))}</strong></div>
      <div class="hero-angka hijau"><span>Sisa untuk ditabung</span><strong id="d-sisa">${formatRp(Math.max(0, a.sisa))}</strong></div>
      <div class="hero-angka"><span>Belanja per orang</span><strong id="d-perkapita">${formatRp(pk.total)}<small> /bulan</small></strong></div>
    </div>
  </section>

  <section class="grid-2">
    <div class="card">
      <h2>Kesehatan anggaranmu</h2>
      <div id="d-dial">${dialSVG(sehat.skor, sehat.label)}</div>
      <p class="verdict" id="d-verdict">${sehat.pesan}</p>
      <p class="tip"><strong>Pos terbesar:</strong> ${top.ikon} ${top.nama} — ${formatRp(top.nilai)} per bulan. ${top.tip}</p>
      <p><a class="btn" href="#/perencana">Ubah anggaran →</a></p>
    </div>
    <div class="card">
      <h2>Aturan 50/30/20</h2>
      <div class="donut-wrap">${donutSVG(ring)}
        <ul class="legenda">
          ${ring.map((r) => `<li><span class="dot" style="background:${r.warna}"></span><strong>${r.nama}</strong> — ${formatRp(r.nilai)} · ${formatPersen(r.persen)} <em>(target ${r.target}%)</em></li>`).join('')}
        </ul>
      </div>
      <p class="kecil">Kebutuhanmu ${formatPersen(a.persen.kebutuhan)} dari penghasilan — targetnya 50%. Selisihnya
      biasanya datang dari pos tempat tinggal dan makanan; lihat rinciannya di
      <a href="#/kategori">Kategori</a>.</p>
    </div>
  </section>

  <section class="card">
    <h2>Kamu vs rata-rata Indonesia</h2>
    <p>Belanja per orang di keluargamu <strong id="d-banding-mini">${totalTxt}</strong>.
    Rata-rata nasional (BPS, Susenas Maret 2025) adalah ${formatRp(BPS.totalPerKapita)} per kapita per bulan.</p>
    ${barBandingSVG('Total belanja per orang', pk.total, BPS.totalPerKapita)}
    ${barBandingSVG('Makanan per orang', pk.pangan, BPS.panganPerKapita, '#e07840')}
    <p><a class="btn" href="#/bandingkan">Lihat perbandingan lengkap →</a> <a class="btn btn-ghost" href="#/tujuan">Buat tujuan tabungan →</a></p>
  </section>`;
}

export function viewPerencana(state) {
  const a = aturan503020(state);
  const total = totalBelanja(state);
  const rows = CATEGORIES.map((c) => {
    const v = state.kategori[c.id] || 0;
    const share = total > 0 ? (v / total) * 100 : 0;
    return `<div class="kat-input" data-kat="${c.id}">
      <div class="kat-head"><span class="kat-ikon">${c.ikon}</span><label for="num-${c.id}">${c.nama}</label>
      <span class="kat-share" id="cat-share-${c.id}">${formatPersen(share)}</span></div>
      <div class="kat-controls">
        <input type="range" id="range-${c.id}" data-cat="${c.id}" min="0" max="${c.max}" step="10000" value="${v}" aria-label="Jumlah ${c.nama}">
        <span class="kat-rp"><span>Rp</span><input type="number" id="num-${c.id}" data-cat-num="${c.id}" min="0" max="${c.max}" step="10000" value="${v}" aria-label="Jumlah rupiah ${c.nama}"></span>
      </div>
      <div class="kat-amt" id="cat-amt-${c.id}">${formatRp(v)} per bulan</div>
    </div>`;
  }).join('');
  return `
  <section class="page-head">
    <h1>Perencana anggaran</h1>
    <p class="lede">Geser atau ketik — semua angka di halaman ini dihitung ulang langsung.
    Tidak ada data yang keluar dari perambanmu.</p>
  </section>
  <section class="card form-dasar">
    <div class="field"><label for="penghasilan">Penghasilan rumah tangga / bulan</label>
      <span class="rp-input"><span>Rp</span><input type="number" id="penghasilan" min="0" step="50000" value="${state.penghasilan}"></span></div>
    <div class="field"><label for="anggota">Anggota keluarga</label>
      <span class="stepper"><button type="button" id="anggota-minus" aria-label="Kurangi anggota">−</button><input type="number" id="anggota" min="1" max="12" value="${state.anggota}"><button type="button" id="anggota-plus" aria-label="Tambah anggota">+</button></span></div>
    <div class="field"><label for="daerah">Tinggal di</label>
      <select id="daerah"><option value="kota" ${state.daerah === 'kota' ? 'selected' : ''}>Kota</option><option value="desa" ${state.daerah === 'desa' ? 'selected' : ''}>Desa</option></select></div>
    <div class="form-actions"><button type="button" class="btn btn-ghost" id="btn-contoh">Pakai contoh</button>
    <button type="button" class="btn btn-ghost" id="btn-reset">Nolkan semua</button></div>
  </section>
  <section class="totals-bar" id="p-totals">
    <div><span>Total belanja</span><strong id="p-total">${formatRp(total)}</strong></div>
    <div><span>Sisa</span><strong id="p-sisa">${formatRp(Math.max(0, a.sisa))}</strong></div>
    <div><span>Tabungan</span><strong id="p-tabungan-persen">${formatPersen(a.persen.tabungan)}</strong></div>
    <div><span>Status</span><strong id="p-status">${a.defisit ? 'Defisit — belanja melebihi penghasilan' : kesehatanAnggaran(state).label}</strong></div>
  </section>
  <section class="card">
    <h2>Belanja bulanan per kategori</h2>
    <div class="kat-list">${rows}</div>
  </section>
  <section class="card">
    <h2>Aturan 50/30/20 untukmu</h2>
    <p>Idealnya: kebutuhan 50%, keinginan 30%, tabungan 20% dari penghasilan.
    Saat ini kebutuhanmu ${formatPersen(a.persen.kebutuhan)}, keinginan ${formatPersen(a.persen.keinginan)},
    dan tabungan ${formatPersen(a.persen.tabungan)}.</p>
    <div class="bar-503020">
      ${['kebutuhan', 'keinginan', 'tabungan'].map((k) => `<div class="seg" style="width:${Math.max(a.persen[k], 0).toFixed(1)}%;background:${GROUPS[k].warna}" title="${GROUPS[k].nama} ${formatPersen(a.persen[k])}"></div>`).join('')}
    </div>
    <p class="kecil">Aturan 50/30/20 dipopulerkan oleh Elizabeth Warren dalam buku <em>All Your Worth</em> (2005).</p>
    <p><a class="btn" href="#/kategori">Lihat rincian kategori →</a></p>
  </section>`;
}

export function viewKategori(state) {
  const total = totalBelanja(state);
  const section = (group) => {
    const cats = CATEGORIES.filter((c) => c.group === group);
    return `<h3>${GROUPS[group].nama} — target ${GROUPS[group].target}% penghasilan</h3>
    <p class="kecil">${GROUPS[group].desc}</p>
    ${cats.map((c) => {
      const v = state.kategori[c.id] || 0;
      return `<div class="kat-detail">${barKategori(`${c.ikon} ${c.nama}`, v, total, GROUPS[group].warna)}
      <div class="kat-detail-bawah"><span>${formatRp(v)} / bulan</span><span class="tip">${c.tip}</span></div></div>`;
    }).join('')}`;
  };
  const a = aturan503020(state);
  return `
  <section class="page-head">
    <h1>Kategori belanja</h1>
    <p class="lede">Ke mana larinya ${formatRp(total)} belanja bulananmu — per kategori,
    lengkap dengan satu saran hemat untuk masing-masing.</p>
  </section>
  <section class="card">
    ${section('kebutuhan')}
    ${section('keinginan')}
    <h3>Tabungan</h3>
    <p class="kecil">Sisa penghasilan setelah belanja: <strong>${formatRp(Math.max(0, a.sisa))}</strong>
    (${formatPersen(a.persen.tabungan)} dari penghasilan, target 20%).</p>
  </section>
  <section class="card">
    <h2>Yang paling bisa dipangkas</h2>
    <p>Urutkan dari keinginan dulu: pos hiburan dan makan di luar adalah yang paling mudah
    ditahan tanpa mengubah hidup. Setelah itu, cek pos kebutuhan terbesar — biasanya
    makanan dan tempat tinggal — dan bandingkan dengan rata-rata nasional di
    <a href="#/bandingkan">Bandingkan</a>.</p>
    <p><a class="btn" href="#/tujuan">Buat tujuan tabungan dari sisanya →</a></p>
  </section>`;
}

export function viewTujuan(state, opts = {}) {
  const t = state.tujuan;
  const hasil = hitungTujuan(t.target, t.sudah, t.perBulan);
  const selesai = bulanSelesai(hasil.bulan, opts.tanggalAcuan);
  const presets = GOAL_PRESETS.map((p) => {
    const target = p.id === 'darurat' ? p.hitung(totalBelanja(state)) : p.target;
    return `<button type="button" class="chip-btn" data-goal="${p.id}" data-target="${target}">${p.nama} · ${formatSingkat(target)}</button>`;
  }).join('');
  return `
  <section class="page-head">
    <h1>Tujuan tabungan</h1>
    <p class="lede">Punya target? Hitung berapa bulan lagi tercapai dengan tabungan bulananmu sekarang.</p>
  </section>
  <section class="card">
    <div class="preset-row">${presets}</div>
    <div class="goal-form">
      <div class="field"><label for="tujuan-nama">Nama tujuan</label>
        <input type="text" id="tujuan-nama" value="${t.nama}"></div>
      <div class="field"><label for="tujuan-target">Target (Rp)</label>
        <span class="rp-input"><span>Rp</span><input type="number" id="tujuan-target" min="0" step="100000" value="${t.target}"></span></div>
      <div class="field"><label for="tujuan-sudah">Sudah ditabung (Rp)</label>
        <span class="rp-input"><span>Rp</span><input type="number" id="tujuan-sudah" min="0" step="100000" value="${t.sudah}"></span></div>
      <div class="field"><label for="tujuan-perbulan">Tabungan per bulan (Rp)</label>
        <span class="rp-input"><span>Rp</span><input type="number" id="tujuan-perbulan" min="0" step="50000" value="${t.perBulan}"></span>
        <small>Saran: pakai sisamu sekarang, ${formatRp(Math.max(0, aturan503020(state).sisa))} per bulan.</small></div>
    </div>
  </section>
  <section class="card hasil-tujuan" id="g-hasil">
    <h2 id="g-judul">${t.nama}</h2>
    <div class="progress"><div class="progress-isi" id="g-progress" style="width:${hasil.persen.toFixed(1)}%"></div></div>
    <p class="goal-angka"><strong id="g-persen">${formatPersen(hasil.persen)}</strong> terkumpul — ${formatRp(t.sudah)} dari ${formatRp(t.target)}</p>
    ${hasil.selesai
      ? `<p class="goal-selesai" id="g-pesan">🎉 Tujuan tercapai! Kamu sudah menabung ${formatRp(t.sudah)}.</p>`
      : hasil.bulan === null
        ? `<p class="goal-waspada" id="g-pesan">Tabungan per bulan masih Rp0 — isi dulu supaya ada perkiraan waktunya.</p>`
        : `<p id="g-pesan">Kurang <strong id="g-kurang">${formatRp(hasil.kurang)}</strong> lagi — tercapai dalam
          <strong id="g-bulan">${hasil.bulan} bulan</strong>, sekitar <strong id="g-selesai">${selesai}</strong>.</p>`}
    <p class="kecil">Dana darurat idealnya 6 bulan pengeluaran (${formatRp(totalBelanja(state) * 6)} untuk belanjamu sekarang).
    Kalau tabungan bulananmu naik Rp200.000, waktunya memendek beberapa bulan — coba geser angkanya.</p>
  </section>`;
}

export function viewBandingkan(state) {
  const pk = perKapita(state);
  const b = bandingNasional(state);
  const kartu = (judul, item, baikJikaDiBawah = true) => {
    const diBawah = item.persen < 0;
    const baik = baikJikaDiBawah ? diBawah : !diBawah;
    return `<div class="card banding-kartu ${baik ? 'baik' : 'buruk'}"><h3>${judul}</h3>
    <p class="banding-besar">${formatPersen(Math.abs(item.persen))} ${diBawah ? 'di bawah' : 'di atas'}</p>
    <p>Kamu ${formatRp(item.nilai)} per orang per bulan; rata-rata nasional ${formatRp(item.acuan)}.</p></div>`;
  };
  const estimasiRT = Math.round(BPS.totalPerKapita * BPS.anggotaRumahTangga);
  return `
  <section class="page-head">
    <h1>Bandingkan dengan Indonesia</h1>
    <p class="lede">Belanja per orang di keluargamu (${state.anggota} anggota, tinggal di ${state.daerah === 'kota' ? 'kota' : 'desa'})
    dibandingkan dengan rata-rata nasional dari BPS, Susenas Maret 2025.</p>
  </section>
  <section class="grid-3">
    ${kartu('Total belanja', b.total)}
    ${kartu('Makanan', b.pangan)}
    ${kartu('Bukan makanan', b.nonPangan)}
  </section>
  <section class="card">
    <h2>Per kapita, berdampingan</h2>
    ${barBandingSVG('Total', pk.total, BPS.totalPerKapita)}
    ${barBandingSVG('Makanan', pk.pangan, BPS.panganPerKapita, '#e07840')}
    ${barBandingSVG('Bukan makanan', pk.nonPangan, BPS.nonPanganPerKapita, '#e9b44c')}
    <h3>Di kota dan di desa</h3>
    ${barBandingSVG('Kamu vs rata-rata kota', pk.total, BPS.kotaPerKapita)}
    ${barBandingSVG('Kamu vs rata-rata desa', pk.total, BPS.desaPerKapita, '#e07840')}
    <p class="kecil">Rata-rata per kapita kota Rp1.811.698 dan desa Rp1.212.690 per bulan (BPS, Susenas Maret 2025).
    Perkotaan belanja 49% lebih tinggi dari perdesaan — sebagian besar dari biaya tempat tinggal dan makan di luar.</p>
  </section>
  <section class="card">
    <h2>Berapa sih belanja satu rumah tangga?</h2>
    <p>Rata-rata nasional per kapita adalah ${formatRp(BPS.totalPerKapita)} per bulan. Dengan rata-rata
    ${String(BPS.anggotaRumahTangga).replace('.', ',')} anggota per rumah tangga (BPS, 2022), satu rumah tangga
    rata-rata membelanjakan sekitar <strong>${formatRp(estimasiRT)} per bulan</strong>. Angka rumah tangga ini
    <em>dihitung</em> dari dua angka BPS di atas — bukan angka yang diterbitkan BPS.</p>
    <p>Sebagai patokan lain: garis kemiskinan nasional Maret 2025 adalah ${formatRp(BPS.garisKemiskinanPerKapita)}
    per kapita per bulan, dengan ${formatPersen(BPS.tingkatKemiskinanPersen)} penduduk (${BPS.pendudukMiskinJuta} juta orang)
    di bawah garis itu (BPS, Berita Resmi Statistik 25 Juli 2025).</p>
    <p><a class="btn" href="#/sumber">Lihat semua sumber angka →</a></p>
  </section>`;
}

export function viewSumber() {
  const baris = [
    ['Pengeluaran per kapita / bulan', formatRp(BPS.totalPerKapita), 'BPS — Pengeluaran untuk Konsumsi Penduduk Indonesia, Susenas Maret 2025', '2025'],
    ['Pengeluaran pangan per kapita / bulan', `${formatRp(BPS.panganPerKapita)} (${formatPersen(BPS.pangsaPanganPersen)} dari total)`, 'BPS — Susenas Maret 2025', '2025'],
    ['Pengeluaran bukan pangan per kapita / bulan', formatRp(BPS.nonPanganPerKapita), 'BPS — Susenas Maret 2025', '2025'],
    ['Pengeluaran per kapita — perkotaan', formatRp(BPS.kotaPerKapita), 'BPS — Susenas Maret 2025', '2025'],
    ['Pengeluaran per kapita — perdesaan', formatRp(BPS.desaPerKapita), 'BPS — Susenas Maret 2025', '2025'],
    ['Garis kemiskinan per kapita / bulan', formatRp(BPS.garisKemiskinanPerKapita), 'BPS — Berita Resmi Statistik, Profil Kemiskinan Maret 2025', '2025'],
    ['Penduduk miskin', `${formatPersen(BPS.tingkatKemiskinanPersen)} (${BPS.pendudukMiskinJuta} juta orang)`, 'BPS — Berita Resmi Statistik, 25 Juli 2025', '2025'],
    ['Rata-rata anggota rumah tangga', `${BPS.anggotaRumahTangga} jiwa`, 'BPS (data BPS dalam State of ASEAN Families Report, Sekretariat ASEAN)', '2022'],
  ];
  return `
  <section class="page-head">
    <h1>Sumber angka</h1>
    <p class="lede">Setiap angka nasional di situs ini berasal dari publikasi resmi — bukan karangan.
    Angka yang dihitung dari angka resmi selalu diberi label “dihitung”.</p>
  </section>
  <section class="card">
    <table class="sumber-tabel">
      <thead><tr><th>Angka</th><th>Nilai</th><th>Sumber</th><th>Tahun</th></tr></thead>
      <tbody>${baris.map((r) => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td></tr>`).join('')}</tbody>
    </table>
  </section>
  <section class="card">
    <h2>Cara hitung di situs ini</h2>
    <ul class="cara">
      <li><strong>Per kapita</strong> — total belanja rumah tangga dibagi jumlah anggota keluarga.</li>
      <li><strong>Belanja satu rumah tangga</strong> — rata-rata per kapita BPS dikali 3,9 anggota; ini angka <em>dihitung</em>, bukan angka terbitan BPS.</li>
      <li><strong>Aturan 50/30/20</strong> — metode dari buku <em>All Your Worth</em> (Elizabeth Warren &amp; Amelia Warren Tyagi, 2005): kebutuhan 50%, keinginan 30%, tabungan 20% dari penghasilan.</li>
      <li><strong>Kesehatan anggaran</strong> — dari tingkat tabungan: Sehat ≥20%, Cukup 10–20%, Waspada di bawah 10%, Defisit bila belanja melebihi penghasilan.</li>
      <li><strong>Privasi</strong> — semua angka yang kamu masukkan hanya tersimpan di perambanmu sendiri (localStorage). Situs ini tidak mengirim apa pun ke server mana pun.</li>
    </ul>
    <p><a class="btn" href="#/">Kembali ke dashboard →</a></p>
  </section>`;
}
