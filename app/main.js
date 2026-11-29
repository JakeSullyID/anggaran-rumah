// Anggaran Rumah — main: boot, router hash, state, dan semua interaksi.
// Mode screenshot: ?shot=dashboard|perencana|tujuan|phone memakai data demo tetap
// dan tanggal acuan 29 November 2026 supaya hasil render deterministik.

import { CATEGORIES, GOAL_PRESETS, demoState, formatRp, formatPersen } from './data.js';
import { aturan503020, kesehatanAnggaran, hitungTujuan, bulanSelesai, totalBelanja } from './planner.js';
import { viewDashboard, viewPerencana, viewKategori, viewTujuan, viewBandingkan, viewSumber } from './views.js';

const KUNCI = 'anggaran-rumah-v1';
const TANGGAL_ACUAN = new Date(2026, 10, 29);

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const shotMode = shot !== null;

let state = loadState();
if (shotMode) state = demoState();

function loadState() {
  try {
    const raw = localStorage.getItem(KUNCI);
    if (!raw) return demoState();
    const s = JSON.parse(raw);
    const d = demoState();
    return {
      penghasilan: Number(s.penghasilan) || d.penghasilan,
      anggota: Math.max(1, Math.min(12, Number(s.anggota) || d.anggota)),
      daerah: s.daerah === 'desa' ? 'desa' : 'kota',
      kategori: { ...d.kategori, ...(s.kategori || {}) },
      tujuan: { ...d.tujuan, ...(s.tujuan || {}) },
    };
  } catch {
    return demoState();
  }
}

function saveState() {
  if (shotMode) return;
  try {
    localStorage.setItem(KUNCI, JSON.stringify(state));
  } catch { /* penyimpanan penuh atau diblokir: situs tetap jalan */ }
}

const RUTE = {
  '/': viewDashboard,
  '/perencana': viewPerencana,
  '/kategori': viewKategori,
  '/tujuan': (s) => viewTujuan(s, { tanggalAcuan: shotMode ? TANGGAL_ACUAN : new Date() }),
  '/bandingkan': viewBandingkan,
  '/sumber': viewSumber,
};

const NAV = [
  ['/', 'Dashboard'],
  ['/perencana', 'Perencana'],
  ['/kategori', 'Kategori'],
  ['/tujuan', 'Tujuan'],
  ['/bandingkan', 'Bandingkan'],
  ['/sumber', 'Sumber'],
];

function ruteAktif() {
  if (shotMode) {
    if (shot === 'perencana') return '/perencana';
    if (shot === 'tujuan') return '/tujuan';
    return '/';
  }
  const h = location.hash.replace(/^#/, '') || '/';
  return RUTE[h] ? h : '/';
}

function render() {
  const rute = ruteAktif();
  const view = document.querySelector('#view');
  view.innerHTML = RUTE[rute](state);
  document.querySelectorAll('#nav a').forEach((a) => {
    a.classList.toggle('aktif', a.getAttribute('href') === '#' + rute);
  });
  bindRoute(rute);
  window.__anggaran = {
    rute,
    state,
    totalBelanja: totalBelanja(state),
    aturan: aturan503020(state),
    kesehatan: kesehatanAnggaran(state).label,
    tujuan: hitungTujuan(state.tujuan.target, state.tujuan.sudah, state.tujuan.perBulan),
  };
}

function bindRoute(rute) {
  if (rute === '/perencana') bindPerencana();
  if (rute === '/tujuan') bindTujuan();
}

function bindPerencana() {
  const penghasilan = document.querySelector('#penghasilan');
  penghasilan.addEventListener('input', () => {
    state.penghasilan = Math.max(0, Number(penghasilan.value) || 0);
    saveState();
    refreshPerencana();
  });
  const anggota = document.querySelector('#anggota');
  const setAnggota = (v) => {
    state.anggota = Math.max(1, Math.min(12, v));
    anggota.value = state.anggota;
    saveState();
    refreshPerencana();
  };
  anggota.addEventListener('input', () => setAnggota(Number(anggota.value) || 1));
  document.querySelector('#anggota-minus').addEventListener('click', () => setAnggota(state.anggota - 1));
  document.querySelector('#anggota-plus').addEventListener('click', () => setAnggota(state.anggota + 1));
  document.querySelector('#daerah').addEventListener('change', (e) => {
    state.daerah = e.target.value;
    saveState();
  });
  document.querySelector('#btn-contoh').addEventListener('click', () => {
    state = demoState();
    saveState();
    render();
  });
  document.querySelector('#btn-reset').addEventListener('click', () => {
    for (const c of CATEGORIES) state.kategori[c.id] = 0;
    saveState();
    render();
  });
  for (const c of CATEGORIES) {
    const range = document.querySelector(`#range-${c.id}`);
    const num = document.querySelector(`#num-${c.id}`);
    const set = (v) => {
      const nilai = Math.max(0, Math.min(c.max, Math.round(v / 10000) * 10000 || 0));
      state.kategori[c.id] = nilai;
      range.value = nilai;
      num.value = nilai;
      saveState();
      refreshPerencana();
    };
    range.addEventListener('input', () => set(Number(range.value)));
    num.addEventListener('input', () => set(Number(num.value)));
  }
}

function refreshPerencana() {
  const a = aturan503020(state);
  const total = totalBelanja(state);
  const set = (id, txt) => {
    const el = document.querySelector(id);
    if (el) el.textContent = txt;
  };
  set('#p-total', formatRp(total));
  set('#p-sisa', formatRp(Math.max(0, a.sisa)));
  set('#p-tabungan-persen', formatPersen(a.persen.tabungan));
  set('#p-status', a.defisit ? 'Defisit — belanja melebihi penghasilan' : kesehatanAnggaran(state).label);
  for (const c of CATEGORIES) {
    const v = state.kategori[c.id] || 0;
    set(`#cat-amt-${c.id}`, `${formatRp(v)} per bulan`);
    set(`#cat-share-${c.id}`, formatPersen(total > 0 ? (v / total) * 100 : 0));
  }
  window.__anggaran = {
    rute: ruteAktif(),
    state,
    totalBelanja: total,
    aturan: a,
    kesehatan: kesehatanAnggaran(state).label,
    tujuan: hitungTujuan(state.tujuan.target, state.tujuan.sudah, state.tujuan.perBulan),
  };
}

function bindTujuan() {
  const nama = document.querySelector('#tujuan-nama');
  const target = document.querySelector('#tujuan-target');
  const sudah = document.querySelector('#tujuan-sudah');
  const perBulan = document.querySelector('#tujuan-perbulan');
  const refresh = () => {
    state.tujuan = {
      nama: nama.value || 'Tujuan tabungan',
      target: Math.max(0, Number(target.value) || 0),
      sudah: Math.max(0, Number(sudah.value) || 0),
      perBulan: Math.max(0, Number(perBulan.value) || 0),
    };
    saveState();
    refreshTujuan();
  };
  [nama, target, sudah, perBulan].forEach((el) => el.addEventListener('input', refresh));
  document.querySelectorAll('[data-goal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const preset = GOAL_PRESETS.find((p) => p.id === btn.dataset.goal);
      if (!preset) return;
      state.tujuan.nama = preset.nama;
      state.tujuan.target = Number(btn.dataset.target);
      saveState();
      render();
    });
  });
}

function refreshTujuan() {
  const t = state.tujuan;
  const hasil = hitungTujuan(t.target, t.sudah, t.perBulan);
  const tanggal = shotMode ? TANGGAL_ACUAN : new Date();
  const set = (id, txt) => {
    const el = document.querySelector(id);
    if (el) el.textContent = txt;
  };
  const bar = document.querySelector('#g-progress');
  if (bar) bar.style.width = `${hasil.persen.toFixed(1)}%`;
  set('#g-judul', t.nama);
  set('#g-persen', formatPersen(hasil.persen));
  const hasilEl = document.querySelector('#g-hasil');
  if (hasilEl) {
    const pesan = hasilEl.querySelector('#g-pesan');
    if (hasil.selesai) {
      if (pesan) pesan.textContent = `🎉 Tujuan tercapai! Kamu sudah menabung ${formatRp(t.sudah)}.`;
    } else if (hasil.bulan === null) {
      if (pesan) pesan.textContent = 'Tabungan per bulan masih Rp0 — isi dulu supaya ada perkiraan waktunya.';
    } else {
      if (pesan) {
        pesan.innerHTML = `Kurang <strong id="g-kurang">${formatRp(hasil.kurang)}</strong> lagi — tercapai dalam
          <strong id="g-bulan">${hasil.bulan} bulan</strong>, sekitar <strong id="g-selesai">${bulanSelesai(hasil.bulan, tanggal)}</strong>.`;
      }
    }
  }
  window.__anggaran.tujuan = hasil;
}

window.addEventListener('hashchange', render);
render();
