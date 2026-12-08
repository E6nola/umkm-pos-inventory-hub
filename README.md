# UMKM Point-of-Sale & FIFO Inventory Valuation Hub

A static retail Point-of-Sale (POS) and perpetual **FIFO (First-In, First-Out)** inventory valuation system built for small-and-medium enterprises (UMKM) and Information Systems coursework.

**Live Demo:** [https://e6nola.github.io/umkm-pos-inventory-hub/](https://e6nola.github.io/umkm-pos-inventory-hub/)

## Information Systems Domain Context
Retail UMKM businesses need tight coupling between front-office cashier transactions and back-office inventory valuation. Whenever a sale occurs, the system automatically deducts stock from the oldest purchase batch (`FIFO`), calculates exact Cost of Goods Sold (`HPP FIFO`), applies optional 11% VAT (`PPN 11%`), and maintains an auditable stock movement ledger.

## Architecture & Key Features
- **Cashier POS Terminal**: Real-time SKU/name search, category tabs, cart quantity controls guarded by live stock availability, `PPN 11%` toggle, `Cash` (with quick denominations & change calculator) and `QRIS` payment modes.
- **FIFO Inventory Valuation Engine**: Multi-batch stock layers per SKU, automatic oldest-batch consumption on checkout, incoming restock batch entry, and full FIFO movement ledger (`Kartu Persediaan FIFO`) persisted in `localStorage` with **Reset Demo**.
- **Printable Receipt & Analytics**: Modal receipt preview with Thermal 80mm / A4 toggle (`window.print()`), daily KPI cards (Revenue, COGS, Gross Profit, Ending Inventory Value), inline SVG category sales chart, and CSV export.

## Local Usage
Open `index.html` via any static HTTP server:
```bash
python -m http.server 8080
```

## Author
**Muhammad Sultan Hafidz Herawan (E6nola)**
