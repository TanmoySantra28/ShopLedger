# ShopLedger

## Stack
- Node.js CommonJS application using Express 4 and body-parser; browser assets are plain HTML, CSS, and JavaScript.
- Persistent application data is stored in `data/db.json` through `lib/store.js`.

## Module map
- `routes/customers.js` — list customer/settlement data and record Khata settlements.
- `routes/orders.js` — list, fetch, place, and cancel orders.
- `routes/products.js` — list/search products and list active coupons.
- `routes/reports.js` — dashboard, GST reconciliation, pricing preview, and admin export endpoints.
- `lib/coupons.js` — normalize, look up, validate, calculate, and list coupons.
- `lib/dates.js` — current date, date-key normalization, and fiscal-year helpers.
- `lib/inventory.js` — find products, check/reserve/release stock, and summarize inventory.
- `lib/invoice.js` — compute invoice figures and render printable invoice HTML.
- `lib/ledger.js` — customer balances, Khata charges/reversals, and settlements.
- `lib/orders.js` — add, retrieve, cancel, and filter orders.
- `lib/pricing.js` — subtotal, discount, and checkout totals calculations.
- `lib/reports.js` — dashboard summary and invoice-versus-order GST reconciliation.
- `lib/store.js` — read/write the JSON store and append bounded audit entries.
- `lib/tax.js` — resolve item GST rates and split tax into CGST/SGST.

## Commands
- Start the app: `npm start` (runs `node server.js`).
- Run tests: `node --test` (Node.js built-in test runner; no test files are currently present).

## Rules
1. Write characterization tests before changing behaviour.
2. Change only the module(s) the ticket is about.
3. Tests never read or write `data/db.json`; use in-memory data.
4. Add no dependencies.
5. Make the smallest fix that works.

## Current ticket
- Invoice total and GST breakdown do not match what the customer was billed.
- Allowed files: `lib/invoice.js` (`lib/tax.js` only if truly needed).
