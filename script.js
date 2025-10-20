/* script.js
   Web Konter (frontend-only)
   - Produk contoh (pulsa, paket data, token)
   - Keranjang disimpan di localStorage
   - Tombol WhatsApp membuat pesan pra-isian untuk nomor toko (ubah SHOP_WHATSAPP)
*/

(() => {
  // ====== konfigurasi ======
  const SHOP_WHATSAPP = '6281234567890'; // ganti nomor admin (format internasional tanpa +)
  const STORAGE_KEYS = { CART: 'konter_cart_v1' };

  // contoh produk (id unik, kategori, nama, deskripsi, harga dalam IDR)
  const PRODUCTS = [
    { id: 'puls10', category: 'Pulsa', name: 'Pulsa Telkomsel 10.000', desc: 'Pulsa Telkomsel 10k (masa aktif tergantung operator)', price: 10000 },
    { id: 'puls25', category: 'Pulsa', name: 'Pulsa Telkomsel 25.000', desc: 'Pulsa Telkomsel 25k', price: 25000 },
    { id: 'paket1', category: 'Paket Data', name: 'Paket 3GB/7hr', desc: 'Paket data 3GB untuk 7 hari', price: 15000 },
    { id: 'paket2', category: 'Paket Data', name: 'Paket 10GB/30hr', desc: 'Paket data 10GB (30 hari)', price: 45000 },
    { id: 'listrik20', category: 'Token PLN', name: 'Token PLN 20.000', desc: 'Token listrik prabayar 20k', price: 20000 },
    { id: 'listrik50', category: 'Token PLN', name: 'Token PLN 50.000', desc: 'Token listrik prabayar 50k', price: 50000 }
  ];

  // ====== util ======
  const qs = (s) => document.querySelector(s);
  const rupiah = (n) => 'Rp ' + n.toLocaleString('id-ID');

  // ====== state ======
  let cart = JSON.parse(localStorage.getItem(STORAGE_KEYS.CART) || '[]');

  // ====== elemen ======
  const productListEl = qs('#product-list');
  const cartItemsEl = qs('#cart-items');
  const subtotalEl = qs('#subtotal');
  const feeEl = qs('#fee');
  const totalEl = qs('#total');
  const btnClear = qs('#btn-clear');
  const btnWhatsapp = qs('#btn-whatsapp');
  const searchInput = qs('#search');
  const btnClearSearch = qs('#btn-clear-search');
  const msgEl = qs('#message');
  const custNameEl = qs('#cust-name');
  const custPhoneEl = qs('#cust-phone');
  const custNoteEl = qs('#cust-note');

  // ====== render produk ======
  function renderProducts(filter = '') {
    productListEl.innerHTML = '';
    const list = PRODUCTS.filter(p => (filter ? (p.name + ' ' + p.desc + ' ' + p.category).toLowerCase().includes(filter.toLowerCase()) : true));
    if (list.length === 0) {
      productListEl.innerHTML = '<div class="card">Produk tidak ditemukan.</div>';
      return;
    }
    list.forEach(p => {
      const card = document.createElement('article');
      card.className = 'card';
      card.innerHTML = `
        <div class="title">${p.name}</div>
        <div class="meta">${p.category} — <span class="muted">${p.desc}</span></div>
        <div class="price">${rupiah(p.price)}</div>
        <div class="controls">
          <button class="btn-add" data-id="${p.id}">Tambah</button>
          <button class="btn-buy" data-id="${p.id}">Beli</button>
        </div>
      `;
      productListEl.appendChild(card);
    });
  }

  // ====== cart logic ======
  function saveCart() { localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart)); }

  function addToCart(productId, qty = 1) {
    const prod = PRODUCTS.find(p => p.id === productId);
    if (!prod) return;
    const found = cart.find(i => i.id === productId);
    if (found) found.qty += qty;
    else cart.push({ ...prod, qty });
    saveCart();
    renderCart();
    showMessage(`${prod.name} ditambahkan ke keranjang.`);
  }

  function changeQty(id, delta) {
    cart = cart.map(i => i.id === id ? { ...i, qty: Math.max(1, i.qty + delta) } : i);
    saveCart();
    renderCart();
  }

  function removeItem(id) {
    cart = cart.filter(i => i.id !== id);
    saveCart();
    renderCart();
  }

  function clearCart() {
    cart = [];
    saveCart();
    renderCart();
    showMessage('Keranjang dikosongkan.');
  }

  function cartTotals() {
    const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
    // contoh biaya: untuk demo kita pakai biaya admin 0; bisa atur sesuai kebutuhan
    const fee = subtotal > 0 && subtotal < 50000 ? 2000 : 0; // contoh: biaya kecil kalau <50k
    const total = subtotal + fee;
    return { subtotal, fee, total };
  }

  // ====== render cart ======
  function renderCart() {
    if (cart.length === 0) {
      cartItemsEl.innerHTML = 'Keranjang kosong.';
    } else {
      cartItemsEl.innerHTML = '';
      cart.forEach(i => {
        const row = document.createElement('div');
        row.style.display = 'flex';
        row.style.justifyContent = 'space-between';
        row.style.marginBottom = '8px';
        row.innerHTML = `
          <div>
            <div style="font-weight:700">${i.name}</div>
            <div style="font-size:13px;color:#6b7280">${rupiah(i.price)} × ${i.qty}</div>
          </div>
          <div style="display:flex;gap:6px;align-items:center">
            <button class="qty-dec" data-id="${i.id}">-</button>
            <div>${i.qty}</div>
            <button class="qty-inc" data-id="${i.id}">+</button>
            <button class="rm" data-id="${i.id}" title="Hapus">✕</button>
          </div>
        `;
        cartItemsEl.appendChild(row);
      });
    }
    const totals = cartTotals();
    subtotalEl.textContent = rupiah(totals.subtotal);
    feeEl.textContent = rupiah(totals.fee);
    totalEl.textContent = rupiah(totals.total);
  }

  // ====== message helper ======
  function showMessage(text, type = 'info') {
    msgEl.textContent = text;
    msgEl.style.color = type === 'error' ? 'crimson' : type === 'success' ? 'green' : '#374151';
    setTimeout(() => { msgEl.textContent = ''; }, 3000);
  }

  // ====== WhatsApp order builder ======
  function buildWhatsAppMessage() {
    if (cart.length === 0) { showMessage('Keranjang kosong. Tambahkan produk terlebih dahulu.','error'); return null; }

    const totals = cartTotals();
    const name = custNameEl.value.trim() || '-';
    const phone = custPhoneEl.value.trim() || '-';
    const note = custNoteEl.value.trim() || '-';

    const lines = [];
    lines.push('*Pesanan Konter Rara*');
    lines.push('');
    lines.push('*Detail Pembeli*');
    lines.push(`Nama: ${name}`);
    lines.push(`Nomor Tujuan: ${phone}`);
    lines.push(`Catatan: ${note}`);
    lines.push('');
    lines.push('*Item*');
    cart.forEach(i => lines.push(`${i.name} x${i.qty} — ${rupiah(i.price * i.qty)}`));
    lines.push('');
    lines.push(`Subtotal: ${rupiah(totals.subtotal)}`);
    lines.push(`Biaya: ${rupiah(totals.fee)}`);
    lines.push(`*Total: ${rupiah(totals.total)}*`);
    lines.push('');
    lines.push('Mohon konfirmasi dan instruksi pembayaran. Terima kasih.');
    return encodeURIComponent(lines.join('\n'));
  }

  function openWhatsApp() {
    const text = buildWhatsAppMessage();
    if (!text) return;
    const waUrl = `https://wa.me/${SHOP_WHATSAPP}?text=${text}`;
    window.open(waUrl, '_blank');
  }

  // ====== event wiring ======
  productListEl.addEventListener('click', (e) => {
    const id = e.target.dataset.id;
    if (!id) return;
    if (e.target.matches('.btn-add')) addToCart(id, 1);
    if (e.target.matches('.btn-buy')) { addToCart(id, 1); openWhatsApp(); }
  });

  cartItemsEl.addEventListener('click', (e) => {
    const id = e.target.dataset.id;
    if (!id) return;
    if (e.target.matches('.qty-inc')) changeQty(id, +1);
    if (e.target.matches('.qty-dec')) changeQty(id, -1);
    if (e.target.matches('.rm')) removeItem(id);
  });

  btnClear.addEventListener('click', clearCart);
  btnWhatsapp.addEventListener('click', openWhatsApp);

  searchInput.addEventListener('input', (e) => renderProducts(e.target.value));
  btnClearSearch.addEventListener('click', () => { searchInput.value = ''; renderProducts(); });

  // ====== init ======
  renderProducts();
  renderCart();
  qs('#year').textContent = new Date().getFullYear();

  // small UX: keyboard Enter on search focuses product list (optional)
  searchInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') e.preventDefault(); });

})();
