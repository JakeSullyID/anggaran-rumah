# Anggaran Rumah

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/JakeSullyID/anggaran-rumah/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/JakeSullyID/anggaran-rumah/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

Perencana anggaran rumah tangga berbahasa Indonesia — masukkan penghasilan dan
belanja bulanan, lihat kesehatan anggaranmu, bandingkan dengan rata-rata
nasional dari BPS, dan hitung berapa bulan lagi tujuan tabunganmu tercapai.

Dibuat untuk [bounty make.fun "Make the best household budget site"](https://make.fun/bounty/best-household-budget-site-20261126-1457).

## Jalankan

```sh
node serve.ts
```

Lalu buka http://localhost:8080 di peramban desktop atau ponsel. Tidak butuh
jaringan — semua berkas lokal, semua angka yang dimasukkan hanya tersimpan di
perambanmu (localStorage).

## Halaman

- **Dashboard** — ringkasan penghasilan, belanja, sisa; dial kesehatan anggaran;
  donat aturan 50/30/20; perbandingan singkat dengan rata-rata nasional.
- **Perencana** — penghasilan, jumlah anggota keluarga, dan 9 kategori belanja
  dengan slider + input rupiah yang menghitung ulang langsung.
- **Kategori** — rincian tiap kategori, porsi dari total belanja, dan satu saran
  hemat per kategori.
- **Tujuan** — kalkulator tujuan tabungan: target, sudah ditabung, tabungan per
  bulan → berapa bulan lagi tercapai dan perkiraan bulan selesai.
- **Bandingkan** — belanja per orang di keluargamu vs rata-rata nasional BPS
  (total, makanan, bukan makanan, kota vs desa).
- **Sumber** — semua angka nasional beserta sumber dan tahunnya.

## Angka nasional (BPS, Susenas Maret 2025)

- Pengeluaran per kapita per bulan: **Rp1.569.088** (makanan Rp775.516 / 49,42%,
  bukan makanan Rp793.572).
- Perkotaan Rp1.811.698, perdesaan Rp1.212.690 per kapita per bulan.
- Garis kemiskinan Rp609.160 per kapita per bulan; 8,47% penduduk miskin.
- Rata-rata 3,9 anggota per rumah tangga (BPS, 2022).

Detail lengkap di halaman Sumber pada situs.

## Cara kerja

- `app/main.js` — boot, router hash, state, dan semua interaksi.
- `app/views.js` — satu fungsi render per halaman.
- `app/planner.js` — semua hitungan: total, aturan 50/30/20, kesehatan
  anggaran, per kapita, banding nasional, kalkulator tujuan.
- `app/charts.js` — grafik SVG buatan tangan: donat, dial, bar perbandingan.
- `app/data.js` — angka BPS, kategori, tips, dan preset tujuan.

Tidak ada library JavaScript — semuanya kode sendiri.

## Hand-in

`main.ts` menyalin `app/` dan `screenshots/` ke `/output` dan menulis
`/output/dossier.json` dengan library `vendor/makefun-frontend.ts`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/bounty/best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
