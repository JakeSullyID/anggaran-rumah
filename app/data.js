// Anggaran Rumah — data: angka resmi, kategori, dan tips.
// Semua angka nasional di sini terverifikasi dari publikasi BPS; setiap angka
// menampilkan sumber + tahun di halaman Sumber. Tidak ada angka yang dikarang.

// Rata-rata pengeluaran per kapita per bulan, Indonesia — BPS, Susenas Maret 2025
// (Publikasi "Pengeluaran untuk Konsumsi Penduduk Indonesia Maret 2025").
export const BPS = {
  totalPerKapita: 1569088,
  panganPerKapita: 775516,
  nonPanganPerKapita: 793572,
  kotaPerKapita: 1811698,
  desaPerKapita: 1212690,
  pangsaPanganPersen: 49.42,
  // Garis kemiskinan nasional per kapita/bulan, Maret 2025 — BPS, BRS 25 Juli 2025.
  garisKemiskinanPerKapita: 609160,
  tingkatKemiskinanPersen: 8.47,
  pendudukMiskinJuta: 23.85,
  // Rata-rata anggota rumah tangga — BPS (data BPS dalam laporan ASEAN, 2022).
  anggotaRumahTangga: 3.9,
  sumber: 'BPS',
  tahun: 2025,
};

// Kategori belanja rumah tangga. group: kebutuhan | keinginan.
// max: batas atas slider (rupiah/bulan). tip: saran hemat per kategori.
export const CATEGORIES = [
  { id: 'makanan', nama: 'Makanan & minuman', group: 'kebutuhan', def: 2400000, max: 6000000, ikon: '🍚', tip: 'Masak di rumah 5 hari seminggu bisa memangkas belanja makan di luar sampai sepertiganya.' },
  { id: 'tinggal', nama: 'Tempat tinggal', group: 'kebutuhan', def: 1500000, max: 5000000, ikon: '🏠', tip: 'Cicilan atau sewa idealnya di bawah 30% penghasilan. Di atas itu, pertimbangkan pindah atau negosiasi.' },
  { id: 'transport', nama: 'Transportasi', group: 'kebutuhan', def: 800000, max: 3000000, ikon: '🚌', tip: 'Gabungkan perjalanan dan isi bensin di awal bulan — harga eceran harian bikin boros tanpa terasa.' },
  { id: 'utilitas', nama: 'Listrik, air & pulsa', group: 'kebutuhan', def: 600000, max: 2000000, ikon: '💡', tip: 'Matikan lampu dan AC saat ruangan kosong; tagihan listrik turun 10–15% dalam sebulan.' },
  { id: 'pendidikan', nama: 'Pendidikan', group: 'kebutuhan', def: 700000, max: 3000000, ikon: '📚', tip: 'Sisihkan biaya sekolah di amplop terpisah di awal bulan supaya tidak terpakai untuk yang lain.' },
  { id: 'kesehatan', nama: 'Kesehatan', group: 'kebutuhan', def: 300000, max: 2000000, ikon: '🩺', tip: 'BPJS Kesehatan menanggung rawat jalan dan inap — pastikan iuran tidak menunggak.' },
  { id: 'pakaian', nama: 'Pakaian', group: 'keinginan', def: 200000, max: 1500000, ikon: '👕', tip: 'Beli pakaian di luar musim diskon dan prioritaskan yang awet, bukan yang sedang tren.' },
  { id: 'hiburan', nama: 'Hiburan & makan di luar', group: 'keinginan', def: 500000, max: 2000000, ikon: '🎬', tip: 'Tetapkan satu hari “jajan” per minggu. Hiburan tetap jalan, dompet tetap aman.' },
  { id: 'lainnya', nama: 'Lainnya', group: 'keinginan', def: 200000, max: 1500000, ikon: '🧺', tip: 'Sisakan pos “lainnya” 2–3% penghasilan untuk biaya tak terduga, bukan untuk menutup kekurangan pos lain.' },
];

export const GROUPS = {
  kebutuhan: { nama: 'Kebutuhan', target: 50, warna: '#1e6b4a', desc: 'Makan, tempat tinggal, transport, utilitas, pendidikan, kesehatan.' },
  keinginan: { nama: 'Keinginan', target: 30, warna: '#e07840', desc: 'Pakaian, hiburan, makan di luar, dan hal lain yang bisa ditunda.' },
  tabungan: { nama: 'Tabungan', target: 20, warna: '#e9b44c', desc: 'Dana darurat, tujuan, dan investasi — dibayar pertama, bukan dari sisa.' },
};

// Target tabungan siap pakai (rupiah). "darurat" dihitung dari pengeluaran bulanan.
export const GOAL_PRESETS = [
  { id: 'darurat', nama: 'Dana darurat 6 bulan', hitung: (belanja) => belanja * 6, desc: 'Enam bulan pengeluaran — bantalan kalau penghasilan berhenti.' },
  { id: 'rumah', nama: 'DP rumah', target: 50000000, desc: 'Uang muka rumah pertama.' },
  { id: 'umroh', nama: 'Umroh', target: 35000000, desc: 'Biaya perjalanan umroh satu orang.' },
  { id: 'sekolah', nama: 'Pendidikan anak', target: 20000000, desc: 'Biaya masuk sekolah atau kuliah.' },
];

// Keadaan awal demo: keluarga 4 orang, penghasilan Rp8,5 juta di kota.
export function demoState() {
  const cats = {};
  for (const c of CATEGORIES) cats[c.id] = c.def;
  return {
    penghasilan: 8500000,
    anggota: 4,
    daerah: 'kota',
    kategori: cats,
    tujuan: { nama: 'Dana darurat 6 bulan', target: 43200000, sudah: 12000000, perBulan: 1300000 },
  };
}

export function formatRp(n) {
  const v = Math.round(n);
  return 'Rp' + v.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function formatSingkat(n) {
  if (n >= 1e9) return 'Rp' + (n / 1e9).toFixed(1).replace('.', ',') + ' M';
  if (n >= 1e6) return 'Rp' + (n / 1e6).toFixed(1).replace('.', ',') + ' jt';
  if (n >= 1e3) return 'Rp' + Math.round(n / 1e3) + ' rb';
  return formatRp(n);
}

export function formatPersen(x, digit = 1) {
  return x.toFixed(digit).replace('.', ',') + '%';
}
