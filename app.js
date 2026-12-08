/* UMKM Point-of-Sale & FIFO Inventory Valuation Hub */
(function () {
  "use strict";

  const STORAGE_KEY = "umkm_pos_fifo_state_v1";

  const INITIAL_PRODUCTS = [
    {
      sku: "KOP-01",
      name: "Kopi Susu Gula Aren",
      category: "Kopi & Minuman",
      price: 22000,
      batches: [
        { batchId: "B-01", date: "2026-12-01", qty: 18, unitCost: 9500 },
        { batchId: "B-02", date: "2026-12-05", qty: 15, unitCost: 10500 }
      ]
    },
    {
      sku: "KOP-02",
      name: "Americano Arabika",
      category: "Kopi & Minuman",
      price: 18000,
      batches: [
        { batchId: "B-01", date: "2026-12-01", qty: 24, unitCost: 7000 }
      ]
    },
    {
      sku: "MIN-03",
      name: "Matcha Latte Dingin",
      category: "Kopi & Minuman",
      price: 25000,
      batches: [
        { batchId: "B-01", date: "2026-12-02", qty: 12, unitCost: 11500 },
        { batchId: "B-02", date: "2026-12-06", qty: 10, unitCost: 12500 }
      ]
    },
    {
      sku: "MKN-01",
      name: "Rice Bowl Ayam Teriyaki",
      category: "Makanan",
      price: 32000,
      batches: [
        { batchId: "B-01", date: "2026-12-03", qty: 14, unitCost: 17000 }
      ]
    },
    {
      sku: "MKN-02",
      name: "Croissant Butter Panggang",
      category: "Makanan",
      price: 24000,
      batches: [
        { batchId: "B-01", date: "2026-12-04", qty: 16, unitCost: 12000 }
      ]
    },
    {
      sku: "SNK-01",
      name: "Singkong Keju Crispy",
      category: "Snack & Bahan",
      price: 16000,
      batches: [
        { batchId: "B-01", date: "2026-12-02", qty: 20, unitCost: 7500 }
      ]
    },
    {
      sku: "SNK-02",
      name: "Biji Kopi House Blend 250g",
      category: "Snack & Bahan",
      price: 78000,
      batches: [
        { batchId: "B-01", date: "2026-12-01", qty: 8, unitCost: 46000 },
        { batchId: "B-02", date: "2026-12-05", qty: 6, unitCost: 49000 }
      ]
    },
    {
      sku: "MIN-04",
      name: "Lychee Tea Segar",
      category: "Kopi & Minuman",
      price: 20000,
      batches: [
        { batchId: "B-01", date: "2026-12-04", qty: 22, unitCost: 8000 }
      ]
    }
  ];

  const INITIAL_SALES = [
    {
      receiptNo: "POS-20261208-001",
      timestamp: "2026-12-08 09:15",
      method: "QRIS",
      ppnEnabled: true,
      subtotal: 76000,
      ppn: 8360,
      total: 84360,
      cashReceived: 84360,
      change: 0,
      cogs: 36000,
      items: [
        { sku: "KOP-01", name: "Kopi Susu Gula Aren", category: "Kopi & Minuman", qty: 2, price: 22000, cogs: 19000 },
        { sku: "MKN-01", name: "Rice Bowl Ayam Teriyaki", category: "Makanan", qty: 1, price: 32000, cogs: 17000 }
      ]
    },
    {
      receiptNo: "POS-20261208-002",
      timestamp: "2026-12-08 10:42",
      method: "Tunai",
      ppnEnabled: true,
      subtotal: 94000,
      ppn: 10340,
      total: 104340,
      cashReceived: 110000,
      change: 5660,
      cogs: 53500,
      items: [
        { sku: "SNK-02", name: "Biji Kopi House Blend 250g", category: "Snack & Bahan", qty: 1, price: 78000, cogs: 46000 },
        { sku: "SNK-01", name: "Singkong Keju Crispy", category: "Snack & Bahan", qty: 1, price: 16000, cogs: 7500 }
      ]
    }
  ];

  const INITIAL_LEDGER = [
    { time: "2026-12-08 09:15", ref: "POS-001", type: "KELUAR (FIFO)", sku: "KOP-01", name: "Kopi Susu Gula Aren", qty: 2, unitCost: 9500, totalCost: 19000 },
    { time: "2026-12-08 09:15", ref: "POS-001", type: "KELUAR (FIFO)", sku: "MKN-01", name: "Rice Bowl Ayam Teriyaki", qty: 1, unitCost: 17000, totalCost: 17000 },
    { time: "2026-12-08 10:42", ref: "POS-002", type: "KELUAR (FIFO)", sku: "SNK-02", name: "Biji Kopi House Blend 250g", qty: 1, unitCost: 46000, totalCost: 46000 },
    { time: "2026-12-08 10:42", ref: "POS-002", type: "KELUAR (FIFO)", sku: "SNK-01", name: "Singkong Keju Crispy", qty: 1, unitCost: 7500, totalCost: 7500 }
  ];

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.products) && Array.isArray(parsed.sales)) {
          return parsed;
        }
      }
    } catch (_) {
      // ignore parse errors
    }
    return {
      products: deepClone(INITIAL_PRODUCTS),
      sales: deepClone(INITIAL_SALES),
      ledger: deepClone(INITIAL_LEDGER)
    };
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(appData));
    } catch (_) {
      // ignore storage errors
    }
  }

  let appData = loadState();
  let cart = [];
  let activeCategory = "Semua";
  let searchQuery = "";
  let paymentMethod = "Tunai";
  let receiptFormat = "thermal";
  let activeReceipt = null;

  function formatIDR(num) {
    const abs = Math.abs(Math.round(num));
    const s = new Intl.NumberFormat("id-ID").format(abs);
    return num < 0 ? `-Rp ${s}` : `Rp ${s}`;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getProductStock(product) {
    return product.batches.reduce((sum, b) => sum + b.qty, 0);
  }

  function getTotalInventoryValuation() {
    let totalValue = 0;
    let totalUnits = 0;
    for (const p of appData.products) {
      for (const b of p.batches) {
        totalValue += b.qty * b.unitCost;
        totalUnits += b.qty;
      }
    }
    return { totalValue, totalUnits };
  }

  // FIFO deduction helper: consumes oldest batches first and returns exact COGS + breakdown
  function consumeFifoStock(product, qtyNeeded, refCode, timeStr) {
    let remaining = qtyNeeded;
    let totalCogs = 0;
    for (const batch of product.batches) {
      if (remaining <= 0) break;
      if (batch.qty <= 0) continue;
      const take = Math.min(batch.qty, remaining);
      batch.qty -= take;
      remaining -= take;
      const sliceCost = take * batch.unitCost;
      totalCogs += sliceCost;
      appData.ledger.unshift({
        time: timeStr,
        ref: refCode,
        type: "KELUAR (FIFO)",
        sku: product.sku,
        name: product.name,
        qty: take,
        unitCost: batch.unitCost,
        totalCost: sliceCost
      });
    }
    product.batches = product.batches.filter((b) => b.qty > 0);
    return totalCogs;
  }

  const els = {
    kpiRevenue: document.getElementById("kpi-revenue"),
    kpiOrders: document.getElementById("kpi-orders"),
    kpiCogs: document.getElementById("kpi-cogs"),
    kpiProfit: document.getElementById("kpi-profit"),
    kpiMargin: document.getElementById("kpi-margin"),
    kpiInvValue: document.getElementById("kpi-inv-value"),
    kpiInvUnits: document.getElementById("kpi-inv-units"),
    posSearch: document.getElementById("pos-search"),
    catTabs: document.getElementById("category-tabs"),
    productGrid: document.getElementById("product-grid"),
    cartCount: document.getElementById("cart-item-count"),
    cartList: document.getElementById("cart-items-list"),
    togglePpn: document.getElementById("toggle-ppn"),
    cashBox: document.getElementById("cash-calc-box"),
    cashReceived: document.getElementById("cash-received"),
    cashChange: document.getElementById("cash-change"),
    sumSubtotal: document.getElementById("sum-subtotal"),
    sumPpn: document.getElementById("sum-ppn"),
    sumTotal: document.getElementById("sum-total"),
    posErr: document.getElementById("pos-error"),
    btnCheckout: document.getElementById("btn-checkout"),
    restockSku: document.getElementById("restock-sku"),
    restockForm: document.getElementById("restock-form"),
    restockQty: document.getElementById("restock-qty"),
    restockCost: document.getElementById("restock-cost"),
    fifoBatchesTbody: document.getElementById("fifo-batches-tbody"),
    fifoLedgerTbody: document.getElementById("fifo-ledger-tbody"),
    catSalesChart: document.getElementById("category-sales-chart"),
    salesHistoryTbody: document.getElementById("sales-history-tbody"),
    receiptModal: document.getElementById("receipt-modal"),
    receiptSheet: document.getElementById("receipt-sheet"),
    btnReceiptFormat: document.getElementById("btn-receipt-format")
  };

  function getCartSummary() {
    const subtotal = cart.reduce((s, item) => s + item.price * item.qty, 0);
    const ppn = els.togglePpn.checked ? Math.round(subtotal * 0.11) : 0;
    const total = subtotal + ppn;
    return { subtotal, ppn, total };
  }

  function renderKPIs() {
    const totalRev = appData.sales.reduce((s, x) => s + x.subtotal, 0);
    const totalCogs = appData.sales.reduce((s, x) => s + x.cogs, 0);
    const grossProfit = totalRev - totalCogs;
    const margin = totalRev > 0 ? ((grossProfit / totalRev) * 100).toFixed(1) : "0.0";
    const inv = getTotalInventoryValuation();

    els.kpiRevenue.textContent = formatIDR(totalRev);
    els.kpiOrders.textContent = `${appData.sales.length} transaksi selesai`;
    els.kpiCogs.textContent = formatIDR(totalCogs);
    els.kpiProfit.textContent = formatIDR(grossProfit);
    els.kpiMargin.textContent = `Margin kotor ${margin}%`;
    els.kpiInvValue.textContent = formatIDR(inv.totalValue);
    els.kpiInvUnits.textContent = `${inv.totalUnits} unit tersisa`;
  }

  function renderCatalog() {
    const categories = ["Semua", ...new Set(appData.products.map((p) => p.category))];
    els.catTabs.innerHTML = categories
      .map(
        (c) => `<button type="button" class="cat-tab ${activeCategory === c ? "active" : ""}" data-cat="${escapeHtml(c)}">${escapeHtml(c)}</button>`
      )
      .join("");

    els.catTabs.querySelectorAll("[data-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeCategory = btn.getAttribute("data-cat");
        renderCatalog();
      });
    });

    const q = searchQuery.trim().toLowerCase();
    const filtered = appData.products.filter((p) => {
      const catOk = activeCategory === "Semua" || p.category === activeCategory;
      const qOk = !q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q);
      return catOk && qOk;
    });

    els.productGrid.innerHTML = filtered
      .map((p) => {
        const stock = getProductStock(p);
        const badgeCls = stock === 0 ? "empty" : stock <= 5 ? "low" : "";
        return `<div class="product-card">
          <div>
            <span class="product-sku">${escapeHtml(p.sku)} &bull; ${escapeHtml(p.category)}</span>
            <h3 class="product-name">${escapeHtml(p.name)}</h3>
          </div>
          <div>
            <div class="product-meta">
              <span class="product-price">${formatIDR(p.price)}</span>
              <span class="stock-badge ${badgeCls}">Stok: ${stock}</span>
            </div>
            <button type="button" class="btn btn-secondary btn-sm btn-block" data-add-sku="${escapeHtml(p.sku)}" ${stock <= 0 ? "disabled" : ""}>
              ${stock <= 0 ? "Stok Habis" : "+ Tambah ke Keranjang"}
            </button>
          </div>
        </div>`;
      })
      .join("");

    els.productGrid.querySelectorAll("[data-add-sku]").forEach((btn) => {
      btn.addEventListener("click", () => {
        addToCart(btn.getAttribute("data-add-sku"));
      });
    });
  }

  function addToCart(sku) {
    const prod = appData.products.find((p) => p.sku === sku);
    if (!prod) return;
    const stock = getProductStock(prod);
    const existing = cart.find((c) => c.sku === sku);
    const nextQty = (existing ? existing.qty : 0) + 1;
    if (nextQty > stock) {
      els.posErr.textContent = `Stok ${prod.name} hanya tersisa ${stock} unit.`;
      els.posErr.classList.remove("hidden");
      return;
    }
    els.posErr.classList.add("hidden");
    if (existing) {
      existing.qty = nextQty;
    } else {
      cart.push({
        sku: prod.sku,
        name: prod.name,
        category: prod.category,
        price: prod.price,
        qty: 1
      });
    }
    renderCart();
  }

  function updateCartQty(sku, delta) {
    const idx = cart.findIndex((c) => c.sku === sku);
    if (idx === -1) return;
    const prod = appData.products.find((p) => p.sku === sku);
    const stock = prod ? getProductStock(prod) : 0;
    const nextQty = cart[idx].qty + delta;
    if (nextQty <= 0) {
      cart.splice(idx, 1);
    } else if (nextQty <= stock) {
      cart[idx].qty = nextQty;
      els.posErr.classList.add("hidden");
    } else {
      els.posErr.textContent = `Maksimal stok tersedia untuk ${prod.name} adalah ${stock} unit.`;
      els.posErr.classList.remove("hidden");
    }
    renderCart();
  }

  function renderCart() {
    const totalItems = cart.reduce((s, c) => s + c.qty, 0);
    els.cartCount.textContent = `${totalItems} item dipilih`;

    if (cart.length === 0) {
      els.cartList.innerHTML = `<div class="cart-empty">Belum ada item di keranjang. Pilih produk dari katalog di samping.</div>`;
    } else {
      els.cartList.innerHTML = cart
        .map(
          (item) => `<div class="cart-item">
            <div class="cart-item-info">
              <div class="cart-item-title">${escapeHtml(item.name)}</div>
              <div class="cart-item-sub">${formatIDR(item.price)} &times; ${item.qty} = ${formatIDR(item.price * item.qty)}</div>
            </div>
            <div class="qty-controls">
              <button type="button" class="qty-btn" data-qty-dec="${escapeHtml(item.sku)}" aria-label="Kurangi jumlah">-</button>
              <span class="qty-val">${item.qty}</span>
              <button type="button" class="qty-btn" data-qty-inc="${escapeHtml(item.sku)}" aria-label="Tambah jumlah">+</button>
            </div>
          </div>`
        )
        .join("");

      els.cartList.querySelectorAll("[data-qty-dec]").forEach((b) => {
        b.addEventListener("click", () => updateCartQty(b.getAttribute("data-qty-dec"), -1));
      });
      els.cartList.querySelectorAll("[data-qty-inc]").forEach((b) => {
        b.addEventListener("click", () => updateCartQty(b.getAttribute("data-qty-inc"), 1));
      });
    }

    const { subtotal, ppn, total } = getCartSummary();
    els.sumSubtotal.textContent = formatIDR(subtotal);
    els.sumPpn.textContent = formatIDR(ppn);
    els.sumTotal.textContent = formatIDR(total);

    if (paymentMethod === "Tunai") {
      els.cashBox.classList.remove("hidden");
      const received = Number(els.cashReceived.value) || 0;
      const change = received - total;
      els.cashChange.textContent = change >= 0 ? formatIDR(change) : `Kurang ${formatIDR(Math.abs(change))}`;
      els.cashChange.style.color = change >= 0 ? "var(--success)" : "var(--danger)";
    } else {
      els.cashBox.classList.add("hidden");
    }

    els.btnCheckout.disabled = cart.length === 0;
  }

  function completeCheckout() {
    els.posErr.classList.add("hidden");
    if (cart.length === 0) return;
    const { subtotal, ppn, total } = getCartSummary();
    let cashReceived = total;
    let change = 0;

    if (paymentMethod === "Tunai") {
      cashReceived = Number(els.cashReceived.value) || 0;
      if (cashReceived < total) {
        els.posErr.textContent = `Uang tunai kurang dari total tagihan (${formatIDR(total)}).`;
        els.posErr.classList.remove("hidden");
        return;
      }
      change = cashReceived - total;
    }

    const now = new Date();
    const pad2 = (n) => String(n).padStart(2, "0");
    const timeStr = `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())} ${pad2(now.getHours())}:${pad2(now.getMinutes())}`;
    const nextSeq = String(appData.sales.length + 1).padStart(3, "0");
    const receiptNo = `POS-20261208-${nextSeq}`;
    const shortRef = `POS-${nextSeq}`;

    let saleCogs = 0;
    const saleItems = [];
    for (const item of cart) {
      const prod = appData.products.find((p) => p.sku === item.sku);
      if (!prod || getProductStock(prod) < item.qty) {
        els.posErr.textContent = `Stok tidak mencukupi untuk ${item.name}.`;
        els.posErr.classList.remove("hidden");
        return;
      }
      const itemCogs = consumeFifoStock(prod, item.qty, shortRef, timeStr);
      saleCogs += itemCogs;
      saleItems.push({
        sku: item.sku,
        name: item.name,
        category: item.category,
        qty: item.qty,
        price: item.price,
        cogs: itemCogs
      });
    }

    const saleRecord = {
      receiptNo,
      timestamp: timeStr,
      method: paymentMethod,
      ppnEnabled: els.togglePpn.checked,
      subtotal,
      ppn,
      total,
      cashReceived,
      change,
      cogs: saleCogs,
      items: saleItems
    };

    appData.sales.unshift(saleRecord);
    saveState();
    cart = [];
    els.cashReceived.value = "";

    renderAll();
    openReceiptModal(saleRecord);
  }

  function renderFifoViews() {
    els.restockSku.innerHTML = appData.products
      .map((p) => `<option value="${escapeHtml(p.sku)}">${escapeHtml(p.sku)} — ${escapeHtml(p.name)}</option>`)
      .join("");

    const batchRows = [];
    for (const p of appData.products) {
      for (const b of p.batches) {
        batchRows.push(`<tr>
          <td><code>${escapeHtml(p.sku)}</code></td>
          <td>${escapeHtml(p.name)}</td>
          <td>${escapeHtml(b.batchId)} (${escapeHtml(b.date)})</td>
          <td class="text-right mono">${b.qty}</td>
          <td class="text-right mono">${formatIDR(b.unitCost)}</td>
          <td class="text-right mono"><strong>${formatIDR(b.qty * b.unitCost)}</strong></td>
        </tr>`);
      }
    }
    els.fifoBatchesTbody.innerHTML =
      batchRows.join("") || `<tr><td colspan="6" class="muted-text">Tidak ada stok batch tersisa.</td></tr>`;

    els.fifoLedgerTbody.innerHTML = appData.ledger
      .map(
        (ln) => `<tr>
          <td>${escapeHtml(ln.time)}</td>
          <td><code>${escapeHtml(ln.ref)}</code></td>
          <td>${escapeHtml(ln.type)}</td>
          <td><code>${escapeHtml(ln.sku)}</code></td>
          <td>${escapeHtml(ln.name)}</td>
          <td class="text-right mono">${ln.qty}</td>
          <td class="text-right mono">${formatIDR(ln.unitCost)}</td>
          <td class="text-right mono">${formatIDR(ln.totalCost)}</td>
        </tr>`
      )
      .join("");
  }

  function renderAnalytics() {
    // Aggregate revenue by category
    const catTotals = new Map();
    for (const s of appData.sales) {
      for (const it of s.items) {
        catTotals.set(it.category, (catTotals.get(it.category) || 0) + it.price * it.qty);
      }
    }
    const entries = [...catTotals.entries()].sort((a, b) => b[1] - a[1]);
    if (entries.length === 0) {
      els.catSalesChart.innerHTML = `<p class="muted-text">Belum ada transaksi penjualan.</p>`;
    } else {
      const maxVal = Math.max(...entries.map((e) => e[1]), 1);
      const width = 520;
      const padL = 145;
      const padR = 115;
      const barW = width - padL - padR;
      const height = entries.length * 42 + 20;
      const bars = entries
        .map(([cat, val], idx) => {
          const y = 14 + idx * 42;
          const w = Math.max(4, (val / maxVal) * barW);
          return `<g>
            <text x="${padL - 10}" y="${y + 18}" text-anchor="end" font-size="12" fill="#12263A" font-family="Inter, sans-serif">${escapeHtml(cat)}</text>
            <rect x="${padL}" y="${y + 3}" width="${w.toFixed(1)}" height="22" rx="4" fill="#16587B" />
            <text x="${padL + w + 8}" y="${y + 18}" font-size="12" font-weight="700" fill="#12263A" font-family="monospace">${escapeHtml(formatIDR(val))}</text>
          </g>`;
        })
        .join("");
      els.catSalesChart.innerHTML = `<svg viewBox="0 0 ${width} ${height}" width="100%" style="max-width:${width}px;height:auto;" role="img" aria-label="Grafik Penjualan per Kategori">${bars}</svg>`;
    }

    els.salesHistoryTbody.innerHTML = appData.sales
      .map(
        (s) => `<tr>
          <td><code>${escapeHtml(s.receiptNo)}</code></td>
          <td>${escapeHtml(s.timestamp)}</td>
          <td>${escapeHtml(s.method)}</td>
          <td class="text-right mono">${formatIDR(s.total)}</td>
          <td class="text-right mono">${formatIDR(s.cogs)}</td>
          <td class="text-center">
            <button type="button" class="btn btn-secondary btn-xs" data-view-receipt="${escapeHtml(s.receiptNo)}">Struk</button>
          </td>
        </tr>`
      )
      .join("");

    els.salesHistoryTbody.querySelectorAll("[data-view-receipt]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const no = btn.getAttribute("data-view-receipt");
        const found = appData.sales.find((s) => s.receiptNo === no);
        if (found) openReceiptModal(found);
      });
    });
  }

  function openReceiptModal(sale) {
    activeReceipt = sale;
    const itemsHtml = sale.items
      .map(
        (it) => `<div class="receipt-row">
          <span>${escapeHtml(it.name)} x${it.qty}</span>
          <span>${formatIDR(it.price * it.qty)}</span>
        </div>`
      )
      .join("");

    els.receiptSheet.className = `receipt-sheet ${receiptFormat}`;
    els.receiptSheet.innerHTML = `
      <div class="receipt-center">
        <strong>UMKM KOPI &amp; BISTRO NUSANTARA</strong><br />
        <span>Jl. Imam Bonjol No. 207, Semarang</span><br />
        <span>No: ${escapeHtml(sale.receiptNo)}</span><br />
        <span>${escapeHtml(sale.timestamp)}</span>
      </div>
      <div class="receipt-divider"></div>
      ${itemsHtml}
      <div class="receipt-divider"></div>
      <div class="receipt-row"><span>Subtotal</span><span>${formatIDR(sale.subtotal)}</span></div>
      <div class="receipt-row"><span>PPN 11%</span><span>${formatIDR(sale.ppn)}</span></div>
      <div class="receipt-row"><strong>TOTAL</strong><strong>${formatIDR(sale.total)}</strong></div>
      <div class="receipt-divider"></div>
      <div class="receipt-row"><span>Bayar (${escapeHtml(sale.method)})</span><span>${formatIDR(sale.cashReceived)}</span></div>
      <div class="receipt-row"><span>Kembalian</span><span>${formatIDR(sale.change)}</span></div>
      <div class="receipt-divider"></div>
      <div class="receipt-center">Terima kasih telah berbelanja!</div>
    `;
    els.receiptModal.classList.remove("hidden");
  }

  function exportCSV() {
    const header = ["No_Struk", "Waktu", "Metode", "Subtotal_IDR", "PPN_IDR", "Total_IDR", "HPP_FIFO_IDR"];
    const lines = [header.join(",")];
    for (const s of appData.sales) {
      lines.push([s.receiptNo, s.timestamp, s.method, s.subtotal, s.ppn, s.total, s.cogs].join(","));
    }
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "umkm_pos_fifo_sales.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  function renderAll() {
    renderKPIs();
    renderCatalog();
    renderCart();
    renderFifoViews();
    renderAnalytics();
  }

  function init() {
    els.posSearch.addEventListener("input", (e) => {
      searchQuery = e.target.value;
      renderCatalog();
    });

    els.togglePpn.addEventListener("change", renderCart);
    els.cashReceived.addEventListener("input", renderCart);

    document.querySelectorAll(".pay-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        paymentMethod = btn.getAttribute("data-method");
        document.querySelectorAll(".pay-pill").forEach((b) => b.classList.toggle("active", b === btn));
        renderCart();
      });
    });

    document.getElementById("btn-cash-exact").addEventListener("click", () => {
      els.cashReceived.value = String(getCartSummary().total);
      renderCart();
    });

    document.querySelectorAll("[data-add-cash]").forEach((btn) => {
      btn.addEventListener("click", () => {
        els.cashReceived.value = btn.getAttribute("data-add-cash");
        renderCart();
      });
    });

    document.getElementById("btn-clear-cart").addEventListener("click", () => {
      cart = [];
      els.posErr.classList.add("hidden");
      renderCart();
    });

    els.btnCheckout.addEventListener("click", completeCheckout);

    els.restockForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const sku = els.restockSku.value;
      const qty = Math.floor(Number(els.restockQty.value) || 0);
      const unitCost = Math.floor(Number(els.restockCost.value) || 0);
      const prod = appData.products.find((p) => p.sku === sku);
      if (!prod || qty <= 0 || unitCost <= 0) return;

      const batchNum = prod.batches.length + 1;
      const today = "2026-12-08";
      prod.batches.push({
        batchId: `B-0${batchNum}`,
        date: today,
        qty,
        unitCost
      });
      appData.ledger.unshift({
        time: `${today} 12:00`,
        ref: `PO-${String(appData.ledger.length + 1).padStart(3, "0")}`,
        type: "MASUK (BATCH)",
        sku: prod.sku,
        name: prod.name,
        qty,
        unitCost,
        totalCost: qty * unitCost
      });
      saveState();
      els.restockCost.value = "";
      renderAll();
    });

    document.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-tab");
        document.querySelectorAll(".tab-btn").forEach((b) => {
          const match = b === btn;
          b.classList.toggle("active", match);
          b.setAttribute("aria-selected", String(match));
        });
        document.querySelectorAll(".tab-panel").forEach((p) => {
          p.classList.toggle("active", p.id === `panel-${target}`);
        });
      });
    });

    document.getElementById("btn-close-receipt").addEventListener("click", () => {
      els.receiptModal.classList.add("hidden");
    });

    els.btnReceiptFormat.addEventListener("click", () => {
      receiptFormat = receiptFormat === "thermal" ? "a4" : "thermal";
      els.btnReceiptFormat.textContent = receiptFormat === "thermal" ? "Mode: Thermal 80mm" : "Mode: A4 Invoice";
      if (activeReceipt) openReceiptModal(activeReceipt);
    });

    document.getElementById("btn-print-receipt").addEventListener("click", () => window.print());
    document.getElementById("btn-export-csv").addEventListener("click", exportCSV);
    document.getElementById("btn-reset-demo").addEventListener("click", () => {
      appData = {
        products: deepClone(INITIAL_PRODUCTS),
        sales: deepClone(INITIAL_SALES),
        ledger: deepClone(INITIAL_LEDGER)
      };
      cart = [];
      saveState();
      renderAll();
    });

    renderAll();
  }

  init();
})();
