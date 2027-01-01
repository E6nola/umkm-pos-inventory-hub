/* UMKM Point-of-Sale & Perpetual FIFO Inventory Valuation Hub */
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
      discountPct: 0,
      discountAmount: 0,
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
      discountPct: 0,
      discountAmount: 0,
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

  const ICON_PLUS = `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="square" aria-hidden="true"><line x1="8" y1="2.5" x2="8" y2="13.5"/><line x1="2.5" y1="8" x2="13.5" y2="8"/></svg>`;
  const ICON_MINUS = `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="square" aria-hidden="true"><line x1="2.5" y1="8" x2="13.5" y2="8"/></svg>`;
  const ICON_CLOSE = `<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="square" aria-hidden="true"><line x1="3.5" y1="3.5" x2="12.5" y2="12.5"/><line x1="12.5" y1="3.5" x2="3.5" y2="12.5"/></svg>`;
  const ICON_SOLAR_RING = `<svg class="cart-empty-ring" width="44" height="44" viewBox="0 0 44 44" fill="none" aria-hidden="true"><circle cx="22" cy="22" r="15" stroke="#6E6E73" stroke-width="8"/></svg>`;

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.products) && Array.isArray(parsed.sales)) {
          if (!Array.isArray(parsed.ledger)) {
            parsed.ledger = deepClone(INITIAL_LEDGER);
          }
          return parsed;
        }
      }
    } catch (_) {
      // Fallback to default demo state when storage is unavailable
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
      // Ignore storage quota or private-mode errors
    }
  }

  const INITIAL_DEMO_CART = [
    { sku: "KOP-01", name: "Kopi Susu Gula Aren", category: "Kopi & Minuman", price: 22000, qty: 1 },
    { sku: "MKN-02", name: "Croissant Butter Panggang", category: "Makanan", price: 24000, qty: 1 }
  ];

  let appData = loadState();
  let cart = deepClone(INITIAL_DEMO_CART).filter((item) => {
    const prod = appData.products.find((p) => p.sku === item.sku);
    return prod && getProductStock(prod) >= item.qty;
  });
  let activeCategory = "Semua";
  let searchQuery = "";
  let paymentMethod = "Tunai";
  let discountPct = 0;
  let ledgerFilter = "ALL";
  let receiptFormat = "thermal";
  let activeReceipt = null;
  let lastFocusedElement = null;

  function formatIDR(num) {
    const abs = Math.abs(Math.round(num));
    const formatted = new Intl.NumberFormat("id-ID").format(abs);
    return num < 0 ? `-Rp ${formatted}` : `Rp ${formatted}`;
  }

  function formatCompactPrice(num) {
    if (num >= 1000) {
      const k = num / 1000;
      const text = Number.isInteger(k) ? String(k) : k.toFixed(1).replace(".", ",");
      return `Rp ${text}K`;
    }
    return formatIDR(num);
  }

  function formatPercent(val) {
    return `${val.toFixed(1).replace(".", ",")}%`;
  }

  function padIndex(n) {
    return String(n).padStart(2, "0");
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

  // Non-mutating perpetual FIFO preview for live cart COGS & margin display
  function previewItemFifoCogs(sku, qtyNeeded) {
    const product = appData.products.find((p) => p.sku === sku);
    if (!product || qtyNeeded <= 0) return 0;
    let remaining = qtyNeeded;
    let cogs = 0;
    for (const batch of product.batches) {
      if (remaining <= 0) break;
      if (batch.qty <= 0) continue;
      const take = Math.min(batch.qty, remaining);
      cogs += take * batch.unitCost;
      remaining -= take;
    }
    return cogs;
  }

  function previewCartFifoCogs() {
    return cart.reduce((sum, item) => sum + previewItemFifoCogs(item.sku, item.qty), 0);
  }

  // Perpetual FIFO stock consumption: deducts oldest purchase layers first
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
    kpiMarginTag: document.getElementById("kpi-margin-tag"),
    kpiCogs: document.getElementById("kpi-cogs"),
    kpiProfit: document.getElementById("kpi-profit"),
    kpiMargin: document.getElementById("kpi-margin"),
    kpiInvValue: document.getElementById("kpi-inv-value"),
    kpiInvUnits: document.getElementById("kpi-inv-units"),
    posSearch: document.getElementById("pos-search"),
    btnClearSearch: document.getElementById("btn-clear-search"),
    catTabs: document.getElementById("category-tabs"),
    catalogCount: document.getElementById("catalog-count"),
    productGrid: document.getElementById("product-grid"),
    cartCount: document.getElementById("cart-item-count"),
    cartBadgeNum: document.getElementById("cart-badge-num"),
    mobileBagCount: document.getElementById("mobile-bag-count"),
    cartList: document.getElementById("cart-items-list"),
    togglePpn: document.getElementById("toggle-ppn"),
    cashBox: document.getElementById("cash-calc-box"),
    cashReceived: document.getElementById("cash-received"),
    rowCashChange: document.getElementById("row-cash-change"),
    cashChange: document.getElementById("cash-change"),
    sumSubtotal: document.getElementById("sum-subtotal"),
    rowDiscount: document.getElementById("row-discount"),
    sumDiscount: document.getElementById("sum-discount"),
    sumFifoCogs: document.getElementById("sum-fifo-cogs"),
    sumFifoMargin: document.getElementById("sum-fifo-margin"),
    sumPpn: document.getElementById("sum-ppn"),
    sumTotal: document.getElementById("sum-total"),
    posErr: document.getElementById("pos-error"),
    btnCheckout: document.getElementById("btn-checkout"),
    restockSku: document.getElementById("restock-sku"),
    restockForm: document.getElementById("restock-form"),
    restockQty: document.getElementById("restock-qty"),
    restockCost: document.getElementById("restock-cost"),
    restockStatus: document.getElementById("restock-status"),
    fifoBatchesTbody: document.getElementById("fifo-batches-tbody"),
    fifoLedgerTbody: document.getElementById("fifo-ledger-tbody"),
    proportionalBand: document.getElementById("proportional-band"),
    catSalesChart: document.getElementById("category-sales-chart"),
    salesHistoryTbody: document.getElementById("sales-history-tbody"),
    receiptModal: document.getElementById("receipt-modal"),
    receiptSheet: document.getElementById("receipt-sheet"),
    btnReceiptFormat: document.getElementById("btn-receipt-format"),
    btnCloseReceipt: document.getElementById("btn-close-receipt")
  };

  function getCartSummary() {
    const subtotal = cart.reduce((s, item) => s + item.price * item.qty, 0);
    const discountAmount = Math.round(subtotal * (discountPct / 100));
    const netSubtotal = Math.max(0, subtotal - discountAmount);
    const ppn = els.togglePpn.checked ? Math.round(netSubtotal * 0.11) : 0;
    const total = netSubtotal + ppn;
    const estCogs = previewCartFifoCogs();
    const estMargin = netSubtotal - estCogs;
    const estMarginPct = netSubtotal > 0 ? (estMargin / netSubtotal) * 100 : 0;
    return { subtotal, discountAmount, netSubtotal, ppn, total, estCogs, estMargin, estMarginPct };
  }

  function showPosError(msg) {
    els.posErr.textContent = msg;
    els.posErr.classList.remove("hidden");
  }

  function clearPosError() {
    els.posErr.textContent = "";
    els.posErr.classList.add("hidden");
  }

  function renderKPIs() {
    const totalRev = appData.sales.reduce((s, x) => s + Math.max(0, x.subtotal - (x.discountAmount || 0)), 0);
    const totalCogs = appData.sales.reduce((s, x) => s + x.cogs, 0);
    const grossProfit = totalRev - totalCogs;
    const marginVal = totalRev > 0 ? (grossProfit / totalRev) * 100 : 0;
    const inv = getTotalInventoryValuation();

    els.kpiRevenue.textContent = formatIDR(totalRev);
    els.kpiOrders.textContent = `${appData.sales.length} transaksi selesai`;
    els.kpiMarginTag.textContent = `MARGIN ${formatPercent(marginVal)}`;
    els.kpiCogs.textContent = formatIDR(totalCogs);
    els.kpiProfit.textContent = formatIDR(grossProfit);
    els.kpiMargin.textContent = `Margin kotor ${formatPercent(marginVal)}`;
    els.kpiInvValue.textContent = formatIDR(inv.totalValue);
    els.kpiInvUnits.textContent = `${inv.totalUnits} unit tersisa`;
  }

  function renderCatalog() {
    const categories = ["Semua", ...new Set(appData.products.map((p) => p.category))];
    els.catTabs.innerHTML = categories
      .map((c) => {
        const isActive = activeCategory === c;
        return `<button type="button" class="cat-disc ${isActive ? "active" : ""}" data-cat="${escapeHtml(c)}" aria-pressed="${isActive}">${escapeHtml(c)}</button>`;
      })
      .join("");

    els.catTabs.querySelectorAll("[data-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeCategory = btn.getAttribute("data-cat");
        renderCatalog();
      });
    });

    const q = searchQuery.trim().toLowerCase();
    els.btnClearSearch.classList.toggle("hidden", q.length === 0);

    const filtered = appData.products.filter((p) => {
      const catOk = activeCategory === "Semua" || p.category === activeCategory;
      const qOk = !q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q);
      return catOk && qOk;
    });

    els.catalogCount.textContent = `${filtered.length} dari ${appData.products.length} SKU`;

    if (filtered.length === 0) {
      els.productGrid.innerHTML = `<div class="catalog-empty">
        ${ICON_SOLAR_RING}
        <p>Tidak ditemukan SKU yang cocok dengan pencarian "${escapeHtml(searchQuery.trim())}".</p>
        <button type="button" id="btn-reset-filter" class="btn-hairline">Tampilkan Semua SKU</button>
      </div>`;
      const resetBtn = document.getElementById("btn-reset-filter");
      if (resetBtn) {
        resetBtn.addEventListener("click", () => {
          searchQuery = "";
          activeCategory = "Semua";
          els.posSearch.value = "";
          renderCatalog();
        });
      }
      return;
    }

    els.productGrid.innerHTML = filtered
      .map((p) => {
        const stock = getProductStock(p);
        const inCartItem = cart.find((c) => c.sku === p.sku);
        const inCartQty = inCartItem ? inCartItem.qty : 0;
        const oldestBatch = p.batches[0];
        const fifoHint = oldestBatch
          ? `FIFO ${oldestBatch.batchId}: ${formatIDR(oldestBatch.unitCost)}`
          : "Batch persediaan kosong";

        let stockHtml = `<span class="stock-indicator"><span class="status-dot status-dot--nominal" aria-hidden="true"></span>Stok ${stock}</span>`;
        if (stock === 0) {
          stockHtml = `<span class="stock-indicator stock-indicator--empty"><span class="status-dot status-dot--critical" aria-hidden="true"></span>Habis</span>`;
        } else if (stock <= 5) {
          stockHtml = `<span class="stock-indicator stock-indicator--low"><span class="status-dot status-dot--low-on-solar" aria-hidden="true"></span>Menipis ${stock}</span>`;
        }

        const tileClasses = ["sku-tile"];
        if (inCartQty > 0) tileClasses.push("is-in-cart");
        if (stock === 0) tileClasses.push("is-empty");

        return `<article class="${tileClasses.join(" ")}">
          <div class="sku-tile-body">
            <div class="sku-tile-head">
              <h3 class="sku-name">${escapeHtml(p.name)}</h3>
              <div class="sku-meta-line">${escapeHtml(p.sku)} &middot; ${escapeHtml(p.category)}</div>
              <div class="sku-fifo-cost">${escapeHtml(fifoHint)}</div>
            </div>
            <div class="sku-tile-foot">
              ${stockHtml}
              <div class="sku-actions">
                ${inCartQty > 0 ? `<span class="sku-cart-qty" aria-label="${inCartQty} di keranjang">${inCartQty}</span>` : ""}
                <button type="button" class="sku-add-btn" data-add-sku="${escapeHtml(p.sku)}" ${stock <= 0 ? "disabled" : ""} aria-label="${stock <= 0 ? `${escapeHtml(p.name)} stok habis` : `Tambah ${escapeHtml(p.name)} ke keranjang`}">
                  ${ICON_PLUS}
                </button>
              </div>
            </div>
          </div>
          <div class="sku-price-strip" title="${escapeHtml(formatIDR(p.price))}" aria-label="Harga ${escapeHtml(formatIDR(p.price))}">
            <span class="sn-vertical-rl">${escapeHtml(formatCompactPrice(p.price))}</span>
          </div>
        </article>`;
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
      showPosError(`Stok ${prod.name} hanya tersisa ${stock} unit.`);
      return;
    }
    clearPosError();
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
    renderCatalog();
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
      clearPosError();
    } else if (nextQty <= stock) {
      cart[idx].qty = nextQty;
      clearPosError();
    } else {
      showPosError(`Maksimal stok tersedia untuk ${prod.name} adalah ${stock} unit.`);
    }
    renderCatalog();
    renderCart();
  }

  function removeCartItem(sku) {
    const idx = cart.findIndex((c) => c.sku === sku);
    if (idx === -1) return;
    cart.splice(idx, 1);
    clearPosError();
    renderCatalog();
    renderCart();
  }

  function renderCart() {
    const totalItems = cart.reduce((s, c) => s + c.qty, 0);
    els.cartCount.textContent = `${totalItems} item dipilih`;
    els.cartBadgeNum.textContent = String(totalItems);
    els.mobileBagCount.textContent = String(totalItems);

    if (cart.length === 0) {
      els.cartList.innerHTML = `<div class="cart-empty-state">
        ${ICON_SOLAR_RING}
        <p class="cart-empty-copy">Belum ada item di keranjang. Pilih tombol tambah (+) pada katalog SKU untuk memulai pencatatan kasir.</p>
      </div>`;
    } else {
      els.cartList.innerHTML = cart
        .map((item) => {
          const itemFifo = previewItemFifoCogs(item.sku, item.qty);
          return `<div class="cart-row">
            <div class="cart-thumb" aria-hidden="true">
              <span class="cart-thumb-code">${escapeHtml(item.sku)}</span>
              <span class="cart-thumb-price"><span class="sn-vertical-rl">${escapeHtml(formatCompactPrice(item.price))}</span></span>
            </div>
            <div class="cart-row-info">
              <div class="cart-row-name">${escapeHtml(item.name)}</div>
              <div class="cart-row-sub">${formatIDR(item.price)} &times; ${item.qty} = ${formatIDR(item.price * item.qty)}</div>
              <div class="cart-row-sub">Est. FIFO: ${formatIDR(itemFifo)}</div>
            </div>
            <div class="cart-stepper">
              <button type="button" class="stepper-btn" data-qty-dec="${escapeHtml(item.sku)}" aria-label="Kurangi jumlah ${escapeHtml(item.name)}">${ICON_MINUS}</button>
              <span class="stepper-qty">${item.qty}</span>
              <button type="button" class="stepper-btn" data-qty-inc="${escapeHtml(item.sku)}" aria-label="Tambah jumlah ${escapeHtml(item.name)}">${ICON_PLUS}</button>
              <button type="button" class="stepper-btn stepper-btn--remove" data-qty-rem="${escapeHtml(item.sku)}" aria-label="Hapus ${escapeHtml(item.name)} dari keranjang">${ICON_CLOSE}</button>
            </div>
          </div>`;
        })
        .join("");

      els.cartList.querySelectorAll("[data-qty-dec]").forEach((b) => {
        b.addEventListener("click", () => updateCartQty(b.getAttribute("data-qty-dec"), -1));
      });
      els.cartList.querySelectorAll("[data-qty-inc]").forEach((b) => {
        b.addEventListener("click", () => updateCartQty(b.getAttribute("data-qty-inc"), 1));
      });
      els.cartList.querySelectorAll("[data-qty-rem]").forEach((b) => {
        b.addEventListener("click", () => removeCartItem(b.getAttribute("data-qty-rem")));
      });
    }

    const { subtotal, discountAmount, ppn, total, estCogs, estMargin, estMarginPct } = getCartSummary();
    els.sumSubtotal.textContent = formatIDR(subtotal);
    els.rowDiscount.classList.toggle("hidden", discountPct === 0);
    els.sumDiscount.textContent = `-${formatIDR(discountAmount)} (${discountPct}%)`;
    els.sumFifoCogs.textContent = formatIDR(estCogs);
    els.sumFifoMargin.textContent = `${formatIDR(estMargin)} (${formatPercent(estMarginPct)})`;
    els.sumPpn.textContent = formatIDR(ppn);
    els.sumTotal.textContent = formatIDR(total);

    if (paymentMethod === "Tunai") {
      els.cashBox.classList.remove("hidden");
      els.rowCashChange.classList.remove("hidden");
      const received = Number(els.cashReceived.value) || 0;
      const change = received - total;
      els.cashChange.classList.remove("summary-val--short", "summary-val--solar");
      if (total === 0) {
        els.cashChange.textContent = formatIDR(0);
      } else if (change < 0) {
        els.cashChange.textContent = `Kurang ${formatIDR(Math.abs(change))}`;
        els.cashChange.classList.add("summary-val--short");
      } else if (change > 0) {
        els.cashChange.textContent = formatIDR(change);
        els.cashChange.classList.add("summary-val--solar");
      } else {
        els.cashChange.textContent = "Rp 0 (Pas)";
      }
    } else {
      els.cashBox.classList.add("hidden");
      els.rowCashChange.classList.add("hidden");
    }

    els.btnCheckout.disabled = cart.length === 0;
  }

  function completeCheckout() {
    clearPosError();
    if (cart.length === 0) return;

    const { subtotal, discountAmount, ppn, total } = getCartSummary();
    let cashReceived = total;
    let change = 0;

    if (paymentMethod === "Tunai") {
      cashReceived = Number(els.cashReceived.value) || 0;
      if (cashReceived < total) {
        showPosError(`Uang tunai kurang dari total tagihan (${formatIDR(total)}). Gunakan tombol Uang Pas atau masukkan nominal tunai.`);
        els.posErr.focus();
        return;
      }
      change = cashReceived - total;
    }

    const now = new Date();
    const pad2 = (n) => String(n).padStart(2, "0");
    const datePart = `${now.getFullYear()}${pad2(now.getMonth() + 1)}${pad2(now.getDate())}`;
    const timeStr = `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())} ${pad2(now.getHours())}:${pad2(now.getMinutes())}`;
    const nextSeq = String(appData.sales.length + 1).padStart(3, "0");
    const receiptNo = `POS-${datePart}-${nextSeq}`;
    const shortRef = `POS-${nextSeq}`;

    // Verify all items have sufficient stock before mutating FIFO batches
    for (const item of cart) {
      const prod = appData.products.find((p) => p.sku === item.sku);
      if (!prod || getProductStock(prod) < item.qty) {
        showPosError(`Stok tidak mencukupi untuk ${item.name}.`);
        els.posErr.focus();
        return;
      }
    }

    let saleCogs = 0;
    const saleItems = [];
    for (const item of cart) {
      const prod = appData.products.find((p) => p.sku === item.sku);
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
      discountPct,
      discountAmount,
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
    discountPct = 0;
    syncDiscountDiscs();
    els.cashReceived.value = "";

    renderAll();
    openReceiptModal(saleRecord, els.btnCheckout);
  }

  function renderFifoViews() {
    const prevSku = els.restockSku.value;
    els.restockSku.innerHTML = appData.products
      .map((p) => `<option value="${escapeHtml(p.sku)}">${escapeHtml(p.sku)} : ${escapeHtml(p.name)}</option>`)
      .join("");
    if (prevSku && appData.products.some((p) => p.sku === prevSku)) {
      els.restockSku.value = prevSku;
    }

    const batchRows = [];
    let rowNo = 0;
    for (const p of appData.products) {
      p.batches.forEach((b, bIdx) => {
        rowNo += 1;
        const isPriority = bIdx === 0;
        const statusTag = isPriority
          ? `<span class="fifo-tag fifo-tag--solar"><span class="status-dot status-dot--low-on-solar" aria-hidden="true"></span>Prioritas</span>`
          : `<span class="fifo-tag fifo-tag--ink">Antrean #${bIdx + 1}</span>`;
        batchRows.push(`<tr class="${isPriority ? "row-priority" : ""}">
          <td class="row-idx">${padIndex(rowNo)}</td>
          <td class="sku-code-cell">${escapeHtml(p.sku)}</td>
          <td>${escapeHtml(p.name)}</td>
          <td>${escapeHtml(b.batchId)} (${escapeHtml(b.date)})</td>
          <td>${statusTag}</td>
          <td class="text-right tabular">${b.qty}</td>
          <td class="text-right tabular">${formatIDR(b.unitCost)}</td>
          <td class="text-right tabular"><strong>${formatIDR(b.qty * b.unitCost)}</strong></td>
        </tr>`);
      });
    }
    els.fifoBatchesTbody.innerHTML =
      batchRows.join("") || `<tr><td colspan="8" class="metric-sub">Tidak ada lapisan stok aktif tersisa.</td></tr>`;

    const filteredLedger = appData.ledger.filter((ln) => {
      if (ledgerFilter === "ALL") return true;
      return ln.type.toUpperCase().includes(ledgerFilter);
    });

    if (filteredLedger.length === 0) {
      els.fifoLedgerTbody.innerHTML = `<tr><td colspan="9" class="metric-sub">Belum ada mutasi stok untuk filter ini.</td></tr>`;
    } else {
      els.fifoLedgerTbody.innerHTML = filteredLedger
        .map((ln, idx) => {
          const isIncoming = ln.type.toUpperCase().includes("MASUK");
          const typeHtml = isIncoming
            ? `<span class="fifo-tag fifo-tag--solar"><span class="status-dot status-dot--low-on-solar" aria-hidden="true"></span>${escapeHtml(ln.type)}</span>`
            : `<span class="fifo-tag fifo-tag--ink"><span class="status-dot status-dot--nominal" aria-hidden="true"></span>${escapeHtml(ln.type)}</span>`;
          return `<tr>
            <td class="row-idx">${padIndex(idx + 1)}</td>
            <td>${escapeHtml(ln.time)}</td>
            <td class="sku-code-cell">${escapeHtml(ln.ref)}</td>
            <td>${typeHtml}</td>
            <td class="sku-code-cell">${escapeHtml(ln.sku)}</td>
            <td>${escapeHtml(ln.name)}</td>
            <td class="text-right tabular">${ln.qty}</td>
            <td class="text-right tabular">${formatIDR(ln.unitCost)}</td>
            <td class="text-right tabular"><strong>${formatIDR(ln.totalCost)}</strong></td>
          </tr>`;
        })
        .join("");
    }
  }

  function renderAnalytics() {
    const catTotals = new Map();
    for (const s of appData.sales) {
      for (const it of s.items) {
        catTotals.set(it.category, (catTotals.get(it.category) || 0) + it.price * it.qty);
      }
    }
    const entries = [...catTotals.entries()].sort((a, b) => b[1] - a[1]);
    const grandSum = entries.reduce((sum, [, val]) => sum + val, 0);

    if (entries.length === 0 || grandSum <= 0) {
      els.proportionalBand.innerHTML = `<p class="editorial-desc">Belum ada data komposisi penjualan.</p>`;
      els.catSalesChart.innerHTML = `<p class="editorial-desc">Belum ada transaksi penjualan.</p>`;
    } else {
      const segStyles = ["ink", "solar", "stone"];
      const tapeHtml = entries
        .map(([cat, val], idx) => {
          const pct = (val / grandSum) * 100;
          const variant = segStyles[idx % segStyles.length];
          const label = pct >= 18 ? `${Math.round(pct)}%` : "";
          return `<div class="tape-segment tape-segment--${variant}" style="width:${pct.toFixed(2)}%;" title="${escapeHtml(cat)}: ${escapeHtml(formatIDR(val))} (${formatPercent(pct)})">${label}</div>`;
        })
        .join("");

      const legendHtml = entries
        .map(([cat, val], idx) => {
          const pct = (val / grandSum) * 100;
          const variant = segStyles[idx % segStyles.length];
          return `<div class="tape-legend-row">
            <div class="tape-legend-left">
              <span class="legend-swatch legend-swatch--${variant}" aria-hidden="true"></span>
              <span>${escapeHtml(cat)}</span>
            </div>
            <strong>${formatIDR(val)} (${formatPercent(pct)})</strong>
          </div>`;
        })
        .join("");

      els.proportionalBand.innerHTML = `
        <div class="proportional-tape" role="img" aria-label="Pita komposisi proporsional penjualan per kategori">${tapeHtml}</div>
        <div class="tape-legend">${legendHtml}</div>
      `;

      // Daylight SVG horizontal bar comparison (0px sharp bars in PAPER INK triad)
      const maxVal = Math.max(...entries.map((e) => e[1]), 1);
      const width = 460;
      const padL = 132;
      const padR = 104;
      const barW = width - padL - padR;
      const height = entries.length * 46 + 16;
      const barFills = ["#1D1D1F", "#1D1D1F", "#6E6E73"];

      const bars = entries
        .map(([cat, val], idx) => {
          const y = 10 + idx * 46;
          const w = Math.max(6, (val / maxVal) * barW);
          const fill = barFills[idx % barFills.length];
          return `<g>
            <text x="${padL - 12}" y="${y + 20}" text-anchor="end" font-size="12" font-weight="500" fill="#1D1D1F" font-family="Plus Jakarta Sans, sans-serif">${escapeHtml(cat)}</text>
            <rect x="${padL}" y="${y + 4}" width="${w.toFixed(1)}" height="24" fill="${fill}" />
            <text x="${padL + w + 8}" y="${y + 20}" font-size="12" font-weight="600" fill="#1D1D1F" font-family="Plus Jakarta Sans, sans-serif">${escapeHtml(formatIDR(val))}</text>
          </g>`;
        })
        .join("");

      els.catSalesChart.innerHTML = `<svg viewBox="0 0 ${width} ${height}" width="100%" style="max-width:${width}px;height:auto;display:block;" role="img" aria-label="Grafik perbandingan omzet per kategori">${bars}</svg>`;
    }

    if (appData.sales.length === 0) {
      els.salesHistoryTbody.innerHTML = `<tr><td colspan="8" class="metric-sub">Belum ada transaksi selesai.</td></tr>`;
    } else {
      els.salesHistoryTbody.innerHTML = appData.sales
        .map((s, idx) => {
          const netRev = Math.max(0, s.subtotal - (s.discountAmount || 0));
          const marginPct = netRev > 0 ? ((netRev - s.cogs) / netRev) * 100 : 0;
          const methodBadge =
            s.method === "QRIS"
              ? `<span class="fifo-tag fifo-tag--solar">QRIS</span>`
              : `<span class="fifo-tag fifo-tag--ink">Tunai</span>`;
          return `<tr>
            <td class="row-idx">${padIndex(idx + 1)}</td>
            <td class="sku-code-cell">${escapeHtml(s.receiptNo)}</td>
            <td>${escapeHtml(s.timestamp)}</td>
            <td>${methodBadge}</td>
            <td class="text-right tabular"><strong>${formatIDR(s.total)}</strong></td>
            <td class="text-right tabular">${formatIDR(s.cogs)}</td>
            <td class="text-right tabular">${formatPercent(marginPct)}</td>
            <td class="text-center">
              <button type="button" class="btn-table-action" data-view-receipt="${escapeHtml(s.receiptNo)}">Lihat Struk</button>
            </td>
          </tr>`;
        })
        .join("");

      els.salesHistoryTbody.querySelectorAll("[data-view-receipt]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const no = btn.getAttribute("data-view-receipt");
          const found = appData.sales.find((s) => s.receiptNo === no);
          if (found) openReceiptModal(found, btn);
        });
      });
    }
  }

  function openReceiptModal(sale, triggerEl) {
    activeReceipt = sale;
    if (triggerEl) {
      lastFocusedElement = triggerEl;
    }

    const itemsHtml = sale.items
      .map(
        (it) => `<div class="receipt-row">
          <span>${escapeHtml(it.name)} &times;${it.qty}</span>
          <span>${formatIDR(it.price * it.qty)}</span>
        </div>`
      )
      .join("");

    const discountRow =
      sale.discountAmount && sale.discountAmount > 0
        ? `<div class="receipt-row"><span>Diskon (${sale.discountPct || 0}%)</span><span>-${formatIDR(sale.discountAmount)}</span></div>`
        : "";

    els.receiptSheet.className = `receipt-sheet ${receiptFormat}`;
    els.receiptSheet.innerHTML = `
      <div class="receipt-brand">
        <div class="receipt-brand-title">Kopi &amp; Bistro Nusantara</div>
        <div class="receipt-brand-meta">Jl. Imam Bonjol No. 207, Semarang</div>
        <div class="receipt-brand-meta">No: ${escapeHtml(sale.receiptNo)} &middot; ${escapeHtml(sale.timestamp)}</div>
      </div>
      <div class="receipt-items">
        ${itemsHtml}
      </div>
      <div class="receipt-totals">
        <div class="receipt-row"><span>Subtotal</span><span>${formatIDR(sale.subtotal)}</span></div>
        ${discountRow}
        <div class="receipt-row"><span>PPN 11%</span><span>${formatIDR(sale.ppn)}</span></div>
        <div class="receipt-row receipt-row--grand"><span>Total</span><span>${formatIDR(sale.total)}</span></div>
        <div class="receipt-row"><span>Bayar (${escapeHtml(sale.method)})</span><span>${formatIDR(sale.cashReceived)}</span></div>
        <div class="receipt-row"><span>Kembalian</span><span>${formatIDR(sale.change)}</span></div>
        <div class="receipt-row"><span>HPP FIFO Tercatat</span><span>${formatIDR(sale.cogs)}</span></div>
      </div>
      <div class="receipt-footer-note">Terima kasih atas kunjungan Anda</div>
    `;

    els.receiptModal.classList.remove("hidden");
    els.btnCloseReceipt.focus();
  }

  function closeReceiptModal() {
    if (els.receiptModal.classList.contains("hidden")) return;
    els.receiptModal.classList.add("hidden");
    if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
      lastFocusedElement.focus();
    }
  }

  function syncDiscountDiscs() {
    document.querySelectorAll("[data-discount]").forEach((btn) => {
      const val = Number(btn.getAttribute("data-discount"));
      const match = val === discountPct;
      btn.classList.toggle("active", match);
      btn.setAttribute("aria-pressed", String(match));
    });
  }

  function exportCSV() {
    const header = ["No_Struk", "Waktu", "Metode", "Subtotal_IDR", "Diskon_IDR", "PPN_IDR", "Total_IDR", "HPP_FIFO_IDR", "Laba_Kotor_IDR"];
    const lines = [header.join(",")];
    for (const s of appData.sales) {
      const disc = s.discountAmount || 0;
      const grossProfit = Math.max(0, s.subtotal - disc) - s.cogs;
      lines.push([s.receiptNo, s.timestamp, s.method, s.subtotal, disc, s.ppn, s.total, s.cogs, grossProfit].join(","));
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

  function getNextBatchId(product) {
    let maxNum = 0;
    for (const b of product.batches) {
      const m = /B-(\d+)/i.exec(b.batchId);
      if (m) {
        const n = Number(m[1]);
        if (n > maxNum) maxNum = n;
      }
    }
    const next = Math.max(maxNum + 1, product.batches.length + 1);
    return `B-${String(next).padStart(2, "0")}`;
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

    els.btnClearSearch.addEventListener("click", () => {
      searchQuery = "";
      els.posSearch.value = "";
      renderCatalog();
      els.posSearch.focus();
    });

    els.togglePpn.addEventListener("change", renderCart);
    els.cashReceived.addEventListener("input", renderCart);

    document.querySelectorAll(".pay-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        paymentMethod = btn.getAttribute("data-method");
        document.querySelectorAll(".pay-pill").forEach((b) => {
          const match = b === btn;
          b.classList.toggle("active", match);
          b.setAttribute("aria-pressed", String(match));
        });
        clearPosError();
        renderCart();
      });
    });

    document.querySelectorAll("[data-discount]").forEach((btn) => {
      btn.addEventListener("click", () => {
        discountPct = Number(btn.getAttribute("data-discount")) || 0;
        syncDiscountDiscs();
        renderCart();
      });
    });

    document.getElementById("btn-cash-exact").addEventListener("click", () => {
      els.cashReceived.value = String(getCartSummary().total);
      clearPosError();
      renderCart();
    });

    document.querySelectorAll("[data-add-cash]").forEach((btn) => {
      btn.addEventListener("click", () => {
        els.cashReceived.value = btn.getAttribute("data-add-cash");
        clearPosError();
        renderCart();
      });
    });

    document.getElementById("btn-clear-cart").addEventListener("click", () => {
      cart = [];
      discountPct = 0;
      syncDiscountDiscs();
      clearPosError();
      renderCatalog();
      renderCart();
    });

    els.btnCheckout.addEventListener("click", completeCheckout);

    document.getElementById("btn-mobile-bag").addEventListener("click", () => {
      const posTab = document.querySelector('.view-disc[data-tab="pos"]');
      if (posTab && !posTab.classList.contains("active")) {
        posTab.click();
      }
      const aside = document.getElementById("cart-aside");
      if (aside) {
        aside.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });

    els.restockForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const sku = els.restockSku.value;
      const qty = Math.floor(Number(els.restockQty.value) || 0);
      const unitCost = Math.floor(Number(els.restockCost.value) || 0);
      const prod = appData.products.find((p) => p.sku === sku);

      els.restockStatus.classList.remove("hidden", "form-status-msg--error");

      if (!prod || qty <= 0 || unitCost <= 0) {
        els.restockStatus.textContent = "Masukkan jumlah unit (> 0) dan harga beli per unit yang valid sebelum mencatat batch.";
        els.restockStatus.classList.add("form-status-msg--error");
        els.restockStatus.focus();
        return;
      }

      const now = new Date();
      const pad2 = (n) => String(n).padStart(2, "0");
      const today = `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`;
      const timeStr = `${today} ${pad2(now.getHours())}:${pad2(now.getMinutes())}`;
      const batchId = getNextBatchId(prod);

      prod.batches.push({
        batchId,
        date: today,
        qty,
        unitCost
      });
      appData.ledger.unshift({
        time: timeStr,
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
      els.restockStatus.textContent = `Batch ${batchId} (${qty} unit ${prod.name} @ ${formatIDR(unitCost)}) berhasil ditambahkan ke antrean FIFO.`;
      renderAll();
    });

    document.querySelectorAll("[data-ledger-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        ledgerFilter = btn.getAttribute("data-ledger-filter") || "ALL";
        document.querySelectorAll("[data-ledger-filter]").forEach((b) => {
          const match = b === btn;
          b.classList.toggle("active", match);
          b.setAttribute("aria-pressed", String(match));
        });
        renderFifoViews();
      });
    });

    document.querySelectorAll(".view-disc[data-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-tab");
        document.querySelectorAll(".view-disc[data-tab]").forEach((b) => {
          const match = b === btn;
          b.classList.toggle("active", match);
          b.setAttribute("aria-selected", String(match));
        });
        document.querySelectorAll(".tab-panel").forEach((p) => {
          p.classList.toggle("active", p.id === `panel-${target}`);
        });
      });
    });

    els.btnCloseReceipt.addEventListener("click", closeReceiptModal);
    els.receiptModal.addEventListener("click", (e) => {
      if (e.target === els.receiptModal) {
        closeReceiptModal();
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !els.receiptModal.classList.contains("hidden")) {
        closeReceiptModal();
      }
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
      cart = deepClone(INITIAL_DEMO_CART);
      discountPct = 0;
      activeCategory = "Semua";
      searchQuery = "";
      ledgerFilter = "ALL";
      els.posSearch.value = "";
      els.cashReceived.value = "100000";
      els.restockStatus.classList.add("hidden");
      clearPosError();
      syncDiscountDiscs();
      document.querySelectorAll("[data-ledger-filter]").forEach((b) => {
        const isAll = b.getAttribute("data-ledger-filter") === "ALL";
        b.classList.toggle("active", isAll);
        b.setAttribute("aria-pressed", String(isAll));
      });
      saveState();
      renderAll();
    });

    if (cart.length > 0 && !els.cashReceived.value) {
      els.cashReceived.value = "100000";
    }

    renderAll();
  }

  init();
})();
