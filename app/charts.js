// Anggaran Rumah — charts: grafik SVG yang digambar tangan, tanpa library.

// Donat 50/30/20: tiga segmen (kebutuhan, keinginan, tabungan).
export function donutSVG(bagian, ukuran = 220) {
  const r = 82;
  const cx = ukuran / 2;
  const cy = ukuran / 2;
  const keliling = 2 * Math.PI * r;
  const total = bagian.reduce((s, b) => s + Math.max(0, b.persen), 0) || 1;
  let offset = 0;
  const segmen = bagian.map((b) => {
    const frac = Math.max(0, b.persen) / total;
    const len = frac * keliling;
    const s = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${b.warna}" stroke-width="26" stroke-dasharray="${len.toFixed(1)} ${(keliling - len).toFixed(1)}" stroke-dashoffset="${(-offset).toFixed(1)}" transform="rotate(-90 ${cx} ${cy})"><title>${b.nama}: ${b.persen.toFixed(1)}%</title></circle>`;
    offset += len;
    return s;
  }).join('');
  const tengah = bagian.find((b) => b.nama === 'Tabungan');
  const angkaTengah = tengah ? tengah.persen : bagian.reduce((s, b) => s + b.persen, 0);
  const labelTengah = tengah ? 'ditabung' : 'dari penghasilan';
  return `<svg viewBox="0 0 ${ukuran} ${ukuran}" role="img" aria-label="Donat pembagian anggaran" class="donut">${segmen}<text x="${cx}" y="${cy - 6}" text-anchor="middle" class="donut-angka">${angkaTengah.toFixed(1).replace('.', ',')}%</text><text x="${cx}" y="${cy + 18}" text-anchor="middle" class="donut-label">${labelTengah}</text></svg>`;
}

// Dial kesehatan anggaran: busur 0–100 dengan jarum dan zona warna.
export function dialSVG(skor, label) {
  const w = 260;
  const h = 150;
  const cx = 130;
  const cy = 128;
  const r = 104;
  const sudut = (v) => Math.PI * (1 - v / 100);
  const titik = (v, rr) => {
    const a = sudut(v);
    return [cx + rr * Math.cos(a), cy - rr * Math.sin(a)];
  };
  const busur = (dari, sampai, rr) => {
    const [x1, y1] = titik(dari, rr);
    const [x2, y2] = titik(sampai, rr);
    return `M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${rr} ${rr} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`;
  };
  const jarum = titik(Math.max(0, Math.min(100, skor)), r - 18);
  const zona = [
    [0, 25, '#c0392b'],
    [25, 60, '#e9b44c'],
    [60, 100, '#1e6b4a'],
  ].map(([a, b, warna]) => `<path d="${busur(a, b, r)}" stroke="${warna}" stroke-width="16" fill="none" stroke-linecap="butt" />`).join('');
  return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Dial kesehatan anggaran: ${label}" class="dial">${zona}<line x1="${cx}" y1="${cy}" x2="${jarum[0].toFixed(1)}" y2="${jarum[1].toFixed(1)}" stroke="#233026" stroke-width="4" stroke-linecap="round" /><circle cx="${cx}" cy="${cy}" r="9" fill="#233026" /><text x="${cx}" y="${cy - 26}" text-anchor="middle" class="dial-label">${label}</text><text x="18" y="146" class="dial-tick">0</text><text x="238" y="146" text-anchor="end" class="dial-tick">100</text></svg>`;
}

// Bar perbandingan: nilai pengguna vs acuan BPS, skala sama untuk keduanya.
export function barBandingSVG(label, nilai, acuan, warnaNilai = '#1e6b4a') {
  const maks = Math.max(nilai, acuan, 1);
  const persenNilai = (nilai / maks) * 100;
  const persenAcuan = (acuan / maks) * 100;
  return `<div class="banding-row"><div class="banding-label">${label}</div>
  <div class="banding-bar"><div class="banding-isi" style="width:${persenNilai.toFixed(1)}%;background:${warnaNilai}"></div><span class="banding-nilai">Kamu: ${fmt(nilai)}</span></div>
  <div class="banding-bar banding-acuan"><div class="banding-isi" style="width:${persenAcuan.toFixed(1)}%"></div><span class="banding-nilai">Rata-rata nasional: ${fmt(acuan)}</span></div></div>`;
  function fmt(n) {
    return 'Rp' + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }
}

// Bar horizontal sederhana untuk rincian kategori (lebar = porsi dari total).
export function barKategori(nama, nilai, total, warna) {
  const persen = total > 0 ? (nilai / total) * 100 : 0;
  return `<div class="kat-row"><div class="kat-nama">${nama}</div><div class="kat-bar"><div class="kat-isi" style="width:${Math.max(persen, 1.5).toFixed(1)}%;background:${warna}"></div></div><div class="kat-nilai">${persen.toFixed(1).replace('.', ',')}%</div></div>`;
}
