# Aplikasi Pemesanan Sederhana

## Struktur file (semua dalam satu folder)

    pemesanan/
    ├── index.html   Katalog + keranjang + form pesanan
    ├── katalog.js
    ├── admin.html   Daftar pesanan, ubah status, kelola produk/stok
    ├── admin.js
    ├── nota.html    Nota/struk yang bisa dicetak
    ├── nota.js
    ├── struk.js     Isi nota (dipakai Katalog, Admin, Nota)
    ├── storage.js   Data localStorage + logika pesanan dan stok
    ├── style.css
    └── README.md

## Cara menjalankan

1. Ekstrak zip.
2. Klik dua kali `index.html`.
3. Jika data tidak muncul sama di halaman Admin, jalankan server lokal di folder ini:
   `python -m http.server 8000`, lalu buka http://localhost:8000
   (atau gunakan ekstensi Live Server di VS Code).

## Alur: terima pesanan dulu, siapkan barang kemudian

- Jumlah pesanan tidak dibatasi stok. Menyimpan pesanan (status **Baru**) tidak mengubah stok.
- Status hanya maju: **Baru → Diproses → Selesai** (Baru boleh langsung Selesai).
- Stok dipotong **satu kali**, saat pertama kali menjadi Diproses atau Selesai.
- Jika stok kurang, muncul peringatan. Anda boleh tetap melanjutkan, dan stok menjadi minus.
- Saat restock, isi angka stok baru = stok sekarang + barang masuk.
  Contoh: stok -5, beli 20, isi 15.
- Menghapus pesanan tidak mengembalikan stok.

## Rekap Pesanan (Laporan Produksi)

Di halaman Admin, pilih Tanggal Mulai dan Tanggal Selesai lalu klik **Tampilkan Rekap**.
Semua pesanan (Baru, Diproses, Selesai) yang **dibuat** pada rentang itu dijumlahkan
per nama produk dan warna. Pesanan yang sudah dihapus tidak dihitung.

## Kustomisasi

- Nama usaha di nota: ubah `NAMA_USAHA` di `struk.js`.
- Produk: tambah/edit di halaman Admin.

## Keterbatasan

- localStorage hanya tersimpan di satu browser pada satu perangkat. Pesanan dari
  HP pelanggan tidak akan masuk ke komputer Anda.
- Halaman Admin tidak memiliki login.
- Menghapus data browser akan menghapus semua pesanan dan produk.
- Untuk dipakai pelanggan secara online diperlukan server dan database
  (misalnya Supabase atau Firebase) serta login admin.

## Reset data

Di konsol browser (F12): `localStorage.clear()` lalu muat ulang halaman.
Perintah ini menghapus semua data pada alamat tersebut.
