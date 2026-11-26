# Dompet Keluarga — Situs Anggaran Rumah Tangga

[![make.fun](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![Rank](https://make.fun/badge/best-household-budget-site-20261126-1457/bee6en9/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![Reward](https://make.fun/badge/best-household-budget-site-20261126-1457/bee6en9/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

Entry untuk bounty [Make the best household budget site](https://make.fun/bounty/best-household-budget-site-20261126-1457) di make.fun.

**Dompet Keluarga** adalah situs anggaran rumah tangga berbahasa Indonesia yang
benar-benar berfungsi: dasbor saldo dan anggaran, daftar transaksi yang bisa
ditambah/diubah/dihapus, anggaran per kategori dengan progress bar, dan laporan
bulanan dengan grafik — semuanya dari file statis, tanpa satu pun permintaan
jaringan.

## Yang bisa dilakukan

- **Dasbor** — saldo bulan ini, pemasukan dan pengeluaran November 2026, anggaran
  per kategori dengan progress bar, diagram lingkaran pengeluaran, transaksi
  terbaru, target tabungan, tagihan berikutnya, dan tantangan hemat mingguan.
- **Transaksi** — tambah, ubah, dan hapus transaksi; cari berdasarkan kata kunci;
  saring berdasarkan kategori dan jenis (pemasukan/pengeluaran). Data tersimpan
  di peramban (`localStorage`) dan tetap ada setelah halaman dimuat ulang.
- **Anggaran** — ubah batas bulanan tiap kategori (belanja, makan, transportasi,
  listrik & air, sekolah anak, kesehatan, hiburan, tabungan, lainnya) lengkap
  dengan panduan aturan 50/30/20.
- **Laporan** — grafik batang pemasukan vs pengeluaran Juli–November 2026,
  lima pengeluaran terbesar, ringkasan bulanan, dan tren tiap kategori
  Oktober ke November.

## Data contoh

Keluarga Santoso, November 2026: gaji Rp 12.500.000 ditambah freelance
Rp 1.750.000; pengeluaran Rp 7.890.000 untuk belanja pasar, SPP sekolah,
listrik, bensin, sampai langganan streaming. Semua angka realistis dalam Rupiah.

## Cara menjalankan

Buka `app/index.html` di peramban, atau sajikan folder `app/` lewat server
statis apa pun:

```sh
cd app && python3 -m http.server 8080
```

Lalu buka <http://localhost:8080>. Tidak ada build step, tidak ada framework,
tidak ada CDN — hanya HTML, CSS, dan JavaScript vanilla.

## Struktur

- `app/index.html` — struktur halaman dan semua tampilan (dasbor, transaksi,
  anggaran, laporan)
- `app/styles.css` — seluruh tampilan, termasuk layout HP
- `app/app.js` — logika aplikasi: routing, render, tambah/ubah/hapus, filter
- `app/data.js` — data contoh keluarga Indonesia (kategori, transaksi, riwayat)
- `main.ts` — program entry Node 22 yang menyalin `app/` dan `screenshots/`
  ke `/output` dan menulis `dossier.json`
- `screenshots/` — 4 tangkapan layar asli dari situs ini (dasbor, tambah
  transaksi, laporan, dan tampilan HP)

## Lisensi

MIT — lihat [LICENSE](LICENSE).
