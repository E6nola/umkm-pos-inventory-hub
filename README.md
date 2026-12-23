# UMKM Point-of-Sale & FIFO Inventory Valuation Hub

![umkm-pos-inventory-hub preview](assets/preview.png)


A static retail Point-of-Sale (POS) and perpetual **FIFO (First-In, First-Out)** inventory valuation web application built for small-and-medium enterprises (UMKM) and Information Systems coursework.

**Live Demo:** [https://e6nola.github.io/umkm-pos-inventory-hub/](https://e6nola.github.io/umkm-pos-inventory-hub/)

## Information Systems Domain Context
Retail UMKM businesses require tight coupling between front-office cashier transactions and back-office inventory valuation. Whenever a sale completes, the system deducts stock from the oldest purchase batch (`FIFO`), calculates exact Cost of Goods Sold (`HPP FIFO`) and gross margin in real time, supports optional discount rates and 11% VAT (`PPN 11%`), and maintains an auditable perpetual stock movement ledger.

## Architecture & Key Features
- **Cashier POS & Tri-Band Checkout**: Real-time SKU/name search, circular category filters, live stock-guarded quantity controls, live non-mutating FIFO COGS and margin preview inside the checkout summary, discount selector (`0% / 5% / 10% / 15%`), `PPN 11%` toggle, plus `Tunai` (with quick denominations & change calculation) and `QRIS` payment modes.
- **Perpetual FIFO Valuation Engine**: Multi-batch stock queue per SKU highlighting oldest priority layers, incoming purchase batch intake form with inline validation, filterable FIFO stock movement ledger (`Kartu Persediaan FIFO`), `localStorage` persistence, and **Reset Demo**.
- **Printable Receipt & Sales Analytics**: Keyboard-accessible (`Escape`-closable) printable receipt preview with Thermal 80mm / A4 Invoice toggle (`window.print()`), broadsheet financial summary (Revenue, HPP FIFO, Gross Profit, Ending Inventory Valuation), category composition tape & SVG chart, and CSV export.

## Local Usage
Serve the static files locally via any HTTP server:
```bash
python -m http.server 8080
```
Then open `http://localhost:8080/` in your browser.

## Author
**Muhammad Sultan Hafidz Herawan**  
S1 Sistem Informasi, Fakultas Teknologi Cerdas (FTC), Universitas Dian Nuswantoro (UDINUS)
