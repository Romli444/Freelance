# Aplikasi Pemesanan Toko NaN (v0.3.x)

Aplikasi satu halaman untuk toko: **katalog online** untuk pelanggan, **kasir**, dan **panel admin** untuk mengelola produk, stok, pesanan, pembelian, laporan, dan nota. Data tersimpan di Firebase (Firestore), foto produk di Cloudflare R2.

Aplikasi punya tiga tampilan, dipilih dari tombol di kanan atas: **Katalog**, **Kasir**, dan **Admin**. Katalog bisa dibuka siapa saja. Kasir dan Admin butuh login admin.

---

## 1. Katalog (untuk pelanggan)

**Fungsi:** pelanggan melihat produk, memilih warna dan jumlah, lalu mengirim pesanan tanpa login.

**Cara memakai**
1. Cari produk lewat kolom pencarian, atau pilih kategori.
2. Etalase diurutkan: produk diskon, terlaris, baru, lalu produk yang di-pin. Daftar bertambah otomatis saat digulir ke bawah.
3. Klik produk untuk melihat foto (bisa digeser dan diperbesar), harga, dan pilihan warna atau ukuran.
4. Isi jumlah di tiap warna. Beberapa warna bisa diisi sekaligus, seperti mengisi keranjang.
5. Buka keranjang, isi nama dan nomor WA, lalu kirim pesanan.

Catatan:
- Harga bertingkat (grosir) tidak ditampilkan di katalog, tetapi diterapkan otomatis di Kasir.
- Tiap foto diberi watermark kecil logo dan nama toko di pojok kanan bawah.
- Pesanan dari katalog tercatat sebagai **pesanan tamu** dan tidak membuat data pelanggan otomatis.

---

## 2. Kasir (penjualan langsung)

**Fungsi:** mencatat penjualan di toko. Stok langsung terpotong, tercatat di laporan, dan struk bisa dicetak.

**Cara memakai**
1. Buka tab **Kasir** (login admin).
2. Tambah barang dengan salah satu cara:
   - **Scan barcode** memakai alat scan atau kamera.
   - **Ketik kode** produk.
   - **Ketik nama**, lalu pilih produk. Panel warna muncul: isi jumlah di tiap warna, lalu klik **Tambah ke keranjang**.
   - **Ketik "nama + warna"** (misalnya `pita satin merah`) agar langsung masuk.
   - **Ketik `3*kode`** untuk memasukkan 3 buah sekaligus.
3. Atur jumlah, kemasan (pcs / pak / dus), dan harga di keranjang bila perlu. Harga bertingkat dan diskon dihitung otomatis. Kasir juga memberi saran memecah jumlah besar menjadi pak atau dus.
4. Isi uang diterima, klik **Bayar**. Kembalian muncul, lalu cetak struk.

**Kode yang dikenali Kasir**
| Yang discan / diketik | Hasil |
|---|---|
| `50298` (kode utama) | Produk, lalu pilih warna |
| `50298-PINK` (kode otomatis per warna) | Langsung warna pink |
| `5029820pink` (kode supplier) | Kode 50298, isi 20 (jadi kemasan pak), warna pink |
| `502982003` (kode supplier, angka) | Kode 50298, isi 20, kode warna supplier `03` |
| Barcode asing yang diawali kode barang | Produk dikenali, kasir memilih warna |
| Barcode asing yang pernah diingat | Langsung ke warna yang dipilih sebelumnya |

**Ingat barcode:** saat barcode asing membuka panel warna, kotak "Ingat barcode ini" tercentang. Isi jumlah di **satu warna** lalu Tambah. Scan berikutnya langsung masuk ke warna itu. Barcode yang salah diingat dihapus di dialog **Kode** produk.

---

## 3. Admin

Menu ada di sisi kiri. Nomor versi di bawah menu bisa diklik untuk melihat riwayat perubahan.

### 3.1 Pesanan
**Fungsi:** mengelola pesanan dari katalog sampai selesai.

Alur status: **Baru → Diproses → Selesai**.
1. **Baru:** periksa pesanan. Atur pembayaran bila perlu (Transfer, Tunai, QRIS, Cash bayar saat barang sampai, atau Tempo).
2. **Diproses:** centang barang yang sudah siap. Stok terpotong untuk barang yang dicentang. Barang yang belum ada stok menjadi hutang barang.
3. **Selesai:** cetak nota. Modal pesanan terkunci saat selesai.

Fitur lain di kartu pesanan:
- **Edit pesanan** (barang, jumlah, harga, catatan) dan **Retur barang** (barang bisa kembali ke stok).
- **Lunasi:** untuk pesanan belum lunas. Pilih cara bayar (Transfer / Tunai / QRIS / Lainnya), tanggal, dan catatan. Pesanan belum lunas dikumpulkan di tab **Belum Lunas**.
- **Nota:** Nota Order (A4), nota selesai, nota retur. Nota pelanggan dicetak **sekali**. Cetakan berikutnya otomatis bertanda **NOTA COPY**.
- **Masukkan ke pelanggan:** menautkan pesanan admin ke data pelanggan.
- Cetak ke printer Bluetooth langsung atau lewat dialog cetak, mengikuti tampilan nota yang dipilih (Klasik / Jelas / Ringkas).

### 3.2 Produk
Empat tab:
- **Daftar Produk:** cari, edit, pin, sembunyikan, atau hapus produk. Isi form hanya pengaturan produk: nama, kode, kategori, satuan, isi pak dan dus, foto, galeri, warna, ukuran.
  - Isi dus bisa dimasukkan dalam pak, misalnya 1 dus = 100 pak × 20 = 2.000 pcs.
- **Tambah Produk:** form yang sama tanpa harga. Produk baru disimpan **tersembunyi** ("Belum diberi harga") sampai harganya diisi, lalu tampil otomatis.
- **Harga:** modal, batas bawah, harga jual, dan harga bertingkat. Harga pak dan dus **dihitung otomatis** dari harga satuan (termasuk harga bertingkat).
- **Promo:** diskon (persen atau nominal, dengan tanggal mulai dan selesai) dan promo bersyarat (beli produk tertentu, dapat potongan).

Tombol **Atur harga** atau **Atur promo** membuka form di baris produk, hanya berisi bagian yang relevan. Di semua tabel produk ada kolom **Kode item**.

### 3.3 Kategori & Satuan
Daftar kategori dan satuan (pcs, kg, roll, dan seterusnya) yang dipakai di form produk.

### 3.4 Stok
**Fungsi:** melihat dan mengoreksi stok per warna.
- **Stok opname:** isi hasil hitung fisik. Angka ini **menimpa** stok sistem, selisihnya dicatat beserta alasan.
- **Import / Export Excel** untuk melihat atau mengisi stok dalam jumlah banyak.
- **Kode:** tombol per produk untuk kode barang (lihat bagian 4).
- **Kode otomatis:** memberi kode angka 5 digit berurutan ke semua produk yang belum punya kode.

### 3.5 Pembelian
**Fungsi:** mencatat barang masuk dari supplier dan menambah stok.
1. Pilih produk, isi jumlah **per warna sekaligus**, satuan beli (pcs / pak / dus / roll), dan harga beli. Biaya tambahan (ongkir dan lain-lain) bisa ditambahkan.
2. Simpan. Stok bertambah dan **modal produk ikut harga beli terakhir**. Pesanan yang belum selesai ikut diperbarui modalnya.
3. Peringatan muncul bila modal naik, supaya harga jual dicek.
4. Nota pembelian tidak bisa dibatalkan (menjadi arsip). Untuk mengembalikan barang, pakai **Retur ke supplier**.

### 3.6 Pelanggan
Daftar pelanggan dengan kode otomatis, kontak, jumlah order, belanja per bulan, dan produk favorit. Bisa dicari, diedit, dan dilihat riwayatnya.

### 3.7 Laporan
Empat tab:
- **Keuangan:** omzet, modal, dan laba per periode. Klik **Rincian** untuk melihat modal tiap nota, perbandingan dengan pembelian terakhir, serta kolom **Modal batch** dan **Laba batch**. Perhitungan batch memakai pembelian yang satuannya lebih kecil terlebih dahulu (misalnya 5 kg eceran sebelum 1 dus 25 kg), lalu pembelian yang lebih lama.
- **Statistik Pengunjung:** jumlah pengunjung dan peringkat produk.
- **Rekap Pesanan (Produksi):** rekap barang yang harus disiapkan atau dibeli dari semua pesanan berjalan. Bisa dicetak.
- **Mutasi Stok:** buku semua perubahan stok (beli, jual, retur, opname, dan lain-lain), bisa difilter.

### 3.8 History
Tiga tab: **Riwayat Pesanan**, **History Nota Selesai**, dan **History Pembelian**. Dipakai untuk mencari dan mencetak ulang dokumen lama.

### 3.9 Pengaturan
Data toko (nama, logo, rekening), ukuran nota, dan **tampilan nota**: Klasik, Jelas, atau Ringkas.

---

## 4. Kode barang dan barcode sendiri

**Fungsi:** memberi tiap produk kode agar bisa di-scan atau diketik di Kasir.

**Cara memakai** (Admin → Stok → tombol **Kode** pada produk)
1. **Kode utama:** isi sendiri atau klik **Buat otomatis**. Kode ini untuk satuan terkecil.
2. **Kode lain:** tambahkan kode pak, dus, atau kode dari supplier lain, lalu pilih kemasannya.
3. **Kode per warna:** kode otomatis dibentuk dari kode utama dan warna (contoh `50298-PINK`). Isi kolom kanan dengan **kode warna dari supplier** (misalnya `03`) agar kode supplier seperti `502982003` dikenali.
4. **Barcode yang diingat:** daftar barcode asing yang dipetakan dari Kasir. Hapus bila salah.
5. **Simpan Kode.**

**Cetak label barcode sendiri:** setelah kode disimpan, buka lagi dialog **Kode**. Pilih ukuran (stiker 50×30 mm, 40×25 mm, atau lembar A4), jumlah label per warna, dan tampilkan harga atau tidak, lalu **Cetak label**. Satu label dibuat per warna, berisi nama, warna, barcode Code 128, dan harga. Tempel di barang. Saat discan, Kasir langsung membaca produk dan warnanya.

Kode tidak boleh sama dengan kode produk lain.

---

## 5. Hal yang perlu diketahui
- Setelah mengunggah file baru ke hosting, tekan **Ctrl+F5** agar versi terbaru terbaca.
- Setelah pesanan **Selesai**, modal pesanan tidak berubah lagi walau modal produk berubah.
- Stok tidak boleh minus untuk penjualan di Kasir. Di pesanan, kekurangan stok dicatat sebagai hutang barang.
- Pencegahan stok ganda dilakukan di sisi aplikasi (belum ada aturan keamanan Firestore).
