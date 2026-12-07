/* nota.js — halaman nota satu pesanan */
function idDariAlamat() {
  const dariQuery = new URLSearchParams(location.search).get('id');
  if (dariQuery) return dariQuery;
  try {
    if (location.hash.length > 1) return decodeURIComponent(location.hash.slice(1));
    return sessionStorage.getItem(KUNCI_NOTA);
  } catch (err) { return null; }
}

function tampilNota() {
  const id = idDariAlamat();
  const p = cariPesanan(id);
  const el = document.getElementById('nota');
  document.getElementById('btnCetak').disabled = !p;
  if (!p) {
    // Info diagnosis agar penyebabnya terlihat
    el.innerHTML = `<p><strong>Pesanan tidak ditemukan.</strong></p>
      <p>ID yang dicari: ${id ? aman(id) : '(tidak ada ID di alamat)'}<br>
      Jumlah pesanan tersimpan di sini: ${ambilPesanan().length}<br>
      Alamat: ${aman(location.href)}</p>
      <p>Buka halaman <a href="admin.html">Admin</a> lalu klik tombol Nota pada pesanan.</p>`;
    return;
  }
  document.title = `Nota ${p.nomor}`;
  el.innerHTML = htmlNota(p);
}

document.getElementById('btnCetak').addEventListener('click', () => window.print());
window.addEventListener('storage', tampilNota);
window.addEventListener('hashchange', tampilNota);
tampilNota();
