-- ============================================================================
-- Smart Distribution Platform - PostgreSQL Production Database Schema
-- Multi-Tenant FMCG Distribution Management & Retail Analytics Platform
-- ============================================================================

-- Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm"; -- For fuzzy product matching

-- 1. Businesses / FMCG Parent Companies (e.g. Badshah Foods Pvt Ltd)
CREATE TABLE businesses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    brand_name VARCHAR(100) NOT NULL,
    legal_name VARCHAR(255),
    gstin VARCHAR(15) UNIQUE,
    headquarters_city VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. Operating Territories / Areas (e.g. Orai, Jalaun, Jhansi, Konch, Rath)
CREATE TABLE areas (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    business_id UUID REFERENCES businesses(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL DEFAULT 'Uttar Pradesh',
    pincode VARCHAR(10),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. Distributors / Super-Stockists (Tenant Isolation Entity)
CREATE TABLE distributors (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    business_id UUID REFERENCES businesses(id) ON DELETE RESTRICT,
    area_id UUID REFERENCES areas(id) ON DELETE SET NULL,
    name VARCHAR(255) NOT NULL, -- e.g. Maa Sharda Traders
    distributor_code VARCHAR(50) UNIQUE NOT NULL, -- e.g. DIST-ORAI-01
    gstin VARCHAR(15) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    email VARCHAR(255),
    address TEXT NOT NULL,
    invoice_prefix VARCHAR(10) DEFAULT 'MST-',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. User Accounts & Role-Based Access Control (RBAC)
CREATE TYPE user_role AS ENUM ('super_admin', 'distributor_admin', 'manager', 'accountant', 'sales_staff');

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    distributor_id UUID REFERENCES distributors(id) ON DELETE CASCADE,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(150) NOT NULL,
    phone VARCHAR(20),
    role user_role NOT NULL DEFAULT 'distributor_admin',
    is_active BOOLEAN DEFAULT TRUE,
    last_login TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. Product Categories
CREATE TABLE categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    business_id UUID REFERENCES businesses(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL, -- Biscuits, Toast, Cream Roll, Cookies, Namkeen
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 6. FMCG Products Master Catalog
CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    distributor_id UUID REFERENCES distributors(id) ON DELETE CASCADE,
    category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
    sku_code VARCHAR(50) NOT NULL, -- e.g. PRD-0001
    name VARCHAR(255) NOT NULL, -- Badshah Premium Butter Toast
    brand VARCHAR(100) NOT NULL DEFAULT 'Badshah',
    pack_size VARCHAR(50), -- 250g, 400g, 100g
    unit VARCHAR(20) NOT NULL DEFAULT 'Pkt', -- Pkt, Box, Pcs, Jar
    hsn_code VARCHAR(20) DEFAULT '1905',
    barcode VARCHAR(50),
    purchase_price NUMERIC(12, 2) NOT NULL,
    selling_price NUMERIC(12, 2) NOT NULL,
    mrp NUMERIC(12, 2),
    gst_rate NUMERIC(5, 2) NOT NULL DEFAULT 5.00,
    reorder_level INTEGER NOT NULL DEFAULT 50,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_distributor_sku UNIQUE (distributor_id, sku_code)
);

-- 7. Suppliers / Manufacturing Units
CREATE TABLE suppliers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    distributor_id UUID REFERENCES distributors(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL, -- Badshah Foods Pvt Ltd
    contact_person VARCHAR(150),
    phone VARCHAR(20) NOT NULL,
    email VARCHAR(255),
    city VARCHAR(100),
    gstin VARCHAR(15),
    terms VARCHAR(50) DEFAULT 'Net 15 Days',
    address TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 8. Retailers (Customers of Distributor)
CREATE TABLE retailers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    distributor_id UUID REFERENCES distributors(id) ON DELETE CASCADE,
    area_id UUID REFERENCES areas(id) ON DELETE SET NULL,
    retailer_code VARCHAR(50) NOT NULL, -- RET-001
    shop_name VARCHAR(255) NOT NULL, -- Gupta General Store
    owner_name VARCHAR(150) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    address TEXT,
    credit_limit NUMERIC(12, 2) DEFAULT 30000.00,
    gstin VARCHAR(15),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_distributor_retailer UNIQUE (distributor_id, retailer_code)
);

-- 9. Inbound Purchases (Factory Invoices & AI Bill Scanner Ingestion)
CREATE TYPE payment_status AS ENUM ('pending', 'partial', 'paid', 'overdue');

CREATE TABLE purchases (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    distributor_id UUID REFERENCES distributors(id) ON DELETE CASCADE,
    supplier_id UUID REFERENCES suppliers(id) ON DELETE RESTRICT,
    invoice_number VARCHAR(100) NOT NULL, -- BF-10245
    invoice_date DATE NOT NULL,
    due_date DATE,
    subtotal NUMERIC(14, 2) NOT NULL,
    trade_discount NUMERIC(14, 2) DEFAULT 0.00,
    cgst NUMERIC(14, 2) DEFAULT 0.00,
    sgst NUMERIC(14, 2) DEFAULT 0.00,
    grand_total NUMERIC(14, 2) NOT NULL,
    paid_amount NUMERIC(14, 2) DEFAULT 0.00,
    payment_status payment_status NOT NULL DEFAULT 'pending',
    payment_method VARCHAR(50) DEFAULT 'Credit',
    ocr_confidence NUMERIC(5, 2), -- e.g. 98.4
    scanned_image_url TEXT,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_supplier_invoice UNIQUE (distributor_id, supplier_id, invoice_number)
);

-- 10. Purchase Line Items
CREATE TABLE purchase_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    purchase_id UUID REFERENCES purchases(id) ON DELETE CASCADE,
    product_id UUID REFERENCES products(id) ON DELETE RESTRICT,
    item_name VARCHAR(255) NOT NULL,
    hsn_code VARCHAR(20),
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    unit VARCHAR(20) NOT NULL DEFAULT 'Pkt',
    unit_rate NUMERIC(12, 2) NOT NULL CHECK (unit_rate >= 0),
    discount_percent NUMERIC(5, 2) DEFAULT 0.00,
    gst_rate NUMERIC(5, 2) NOT NULL DEFAULT 5.00,
    line_total NUMERIC(14, 2) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 11. Sales Invoices (Distributor to Retailer)
CREATE TABLE sales (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    distributor_id UUID REFERENCES distributors(id) ON DELETE CASCADE,
    retailer_id UUID REFERENCES retailers(id) ON DELETE RESTRICT,
    invoice_number VARCHAR(100) NOT NULL, -- MST-2026-001
    date DATE NOT NULL,
    subtotal NUMERIC(14, 2) NOT NULL,
    discount NUMERIC(14, 2) DEFAULT 0.00,
    cgst NUMERIC(14, 2) DEFAULT 0.00,
    sgst NUMERIC(14, 2) DEFAULT 0.00,
    grand_total NUMERIC(14, 2) NOT NULL,
    paid_amount NUMERIC(14, 2) DEFAULT 0.00,
    balance NUMERIC(14, 2) NOT NULL DEFAULT 0.00,
    payment_method VARCHAR(50) DEFAULT 'Credit',
    status payment_status NOT NULL DEFAULT 'pending',
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_distributor_sale_inv UNIQUE (distributor_id, invoice_number)
);

-- 12. Sales Line Items
CREATE TABLE sale_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sale_id UUID REFERENCES sales(id) ON DELETE CASCADE,
    product_id UUID REFERENCES products(id) ON DELETE RESTRICT,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    unit VARCHAR(20) NOT NULL DEFAULT 'Pkt',
    unit_price NUMERIC(12, 2) NOT NULL CHECK (unit_price >= 0),
    discount_percent NUMERIC(5, 2) DEFAULT 0.00,
    gst_rate NUMERIC(5, 2) NOT NULL DEFAULT 5.00,
    line_total NUMERIC(14, 2) NOT NULL,
    cost_price NUMERIC(12, 2) NOT NULL, -- Snapshot of COGS at time of sale
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 13. Godown Inventory Real-Time Stock Tracking
CREATE TABLE inventory (
    distributor_id UUID REFERENCES distributors(id) ON DELETE CASCADE,
    product_id UUID REFERENCES products(id) ON DELETE CASCADE,
    opening_stock INTEGER NOT NULL DEFAULT 0,
    purchased_stock INTEGER NOT NULL DEFAULT 0,
    sold_stock INTEGER NOT NULL DEFAULT 0,
    damaged_stock INTEGER NOT NULL DEFAULT 0,
    current_stock INTEGER GENERATED ALWAYS AS (opening_stock + purchased_stock - sold_stock - damaged_stock) STORED,
    last_updated TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (distributor_id, product_id)
);

-- 14. Inventory Audit Transactions (Ledger for Stock Movements)
CREATE TYPE stock_tx_type AS ENUM ('inbound_purchase', 'sale_dispatch', 'damage_loss', 'audit_correction', 'return_inward');

CREATE TABLE inventory_transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    distributor_id UUID REFERENCES distributors(id) ON DELETE CASCADE,
    product_id UUID REFERENCES products(id) ON DELETE RESTRICT,
    transaction_type stock_tx_type NOT NULL,
    reference_id VARCHAR(100), -- Invoice # or Voucher #
    quantity_change INTEGER NOT NULL, -- Positive or negative
    stock_after INTEGER NOT NULL,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 15. Financial Payments & Voucher Receipts
CREATE TYPE party_type AS ENUM ('retailer', 'supplier');

CREATE TABLE payments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    distributor_id UUID REFERENCES distributors(id) ON DELETE CASCADE,
    voucher_number VARCHAR(100) NOT NULL,
    date DATE NOT NULL,
    party_type party_type NOT NULL,
    retailer_id UUID REFERENCES retailers(id) ON DELETE SET NULL,
    supplier_id UUID REFERENCES suppliers(id) ON DELETE SET NULL,
    amount NUMERIC(14, 2) NOT NULL CHECK (amount > 0),
    method VARCHAR(50) NOT NULL, -- Cash, UPI, Bank Transfer, Cheque
    reference VARCHAR(150), -- UTR / Cheque #
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 16. Operating Overheads & Godown Expenses
CREATE TABLE expenses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    distributor_id UUID REFERENCES distributors(id) ON DELETE CASCADE,
    category VARCHAR(100) NOT NULL, -- Fuel, Salary, Warehouse Rent, Power, Packaging
    date DATE NOT NULL,
    amount NUMERIC(12, 2) NOT NULL CHECK (amount > 0),
    payment_method VARCHAR(50) DEFAULT 'Cash',
    paid_to VARCHAR(150),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 17. Security & Audit Trail Logs
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    distributor_id UUID REFERENCES distributors(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    user_name VARCHAR(150),
    action VARCHAR(100) NOT NULL,
    module VARCHAR(50) NOT NULL,
    reference VARCHAR(100),
    details TEXT,
    ip_address VARCHAR(45),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for High Performance Querying
CREATE INDEX idx_products_distributor ON products(distributor_id);
CREATE INDEX idx_products_name_trgm ON products USING gin (name gin_trgm_ops);
CREATE INDEX idx_purchases_distributor ON purchases(distributor_id);
CREATE INDEX idx_purchases_supplier ON purchases(supplier_id);
CREATE INDEX idx_sales_distributor ON sales(distributor_id);
CREATE INDEX idx_sales_retailer ON sales(retailer_id);
CREATE INDEX idx_sales_date ON sales(date);
CREATE INDEX idx_payments_party ON payments(party_type, retailer_id, supplier_id);
CREATE INDEX idx_audit_distributor ON audit_logs(distributor_id, created_at DESC);
