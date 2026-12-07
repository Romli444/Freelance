// Ambil data dari localStorage
function getPesanan() {
  return JSON.parse(localStorage.getItem('pesanan')) || [];
}

// Format tanggal untuk tampilan (contoh: 05 Des 2026, 14:30)
function formatTanggal(isoString) {
  const d = new Date(isoString);
  return d.toLocaleString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

// ==========================================
// 1. TAMPILKAN DAFTAR PESANAN
// ==========================================
function renderDaftarPesanan() {
  const semuaPesanan = getPesanan();
  const wadah = document.getElementById('daftarPesanan');
  wadah.innerHTML = '';

  if (semuaPesanan.length === 0) {
    wadah.innerHTML = '<p>Belum ada pesanan masuk.</p>';
    return;
  }

  // Urutkan dari yang terbaru
  semuaPesanan.sort((a, b) => b.id - a.id);

  semuaPesanan.forEach(pesanan => {
    let htmlItems = pesanan.items.map(item => {
      let infoIsi = item.tipe !== 'Satuan' ? ` (Total: ${item.isi * item.jumlahPesan} pcs)` : '';
      return `<li>${item.nama} - ${item.warna} : <b>${item.jumlahPesan} ${item.tipe}</b>${infoIsi}</li>`;
    }).join('');

    const kartu = document.createElement('div');
    kartu.style = "border: 1px solid #ccc; padding: 15px; border-radius: 8px; background: white;";
    kartu.innerHTML = `
      <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
        <strong>${pesanan.namaPelanggan}</strong>
        <span style="color: #666; font-size: 12px;">${formatTanggal(pesanan.tanggal)}</span>
      </div>
      <ul style="margin: 0 0 15px 0; padding-left: 20px; font-size: 14px;">${htmlItems}</ul>
      
      <div style="display: flex; gap: 10px;">
        <button onclick="ubahStatus(${pesanan.id})" style="background: #f59e0b; color: white; border: none; padding: 5px 10px; border-radius: 4px; cursor: pointer;">
          Ubah Status: <b>${pesanan.status}</b>
        </button>
        <button onclick="cetakStruk(${pesanan.id})" style="background: #1e3a8a; color: white; border: none; padding: 5px 10px; border-radius: 4px; cursor: pointer;">
          Cetak Nota
        </button>
      </div>
    `;
    wadah.appendChild(kartu);
  });
}

// ==========================================
// 2. FUNGSI UBAH STATUS (Baru -> Diproses -> Selesai)
// ==========================================
function ubahStatus(idPesanan) {
  let semuaPesanan = getPesanan();
  let pesanan = semuaPesanan.find(p => p.id === idPesanan);
  
  if (pesanan.status === "Baru") pesanan.status = "Diproses";
  else if (pesanan.status === "Diproses") pesanan.status = "Selesai";
  else pesanan.status = "Baru"; // Kembali ke awal jika diklik lagi

  localStorage.setItem('pesanan', JSON.stringify(semuaPesanan));
  renderDaftarPesanan(); // Refresh tampilan
}

// ==========================================
// 3. FUNGSI REKAP PRODUKSI (Berdasarkan Tanggal)
// ==========================================
function tampilkanRekap() {
  const mulai = document.getElementById('tglMulai').value;
  const akhir = document.getElementById('tglAkhir').value;
  
  if (!mulai || !akhir) {
    alert("Pilih tanggal mulai dan tanggal akhir terlebih dahulu!");
    return;
  }

  const semuaPesanan = getPesanan();
  const rekap = {}; // Format: { "Kaos Polos-Hitam": 50, ... }

  // Filter pesanan berdasarkan tanggal (awal hari sampai akhir hari)
  const tglMulaiMs = new Date(mulai).setHours(0,0,0,0);
  const tglAkhirMs = new Date(akhir).setHours(23,59,59,999);

  semuaPesanan.forEach(pesanan => {
    const tglPesananMs = new Date(pesanan.tanggal).getTime();
    if (tglPesananMs >= tglMulaiMs && tglPesananMs <= tglAkhirMs) {
      
      // Jumlahkan semua item
      pesanan.items.forEach(item => {
        const kunci = `${item.nama}||${item.warna}`; // Kunci unik: "Nama||Warna"
        const totalFisik = item.isi * item.jumlahPesan; // Konversi Pak/Dos ke Pcs

        if (rekap[kunci]) {
          rekap[kunci] += totalFisik;
        } else {
          rekap[kunci] = totalFisik;
        }
      });
    }
  });

  // Tampilkan ke tabel HTML
  const tbody = document.getElementById('tabelRekap');
  tbody.innerHTML = '';

  const keys = Object.keys(rekap);
  if (keys.length === 0) {
    tbody.innerHTML = '<tr><td colspan="3" style="text-align: center;">Tidak ada pesanan di tanggal tersebut.</td></tr>';
    return;
  }

  keys.forEach(kunci => {
    const [nama, warna] = kunci.split('||');
    const total = rekap[kunci];
    
    tbody.innerHTML += `
      <tr>
        <td>${nama}</td>
        <td>${warna}</td>
        <td><b>${total} pcs</b></td>
      </tr>
    `;
  });
}

// Jalankan saat halaman dimuat
document.addEventListener('DOMContentLoaded', renderDaftarPesanan);