/* storage.js — data & logika bisnis, dipakai oleh semua halaman */
const KUNCI = { produk: 'app_produk', keranjang: 'app_keranjang', pesanan: 'app_pesanan' };
const STATUS = ['Baru', 'Diproses', 'Selesai'];

// Gambar contoh (SVG) supaya aplikasi langsung jalan tanpa file gambar
function gambarContoh(teks, warna) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300">
    <rect width="400" height="300" fill="${warna}"/>
    <text x="200" y="162" font-family="sans-serif" font-size="36" fill="#fff" text-anchor="middle">${teks}</text>
  </svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

const PRODUK_AWAL = [
  { id: 'p1', nama: 'Kaos Polos', harga: 75000, gambar: gambarContoh('Kaos Polos', '#3b6ea5'),
    warna: [{ nama: 'Hitam', stok: 20 }, { nama: 'Putih', stok: 15 }, { nama: 'Navy', stok: 10 }] },
  { id: 'p2', nama: 'Tote Bag', harga: 45000, gambar: gambarContoh('Tote Bag', '#8a6d3b'),
    warna: [{ nama: 'Krem', stok: 12 }, { nama: 'Hitam', stok: 8 }] },
  { id: 'p3', nama: 'Mug Custom', harga: 35000, gambar: gambarContoh('Mug Custom', '#4f7d5c'),
    warna: [{ nama: 'Putih', stok: 25 }, { nama: 'Merah', stok: 5 }] }
];

function baca(kunci, bawaan) {
  try {
    const isi = localStorage.getItem(kunci);
    return isi ? JSON.parse(isi) : bawaan;
  } catch (e) {
    console.error('Gagal membaca data', kunci, e);
    return bawaan;
  }
}

function tulis(kunci, nilai) {
  try {
    localStorage.setItem(kunci, JSON.stringify(nilai));
  } catch (e) {
    alert('Gagal menyimpan data. Penyimpanan browser mungkin penuh atau diblokir.');
    throw e;
  }
}

function ambilProduk() {
  let produk = baca(KUNCI.produk, null);
  if (!produk) { produk = JSON.parse(JSON.stringify(PRODUK_AWAL)); tulis(KUNCI.produk, produk); }
  return produk;
}
const simpanProduk = p => tulis(KUNCI.produk, p);
const ambilKeranjang = () => baca(KUNCI.keranjang, []);
const simpanKeranjang = k => tulis(KUNCI.keranjang, k);
const ambilPesanan = () => baca(KUNCI.pesanan, []);
const simpanSemuaPesanan = p => tulis(KUNCI.pesanan, p);
const cariPesanan = id => ambilPesanan().find(p => String(p.id) === String(id));

// Tambah beberapa item sekaligus. Jumlah TIDAK dibatasi stok (terima pesanan dulu).
function tambahKeKeranjang(itemBaru) {
  const produk = ambilProduk();
  const keranjang = ambilKeranjang();
  for (const item of itemBaru) {
    const p = produk.find(x => x.id === item.productId);
    if (!p) throw new Error('Produk tidak ditemukan.');
    if (!Number.isSafeInteger(item.qty) || item.qty < 1) throw new Error(`Jumlah ${p.nama} harus bilangan bulat minimal 1.`);
    const catatan = (item.catatan || '').trim();
    const ada = keranjang.find(k => k.productId === item.productId && k.warna === item.warna && (k.catatan || '') === catatan);
    if (ada) ada.qty += item.qty;
    else keranjang.push({ productId: p.id, warna: item.warna, qty: item.qty, catatan });
  }
  simpanKeranjang(keranjang);
}

// Keranjang digabung dengan data produk terbaru (nama & harga)
function detailKeranjang() {
  const produk = ambilProduk();
  return ambilKeranjang().map(k => {
    const p = produk.find(x => x.id === k.productId);
    return p ? { ...k, nama: p.nama, harga: p.harga } : null;
  }).filter(Boolean);
}

const hitungTotal = items => items.reduce((t, i) => t + i.harga * i.qty, 0);

function buatPesanan({ namaPelanggan, telepon, catatan }) {
  const nama = (namaPelanggan || '').trim();
  if (!nama) throw new Error('Nama pelanggan wajib diisi.');
  const items = detailKeranjang(); // nama & harga disalin, jadi nota lama tidak ikut berubah
  if (!items.length) throw new Error('Keranjang masih kosong.');
  const semua = ambilPesanan();
  const urutan = semua.reduce((m, p) => Math.max(m, p.urutan), 0) + 1;
  const pesanan = {
    id: 'o' + Date.now() + '-' + urutan,
    urutan,
    nomor: 'INV-' + String(urutan).padStart(4, '0'),
    namaPelanggan: nama,
    telepon: (telepon || '').trim(),
    catatan: (catatan || '').trim(),
    items,
    total: hitungTotal(items),
    status: 'Baru',
    dibuat: new Date().toISOString()
  };
  semua.push(pesanan);
  simpanSemuaPesanan(semua);
  // Pastikan benar-benar tersimpan sebelum keranjang dikosongkan
  if (!cariPesanan(pesanan.id)) throw new Error('Pesanan gagal tersimpan. Keranjang tidak dikosongkan.');
  simpanKeranjang([]);
  return pesanan;
}

const cariWarna = (produk, item) => {
  const p = produk.find(x => x.id === item.productId);
  return p ? p.warna.find(x => x.nama === item.warna) : undefined;
};

// Baris dengan produk+warna sama (beda catatan) dijumlahkan
function totalPerVarian(items) {
  const grup = new Map();
  for (const i of items) {
    const kunci = JSON.stringify([i.productId, i.warna]);
    if (!grup.has(kunci)) grup.set(kunci, { ...i, qty: 0 });
    grup.get(kunci).qty += i.qty;
  }
  return [...grup.values()];
}

const perluPotongStok = p => !p.stokDipotong && p.status !== 'Selesai';

// Daftar item yang stoknya tidak cukup (hanya untuk peringatan, tidak memblokir)
function cekKekurangan(pesanan) {
  if (!perluPotongStok(pesanan)) return [];
  const produk = ambilProduk();
  return totalPerVarian(pesanan.items).map(i => {
    const w = cariWarna(produk, i);
    if (!w) return `${i.nama} (${i.warna}): tidak ada di daftar produk, stok tidak dipotong`;
    if (w.stok < i.qty) return `${i.nama} (${i.warna}): pesan ${i.qty}, stok ${w.stok}, kurang ${i.qty - Math.max(w.stok, 0)}`;
    return null;
  }).filter(Boolean);
}

/* Status hanya bergerak maju: Baru -> Diproses -> Selesai.
   Stok dipotong satu kali, saat pertama kali masuk Diproses atau Selesai.
   Stok boleh menjadi minus (barang menyusul dibeli/di-restock). */
function ubahStatus(idPesanan, statusBaru) {
  if (!STATUS.includes(statusBaru)) throw new Error('Status tidak dikenal.');
  const semua = ambilPesanan();
  const pesanan = semua.find(p => p.id === idPesanan);
  if (!pesanan) throw new Error('Pesanan tidak ditemukan.');
  if (STATUS.indexOf(statusBaru) <= STATUS.indexOf(pesanan.status)) throw new Error(`Status pesanan sudah ${pesanan.status}.`);

  if (perluPotongStok(pesanan)) {
    const produk = ambilProduk();
    for (const i of pesanan.items) {
      const w = cariWarna(produk, i);
      if (w) w.stok -= i.qty;
    }
    simpanProduk(produk);
    pesanan.stokDipotong = true;
  }
  if (statusBaru === 'Selesai') pesanan.selesaiPada = new Date().toISOString();
  pesanan.status = statusBaru;
  simpanSemuaPesanan(semua);
}

function hapusPesanan(id) {
  simpanSemuaPesanan(ambilPesanan().filter(p => p.id !== id));
}

/* Rekap produksi */
// Tanggal lokal (YYYY-MM-DD), supaya pesanan dini hari tidak masuk ke hari sebelumnya (UTC)
function tanggalLokal(waktu) {
  const d = new Date(waktu);
  const dua = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${dua(d.getMonth() + 1)}-${dua(d.getDate())}`;
}

// Semua status dihitung. Rentang tanggal termasuk tanggal mulai dan selesai.
function buatRekap(mulai, selesai) {
  const pesanan = ambilPesanan().filter(p => {
    const t = tanggalLokal(p.dibuat);
    return t >= mulai && t <= selesai;
  });
  const grup = new Map();
  for (const p of pesanan) {
    for (const i of p.items) {
      const kunci = JSON.stringify([i.nama, i.warna]);
      if (!grup.has(kunci)) grup.set(kunci, { nama: i.nama, warna: i.warna, qty: 0 });
      grup.get(kunci).qty += i.qty;
    }
  }
  const baris = [...grup.values()].sort((a, b) =>
    a.nama.localeCompare(b.nama, 'id') || a.warna.localeCompare(b.warna, 'id'));
  return { baris, jumlahPesanan: pesanan.length, totalPcs: baris.reduce((t, b) => t + b.qty, 0) };
}

/* Utilitas tampilan */
const rupiah = n => 'Rp ' + Number(n).toLocaleString('id-ID');
const tanggal = iso => new Date(iso).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });
// Wajib dipakai untuk semua teks input sebelum dimasukkan ke HTML
const aman = s => String(s ?? '').replace(/[&<>"']/g, c =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
