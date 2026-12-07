function cetakStruk(idPesanan) {
  const semuaPesanan = JSON.parse(localStorage.getItem('pesanan')) || [];
  const pesanan = semuaPesanan.find(p => p.id === idPesanan);

  if (!pesanan) {
    alert("Pesanan tidak ditemukan!");
    return;
  }

  let totalHarga = 0;
  let barisBarang = '';

  pesanan.items.forEach(item => {
    const subtotal = item.harga * item.jumlahPesan;
    totalHarga += subtotal;
    
    let infoIsi = item.tipe !== 'Satuan' ? `<br><small>(Total: ${item.isi * item.jumlahPesan} pcs)</small>` : '';

    barisBarang += `
      <tr>
        <td style="padding: 5px 0;">
          ${item.nama} - ${item.warna}<br>
          ${item.jumlahPesan} ${item.tipe} ${infoIsi}<br>
          @ Rp ${item.harga.toLocaleString('id-ID')}
        </td>
        <td style="text-align: right; vertical-align: top; padding: 5px 0;">
          Rp ${subtotal.toLocaleString('id-ID')}
        </td>
      </tr>
    `;
  });

  // Membuat jendela baru untuk mencetak
  const jendelaCetak = window.open('', '_blank');
  jendelaCetak.document.write(`
    <html>
      <head>
        <title>Nota - ${pesanan.namaPelanggan}</title>
        <style>
          body { font-family: monospace, sans-serif; font-size: 12px; width: 300px; margin: 0 auto; padding: 10px; }
          .header { text-align: center; border-bottom: 1px dashed #000; padding-bottom: 10px; margin-bottom: 10px; }
          table { width: 100%; border-collapse: collapse; }
          .footer { border-top: 1px dashed #000; padding-top: 10px; margin-top: 10px; text-align: right; }
        </style>
      </head>
      <body>
        <div class="header">
          <h3 style="margin: 0;">NOTA PESANAN</h3>
          <p style="margin: 5px 0;">Pelanggan: <b>${pesanan.namaPelanggan}</b></p>
          ${pesanan.telepon ? `<p style="margin: 5px 0;">Telp: ${pesanan.telepon}</p>` : ''}
          <p style="margin: 5px 0; font-size: 10px;">Tanggal: ${new Date(pesanan.tanggal).toLocaleString('id-ID')}</p>
        </div>
        
        <table>
          ${barisBarang}
        </table>

        <div class="footer">
          <h4 style="margin: 5px 0;">TOTAL: Rp ${totalHarga.toLocaleString('id-ID')}</h4>
          ${pesanan.catatan ? `<p style="font-size: 10px; text-align: left;">Catatan: ${pesanan.catatan}</p>` : ''}
          <p style="font-size: 10px; text-align: center; margin-top: 15px;">Terima kasih atas pesanan Anda!</p>
        </div>
      </body>
    </html>
  `);
  
  // Memicu print dialog
  jendelaCetak.document.close();
  jendelaCetak.focus();
  setTimeout(() => {
    jendelaCetak.print();
  }, 250);
}