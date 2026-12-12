# Aplikasi Pemesanan Toko

Aplikasi katalog dan manajemen pesanan untuk toko, dalam **satu file HTML** (`pemesanan.html`). Tanpa build, tanpa framework: HTML + CSS + JavaScript murni.

- **Data**: Firebase Firestore (SDK compat 10.12.2)
- **Login admin**: Firebase Authentication (email + password)
- **Foto produk & logo**: Cloudflare R2 lewat Worker (`r2-worker.js`)
- **Bahasa antarmuka**: Indonesia

Ada dua sisi:

1. **Katalog (pelanggan)** – melihat produk, memilih warna/ukuran, membuat pesanan.
2. **Admin (pemilik toko)** – login, mengelola produk, stok, pesanan, pelanggan, nota, rekap, dan laporan keuangan.

---

## Fitur

### Katalog & pemesanan (pelanggan)
- Katalog per **kategori** (akordeon + tab). Kategori bawaan: "Umum". Nama kategori tidak peka huruf besar/kecil.
- **Pencarian** produk.
- Galeri foto dengan lightbox; render bertahap (24 kartu per muat) dan gambar *lazy* agar ringan untuk ±1200 produk.
- Tombol **+ Tambah** membuka pop-up pilihan **warna / ukuran / jumlah**. Tiap baris punya tombol **+** untuk menambah **catatan**.
- **Keranjang bisa diedit**: ubah jumlah, catatan, atau hapus item sebelum dikirim.
- **Diskon**: tampil paling atas di katalog dalam kotak "🏷️ Sedang Diskon" (harga coret, lencana −%). Diskon seluruh toko tampil sebagai spanduk dan berlaku untuk semua produk. Pengaturannya ada di bagian Admin (lihat "Diskon" di bawah).
- Harga di katalog **hanya baca**; harga diubah admin lewat Edit pesanan.
- Tombol **⤴ Bagikan** per produk: memakai menu share perangkat, atau menyalin tautan `…/pemesanan.html?produk=<id>#katalog`. Saat tautan dibuka, produk tersebut tampil di blok "Produk yang dibagikan" dengan tombol untuk melihat semua produk.
- Data pelanggan: nama, telepon, **alamat**, catatan.
- **Saran nama pelanggan**: saat mengetik nama (minimal 2 huruf), muncul maksimal 5 pelanggan yang cocok, termasuk salah ketik ringan (mis. "anika flor" → Aneka Florist). Ketuk salah satu untuk memilihnya; telepon dan alamat terisi otomatis bila masih kosong.
- Logo toko dipakai sebagai **favicon** tab browser.
- **Hubungi toko lewat WhatsApp** (memakai nomor di Pengaturan Toko; 08xx diubah otomatis ke 62xx): blok **Hubungi kami** di bawah katalog (alamat, telepon, chat WhatsApp), tombol **💬 Tanya** di pop-up foto produk (pesan berisi nama, harga, dan tautan produk), dan tombol **Kirim pesanan ke WhatsApp** setelah pesanan tersimpan. Tombolnya otomatis tersembunyi bila nomor belum diisi.

### Pesanan (admin)
- Alur status: **Baru → Diproses → Selesai**.
- **Checklist "Siap"** per item (default semua tercentang). Item yang belum siap menjadi **hutang barang** hingga **7 hari** (`HARI_HUTANG`); lewat batas itu pesanan masuk **Orderan gagal**. Tersedia filter "Ada hutang barang" dan "Orderan gagal".
- **Nota/struk** selalu memuat baris **Pembayaran** (Cash / Tempo + jatuh tempo, atau "Belum ditentukan") dan kotak **rekening transfer** yang mencolok (diatur di Pengaturan Toko → "Rekening pembayaran"; bawaan: No. Rek 3840081701 a/n Romli). Hanya memuat item yang tercentang; item belum siap ditampilkan terpisah sebagai **Barang persiapan**. Ukuran: 58 mm, 80 mm, A5, A4.
  - Admin tidak bisa membuat nota bila item tercentang stoknya kurang (sebelum stok dipotong) atau bila tidak ada item tercentang. Pelanggan tetap bisa "Lihat nota".
- **Pisah sisa jadi orderan baru**: saat pesanan ditandai **Selesai** dan sebagian barang belum siap, barang yang belum siap dipindah ke orderan baru (nomor INV baru, pelanggan sama, tertulis "Lanjutan dari INV-xxxx"). Pesanan asal selesai hanya dengan barang yang siap. Hitungan hutang 7 hari berlanjut di orderan baru, dan pembayaran disalin. Tersedia juga tombol **Pisahkan sisa jadi orderan baru** di kartu pesanan yang punya hutang barang.
- **Pembayaran** ditentukan admin: **Cash** atau **Tempo** (jumlah hari + jatuh tempo). Dialog muncul saat menekan Proses/Selesai jika belum diatur; bisa diubah lewat "Atur/Ubah pembayaran".
- **Edit pesanan**: ubah jumlah, harga, catatan, tambah/hapus item, serta data pelanggan. Stok ikut disesuaikan jika sudah dipotong. Ada peringatan bila harga di bawah batas bawah.
- **Retur barang**: dengan opsi mengembalikan stok. Nota menampilkan "Total setelah retur".
- **Rekap produksi** dengan filter (tanggal, status pesanan / ada hutang barang, pelanggan, kategori, cari produk/warna, hanya yang kurang stok / hanya hutang) dan tombol **Cetak / Simpan PDF**. Rekap **dipisah per produk** (tiap nama produk punya tabel sendiri) dan barang yang sudah terpenuhi disembunyikan, kecuali kotak "Tampilkan juga yang sudah terpenuhi" dicentang (A4 lanskap, sesuai filter yang tampil): kebutuhan barang; barang belum terpenuhi tampil sebagai *hutang / belum terkonfirmasi*, bukan "sudah disiapkan".

### Diskon
- **Per produk** (form Produk → "Diskon produk") atau **seluruh toko** (Pengaturan Toko → "Diskon seluruh toko").
- Jenis: **persen (%)** atau **potongan rupiah per satuan terkecil** (untuk pak/dus dikali isinya). Periode mulai/sampai tanggal bersifat opsional; setelah lewat, diskon otomatis berhenti.
- Diskon produk menggantikan diskon toko. Pilihan **Tanpa diskon** mengecualikan produk dari diskon toko.
- Harga setelah diskon tersimpan di pesanan; nota menampilkan harga normal, diskon, dan total hemat. Ada peringatan bila harga setelah diskon di bawah batas bawah.

### Produk & stok (terpisah)
- **Produk**: deskripsi, kategori, harga, modal, batas bawah harga, kemasan (pak/dus), warna × ukuran, foto. Edit dilakukan **langsung di baris daftar**. Daftar memiliki kolom **No** yang konsisten dengan tabel stok.
- Mengedit varian tidak mengubah stok; varian baru mulai dari stok 0.
- **Stok Produk**: tabel gaya Excel (No | Produk | Rincian ukuran/warna | Stok | Total stok | tombol "Isi stok"), dengan pencarian dan 50 baris per halaman.
- Stok dipotong saat pesanan **Diproses** (sebesar jumlah pesanan penuh).

### Pelanggan
- Kode otomatis **PLG-0001**, alamat, riwayat pesanan.
- **Total belanja bulanan** (pilih bulan, tanggal 1 s.d. akhir bulan) per pelanggan.
- Hapus pelanggan.

### Laporan keuangan
- Per periode; hanya menghitung **barang yang sudah selesai (siap)** pada pesanan Selesai. Sisanya dihitung "Belum selesai".
- Retur dikurangkan pada tanggal retur.
- Rincian **per pelanggan** untuk periode berjalan, dan ringkasan per pelanggan di tabel periode.

### Statistik pengunjung
- Menu admin **Statistik Pengunjung**: jumlah kunjungan dan pengunjung unik (hari ini, 7, 30, 90 hari), tabel per hari, 10 produk paling diminati (pop-up pilihan dibuka), dan produk yang dibuka lewat tautan Bagikan.
- Satu kunjungan = satu kali katalog dibuka dalam satu sesi browser (reload tidak dihitung). Pengunjung unik dikenali per hari dari ID acak di browser. **IP tidak dicatat.**
- Perangkat yang pernah dipakai login admin tidak dihitung.
- Tiap pesanan menyimpan berapa kali pelanggan itu membuka katalog; tampil di kartu pesanan ("membuka katalog N×").
- Data disimpan di dokumen `toko/statistik_<tanggal>`; rules harus mengizinkan tulis ke dokumen ini dari pengunjung.

### Import CSV
**Produk** dan **Stok** memiliki menu import masing-masing.

Import stok — kolom: `nama, warna, ukuran, stok`
- Mode **tambah** (menambahkan ke stok sekarang) atau **timpa** (mengganti).
- Ada ringkasan konfirmasi sebelum diterapkan.

Import produk — lihat petunjuk/contoh pada dialog import di menu Produk.

---

## Instalasi

### 1. Firebase
1. Buat project Firebase, aktifkan **Firestore** dan **Authentication (Email/Password)**.
2. Buat satu akun admin di Authentication.
3. Salin konfigurasi web app ke objek `firebaseConfig` di `pemesanan.html` (sekitar baris 1159; saat ini `projectId: "frelance-47962"`). Ganti dengan project milik Anda sendiri.
4. Atur **Rules** Firestore agar mengizinkan koleksi `toko/{doc}` (baca publik untuk katalog; tulis sebaiknya hanya untuk pengguna yang login). Contoh dasar:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /toko/{doc} {
      allow read: if true;
      allow write: if request.auth != null;
    }
  }
}
```

> Pada versi saat ini, pesanan dan data pelanggan perlu bisa ditulis oleh pelanggan (tanpa login) saat memesan. Sesuaikan rules dengan hati-hati; aturan yang longgar membuat data pesanan/pelanggan bisa dibaca publik.

### 2. Cloudflare Worker untuk foto (R2)
File: `r2-worker.js`.
1. Buat bucket R2 dan pasang sebagai binding **`BUCKET`**.
2. Tambahkan variabel/secret:
   - `FIREBASE_API_KEY` – API key web Firebase (untuk memverifikasi ID token).
   - `ADMIN_EMAILS` *(opsional)* – daftar email admin dipisah koma; bila diisi, hanya email itu yang boleh mengunggah.
3. Deploy. Unggah (`POST`) memerlukan Firebase ID token, maksimal **2 MB**, dan mengembalikan `{ "url": "<origin>/<key>" }`.
4. Isi `URL_WORKER_FOTO` di `pemesanan.html`. Saat ini: `https://foto-katalog.toko-nan.workers.dev`.
   Tautan foto lama berpola `foto-katalog.*.workers.dev` otomatis ditulis ulang ke Worker baru saat ditampilkan (data di database tidak diubah).

### 3. Hosting
Unggah `pemesanan.html` ke hosting statis (Firebase Hosting, Cloudflare Pages, GitHub Pages, dsb.). Tautan **Bagikan** hanya berguna bila aplikasi berada di URL web sungguhan (bukan `file://`).

---

## Struktur data Firestore

Koleksi `toko`:

| Dokumen | Isi |
|---|---|
| `pengaturan` | Pengaturan toko, logo, kategori, dll. |
| `produk_<id>` | Satu dokumen per produk |
| `pesanan_<id>` | Satu dokumen per pesanan |
| `pelanggan_<id>` | Satu dokumen per pelanggan |
| `statistik_<yyyy-mm-dd>` | Penghitung kunjungan harian |
| `migrasi_v2` | Penanda bahwa migrasi tata letak baru sudah dilakukan |

Dokumen lama berbentuk array (`toko/produk`, `toko/pesanan`, `toko/pelanggan`) **tidak dihapus**, hanya dibaca saat migrasi.

Field pesanan penting: `items` (productId, nama, warna, ukuran, kemasan, satuan, isi, qty, harga, modal, batas, catatan, siap), `total`, `status`, `pembayaran {metode, hari, jatuhTempo}`, `hutangSejak`, `stokDipotong`, `retur[]`, `alamat`, `pelangganId/Kode`, `diubahPada`.

### Migrasi sekali jalan
Jika data masih berformat lama, aplikasi berjalan **mode baca** sampai migrasi. **Login sebagai admin sekali** untuk memicu migrasi otomatis ke format per-dokumen (`migrasi_v2` dibuat setelah selesai).

---

## Performa (±1200 produk)
- Render bertahap: 24 kartu per muat di katalog; daftar admin 50/30/50 per halaman.
- Gambar *lazy-load*.
- Cache optimis di memori, penulisan hanya untuk dokumen yang berubah (diff), batch ≤ 400, batas dokumen 900.000 karakter (`BATAS_DOKUMEN`).
- Pengujian beban (1200 produk, 3000 pesanan): tanpa galat, DOM ±14,5 ribu elemen.
- Biaya baca: sekitar 1200+ pembacaan dokumen per muat segar tanpa cache.

---

## Keterbatasan yang perlu diketahui
- Stok dipotong sebesar jumlah pesanan penuh saat **Diproses**, termasuk item yang belum tercentang/gagal.
- Penomoran pelanggan PLG berpotensi bentrok bila dua orang mendaftar bersamaan.
- Lisensi/`tenantId` hanya bersifat informasi, bukan penegakan.
- Mengedit pesanan berstatus **Selesai** akan mengubah laporan keuangan secara retroaktif.
- Total belanja bulanan menghitung semua pesanan pada bulan itu.
- Mode uji Firestore bisa kedaluwarsa; pantau masa berlaku rules.
- Pesanan dan data pelanggan dapat dibaca publik dengan rules saat ini; perketat sebelum dipakai luas.
- Kunci rahasia Worker (`FIREBASE_API_KEY`, `ADMIN_EMAILS`) disimpan di pengaturan Cloudflare, **jangan** ditulis di repo.

---

## Berkas
- `pemesanan.html` – aplikasi lengkap
- `r2-worker.js` – Cloudflare Worker untuk unggah/serve foto
- `README.md` – dokumen ini
