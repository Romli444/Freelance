// ==========================================
// 1. DATA PRODUK
// ==========================================
// Saya tambahkan hargaPak (isi 12) dan hargaDos (isi 144) sebagai contoh.
// Silakan sesuaikan angkanya dengan harga modal/jual Anda.
const daftarProduk = [
  { 
    id: 1, 
    nama: "Kaos Polos", 
    hargaSatuan: 75000, 
    hargaPak: 800000, isiPak: 12, 
    hargaDos: 9000000, isiDos: 144,
    warna: ["Hitam", "Putih", "Biru"] 
  },
  { 
    id: 2, 
    nama: "Tote Bag", 
    hargaSatuan: 45000, 
    hargaPak: 500000, isiPak: 12, 
    hargaDos: 5500000, isiDos: 144,
    warna: ["Krem", "Hitam"] 
  },
  { 
    id: 3, 
    nama: "Mug Custom", 
    hargaSatuan: 35000, 
    hargaPak: 400000, isiPak: 12, 
    hargaDos: 4500000, isiDos: 144,
    warna: ["Putih", "Biru", "Kuning"] 
  }
];

let keranjang = [];

// ==========================================
// 2. FUNGSI MENAMPILKAN KATALOG
// ==========================================
function renderKatalog() {
  const wadahKatalog = document.getElementById('katalog');
  wadahKatalog.innerHTML = '';

  daftarProduk.forEach(produk => {
    let opsiWarna = produk.warna.map(w => `<option value="${w}">${w}</option>`).join('');

    const kartu = document.createElement('div');
    kartu.className = 'kartu produk';
    kartu.innerHTML = `
      <div style="padding: 15px; border: 1px solid #ddd; border-radius: 8px; background: white;">
        <h3>${produk.nama}</h3>
        
        <!-- Menampilkan Informasi Harga -->
        <div style="font-size: 12px; color: #555; margin-bottom: 10px; line-height: 1.5; background: #f9f9f9; padding: 8px; border-radius: 4px;">
          <div>Satuan: <b>Rp ${produk.hargaSatuan.toLocaleString('id-ID')}</b></div>
          <div>Per Pak (@${produk.isiPak}): <b>Rp ${produk.hargaPak.toLocaleString('id-ID')}</b></div>
          <div>Per Dos (@${produk.isiDos}): <b>Rp ${produk.hargaDos.toLocaleString('id-ID')}</b></div>
        </div>

        <label style="display:block; font-size: 14px;">Warna:</label>
        <select id="warna-${produk.id}" style="width: 100%; padding: 5px; margin-bottom: 10px;">
          ${opsiWarna}
        </select>

        <label style="display:block; font-size: 14px;">Tipe Pembelian:</label>
        <select id="tipe-${produk.id}" style="width: 100%; padding: 5px; margin-bottom: 10px;">
          <option value="Satuan">Satuan (Pcs)</option>
          <option value="Pak">Pak (isi ${produk.isiPak})</option>
          <option value="Dos">Dos (isi ${produk.isiDos})</option>
        </select>

        <label style="display:block; font-size: 14px;">Jumlah (Kali Pesan):</label>
        <div style="display: flex; gap: 5px; margin-top: 5px;">
          <input type="number" id="jumlah-${produk.id}" value="1" min="1" style="width: 60px; padding: 5px;">
          <button type="button" onclick="tambahKeKeranjang(${produk.id})" style="flex: 1; background: #1e3a8a; color: white; border: none; border-radius: 4px; cursor: pointer;">+ Tambah</button>
        </div>
      </div>
    `;
    wadahKatalog.appendChild(kartu);
  });
}

// ==========================================
// 3. FUNGSI TAMBAH KE KERANJANG
// ==========================================
function tambahKeKeranjang(idProduk) {
  const produk = daftarProduk.find(p => p.id === idProduk);
  const warna = document.getElementById(`warna-${idProduk}`).value;
  const tipe = document.getElementById(`tipe-${idProduk}`).value;
  const jumlahPesan = parseInt(document.getElementById(`jumlah-${idProduk}`).value);

  if (jumlahPesan < 1 || isNaN(jumlahPesan)) {
    alert("Jumlah tidak valid!");
    return;
  }

  // Tentukan harga dan total fisik barang berdasarkan tipe
  let hargaPerTipe = produk.hargaSatuan;
  let isiPerTipe = 1;

  if (tipe === 'Pak') {
    hargaPerTipe = produk.hargaPak;
    isiPerTipe = produk.isiPak;
  } else if (tipe === 'Dos') {
    hargaPerTipe = produk.hargaDos;
    isiPerTipe = produk.isiDos;
  }

  // Cek apakah barang dengan warna DAN tipe yang sama sudah ada di keranjang
  const itemSama = keranjang.find(item => item.idProduk === idProduk && item.warna === warna && item.tipe === tipe);

  if (itemSama) {
    itemSama.jumlahPesan += jumlahPesan; // Tambah kuantitas pesanannya
  } else {
    keranjang.push({
      idProduk: produk.id,
      nama: produk.nama,
      warna: warna,
      tipe: tipe,
      harga: hargaPerTipe,
      isi: isiPerTipe,
      jumlahPesan: jumlahPesan
    });
  }

  document.getElementById(`jumlah-${idProduk}`).value = 1;
  renderKeranjang();
}

// ==========================================
// 4. FUNGSI MENAMPILKAN KERANJANG
// ==========================================
function renderKeranjang() {
  const wadahKeranjang = document.getElementById('keranjang');
  wadahKeranjang.innerHTML = '';

  if (keranjang.length === 0) {
    wadahKeranjang.innerHTML = '<p>Keranjang masih kosong.</p>';
    return;
  }

  let totalHarga = 0;
  let htmlKeranjang = '<ul style="list-style: none; padding: 0; font-size: 13px;">';

  keranjang.forEach((item, index) => {
    const subtotal = item.harga * item.jumlahPesan;
    const totalFisik = item.isi * item.jumlahPesan;
    totalHarga += subtotal;
    
    // Label tambahan untuk info isi (misal: "1 Pak = 12 pcs")
    let infoIsi = item.tipe !== 'Satuan' ? ` <span style="color:#e67e22;">(Total: ${totalFisik} pcs)</span>` : '';

    htmlKeranjang += `
      <li style="display: flex; justify-content: space-between; margin-bottom: 8px; border-bottom: 1px solid #eee; padding-bottom: 5px;">
        <span>
          ${item.nama} (${item.warna})<br>
          <b>${item.jumlahPesan} ${item.tipe}</b>${infoIsi}<br>
          @ Rp ${item.harga.toLocaleString('id-ID')}
        </span>
        <div style="text-align: right;">
          <div style="font-weight: bold; margin-bottom: 5px;">Rp ${subtotal.toLocaleString('id-ID')}</div>
          <button type="button" onclick="hapusDariKeranjang(${index})" style="color: red; border: none; background: none; cursor: pointer; font-size: 11px;">Hapus</button>
        </div>
      </li>
    `;
  });

  htmlKeranjang += `</ul><hr><p style="font-weight: bold; font-size: 16px;">Total: Rp ${totalHarga.toLocaleString('id-ID')}</p>`;
  wadahKeranjang.innerHTML = htmlKeranjang;
}

function hapusDariKeranjang(index) {
  keranjang.splice(index, 1);
  renderKeranjang();
}

// ==========================================
// 5. FUNGSI SIMPAN PESANAN
// ==========================================
document.getElementById('formPesanan').addEventListener('submit', function(e) {
  e.preventDefault();

  const nama = this.namaPelanggan.value;
  if (!nama) { alert("Nama pelanggan wajib diisi!"); return; }
  if (keranjang.length === 0) { alert("Keranjang masih kosong!"); return; }

  const pesananBaru = {
    id: Date.now(),
    tanggal: new Date().toISOString(),
    namaPelanggan: nama,
    telepon: this.telepon.value,
    catatan: this.catatan.value,
    items: keranjang,
    status: "Baru"
  };

  let semuaPesanan = JSON.parse(localStorage.getItem('pesanan')) || [];
  semuaPesanan.push(pesananBaru);
  localStorage.setItem('pesanan', JSON.stringify(semuaPesanan));

  document.getElementById('pesan').innerHTML = '<p style="color: green; font-weight: bold; margin-top: 10px;">✅ Pesanan berhasil disimpan!</p>';
  
  this.reset();
  keranjang = [];
  renderKeranjang();
});

document.addEventListener('DOMContentLoaded', () => {
  renderKatalog();
  renderKeranjang();
});