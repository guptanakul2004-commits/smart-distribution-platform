# Smart Distribution Platform — FastAPI Backend Architecture

## Overview
This directory specifies the production **Python FastAPI + PostgreSQL + Document AI/OCR** backend architecture designed to replace the frontend localStorage data layer seamlessly.

```text
┌─────────────────────────────────┐
│     HTML5 / CSS3 / Vanilla JS   │ (Frontend Single-Page / Multi-Page Shell)
└────────────────┬────────────────┘
                 │ REST API (JSON / FormData)
                 ▼
┌─────────────────────────────────┐
│       Python FastAPI App        │ (FastAPI, Pydantic v2, SQLAlchemy 2.0 Async)
└───────┬─────────────────┬───────┘
        │                 │
        ▼                 ▼
┌───────────────┐ ┌──────────────────────┐
│  PostgreSQL   │ │  Document AI / OCR   │ (Tesseract / PaddleOCR / Google DocAI)
│  (Multi-tenant│ │  Pipeline            │
│   Schema)     │ └──────────────────────┘
└───────────────┘
```

---

## 1. Directory Structure

```text
backend/
├── app/
│   ├── api/
│   │   ├── v1/
│   │   │   ├── endpoints/
│   │   │   │   ├── auth.py          # JWT Login, Register, Refresh
│   │   │   │   ├── bills.py         # AI Bill Upload, OCR parse & confirm
│   │   │   │   ├── products.py      # SKU catalog CRUD & margin analysis
│   │   │   │   ├── inventory.py     # Real-time stock & audit adjustments
│   │   │   │   ├── sales.py         # Retailer invoice generation & dispatch
│   │   │   │   ├── purchases.py     # Inbound purchase registers & rollback
│   │   │   │   ├── retailers.py     # Customer directory & credit passbook
│   │   │   │   ├── suppliers.py     # Factory partners & payables
│   │   │   │   ├── payments.py      # Cash/UPI receipts & factory settlements
│   │   │   │   └── reports.py       # P&L, GST reconciliation, territory sales
│   │   │   └── api.py               # Combined API Router
│   │   └── deps.py                  # Database session & tenant auth dependencies
│   ├── core/
│   │   ├── config.py                # Environment variables (Pydantic Settings)
│   │   ├── security.py              # Argon2/BCrypt hashing & JWT bearer token
│   │   └── audit.py                 # Automatic audit trail logger middleware
│   ├── db/
│   │   ├── base.py                  # Declarative Base
│   │   └── session.py               # Async PostgreSQL connection engine
│   ├── models/                      # SQLAlchemy 2.0 Models (maps to schema.sql)
│   ├── schemas/                     # Pydantic Schemas (Request/Response DTOs)
│   └── services/
│       ├── ocr_engine.py            # Optical Character Recognition & Layout Parsing
│       ├── product_matcher.py       # Fuzzy SKU matching (Trigram similarity)
│       └── tax_calculator.py        # CGST/SGST/IGST reconciliation engine
├── alembic/                         # Database Migration Scripts
├── requirements.txt                 # Python dependencies
├── Dockerfile                       # Container definition
├── docker-compose.yml               # FastAPI + PostgreSQL service bundle
└── README.md                        # Backend documentation
```

---

## 2. API Endpoints Specification

### Authentication & Tenant Isolation
- `POST /api/v1/auth/login` — Authenticate distributor user, returns JWT Access & Refresh Tokens.
- `POST /api/v1/auth/refresh` — Refresh expired token.
- `GET /api/v1/auth/me` — Retrieve active profile and distributor hub details.

### AI Bill Scanner & Inbound Processing
- `POST /api/v1/bills/upload` — Upload invoice file (`multipart/form-data`: JPEG/PNG/PDF).
  - Validates MIME type, maximum 15MB file size.
  - Generates secure S3/Local storage URI.
  - Sends to `services/ocr_engine.py`.
- `POST /api/v1/bills/extract` — Extract text bounding boxes, supplier metadata, line items, and taxes.
  - Returns structured JSON with confidence scores per field.
- `POST /api/v1/bills/confirm` — Atomically saves confirmed purchase invoice, updates product stock, appends supplier ledger, and records audit trail.

### FMCG Product Catalog
- `GET /api/v1/products` — Paginated list with category, search, and margin filters.
- `POST /api/v1/products` — Register new product with HSN, MRP, and prices.
- `PUT /api/v1/products/{id}` — Update product pricing or reorder levels.
- `DELETE /api/v1/products/{id}` — Soft delete product SKU.

### Godown Inventory
- `GET /api/v1/inventory` — Real-time stock formula `Opening + Purchases - Sales - Damaged`.
- `POST /api/v1/inventory/adjust` — Record damaged, spoiled, or physical audit adjustments.

### Retailer Sales & Billing
- `GET /api/v1/sales` — List sales invoices with date range and territory filters.
- `POST /api/v1/sales` — Generate GST invoice to retailer, decrement inventory, update ledger.
- `GET /api/v1/sales/{id}/pdf` — Stream generated PDF tax invoice.

### Retailers & Credit Ledger
- `GET /api/v1/retailers` — Customer directory with outstanding balances.
- `GET /api/v1/retailers/{id}/ledger` — Chronological passbook ledger (Debit, Credit, Balance).
- `POST /api/v1/retailers` — Register new retailer shop.

### Suppliers & Factory Invoices
- `GET /api/v1/suppliers` — Manufacturer partners and outstanding payables.
- `POST /api/v1/suppliers` — Add new supplier.

### Payments & Overheads
- `GET /api/v1/payments` — Inbound collections & outbound disbursements.
- `POST /api/v1/payments` — Record payment voucher.
- `GET /api/v1/expenses` — Godown operating expenses.
- `POST /api/v1/expenses` — Record overhead expense (fuel, rent, labor).

### Reports & Analytics
- `GET /api/v1/reports/pnl` — P&L Statement (Sales - COGS = Gross Profit - Expenses = Net Profit).
- `GET /api/v1/reports/gst` — GSTR-3B Input Tax Credit vs Output Tax summary.
- `GET /api/v1/reports/sales` — Territory-wise sales velocity.
- `GET /api/v1/reports/export/{type}` — Stream CSV export file.

---

## 3. AI Bill OCR Extraction Pipeline

```python
# app/services/ocr_engine.py

from PIL import Image
import pytesseract
from typing import Dict, Any

class BillOCREngine:
    async def extract_invoice_data(self, image_path: str) -> Dict[str, Any]:
        """
        1. Preprocess: Grayscale conversion, adaptive binarization, deskewing.
        2. Optical Character Recognition (OCR): PyTesseract or PaddleOCR.
        3. Layout Detection: Extract key-value pairs (Supplier, GSTIN, Invoice #, Date).
        4. Table Extraction: Parse line-items table (Qty, Description, Unit Rate, Total).
        5. Tax Reconciliation: Verify CGST (x%) + SGST (x%) equals grand total.
        6. Product Catalog Match: pg_trgm fuzzy matching against distributor's database.
        """
        # Production OCR Logic with Document AI / LLM Vision Prompting
        pass
```

---

## 4. Multi-Tenant Security & RBAC
- Tenant Isolation: Every SQL query enforces `distributor_id = current_user.distributor_id`.
- Roles: `super_admin`, `distributor_admin`, `manager`, `accountant`, `sales_staff`.
- Password Hashing: Argon2id via `passlib`.
- API Protection: Rate limiting via Redis (`slowapi`), CORS restrictions, CSRF protection.

---

## 5. Running the Backend Locally

```bash
# 1. Setup virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: .\venv\Scripts\activate

# 2. Install dependencies
pip install fastapi uvicorn[standard] sqlalchemy asyncpg pydantic-settings pytesseract

# 3. Setup PostgreSQL
psql -U postgres -d postgres -f backend/schema.sql

# 4. Start Development Server
uvicorn app.main:app --reload --port 8000
```
API Documentation will be available interactively at `http://localhost:8000/docs` (Swagger UI).
