# Smart Distribution Platform — Retail Analytics & FMCG DMS

> **AI-powered bill digitization, inventory, sales, retailer and distribution management system for FMCG distributors.**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![Technology: Vanilla JS](https://img.shields.io/badge/Frontend-HTML5%20%7C%20CSS3%20%7C%20JS-orange)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![Backend: FastAPI Ready](https://img.shields.io/badge/Backend-FastAPI%20%7C%20PostgreSQL-green)](backend/README.md)
[![AI: Document OCR](https://img.shields.io/badge/AI-Document%20OCR%20v2.4-purple)](#10-ai-bill-scanner-architecture)

---

## 1. Project Overview

The **Smart Distribution Platform** is a modern, production-grade business management system built specifically for **FMCG (Fast-Moving Consumer Goods) distributors and super-stockists**. 

Distributors purchase bulk consignments from food & beverage manufacturers (e.g. *Badshah Foods, Bakery Mills, Confectionery Works*) and distribute them across hundreds of neighborhood retail stores, general merchants, and kirana shops in their designated territory (e.g., *Orai, Jalaun, Jhansi, Konch, Rath, Kalpi*).

The crown jewel of the system is the **AI Purchase Bill Scanner**:
> **A distributor snaps a photo of an incoming factory invoice → The system runs OCR & Document AI extraction → Extracts line items, quantities, rates, and taxes → Prompts a structured review screen with product catalog matching and duplicate detection → Upon confirmation, inventory, purchase registers, supplier payables, and financial analytics automatically update in real-time.**

---

## 2. Problem Statement

FMCG distributors face three crippling bottlenecks daily:
1. **Manual Bill Ingestion Delay:** Incoming supplier invoices contain 20 to 50 line items with variable tax rates (CGST/SGST 5%, 12%, 18%). Manual data entry takes 30–45 minutes per invoice, resulting in high typographical error rates and delayed godown stock availability.
2. **Untracked Market Credit Risk:** In FMCG distribution, over 60% of retail sales occur on short-term credit. Without a real-time passbook ledger and credit limit enforcement, distributors bleed working capital from overdue accounts.
3. **Inaccurate Profit Accounting:** Many distribution systems incorrectly calculate profit as `Sales Revenue - Purchases`, ignoring closing stock valuation, trade discounts, damaged goods in transit, and operating overheads (warehouse rent, delivery van fuel, loading wages).

---

## 3. The Solution

The **Smart Distribution Platform** eliminates manual bottlenecks through an integrated digital workflow:
- **Zero-Friction Inbound Digitization:** Built-in AI OCR extracts supplier metadata, HSN codes, and item quantities in under 3 seconds.
- **Human-in-the-Loop Review Screen:** Strict safety rule — AI extractions are never saved blindly; every field is editable, accompanied by duplicate detection warnings and fuzzy catalog reconciliation.
- **Accrual Accounting & True P&L:** Automatically calculates `Gross Profit = Sales - Cost of Goods Sold (COGS)` and `Net Profit = Gross Profit - Operating Expenses`.
- **VyaparAI Real-Time Assistant:** Natural language querying connected directly to live distributor data ("Who owes me money?", "Which products are low on stock?").

---

## 4. End-to-End Business Workflow

```text
               MANUFACTURER / FACTORY (e.g. Badshah Foods)
                                  │
                       Dispatches Inbound Consignment
                                  │
                                  ▼
               PURCHASE BILL (Photo / Paper / PDF)
                                  │
                                  ▼
                  AI BILL SCANNER (OCR PIPELINE)
                                  │
                        Layout & Table Parsing
                                  │
                                  ▼
                     STRUCTURED REVIEW SCREEN
                      (Editable Line Items)
                                  │
                 ┌────────────────┴────────────────┐
                 ▼                                 ▼
      [Product Matched ✓]               [Product Not Found ⚠]
                 │                                 │
                 │                        [+ Quick Add to Catalog]
                 │                                 │
                 └────────────────┬────────────────┘
                                  ▼
                       CONFIRM & UPDATE STOCK
                                  │
       ┌──────────────────────────┼──────────────────────────┐
       ▼                          ▼                          ▼
 INVENTORY INTAKE          PURCHASE REGISTER          SUPPLIER PAYABLES
(Godown Stock +)          (Tax Invoice Saved)       (Factory Credit Added)
       │                          │                          │
       └──────────────────────────┼──────────────────────────┘
                                  ▼
                    RETAILER ORDER & DISPATCH
                    (MST Sales Invoice Generated)
                                  │
       ┌──────────────────────────┼──────────────────────────┐
       ▼                          ▼                          ▼
 INVENTORY DEDUCTED        RETAILER LEDGER           FINANCIAL ANALYTICS
 (Godown Stock -)        (Market Credit +)         (P&L & True Profit)
```

---

## 5. Key Modules & Features

| Module | Description | Core Capabilities |
| :--- | :--- | :--- |
| **AI Bill Scanner** | Central digitization engine | Drag-and-drop file upload, simulated OCR pipeline with 5 stages, split-screen document viewer, duplicate invoice warning, live tax calculation, catalog matching. |
| **Executive Dashboard** | High-density overview | 8 KPI cards (Sales, Purchases, Profit, Inventory, Outstanding, Retailers, Low Stock, Today's Sales), 5 Chart.js charts, dynamic rule-based business insights. |
| **Purchases Register** | Inbound tax invoices | Multi-column filterable table, view GST tax invoice modal, print invoice, CSV export, delete with stock rollback. |
| **Sales & Billing** | Outbound billing to retailers | Dynamic invoice builder, available godown stock validation, payment modes (Cash, UPI, Credit), GST Delivery Challan preview. |
| **Product Catalog** | FMCG master SKUs | 35+ pre-seeded items across Toast, Cream Roll, Biscuits, Cookies, Namkeen, Bakery, Beverages. Profit margin calculator per SKU. |
| **Godown Inventory** | Real-time stock tracking | `Current Stock = Opening + Purchases - Sales - Damaged`. Low stock warnings, stock valuation at cost & retail, stock adjustment modal. |
| **Retailer Ledger** | Customer credit management | Shop directory, credit limit enforcement, passbook ledger with running balance, payment receipt recording. |
| **Suppliers** | Manufacturing partners | Factory contact details, purchase bill tracking, supplier disbursement vouchers. |
| **Payments & Expenses** | Cash flow & overheads | Inflow vs Outflow reconciliation, godown operating overheads (fuel, rent, labor wages, power). |
| **Executive Reports** | Formal audit statements | P&L Statement (Sales - COGS - Expenses), GSTR-3B tax reconciliation, sales register, inventory valuation, CSV export. |
| **Advanced Analytics** | Business intelligence | Unit margin ranker, Pareto 80/20 retailer ranking, dead stock / slow moving SKU warnings, overhead breakdown chart. |
| **VyaparAI Assistant** | Real-time conversational AI | Floating chatbot answering live questions against distributor data with zero hallucinations. |
| **Settings & Audit Trail** | Security & tenant config | Dealership configuration, factory demo reset, backup export/import (JSON), security audit log. |

---

## 6. Technology Stack

### Frontend (Production-Grade Vanilla Architecture)
- **HTML5:** Semantic, accessible layout structuring.
- **CSS3:** Custom design system with CSS custom properties (`--primary`, `--success`, `--radius`, etc.), dark sidebar, clean typography, responsive grid, and `@media print` stylesheets.
- **Vanilla JavaScript (ES6+):** Pure DOM manipulation, event delegation, zero external frameworks (No React, Angular, Vue, Bootstrap, Tailwind, or jQuery).
- **Chart.js v4.4:** Interactive charts (Bar, Line, Doughnut, Pie) for executive analytics.
- **LocalStorage Central Data Layer (`dataStore`):** Centralized API-ready data store providing asynchronous CRUD, validation, inventory formulas, audit logging, and seed database generation.

### Backend (Architecture Ready)
- **FastAPI (Python 3.11+):** Asynchronous REST API framework.
- **PostgreSQL 16:** Normalized multi-tenant relational database (see `backend/schema.sql`).
- **Pydantic v2:** Request and response data transfer validation.
- **SQLAlchemy 2.0 (Async):** Relational object-relational mapping.
- **Document AI / OCR:** PyTesseract / PaddleOCR / Google Cloud Document AI integration ready.

---

## 7. File Structure

```text
smart-distribution-platform/
│
├── index.html                  # Root landing & instant dashboard redirect
│
├── pages/                      # Multi-Page Application Views
│   ├── dashboard.html          # Executive distribution dashboard & charts
│   ├── bill-scanner.html       # AI Purchase Bill Scanner & Split Review
│   ├── purchases.html          # Inbound purchase registers & tax invoices
│   ├── sales.html              # Retailer sales billing & delivery challans
│   ├── products.html           # 35+ FMCG SKU master catalog & pricing
│   ├── inventory.html          # Godown stock tracking & adjustment audits
│   ├── retailers.html          # Customer directory & credit passbook ledger
│   ├── suppliers.html          # Manufacturer partners & factory payables
│   ├── payments.html           # Cash/UPI vouchers & operating overheads
│   ├── reports.html            # P&L statement, GST summary & reports
│   ├── analytics.html          # Pareto ranking, margins & dead stock
│   └── settings.html           # Business config, backup JSON & audit logs
│
├── css/                        # Modular Design System
│   ├── style.css               # Base layout, sidebar, header, badges, toasts, AI chat
│   ├── dashboard.css           # KPI cards, charts layout, business insights
│   ├── tables.css              # Data tables, sorting, filters, pagination
│   ├── forms.css               # Input fields, dropzone, review screen, product matching
│   └── responsive.css          # Mobile drawer, breakpoints, print styles
│
├── js/                         # Modular Application Controllers
│   ├── data.js                 # Central DataStore engine, seed data & business logic
│   ├── app.js                  # Shared UI framework, search, toasts, VyaparAI chatbot
│   ├── dashboard.js            # Dashboard KPIs, Chart.js graphs, insights
│   ├── bill-scanner.js         # OCR simulation, line math, purchase ingestion
│   ├── purchases.js            # Inbound invoice table, modal view & CSV export
│   ├── sales.js                # Retailer invoice generator & stock deduction
│   ├── products.js             # SKU catalog CRUD & margin calculations
│   ├── inventory.js            # Stock formula tracking, valuation & adjustments
│   ├── retailers.js            # Customer passbook ledger & credit limit alerts
│   ├── suppliers.js            # Factory partner registers & disbursements
│   ├── payments.js             # Payments reconciliation & operating costs
│   ├── reports.js              # P&L, GST reconciliation & CSV report export
│   └── analytics.js            # Unit profitability, Pareto & dead stock
│
├── backend/                    # Production Backend Specifications
│   ├── schema.sql              # Normalized PostgreSQL multi-tenant database schema
│   └── README.md               # FastAPI endpoints, OCR pipeline & Docker guide
│
└── README.md                   # Complete platform documentation
```

---

## 8. Installation & Running the Project

Because the frontend is built entirely using clean, modern Vanilla Web Standards:

### Option 1 — Direct Browser Launch (Simplest)
1. Navigate into `smart-distribution-platform/`.
2. Double-click `index.html` (or `pages/dashboard.html`) to open directly in any modern browser (Chrome, Edge, Firefox, Safari).

### Option 2 — VS Code Live Server
1. Open the `smart-distribution-platform` folder in VS Code.
2. Right-click `index.html` and click **"Open with Live Server"**.
3. The platform will launch at `http://127.0.0.1:5500/`.

### Option 3 — Python Local Server
```bash
cd smart-distribution-platform
python -m http.server 8080
# Open http://localhost:8080 in your browser
```

---

## 9. AI Bill Scanner Architecture

When testing the AI Bill Scanner, you can use either:
1. **Real Image / PDF Upload:** Click the dropzone or drag & drop any JPG, PNG, or PDF bill file.
2. **Built-in Presets:**
   - **Badshah Foods (Tax Invoice):** High confidence (98.6%) extraction of 4 bakery items.
   - **Kanpur Bakery Hub:** Mixed cream rolls & cookies consignment.
   - **Duplicate Invoice Test:** Ingests invoice `#BF-10245` which already exists in the default seed database to demonstrate the duplicate warning alert.
   - **New Product Detection:** Contains an uncataloged SKU to demonstrate the `[+ Quick Add to Catalog]` human-in-the-loop workflow.

---

## 10. Portfolio Quality Highlights

- **Zero "Fake Buttons":** Every visible button in the platform executes a real action, opens a modal, applies a filter, recalculates figures, updates the data store, or exports real CSV data.
- **True Accrual Accounting:** Profit is calculated with actual Cost of Goods Sold (COGS) and operational overheads.
- **Resilient Local Persistence:** Pre-seeds over 35 realistic FMCG products, 15 retailers, 6 suppliers, purchases, sales, and payments into `localStorage`, with one-click JSON backup export/import and factory reset in Settings.
- **Production Backend Ready:** Direct 1-to-1 mapping between JavaScript models and the included PostgreSQL schema (`backend/schema.sql`).

---

## 11. Author

**Nakul Sharma**  
*Full Stack Software Engineer & Data Analyst*  
*Specialized in FMCG Distribution Management Systems & Applied AI Document Digitization*
