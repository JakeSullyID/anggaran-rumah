// Anggaran Rumah — planner: semua hitungan anggaran di satu tempat.
// Tidak ada angka yang disimpan di sini; semua dihitung dari state pengguna.

import { BPS, CATEGORIES, GROUPS } from './data.js';

export function totalBelanja(state) {
  return CATEGORIES.reduce((s, c) => s + (state.kategori[c.id] || 0), 0);
}

export function totalPerGroup(state) {
  const out = { kebutuhan: 0, keinginan: 0 };
  for (const c of CATEGORIES) out[c.group] += state.kategori[c.id] || 0;
  return out;
}

// Aturan 50/30/20: kebutuhan 50%, keinginan 30%, tabungan 20% dari penghasilan.
export function aturan503020(state) {
  const p = state.penghasilan || 0;
  const g = totalPerGroup(state);
  const sisa = p - totalBelanja(state);
  const hitung = (nilai) => ({ nilai, persen: p > 0 ? (nilai / p) * 100 : 0 });
  return {
    kebutuhan: hitung(g.kebutuhan),
    keinginan: hitung(g.keinginan),
    tabungan: hitung(Math.max(0, sisa)),
    sisa,
    defisit: sisa < 0,
    persen: {
      kebutuhan: p > 0 ? (g.kebutuhan / p) * 100 : 0,
      keinginan: p > 0 ? (g.keinginan / p) * 100 : 0,
      tabungan: p > 0 ? (Math.max(0, sisa) / p) * 100 : 0,
    },
  };
}

// Kesehatan anggaran dari tingkat tabungan: Sehat ≥20%, Cukup 10–20%,
// Waspada 0–10%, Defisit bila belanja melebihi penghasilan.
export function kesehatanAnggaran(state) {
  const a = aturan503020(state);
  if (a.defisit) return { label: 'Defisit', skor: 0, kelas: 'defisit', pesan: 'Belanja melebihi penghasilan. Potong pos keinginan dulu, lalu cek pos kebutuhan terbesar.' };
  const t = a.persen.tabungan;
  if (t >= 20) return { label: 'Sehat', skor: Math.min(100, 60 + t), kelas: 'sehat', pesan: 'Tabungan sudah di atas 20%. Pertahankan — dan naikkan sedikit tiap kali penghasilan naik.' };
  if (t >= 10) return { label: 'Cukup', skor: 35 + t * 1.5, kelas: 'cukup', pesan: 'Sudah menabung, tapi belum sampai 20%. Satu pos keinginan yang dipangkas bisa menutup selisihnya.' };
  return { label: 'Waspada', skor: Math.max(5, t * 2), kelas: 'waspada', pesan: 'Tabungan di bawah 10% penghasilan. Dana darurat jadi prioritas sebelum menambah pos keinginan.' };
}

// Per kapita: total belanja rumah tangga dibagi jumlah anggota.
export function perKapita(state) {
  const total = totalBelanja(state);
  const n = Math.max(1, state.anggota || 1);
  const pangan = state.kategori.makanan || 0;
  return {
    total: total / n,
    pangan: pangan / n,
    nonPangan: (total - pangan) / n,
  };
}

// Bandingkan belanja per kapita pengguna dengan rata-rata nasional BPS.
export function bandingNasional(state) {
  const pk = perKapita(state);
  const banding = (nilai, acuan) => {
    const selisih = nilai - acuan;
    const persen = acuan > 0 ? (selisih / acuan) * 100 : 0;
    return { nilai, acuan, selisih, persen };
  };
  return {
    total: banding(pk.total, BPS.totalPerKapita),
    pangan: banding(pk.pangan, BPS.panganPerKapita),
    nonPangan: banding(pk.nonPangan, BPS.nonPanganPerKapita),
    daerah: banding(pk.total, state.daerah === 'kota' ? BPS.kotaPerKapita : BPS.desaPerKapita),
  };
}

// Kalkulator tujuan tabungan: berapa bulan sampai tercapai.
export function hitungTujuan(target, sudah, perBulan) {
  const kurang = Math.max(0, target - sudah);
  const persen = target > 0 ? Math.min(100, (sudah / target) * 100) : 0;
  if (kurang <= 0) return { kurang: 0, bulan: 0, persen, selesai: true };
  if (perBulan <= 0) return { kurang, bulan: null, persen, selesai: false };
  return { kurang, bulan: Math.ceil(kurang / perBulan), persen, selesai: false };
}

// Perkiraan bulan selesai, dari tanggal acuan (bisa di-override untuk screenshot).
export function bulanSelesai(bulan, acuan = new Date()) {
  if (bulan === null || bulan === undefined) return null;
  const d = new Date(acuan.getFullYear(), acuan.getMonth() + bulan, 1);
  return d.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
}

// Kategori dengan porsi terbesar — dipakai untuk saran di dashboard.
export function kategoriTerbesar(state) {
  let top = null;
  for (const c of CATEGORIES) {
    const v = state.kategori[c.id] || 0;
    if (!top || v > top.nilai) top = { ...c, nilai: v };
  }
  return top;
}

export function ringkasanGrup(state) {
  const a = aturan503020(state);
  return ['kebutuhan', 'keinginan', 'tabungan'].map((k) => ({
    id: k,
    nama: GROUPS[k].nama,
    warna: GROUPS[k].warna,
    target: GROUPS[k].target,
    persen: a.persen[k],
    nilai: k === 'tabungan' ? Math.max(0, a.sisa) : a[k].nilai,
  }));
}
