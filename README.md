# PANJI MARKET

Website sewa akun game **PANJI MARKET**, dibuat sesuai desain Figma (halaman pelanggan + admin).
Ini adalah **front-end saja**: tidak ada backend, autentikasi sungguhan, atau pembayaran sungguhan.
Semua data adalah data contoh dari desain, dan perubahan (mis. tambah akun, setujui pembayaran)
hanya tersimpan di `localStorage` browser kamu.

## Cara menjalankan

Tidak perlu build / install apa pun. Pilih salah satu:

1. **Server statis (disarankan)**
   ```bash
   cd panji-market-repo
   python3 -m http.server 8000
   ```
   Lalu buka <http://localhost:8000> di browser.

   Alternatif: `npx serve .` atau ekstensi Live Server di VS Code.

2. **Buka file langsung**
   Buka `index.html` di browser. Routing memakai hash (`#/beranda`, `#/admin/dashboard`, dst.)
   jadi tetap bekerja tanpa server. Font Inter dimuat dari Google Fonts bila ada internet;
   tanpa internet akan memakai font sistem.

## Daftar halaman

### Pelanggan
| Halaman | Rute |
| --- | --- |
| Masuk | `#/masuk` (halaman awal) |
| Daftar akun | `#/daftar` |
| Lupa password | `#/lupa-password` |
| Beranda | `#/beranda` |
| Katalog (pencarian + filter game/harga/status) | `#/katalog` |
| Detail akun | `#/detail-akun?id=ML-2048` |
| Checkout (durasi & tanggal mengubah total) | `#/checkout` |
| Pembayaran DANA (unggah bukti) | `#/pembayaran` |
| Pembayaran QRIS (kode QR contoh/dekoratif) | `#/pembayaran-qris` |
| Menunggu verifikasi | `#/menunggu-verifikasi` |
| Pesanan saya (tab status) | `#/pesanan-saya` |
| Detail sewa | `#/detail-sewa?id=PM-23987` |
| Detail sewa disetujui | `#/detail-sewa-disetujui` |
| Profil & ubah password | `#/profil` |

### Admin
| Halaman | Rute |
| --- | --- |
| Portal admin (masuk) | `#/admin/masuk` |
| Dashboard (statistik + grafik pendapatan) | `#/admin/dashboard` |
| Manajemen akun (cari/filter, edit, hapus) | `#/admin/manajemen-akun` |
| Form akun (tambah/edit) | `#/admin/form-akun` |
| Manajemen pesanan (detail + ubah status) | `#/admin/manajemen-pesanan` |
| Verifikasi pembayaran (setujui/tolak) | `#/admin/verifikasi-pembayaran` |
| Manajemen pelanggan (lihat riwayat) | `#/admin/pelanggan` |
| Pengembalian akun (kelola status) | `#/admin/pengembalian-akun` |
| Laporan (ekspor CSV) | `#/admin/laporan` |

Dari halaman Masuk pelanggan ada tautan **"Masuk sebagai admin →"**, dan dari Portal admin
ada tautan **"← Kembali ke pelanggan"**.

## Struktur proyek

```
index.html        Kerangka halaman
css/styles.css    Seluruh gaya (sistem desain Figma + responsif)
js/data.js        Data contoh dari desain (akun, pesanan, pelanggan, statistik)
js/app.js         Routing hash, render halaman, dan semua interaksi
```

## Catatan

- **Front-end saja.** Form masuk/daftar hanya memvalidasi isian lalu berpindah halaman;
  password tidak pernah disimpan. Pembayaran tidak memproses uang sungguhan dan kode QRIS
  yang ditampilkan adalah pola dekoratif yang tidak bisa dipakai membayar.
- Data contoh awal persis seperti desain Figma (harga, statistik, tabel). Beberapa detail
  yang tidak ada di desain (mis. spesifikasi akun Valorant/Genshin/PUBG di halaman detail)
  diisi seperlunya agar konsisten.
- Perubahan yang kamu buat di browser tersimpan di `localStorage` dengan kunci
  `panji-market-state-v1`. Untuk mengembalikan data ke awal, hapus kunci itu lewat
  DevTools → Application → Local Storage, lalu muat ulang halaman.
- Tampilan responsif: desktop mengikuti desain 1440px, tablet menyusut rapi, dan ponsel
  mengikuti frame mobile Figma (navigasi bawah untuk pelanggan, sidebar admin jadi drawer).
