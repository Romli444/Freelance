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
- **Diskon**: tampil paling atas di katalog dalam kotak "🏷️ Sedang Diskon" dan tetap ada di kategorinya masing-masing (harga coret, lencana −%). Diskon seluruh toko tampil sebagai spanduk dan berlaku untuk semua produk. Pengaturannya ada di bagian Admin (lihat "Diskon" di bawah).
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
- **Daftar Pesanan punya 4 sub-menu** (bisa dibuka/ditutup, masing-masing dengan jumlah): **Pesanan Baru** (belum diproses; tetap di sini walau centang Siap diubah), **Nunggu Stok** (sudah diproses tapi ada barang belum siap / hutang barang, termasuk orderan gagal), **Pesanan Proses** (semua barang siap), dan **Pesanan Selesai**. Saat kotak cari diisi, semua sub-menu dicari sekaligus.
- **Notifikasi pesanan baru** (admin): lencana merah jumlah pesanan berstatus Baru di menu Admin dan di "Daftar Pesanan", angka di judul tab (mis. "(2) NaN"), banner dengan bunyi saat pesanan baru masuk, dan notifikasi browser (tombol "Aktifkan notifikasi browser") saat tab sedang di latar belakang. Saat admin dibuka kembali, muncul ringkasan pesanan yang masuk sejak terakhir dibuka. Pesanan yang dibuat dari perangkat admin sendiri tidak memicu notifikasi. Notifikasi hanya bekerja selama halaman aplikasi terbuka; untuk notifikasi saat aplikasi tertutup diperlukan Firebase Cloud Messaging.
- **Rekap produksi** dengan filter (tanggal, status pesanan / ada hutang barang, pelanggan, kategori, cari produk/warna, hanya yang kurang stok / hanya hutang) dan tombol **Cetak / Simpan PDF**. Di menu **Stok Produk** ada tombol **Export semua produk (.xlsx)**: satu baris per varian dengan kolom `nama, kategori, warna, ukuran, stok, harga modal, harga jual, stok saat ini, satuan`; kolom `stok` sengaja kosong agar import tidak menambah stok dua kali. Ubah harga di Excel lalu **Import Stok** untuk memperbarui modal dan harga jual. Tombol **Export Excel (.xlsx)** mengunduh rekap yang sedang tampil dengan kolom `nama, warna, ukuran, stok, harga modal, harga jual, dibutuhkan, stok saat ini, satuan`; kolom `stok` terisi jumlah yang perlu diisi, ubah sesuai yang benar-benar dibeli lalu **Import Stok** (atau **Import Produk** di menu Produk, yang juga menerima .xlsx; produk yang namanya tidak ada akan dibuat baru). Kolom `harga modal` dan `harga jual` (per satuan terkecil, harga produk sekarang) bisa diubah di Excel dan ikut memperbarui harga produk saat diimport (konfirmasi menampilkan harga lama → baru; kolom `stok` boleh dikosongkan bila hanya ubah harga; harga per pak/dus tidak ikut berubah) (file .xlsx atau CSV; pilih "Tambah ke stok lama"). Bila status "Ada hutang barang" dipilih, tampilan otomatis beralih ke "Hanya hutang barang". Secara bawaan rekap berupa **daftar isi stok**: hanya barang yang harus diisi stok (kolom Dibutuhkan, Stok, Isi stok, plus total) dan **pesanan Selesai tidak ikut dihitung** (pilih status "Semua, termasuk Selesai" atau "Semua barang" untuk tampilan lengkap). Rekap **dipisah per produk** (tiap nama produk punya tabel sendiri) dan barang yang sudah terpenuhi disembunyikan, kecuali kotak "Tampilkan juga yang sudah terpenuhi" dicentang (A4 lanskap, sesuai filter yang tampil): kebutuhan barang; barang belum terpenuhi tampil sebagai *hutang / belum terkonfirmasi*, bukan "sudah disiapkan".

### Diskon
- **Per produk** (form Produk → "Diskon produk") atau **seluruh toko** (Pengaturan Toko → "Diskon seluruh toko").
- Jenis: **persen (%)** atau **potongan rupiah per satuan terkecil** (untuk pak/dus dikali isinya). Periode mulai/sampai tanggal bersifat opsional; setelah lewat, diskon otomatis berhenti.
- Diskon produk menggantikan diskon toko. Pilihan **Tanpa diskon** mengecualikan produk dari diskon toko.
- Harga setelah diskon tersimpan di pesanan; nota menampilkan harga normal, diskon, dan total hemat. Ada peringatan bila harga setelah diskon di bawah batas bawah.

### Produk & stok (terpisah)
- **Produk**: deskripsi, kategori, harga, modal, batas bawah harga, kemasan (pak/dus), warna × ukuran, foto. Edit dilakukan **langsung di baris daftar**. Daftar memiliki kolom **No** yang konsisten dengan tabel stok.
- **Tampil di katalog**: tiap produk punya pilihan tampil atau disembunyikan (centang di form produk, atau tombol **Sembunyikan / Tampilkan** di daftar). Daftar produk bisa difilter (semua / tampil / disembunyikan), dan hasil pencarian bisa disembunyikan atau ditampilkan sekaligus. Di daftar admin, produk yang disembunyikan ditandai blok merah. Produk tersembunyi tidak muncul di katalog, pencarian, maupun tautan Bagikan, tapi tetap bisa dipakai admin saat mengedit pesanan.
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

## Alur pesanan (Baru → Diproses → Selesai)

1. **Pesanan Baru** (order dari katalog tidak mengubah stok): admin bisa **Edit pesanan** (jumlah, harga, tambah/hapus barang, data pelanggan), **Atur pembayaran** (Cash/Tempo), mencetak **Nota Order (A4)**, lalu menekan **Proses Pesanan**.
2. **Proses Pesanan = mulai mengisi/mengatur stok.** Bila stok cukup, stok langsung dipotong. Bila kurang, pesanan pindah ke menu **Nunggu Stok**; isi stok lalu klik **Cek & potong stok**. Stok tidak pernah minus.
3. **Diproses** punya 3 langkah: ① stok, ② harga (**Ubah harga** atau **Harga sudah benar**), ③ pembayaran. **Jumlah pesanan sudah terkunci** (hanya harga yang bisa diubah).
4. Setelah ketiganya beres, tombol **Buat Nota & Selesaikan** aktif; nota untuk pelanggan dibuat dan pesanan menjadi **Selesai**.
5. **Selesai** hanya bisa: **Cetak nota**, **Ulangi order** (membuat pesanan Baru dari barang yang sama), **Retur barang** (menghasilkan **Nota Retur** bernomor INV-xxxx-R1, dst., bisa dibuka lagi dari kartu pesanan) dan **Hapus**.
6. **Laporan keuangan hanya mencatat pesanan Selesai** (tanggal saat dinyatakan selesai).

## Nota order, nota selesai, nota retur

- **Nota order**: lembar persiapan, **selalu A4** (untuk dicetak sendiri), berlabel "NOTA ORDER". Tersedia di Katalog (setelah pelanggan memesan) dan di admin pada pesanan Baru/Diproses.
- **Nota** (pesanan Selesai): ukuran mengikuti Pengaturan Toko, dengan tulisan **LUNAS** (**TEMPO** bila Tempo) di latar dan **stempel logo toko** berbingkai biru yang menimpa area TOTAL. Tidak ada tulisan "nota resmi".
- **Nota retur**: berlabel "NOTA RETUR", memuat barang, jumlah, harga, total retur, apakah kembali ke stok dan alasan.

## Stok tidak boleh minus

- **Order dari katalog tidak pernah mengubah stok.** Stok berubah saat pesanan mulai diproses.
- Stok kurang → pesanan menunggu di **Nunggu Stok** sampai stok diisi (menu Stok Produk / Import Stok) dan "Cek & potong stok" diklik.
- **Stok manual dan import** juga tidak boleh minus. Pesanan lama yang punya centang "Siap"/hutang barang tetap didukung.

## Menu Pembelian (isi stok)

- Menu **Pembelian** di admin: pilih tanggal, supplier (opsional, ada saran dari riwayat), lalu tambah barang (produk, varian, satuan beli: satuan/pak/dus, jumlah, harga beli). **Biaya tambahan** (parkir, bensin, ongkir, dll.) opsional dan dihitung ke total pembelian.
- **Simpan pembelian** menambah stok otomatis (pak/dus dikonversi ke satuan terkecil). Centang opsional **Perbarui harga modal** mengubah modal produk menjadi harga beli ÷ isi.
- **Riwayat pembelian** (BLI-0001, dst.) bisa dicari berdasarkan nama produk, supplier, nomor, catatan, atau keterangan biaya. **Batalkan pembelian** mengurangi lagi stok yang ditambahkan (ditolak bila stok sudah terpakai sehingga akan minus); harga modal tidak dikembalikan.
- Data disimpan di dokumen `toko/pembelian_<id>` dan **hanya dimuat setelah admin login**. Sebaiknya aturan Firestore membatasi baca/tulis dokumen `pembelian_*` hanya untuk admin.
- Biaya tambahan belum dibagi ke harga modal per barang dan belum masuk Laporan Keuangan (hanya tercatat di riwayat).

## Menu History

Menu **History** punya tiga sub-menu (semua bisa difilter rentang tanggal dan dicari):
- **Riwayat Pesanan**: dikelompokkan **per pelanggan** atau **per tanggal order**, dengan jumlah pesanan dan total per kelompok; bisa disaring menurut status.
- **History Nota Selesai**: daftar pesanan Selesai (terbaru di atas) dengan tanggal order, tanggal selesai, pembayaran dan total setelah retur. Tombol **Cetak nota** mencetak ulang nota, dan **Retur R1…** membuka nota retur.
- **History Pembelian**: dikelompokkan **per tanggal** atau **per supplier**, dengan total per kelompok.

Nota pelanggan kini menampilkan **Tanggal order** dan **Tanggal nota** (saat pesanan diselesaikan); nota order menampilkan tanggal order dan status; nota retur mencantumkan tanggal order asalnya.

## Nota: tanpa label, nama berkas PDF otomatis

- Nota pelanggan (pesanan Selesai) tidak lagi memakai tulisan/kotak "NOTA". Nota order dan nota retur tetap berlabel agar tidak tertukar.
- Saat **Cetak → Simpan sebagai PDF**, nama berkas otomatis **`<nama pelanggan> <tanggal>`**, mis. `Edi sumarsono 2026-12-15` (tanggal = saat pesanan selesai). Nota order diberi awalan `Order`, nota retur `Retur`. Ini memakai judul halaman yang diambil browser sebagai nama berkas; sebagian browser/ponsel bisa mengabaikannya.

## Pembelian: isi per warna sekaligus, modal otomatis, peringatan harga

- Satuan terkecil produk **boleh "dus" atau "pak"** (barang yang dibeli dan dijual per dus).
- Di menu Pembelian, setelah memilih produk dan satuan beli, semua **warna/ukuran** tampil sebagai daftar isian jumlah seperti di katalog (mis. biru 10, merah 3). Yang dikosongkan atau 0 **tidak mengubah stok**. Harga beli per satuan beli berlaku untuk semua varian produk itu.
- **Modal baru** per satuan terkecil = (harga barang + bagian biaya tambahan) ÷ jumlah satuan terkecil. Biaya tambahan dibagi ke tiap produk menurut nilai belanjanya (untuk pembelian satu produk sama dengan total ÷ jumlah). Perkiraannya tampil sebelum disimpan dan modal produk diperbarui bila kotak centang aktif.
- Bila modal baru **naik lebih dari 5%** dibanding modal sebelumnya, muncul peringatan (di form, saat simpan, dan di riwayat) berisi saran harga jual minimal dengan margin tetap. Harga jual tidak diubah otomatis.

## Satuan produk (didaftarkan seperti kategori)

- Menu **Satuan Produk** berisi daftar satuan (bawaan: pcs, lembar, pak, dus, set, roll, meter, kg). Bisa **tambah**, **ganti nama** (produk yang memakainya ikut diganti) dan **hapus** (ditolak bila masih dipakai produk).
- Di form produk, **Satuan terkecil** berupa pilihan dari daftar ini, tidak lagi diketik bebas. **Huruf besar/kecil tidak dibedakan** ("LEMBAR" dan "lembar" dianggap sama; satuan ganda ditolak).
- Satuan yang sudah dipakai produk lama otomatis masuk daftar. Import Excel/CSV mencocokkan satuan ke daftar (tanpa beda huruf), dan satuan baru dari file otomatis didaftarkan, seperti kategori.

## Stempel hanya untuk PDF

Di jendela nota ada dua tombol: **Cetak ke printer** (tanpa stempel logo; tulisan LUNAS tetap) dan **Simpan PDF (dengan stempel)**. Browser tidak bisa mengetahui tujuan cetak, jadi pilihan ini dibuat lewat tombol.

## Stok sebagian (ready kurang dari pesanan)

- **Proses Pesanan** memotong stok **sebanyak yang ada** per barang. Contoh: pesan 5 slop, stok 4 → 4 slop ditandai **Siap** dan terpotong, 1 slop menunggu. Tidak ada lagi pesanan yang macet utuh karena satu barang kurang.
- Kolom **Siap** (centang dan jumlah) di kartu pesanan bisa diubah. Menaikkan jumlah siap memotong stok saat itu juga (ditolak bila stok kurang). **Cek & potong stok** mengambil sebanyak mungkin setelah stok diisi.
- Langkah ① Stok dianggap beres bila ada minimal satu barang siap dan semua yang siap sudah terpotong. Barang yang belum ready otomatis menjadi **nota selanjutnya** (pesanan lanjutan, status Diproses, tampil di Nunggu Stok) saat pesanan diselesaikan, atau bisa dipisah lebih awal dengan tombol "Pisahkan sisa". Batas hutang barang tetap 7 hari.
- Pesanan lanjutan perlu langkah ② harga ("Harga sudah benar") dan ③ pembayaran sendiri sebelum dibuatkan nota.

## Logo struk dan rekening di nota order

- Pada struk 58/80 mm, **Cetak ke printer** memakai logo hitam-putih (cocok untuk thermal), sedangkan **Simpan PDF** memakai **logo berwarna asli**. Nota A4/A5 sudah memakai logo berwarna.
- **Nota order** tidak memuat nomor rekening (hanya cara pembayaran). Nota untuk pelanggan tetap memuat rekening.

## Warna tidak wajib

Produk tanpa warna tidak perlu mengisi warna. Penanda internal "Universal" **tidak ditampilkan**: kolom Warna di nota, kartu pesanan, rincian stok, rekap, dan retur dibiarkan kosong, dan teks seperti "Pita (Universal)" menjadi "Pita". Produk dengan ukuran saja tampil sebagai ukuran saja.

## Rekap: kolom ringkas

Tabel Rekap Pesanan (layar, cetak/PDF) hanya menampilkan kolom **Warna** bila ada warnanya dan **Ukuran** bila ada ukurannya (per kelompok produk). Kolom yang tampil: Warna, Ukuran, **Dipesan**, **Stok**, **Status** (mode "isi stok": Dibutuhkan, Stok, Isi stok). Rincian hutang tetap terbaca di kolom Status.

## Katalog: daftar tidak menciut saat data diperbarui

Saat data toko/produk berubah (dari perangkat lain atau sinkron server), katalog digambar ulang. Jumlah kartu yang sudah dibuka lewat "Tampilkan 24 lagi" (di Semua Produk, kategori, hasil pencarian, dan kotak diskon) serta posisi gulir kini dipertahankan.

## Hitung mundur diskon & Pin etalase (maks 4)
- Produk/toko berdiskon yang punya tanggal "Sampai tanggal" menampilkan **⏳ Berakhir dalam N hari HH:MM:SS** (berakhir di akhir hari tanggal tersebut). Tanpa tanggal akhir, tidak ada hitung mundur.
- Etalase depan selalu **maksimal 4 produk**: produk berdiskon diutamakan (yang berakhir paling cepat dulu), sisa slot diisi produk yang di-pin. Jika diskon ≥ 4, pin tersingkir. Tanpa diskon, judul menjadi "⭐ Pilihan Toko".
- Pin lewat centang "📌 Pin ke etalase" di form produk atau tombol "📌 Pin / Lepas pin" di tabel produk.
- Produk berdiskon di luar 4 teratas tetap muncul di kategorinya.

## Label promo (opsional)
- Diskon produk (form produk) dan diskon seluruh toko (Pengaturan) punya kolom **Label promo** (maks. 40 huruf), mis. "Promo 12/12".
- Label tampil sebagai tag merah di kartu produk (di atas hitung mundur) dan di banner diskon toko. Dikosongkan = tidak ada tag.

## Hitung mundur di judul etalase
- Di etalase "Sedang Diskon", hitung mundur tampil satu kali di samping judul dan memakai **sisa waktu paling lama** dari produk berdiskon yang tampil. Kartu di etalase tidak lagi menampilkan hitung mundur sendiri (kartu di kategori tetap).

## Produk baru di etalase
- Produk yang ditambahkan dalam **7 hari terakhir** dianggap baru: kartunya diberi lencana hijau "Baru" dan ikut masuk etalase depan.
- Prioritas etalase (maks. 4): **1) diskon, 2) produk baru (terbaru dulu), 3) produk di-pin.** Judul: "Sedang Diskon" bila ada diskon, "✨ Produk Baru & Pilihan" bila tanpa diskon tapi ada produk baru, selain itu "⭐ Pilihan Toko".
- Waktu produk dibaca dari id produk, jadi produk lama (sebelum fitur ini) yang dibuat lewat aplikasi ini juga terdeteksi.

## Label di kartu katalog: Baru & Best Seller
- **Baru** (hijau): produk yang diunggah dalam 7 hari terakhir.
- **🔥 Best Seller** (oranye): 3 produk dengan penjualan terbanyak **bulan lalu** (nota Selesai, satuan terkecil, dikurangi retur). Daftar diperbarui **sebulan sekali**: pada pertama kali admin membuka aplikasi di bulan baru. Jika bulan lalu belum ada penjualan, dipakai penjualan semua waktu.
- Daftar disimpan di pengaturan toko (`terlaris`, `terlarisBulan`) sehingga katalog pelanggan tidak perlu membaca data pesanan.
