# Smart Distribution Platform — FMCG Retail Analytics Prototype

Browser-based FMCG distribution management prototype with HTML, CSS, JavaScript, Chart.js and LocalStorage. Features include demo supplier invoices, purchase and sales entry, stock calculations, retailer ledger, expenses, analytics, CSV exports and audit-log display.

**Important:** uploaded bill extraction is simulated, not real OCR; financial figures are demonstration estimates, not validated accounting or tax returns. LocalStorage is single-browser persistence, not a shared database. The PostgreSQL schema and FastAPI backend document are architecture specifications only.

Run `python -m http.server 8080` and open http://localhost:8080. [Live demo](https://guptanakul2004-commits.github.io/smart-distribution-platform/).

## Next steps
- Implement authenticated API and real PostgreSQL transactional stock/ledger updates.
- Implement genuine OCR with human review and duplicate prevention.
- Add actual unit-cost history and verified GST calculations; validate invoices with sample fixtures.
- Use synthetic records only and do not enter live business or customer data into this public prototype.

Author: Nakul Gupta.
