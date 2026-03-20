CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- =====================================================
-- 10.2 Core & Access Tables
-- =====================================================

CREATE TABLE organizations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    legal_name VARCHAR(255),
    tax_id VARCHAR(50),
    status VARCHAR(20) DEFAULT 'active',
    timezone VARCHAR(50) DEFAULT 'Europe/Moscow',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    created_by UUID,
    updated_by UUID,
    deleted_at TIMESTAMP,
    UNIQUE(tax_id)
);

CREATE TABLE locations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id),
    name VARCHAR(255) NOT NULL,
    city VARCHAR(255),
    address TEXT,
    phone VARCHAR(50),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    created_by UUID,
    updated_by UUID,
    deleted_at TIMESTAMP
);
CREATE INDEX idx_locations_org_active ON locations(organization_id, is_active);

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id),
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(50),
    full_name VARCHAR(255) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    employee_code VARCHAR(50),
    status VARCHAR(20) DEFAULT 'active',
    avatar_url TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    created_by UUID,
    updated_by UUID,
    deleted_at TIMESTAMP,
    UNIQUE(organization_id, email)
);
CREATE INDEX idx_users_phone ON users(phone);

CREATE TABLE user_locations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id),
    location_id UUID NOT NULL REFERENCES locations(id),
    is_default BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(user_id, location_id)
);
CREATE INDEX idx_user_locations_loc ON user_locations(location_id);

CREATE TABLE roles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id),
    code VARCHAR(50) NOT NULL,
    name VARCHAR(255) NOT NULL,
    is_system BOOLEAN DEFAULT false,
    permissions JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(organization_id, code)
);

CREATE TABLE user_roles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id),
    role_id UUID NOT NULL REFERENCES roles(id),
    created_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(user_id, role_id)
);

CREATE TABLE ui_themes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID REFERENCES organizations(id),
    name VARCHAR(100) NOT NULL,
    mode VARCHAR(20) DEFAULT 'light',
    menu_color VARCHAR(20),
    accent_color VARCHAR(20),
    table_color VARCHAR(20),
    status_palette_json JSONB DEFAULT '{}',
    is_system BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);
CREATE INDEX idx_ui_themes_org_mode ON ui_themes(organization_id, mode);

CREATE TABLE user_ui_preferences (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) UNIQUE,
    theme_id UUID REFERENCES ui_themes(id),
    menu_position VARCHAR(20) DEFAULT 'left',
    font_scale DECIMAL(3,2) DEFAULT 1.00,
    auto_theme BOOLEAN DEFAULT false,
    compact_mode BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id),
    type VARCHAR(50) NOT NULL,
    title VARCHAR(255) NOT NULL,
    body TEXT,
    entity_type VARCHAR(50),
    entity_id UUID,
    is_read BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT NOW()
);
CREATE INDEX idx_notifications_user ON notifications(user_id, is_read, created_at DESC);

CREATE TABLE audit_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id),
    user_id UUID REFERENCES users(id),
    entity_type VARCHAR(50) NOT NULL,
    entity_id UUID,
    action VARCHAR(50) NOT NULL,
    payload_json JSONB DEFAULT '{}',
    ip_address VARCHAR(45),
    created_at TIMESTAMP DEFAULT NOW()
);
CREATE INDEX idx_audit_entity ON audit_events(entity_type, entity_id);
CREATE INDEX idx_audit_org_date ON audit_events(organization_id, created_at DESC);

-- =====================================================
-- 10.3 Counterparty Tables
-- =====================================================

CREATE TABLE counterparty_types (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id),
    code VARCHAR(50) NOT NULL,
    name VARCHAR(255) NOT NULL,
    is_client BOOLEAN DEFAULT false,
    is_supplier BOOLEAN DEFAULT false,
    is_employee BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(organization_id, code)
);

CREATE TABLE ad_sources (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id),
    name VARCHAR(255) NOT NULL,
    channel_type VARCHAR(50),
    is_active BOOLEAN DEFAULT true,
    sort_order INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);
CREATE INDEX idx_ad_sources_org ON ad_sources(organization_id, is_active);

CREATE TABLE counterparties (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id),
    counterparty_type_id UUID REFERENCES counterparty_types(id),
    full_name VARCHAR(255),
    short_name VARCHAR(255),
    display_name VARCHAR(255),
    phone_primary VARCHAR(50),
    email_primary VARCHAR(255),
    birth_date DATE,
    age_group VARCHAR(20),
    ad_source_id UUID REFERENCES ad_sources(id),
    tax_id VARCHAR(50),
    passport_series VARCHAR(20),
    passport_number VARCHAR(20),
    issued_by TEXT,
    issued_at DATE,
    division_code VARCHAR(20),
    birth_place VARCHAR(255),
    comment TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    created_by UUID,
    updated_by UUID,
    deleted_at TIMESTAMP
);
CREATE INDEX idx_cp_phone ON counterparties(phone_primary);
CREATE INDEX idx_cp_name ON counterparties USING gin(display_name gin_trgm_ops);
CREATE INDEX idx_cp_tax ON counterparties(tax_id);

CREATE TABLE counterparty_contacts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    counterparty_id UUID NOT NULL REFERENCES counterparties(id),
    contact_type VARCHAR(30) NOT NULL,
    value VARCHAR(255) NOT NULL,
    label VARCHAR(100),
    is_primary BOOLEAN DEFAULT false,
    is_verified BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT NOW()
);
CREATE INDEX idx_cc_cp_type ON counterparty_contacts(counterparty_id, contact_type);
CREATE INDEX idx_cc_type_val ON counterparty_contacts(contact_type, value);

CREATE TABLE counterparty_addresses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    counterparty_id UUID NOT NULL REFERENCES counterparties(id),
    address_type VARCHAR(30) DEFAULT 'main',
    city VARCHAR(255),
    street VARCHAR(255),
    house VARCHAR(50),
    building VARCHAR(50),
    entrance VARCHAR(10),
    floor VARCHAR(10),
    apartment VARCHAR(20),
    address_line TEXT,
    is_primary BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);
CREATE INDEX idx_ca_cp ON counterparty_addresses(counterparty_id, is_primary);

CREATE TABLE reconciliation_acts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id),
    counterparty_id UUID NOT NULL REFERENCES counterparties(id),
    period_from DATE NOT NULL,
    period_to DATE NOT NULL,
    status VARCHAR(20) DEFAULT 'draft',
    amount_in DECIMAL(15,2) DEFAULT 0,
    amount_out DECIMAL(15,2) DEFAULT 0,
    balance DECIMAL(15,2) DEFAULT 0,
    file_url TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    created_by UUID,
    deleted_at TIMESTAMP
);
CREATE INDEX idx_ra_cp ON reconciliation_acts(counterparty_id, period_from, period_to);

-- =====================================================
-- 10.4 Orders & Service Tables
-- =====================================================

CREATE TABLE order_types (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id),
    name VARCHAR(255) NOT NULL,
    code VARCHAR(50) NOT NULL,
    is_active BOOLEAN DEFAULT true,
    sort_order INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(organization_id, code)
);

CREATE TABLE order_status_groups (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id),
    code VARCHAR(50) NOT NULL,
    name VARCHAR(255) NOT NULL,
    color VARCHAR(20) DEFAULT '#1890ff',
    sort_order INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(organization_id, code)
);

CREATE TABLE order_statuses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id),
    group_id UUID REFERENCES order_status_groups(id),
    code VARCHAR(50) NOT NULL,
    name VARCHAR(255) NOT NULL,
    color VARCHAR(20) DEFAULT '#1890ff',
    is_terminal BOOLEAN DEFAULT false,
    is_paid_required BOOLEAN DEFAULT false,
    sort_order INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(organization_id, code)
);
CREATE INDEX idx_os_org_group ON order_statuses(organization_id, group_id, sort_order);

CREATE TABLE device_types (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id),
    name VARCHAR(255) NOT NULL,
    parent_id UUID REFERENCES device_types(id),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);
CREATE INDEX idx_dt_org_name ON device_types(organization_id, name);

CREATE TABLE device_brands (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id),
    name VARCHAR(255) NOT NULL,
    device_type_id UUID REFERENCES device_types(id),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);
CREATE INDEX idx_db_org_name ON device_brands(organization_id, name);

CREATE TABLE devices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id),
    counterparty_id UUID REFERENCES counterparties(id),
    device_type_id UUID REFERENCES device_types(id),
    device_brand_id UUID REFERENCES device_brands(id),
    model VARCHAR(255),
    serial_number VARCHAR(255),
    inventory_note TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);
CREATE INDEX idx_dev_cp ON devices(counterparty_id, serial_number);
CREATE INDEX idx_dev_org ON devices(organization_id, model);

CREATE TABLE failure_catalog (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id),
    device_type_id UUID REFERENCES device_types(id),
    name VARCHAR(255) NOT NULL,
    is_active BOOLEAN DEFAULT true,
    sort_order INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);
CREATE INDEX idx_fc_org_dt ON failure_catalog(organization_id, device_type_id, name);

CREATE TABLE service_orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id),
    location_id UUID NOT NULL REFERENCES locations(id),
    number VARCHAR(50) NOT NULL,
    counterparty_id UUID REFERENCES counterparties(id),
    order_type_id UUID REFERENCES order_types(id),
    current_status_id UUID REFERENCES order_statuses(id),
    manager_id UUID REFERENCES users(id),
    master_id UUID REFERENCES users(id),
    device_id UUID REFERENCES devices(id),
    city_snapshot VARCHAR(255),
    street_snapshot VARCHAR(255),
    house_snapshot VARCHAR(50),
    entrance_snapshot VARCHAR(10),
    floor_snapshot VARCHAR(10),
    apartment_snapshot VARCHAR(20),
    client_name_snapshot VARCHAR(255),
    phone_snapshot VARCHAR(50),
    ad_source_id UUID REFERENCES ad_sources(id),
    received_at TIMESTAMP DEFAULT NOW(),
    deadline_at TIMESTAMP,
    estimated_price DECIMAL(15,2),
    service_price DECIMAL(15,2),
    discount_type VARCHAR(10) DEFAULT 'none',
    discount_value DECIMAL(15,2) DEFAULT 0,
    total_amount DECIMAL(15,2) DEFAULT 0,
    paid_amount DECIMAL(15,2) DEFAULT 0,
    payment_state VARCHAR(20) DEFAULT 'unpaid',
    call_summary TEXT,
    verdict TEXT,
    is_closed BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    created_by UUID,
    updated_by UUID,
    deleted_at TIMESTAMP,
    UNIQUE(organization_id, number)
);
CREATE INDEX idx_so_loc_status ON service_orders(location_id, current_status_id, deadline_at);
CREATE INDEX idx_so_cp ON service_orders(counterparty_id, received_at DESC);
CREATE INDEX idx_so_number ON service_orders(number);
CREATE INDEX idx_so_deadline ON service_orders(deadline_at);

CREATE TABLE service_order_failures (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    service_order_id UUID NOT NULL REFERENCES service_orders(id),
    failure_catalog_id UUID REFERENCES failure_catalog(id),
    custom_failure_text VARCHAR(500),
    position_no INT DEFAULT 1,
    created_at TIMESTAMP DEFAULT NOW()
);
CREATE INDEX idx_sof_order ON service_order_failures(service_order_id, position_no);

CREATE TABLE service_order_photos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    service_order_id UUID NOT NULL REFERENCES service_orders(id),
    file_url TEXT NOT NULL,
    thumbnail_url TEXT,
    mime_type VARCHAR(50),
    file_size INT,
    uploaded_by UUID REFERENCES users(id),
    sort_order INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW()
);
CREATE INDEX idx_sop_order ON service_order_photos(service_order_id, sort_order);

CREATE TABLE order_status_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    service_order_id UUID NOT NULL REFERENCES service_orders(id),
    from_status_id UUID REFERENCES order_statuses(id),
    to_status_id UUID REFERENCES order_statuses(id),
    changed_by UUID REFERENCES users(id),
    changed_at TIMESTAMP DEFAULT NOW(),
    comment TEXT,
    duration_sec_from_previous INT
);
CREATE INDEX idx_osh_order ON order_status_history(service_order_id, changed_at DESC);

CREATE TABLE order_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    service_order_id UUID NOT NULL REFERENCES service_orders(id),
    event_type VARCHAR(50) NOT NULL,
    author_id UUID REFERENCES users(id),
    payload_json JSONB DEFAULT '{}',
    visible_for_client BOOLEAN DEFAULT false,
    happened_at TIMESTAMP DEFAULT NOW()
);
CREATE INDEX idx_oe_order ON order_events(service_order_id, happened_at DESC);

CREATE TABLE line_item_types (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id),
    code VARCHAR(50) NOT NULL,
    name VARCHAR(255) NOT NULL,
    affects_stock BOOLEAN DEFAULT false,
    affects_revenue BOOLEAN DEFAULT true,
    affects_payroll BOOLEAN DEFAULT false,
    sign INT DEFAULT 1,
    created_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(organization_id, code)
);

-- =====================================================
-- 10.5 Catalog, Inventory, Sales Tables
-- =====================================================

CREATE TABLE product_categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id),
    parent_id UUID REFERENCES product_categories(id),
    name VARCHAR(255) NOT NULL,
    is_active BOOLEAN DEFAULT true,
    sort_order INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);
CREATE INDEX idx_pc_org_parent ON product_categories(organization_id, parent_id, sort_order);

CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id),
    category_id UUID REFERENCES product_categories(id),
    type VARCHAR(20) DEFAULT 'product',
    sku VARCHAR(100),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    purchase_price DECIMAL(15,2) DEFAULT 0,
    sale_price DECIMAL(15,2) DEFAULT 0,
    barcode VARCHAR(100),
    unit VARCHAR(20) DEFAULT 'pcs',
    is_active BOOLEAN DEFAULT true,
    external_url TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    created_by UUID,
    deleted_at TIMESTAMP
);
CREATE INDEX idx_prod_sku ON products(sku);
CREATE INDEX idx_prod_barcode ON products(barcode);
CREATE INDEX idx_prod_name ON products USING gin(name gin_trgm_ops);

CREATE TABLE order_line_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    service_order_id UUID NOT NULL REFERENCES service_orders(id),
    line_item_type_id UUID REFERENCES line_item_types(id),
    product_id UUID REFERENCES products(id),
    master_id UUID REFERENCES users(id),
    name_snapshot VARCHAR(500),
    sku_snapshot VARCHAR(100),
    quantity DECIMAL(15,3) DEFAULT 1,
    unit VARCHAR(20) DEFAULT 'pcs',
    warranty_days INT DEFAULT 0,
    purchase_price DECIMAL(15,2) DEFAULT 0,
    sale_price DECIMAL(15,2) DEFAULT 0,
    discount_percent DECIMAL(5,2) DEFAULT 0,
    discount_amount DECIMAL(15,2) DEFAULT 0,
    total_amount DECIMAL(15,2) DEFAULT 0,
    cost_amount DECIMAL(15,2) DEFAULT 0,
    payroll_percent DECIMAL(5,2) DEFAULT 0,
    payroll_amount DECIMAL(15,2) DEFAULT 0,
    is_system_generated BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);
CREATE INDEX idx_oli_order ON order_line_items(service_order_id);
CREATE INDEX idx_oli_product ON order_line_items(product_id);
CREATE INDEX idx_oli_master ON order_line_items(master_id);

CREATE TABLE warehouses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id),
    location_id UUID REFERENCES locations(id),
    name VARCHAR(255) NOT NULL,
    type VARCHAR(30) DEFAULT 'main',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);
CREATE INDEX idx_wh_org_loc ON warehouses(organization_id, location_id);

CREATE TABLE stock_balances (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    warehouse_id UUID NOT NULL REFERENCES warehouses(id),
    product_id UUID NOT NULL REFERENCES products(id),
    quantity DECIMAL(15,3) DEFAULT 0,
    reserved_quantity DECIMAL(15,3) DEFAULT 0,
    updated_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(warehouse_id, product_id)
);

CREATE TABLE inventory_movements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id),
    warehouse_id UUID NOT NULL REFERENCES warehouses(id),
    product_id UUID NOT NULL REFERENCES products(id),
    movement_type VARCHAR(30) NOT NULL,
    quantity DECIMAL(15,3) NOT NULL,
    source_type VARCHAR(30),
    source_id UUID,
    unit_cost DECIMAL(15,2),
    unit_price DECIMAL(15,2),
    comment TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    created_by UUID
);
CREATE INDEX idx_im_product ON inventory_movements(product_id, created_at DESC);
CREATE INDEX idx_im_source ON inventory_movements(source_type, source_id);

CREATE TABLE payment_methods (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id),
    code VARCHAR(50) NOT NULL,
    name VARCHAR(255) NOT NULL,
    is_cash BOOLEAN DEFAULT false,
    is_card BOOLEAN DEFAULT false,
    is_mixed BOOLEAN DEFAULT false,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(organization_id, code)
);

CREATE TABLE sales_receipts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id),
    location_id UUID NOT NULL REFERENCES locations(id),
    cashbox_id UUID,
    counterparty_id UUID REFERENCES counterparties(id),
    number VARCHAR(50) NOT NULL,
    status VARCHAR(20) DEFAULT 'open',
    subtotal DECIMAL(15,2) DEFAULT 0,
    discount_amount DECIMAL(15,2) DEFAULT 0,
    total_amount DECIMAL(15,2) DEFAULT 0,
    paid_amount DECIMAL(15,2) DEFAULT 0,
    closed_at TIMESTAMP,
    seller_id UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    deleted_at TIMESTAMP,
    UNIQUE(organization_id, number)
);
CREATE INDEX idx_sr_loc ON sales_receipts(location_id, closed_at DESC);

CREATE TABLE sales_receipt_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sales_receipt_id UUID NOT NULL REFERENCES sales_receipts(id),
    product_id UUID REFERENCES products(id),
    name_snapshot VARCHAR(500),
    sku_snapshot VARCHAR(100),
    quantity DECIMAL(15,3) DEFAULT 1,
    unit_price DECIMAL(15,2) DEFAULT 0,
    discount_amount DECIMAL(15,2) DEFAULT 0,
    total_amount DECIMAL(15,2) DEFAULT 0,
    cost_amount DECIMAL(15,2) DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW()
);
CREATE INDEX idx_sri_receipt ON sales_receipt_items(sales_receipt_id);

CREATE TABLE payments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id),
    location_id UUID REFERENCES locations(id),
    payment_method_id UUID REFERENCES payment_methods(id),
    cashbox_id UUID,
    entity_type VARCHAR(30) NOT NULL,
    entity_id UUID NOT NULL,
    amount DECIMAL(15,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'RUB',
    paid_at TIMESTAMP DEFAULT NOW(),
    accepted_by UUID REFERENCES users(id),
    kkm_device_id UUID,
    kkm_shift_no VARCHAR(20),
    kkm_receipt_no VARCHAR(20),
    created_at TIMESTAMP DEFAULT NOW()
);
CREATE INDEX idx_pay_entity ON payments(entity_type, entity_id);
CREATE INDEX idx_pay_cashbox ON payments(cashbox_id, paid_at DESC);

-- =====================================================
-- 10.6 Task Tables
-- =====================================================

CREATE TABLE task_statuses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id),
    code VARCHAR(50) NOT NULL,
    name VARCHAR(255) NOT NULL,
    color VARCHAR(20) DEFAULT '#1890ff',
    sort_order INT DEFAULT 0,
    is_terminal BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(organization_id, code)
);

CREATE TABLE tasks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id),
    location_id UUID REFERENCES locations(id),
    status_id UUID REFERENCES task_statuses(id),
    title VARCHAR(500) NOT NULL,
    description TEXT,
    assignee_id UUID REFERENCES users(id),
    author_id UUID REFERENCES users(id),
    due_at TIMESTAMP,
    priority VARCHAR(20) DEFAULT 'medium',
    is_archived BOOLEAN DEFAULT false,
    sort_order INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    deleted_at TIMESTAMP
);
CREATE INDEX idx_task_assignee ON tasks(assignee_id, due_at);
CREATE INDEX idx_task_status ON tasks(status_id, sort_order);

CREATE TABLE task_watchers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    task_id UUID NOT NULL REFERENCES tasks(id),
    user_id UUID NOT NULL REFERENCES users(id),
    created_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(task_id, user_id)
);

CREATE TABLE task_comments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    task_id UUID NOT NULL REFERENCES tasks(id),
    author_id UUID REFERENCES users(id),
    body TEXT,
    comment_type VARCHAR(20) DEFAULT 'text',
    is_system BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT NOW()
);
CREATE INDEX idx_tc_task ON task_comments(task_id, created_at DESC);

-- =====================================================
-- 10.7 Announcement Tables
-- =====================================================

CREATE TABLE announcements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id),
    location_id UUID REFERENCES locations(id),
    product_id UUID REFERENCES products(id),
    title VARCHAR(500) NOT NULL,
    quantity DECIMAL(15,3) DEFAULT 0,
    price DECIMAL(15,2) DEFAULT 0,
    currency VARCHAR(3) DEFAULT 'RUB',
    company_name_snapshot VARCHAR(255),
    note TEXT,
    status VARCHAR(20) DEFAULT 'active',
    published_by UUID REFERENCES users(id),
    expires_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    deleted_at TIMESTAMP
);
CREATE INDEX idx_ann_status ON announcements(status, expires_at);
CREATE INDEX idx_ann_org ON announcements(organization_id, title);

-- =====================================================
-- 10.8 Finance Tables
-- =====================================================

CREATE TABLE cashboxes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id),
    location_id UUID REFERENCES locations(id),
    name VARCHAR(255) NOT NULL,
    code VARCHAR(50) NOT NULL,
    cash_balance DECIMAL(15,2) DEFAULT 0,
    bank_balance DECIMAL(15,2) DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(organization_id, code)
);
CREATE INDEX idx_cb_loc ON cashboxes(location_id, is_active);

-- Add FK now that cashboxes exists
ALTER TABLE sales_receipts ADD CONSTRAINT fk_sr_cashbox FOREIGN KEY (cashbox_id) REFERENCES cashboxes(id);
ALTER TABLE payments ADD CONSTRAINT fk_pay_cashbox FOREIGN KEY (cashbox_id) REFERENCES cashboxes(id);

CREATE TABLE transaction_articles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id),
    code VARCHAR(50) NOT NULL,
    name VARCHAR(255) NOT NULL,
    type VARCHAR(20) DEFAULT 'income',
    is_system BOOLEAN DEFAULT false,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(organization_id, code)
);

CREATE TABLE cash_transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id),
    location_id UUID REFERENCES locations(id),
    cashbox_id UUID NOT NULL REFERENCES cashboxes(id),
    article_id UUID REFERENCES transaction_articles(id),
    related_cashbox_id UUID REFERENCES cashboxes(id),
    entity_type VARCHAR(30),
    entity_id UUID,
    direction VARCHAR(10) NOT NULL,
    payment_method_id UUID REFERENCES payment_methods(id),
    amount DECIMAL(15,2) NOT NULL,
    balance_after DECIMAL(15,2) DEFAULT 0,
    responsible_user_id UUID REFERENCES users(id),
    recipient_counterparty_id UUID REFERENCES counterparties(id),
    comment TEXT,
    posted_at TIMESTAMP DEFAULT NOW(),
    created_at TIMESTAMP DEFAULT NOW()
);
CREATE INDEX idx_ct_cashbox ON cash_transactions(cashbox_id, posted_at DESC);
CREATE INDEX idx_ct_entity ON cash_transactions(entity_type, entity_id);

CREATE TABLE kkm_devices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id),
    location_id UUID REFERENCES locations(id),
    name VARCHAR(255) NOT NULL,
    registration_number VARCHAR(100),
    serial_number VARCHAR(100),
    provider VARCHAR(50),
    integration_status VARCHAR(20) DEFAULT 'inactive',
    settings_json JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);
CREATE INDEX idx_kkm_org_loc ON kkm_devices(organization_id, location_id);
CREATE INDEX idx_kkm_reg ON kkm_devices(registration_number);

ALTER TABLE payments ADD CONSTRAINT fk_pay_kkm FOREIGN KEY (kkm_device_id) REFERENCES kkm_devices(id);

CREATE TABLE kkm_licenses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id),
    kkm_device_id UUID NOT NULL REFERENCES kkm_devices(id),
    license_key VARCHAR(255),
    status VARCHAR(20) DEFAULT 'active',
    issued_at TIMESTAMP,
    expires_at TIMESTAMP,
    comment TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);
CREATE INDEX idx_kl_kkm ON kkm_licenses(kkm_device_id, status);

CREATE TABLE payroll_periods (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id),
    location_id UUID REFERENCES locations(id),
    year INT NOT NULL,
    month INT NOT NULL,
    period_from DATE NOT NULL,
    period_to DATE NOT NULL,
    status VARCHAR(20) DEFAULT 'open',
    closed_at TIMESTAMP,
    closed_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(organization_id, location_id, year, month)
);

CREATE TABLE payroll_entries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id),
    location_id UUID REFERENCES locations(id),
    period_id UUID NOT NULL REFERENCES payroll_periods(id),
    user_id UUID NOT NULL REFERENCES users(id),
    entry_type VARCHAR(30) NOT NULL,
    source_type VARCHAR(30),
    source_id UUID,
    amount DECIMAL(15,2) NOT NULL,
    comment TEXT,
    is_auto_generated BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT NOW()
);
CREATE INDEX idx_pe_period ON payroll_entries(period_id, user_id);
CREATE INDEX idx_pe_source ON payroll_entries(source_type, source_id);

-- =====================================================
-- 10.9 Calls & Analytics Tables
-- =====================================================

CREATE TABLE call_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id),
    location_id UUID REFERENCES locations(id),
    counterparty_id UUID REFERENCES counterparties(id),
    service_order_id UUID REFERENCES service_orders(id),
    direction VARCHAR(10) NOT NULL,
    phone_number VARCHAR(50) NOT NULL,
    extension VARCHAR(20),
    started_at TIMESTAMP DEFAULT NOW(),
    ended_at TIMESTAMP,
    duration_sec INT DEFAULT 0,
    result VARCHAR(30),
    call_provider_id VARCHAR(100),
    external_call_id VARCHAR(255),
    recording_url TEXT,
    operator_user_id UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT NOW()
);
CREATE INDEX idx_cl_phone ON call_logs(phone_number, started_at DESC);
CREATE INDEX idx_cl_cp ON call_logs(counterparty_id, started_at DESC);

CREATE TABLE report_presets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id),
    user_id UUID REFERENCES users(id),
    report_code VARCHAR(50) NOT NULL,
    name VARCHAR(255) NOT NULL,
    filters_json JSONB DEFAULT '{}',
    is_default BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);
CREATE INDEX idx_rp_user ON report_presets(user_id, report_code);

-- =====================================================
-- DB-level data safety constraints
-- =====================================================

ALTER TABLE stock_balances
  ADD CONSTRAINT chk_stock_balances_non_negative
  CHECK (quantity >= 0 AND reserved_quantity >= 0);

ALTER TABLE cashboxes
  ADD CONSTRAINT chk_cashboxes_non_negative
  CHECK (cash_balance >= 0 AND bank_balance >= 0);

ALTER TABLE cash_transactions
  ADD CONSTRAINT chk_cash_transactions_positive_amount
  CHECK (amount > 0);

ALTER TABLE order_line_items
  ADD CONSTRAINT chk_order_line_items_non_negative_qty
  CHECK (quantity > 0);

CREATE OR REPLACE FUNCTION ensure_stock_not_negative()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.quantity < 0 THEN
    RAISE EXCEPTION 'Stock quantity cannot be negative for product % in warehouse %', NEW.product_id, NEW.warehouse_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_ensure_stock_not_negative ON stock_balances;
CREATE TRIGGER trg_ensure_stock_not_negative
BEFORE INSERT OR UPDATE ON stock_balances
FOR EACH ROW
EXECUTE FUNCTION ensure_stock_not_negative();

-- =====================================================
-- Seed Data
-- =====================================================

INSERT INTO organizations (id, name, legal_name, tax_id, status, timezone)
VALUES ('a0000000-0000-0000-0000-000000000001', 'MasterCRM Demo', 'OOO MasterCRM', '7700000001', 'active', 'Europe/Moscow');

INSERT INTO locations (id, organization_id, name, city, address, phone, is_active)
VALUES
('b0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'Главный офис', 'Москва', 'ул. Примерная, д. 1', '+7 (495) 000-00-01', true),
('b0000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000001', 'Филиал Юг', 'Краснодар', 'ул. Южная, д. 10', '+7 (861) 000-00-02', true);

INSERT INTO roles (id, organization_id, code, name, is_system, permissions) VALUES
('c0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'admin', 'Администратор', true, '{"all": true}'),
('c0000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000001', 'manager', 'Менеджер приемки', true, '{"orders": true, "counterparties": true, "tasks": true}'),
('c0000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000001', 'master', 'Мастер', true, '{"orders": ["view_assigned", "update_status", "add_work"], "tasks": true}'),
('c0000000-0000-0000-0000-000000000004', 'a0000000-0000-0000-0000-000000000001', 'cashier', 'Кассир', true, '{"sales": true, "cashbox": true}'),
('c0000000-0000-0000-0000-000000000005', 'a0000000-0000-0000-0000-000000000001', 'analyst', 'Маркетолог', true, '{"analytics": true, "calls": true}'),
('c0000000-0000-0000-0000-000000000006', 'a0000000-0000-0000-0000-000000000001', 'accountant', 'Бухгалтер', true, '{"finance": true, "payroll": true}'),
('c0000000-0000-0000-0000-000000000007', 'a0000000-0000-0000-0000-000000000001', 'supervisor', 'Руководитель', true, '{"all_read": true, "analytics": true}');

-- Admin user (password: admin123)
INSERT INTO users (id, organization_id, email, phone, full_name, password_hash, employee_code, status)
VALUES ('d0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'admin@mastercrm.local', '+7 (900) 000-00-01', 'Сванидзе Наиль', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'ADM001', 'active');

INSERT INTO user_roles (user_id, role_id) VALUES ('d0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000001');

INSERT INTO user_locations (user_id, location_id, is_default) VALUES
('d0000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000001', true),
('d0000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000002', false);

-- Manager user
INSERT INTO users (id, organization_id, email, phone, full_name, password_hash, employee_code, status)
VALUES ('d0000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000001', 'manager@mastercrm.local', '+7 (900) 000-00-02', 'Широков Михаил', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'MNG001', 'active');
INSERT INTO user_roles (user_id, role_id) VALUES ('d0000000-0000-0000-0000-000000000002', 'c0000000-0000-0000-0000-000000000002');
INSERT INTO user_locations (user_id, location_id, is_default) VALUES ('d0000000-0000-0000-0000-000000000002', 'b0000000-0000-0000-0000-000000000001', true);

-- Master user
INSERT INTO users (id, organization_id, email, phone, full_name, password_hash, employee_code, status)
VALUES ('d0000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000001', 'master@mastercrm.local', '+7 (900) 000-00-03', 'Кострубов Иван', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'MST001', 'active');
INSERT INTO user_roles (user_id, role_id) VALUES ('d0000000-0000-0000-0000-000000000003', 'c0000000-0000-0000-0000-000000000003');
INSERT INTO user_locations (user_id, location_id, is_default) VALUES ('d0000000-0000-0000-0000-000000000003', 'b0000000-0000-0000-0000-000000000001', true);

-- Counterparty types
INSERT INTO counterparty_types (id, organization_id, code, name, is_client, is_supplier, is_employee) VALUES
('e0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'individual', 'Частное лицо', true, false, false),
('e0000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000001', 'legal', 'Юридическое лицо', true, false, false),
('e0000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000001', 'supplier', 'Поставщик', false, true, false),
('e0000000-0000-0000-0000-000000000004', 'a0000000-0000-0000-0000-000000000001', 'partner', 'Партнер', false, false, false);

-- Ad sources
INSERT INTO ad_sources (id, organization_id, name, channel_type, is_active, sort_order) VALUES
('f0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'Иван', 'referral', true, 1),
('f0000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000001', 'Сергей', 'referral', true, 2),
('f0000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000001', 'Яндекс карты', 'online', true, 3),
('f0000000-0000-0000-0000-000000000004', 'a0000000-0000-0000-0000-000000000001', 'Офлайн', 'offline', true, 4),
('f0000000-0000-0000-0000-000000000005', 'a0000000-0000-0000-0000-000000000001', 'Михаил', 'referral', true, 5),
('f0000000-0000-0000-0000-000000000006', 'a0000000-0000-0000-0000-000000000001', 'Дмитрий', 'referral', true, 6),
('f0000000-0000-0000-0000-000000000007', 'a0000000-0000-0000-0000-000000000001', 'Евгений', 'referral', true, 7);

-- Order type
INSERT INTO order_types (id, organization_id, name, code, is_active, sort_order) VALUES
('10000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'Впервые', 'first_time', true, 1),
('10000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000001', 'Повторный', 'repeat', true, 2),
('10000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000001', 'Гарантийный', 'warranty', true, 3);

-- Order status groups
INSERT INTO order_status_groups (id, organization_id, code, name, color, sort_order) VALUES
('20000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'new', 'Новые', '#1890ff', 1),
('20000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000001', 'in_progress', 'В работе', '#722ed1', 2),
('20000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000001', 'postponed', 'Отложенные', '#fa8c16', 3),
('20000000-0000-0000-0000-000000000004', 'a0000000-0000-0000-0000-000000000001', 'ready', 'Готовые', '#52c41a', 4),
('20000000-0000-0000-0000-000000000005', 'a0000000-0000-0000-0000-000000000001', 'issued', 'Выданные', '#8c8c8c', 5);

-- Order statuses
INSERT INTO order_statuses (id, organization_id, group_id, code, name, color, is_terminal, is_paid_required, sort_order) VALUES
('30000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', 'new', 'Новый', '#1890ff', false, false, 1),
('30000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', 'awaiting', 'Ожидает', '#faad14', false, false, 2),
('30000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000002', 'in_work', 'В работе СД', '#722ed1', false, false, 3),
('30000000-0000-0000-0000-000000000004', 'a0000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000002', 'diagnostics', 'Диагностика', '#9254de', false, false, 4),
('30000000-0000-0000-0000-000000000005', 'a0000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000003', 'waiting_parts', 'Ожидание запчастей', '#fa8c16', false, false, 5),
('30000000-0000-0000-0000-000000000006', 'a0000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000004', 'ready', 'Готов', '#52c41a', false, false, 6),
('30000000-0000-0000-0000-000000000007', 'a0000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000005', 'closed', 'Закрыт', '#389e0d', true, true, 7),
('30000000-0000-0000-0000-000000000008', 'a0000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000005', 'refused', 'Отказ', '#f5222d', true, false, 8);

-- Device types
INSERT INTO device_types (id, organization_id, name, is_active) VALUES
('40000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'Компьютер', true),
('40000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000001', 'Ноутбук', true),
('40000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000001', 'Телевизор', true),
('40000000-0000-0000-0000-000000000004', 'a0000000-0000-0000-0000-000000000001', 'Холодильник', true),
('40000000-0000-0000-0000-000000000005', 'a0000000-0000-0000-0000-000000000001', 'Стиральная машина', true),
('40000000-0000-0000-0000-000000000006', 'a0000000-0000-0000-0000-000000000001', 'Микроволновка', true),
('40000000-0000-0000-0000-000000000007', 'a0000000-0000-0000-0000-000000000001', 'Принтер', true),
('40000000-0000-0000-0000-000000000008', 'a0000000-0000-0000-0000-000000000001', 'Электрическая плита', true),
('40000000-0000-0000-0000-000000000009', 'a0000000-0000-0000-0000-000000000001', 'Пылесос', true);

-- Line item types
INSERT INTO line_item_types (id, organization_id, code, name, affects_stock, affects_revenue, affects_payroll, sign) VALUES
('50000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'work', 'Работа', false, true, true, 1),
('50000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000001', 'product', 'Товар', true, true, false, 1),
('50000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000001', 'service', 'Услуга', false, true, false, 1),
('50000000-0000-0000-0000-000000000004', 'a0000000-0000-0000-0000-000000000001', 'cashbox', 'Касса', false, true, false, 1),
('50000000-0000-0000-0000-000000000005', 'a0000000-0000-0000-0000-000000000001', 'master_percent', '% мастера', false, false, true, -1),
('50000000-0000-0000-0000-000000000006', 'a0000000-0000-0000-0000-000000000001', 'discount', 'Скидка', false, false, false, -1);

-- Payment methods
INSERT INTO payment_methods (id, organization_id, code, name, is_cash, is_card, is_mixed) VALUES
('60000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'cash', 'Наличные', true, false, false),
('60000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000001', 'card', 'Карта', false, true, false),
('60000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000001', 'mixed', 'Смешанная', false, false, true);

-- Cashboxes
INSERT INTO cashboxes (id, organization_id, location_id, name, code, cash_balance, bank_balance) VALUES
('70000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000001', 'Основная касса', 'main', 9409.75, 0),
('70000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000002', 'Касса филиала', 'branch', 0, 0);

-- Transaction articles
INSERT INTO transaction_articles (id, organization_id, code, name, type, is_system) VALUES
('80000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'order_payment', 'Оплата заказа', 'income', true),
('80000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000001', 'sale_payment', 'Оплата продажи', 'income', true),
('80000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000001', 'salary', 'Зарплата', 'expense', true),
('80000000-0000-0000-0000-000000000004', 'a0000000-0000-0000-0000-000000000001', 'transfer', 'Перевод', 'transfer', true),
('80000000-0000-0000-0000-000000000005', 'a0000000-0000-0000-0000-000000000001', 'deposit', 'Внесение', 'income', false),
('80000000-0000-0000-0000-000000000006', 'a0000000-0000-0000-0000-000000000001', 'withdrawal', 'Выдача', 'expense', false);

-- Task statuses
INSERT INTO task_statuses (id, organization_id, code, name, color, sort_order, is_terminal) VALUES
('90000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'new', 'Новые', '#1890ff', 1, false),
('90000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000001', 'in_progress', 'В работе', '#722ed1', 2, false),
('90000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000001', 'postponed', 'Отложенные', '#fa8c16', 3, false),
('90000000-0000-0000-0000-000000000004', 'a0000000-0000-0000-0000-000000000001', 'done', 'Завершенные', '#52c41a', 4, true);

-- Warehouses
INSERT INTO warehouses (id, organization_id, location_id, name, type) VALUES
('a1000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000001', 'Основной склад', 'main'),
('a1000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000002', 'Склад филиала', 'main');

-- Product categories
INSERT INTO product_categories (id, organization_id, name, sort_order) VALUES
('b1000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'Запчасти', 1),
('b1000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000001', 'Расходные материалы', 2),
('b1000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000001', 'Работы', 3);

-- Products
INSERT INTO products (id, organization_id, category_id, type, sku, name, purchase_price, sale_price, unit) VALUES
('c1000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'b1000000-0000-0000-0000-000000000003', 'service', 'WRK001', 'Диагностика', 0, 500, 'pcs'),
('c1000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000001', 'b1000000-0000-0000-0000-000000000003', 'service', 'WRK002', 'Замена экрана', 0, 2500, 'pcs'),
('c1000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000001', 'b1000000-0000-0000-0000-000000000003', 'service', 'WRK003', 'Чистка от пыли', 0, 1500, 'pcs'),
('c1000000-0000-0000-0000-000000000004', 'a0000000-0000-0000-0000-000000000001', 'b1000000-0000-0000-0000-000000000001', 'product', 'PRT001', 'Термопаста Arctic MX-4', 150, 350, 'pcs'),
('c1000000-0000-0000-0000-000000000005', 'a0000000-0000-0000-0000-000000000001', 'b1000000-0000-0000-0000-000000000001', 'product', 'PRT002', 'SSD 256GB', 2000, 3500, 'pcs'),
('c1000000-0000-0000-0000-000000000006', 'a0000000-0000-0000-0000-000000000001', 'b1000000-0000-0000-0000-000000000002', 'product', 'MAT001', 'Кабель USB Type-C', 100, 300, 'pcs'),
('c1000000-0000-0000-0000-000000000007', 'a0000000-0000-0000-0000-000000000001', 'b1000000-0000-0000-0000-000000000001', 'product', 'PRT003', 'Блок питания 19V', 800, 1500, 'pcs'),
('c1000000-0000-0000-0000-000000000008', 'a0000000-0000-0000-0000-000000000001', 'b1000000-0000-0000-0000-000000000003', 'service', 'WRK004', 'Ремонт материнской платы', 0, 5000, 'pcs');

-- Stock balances
INSERT INTO stock_balances (warehouse_id, product_id, quantity, reserved_quantity) VALUES
('a1000000-0000-0000-0000-000000000001', 'c1000000-0000-0000-0000-000000000004', 25, 0),
('a1000000-0000-0000-0000-000000000001', 'c1000000-0000-0000-0000-000000000005', 10, 0),
('a1000000-0000-0000-0000-000000000001', 'c1000000-0000-0000-0000-000000000006', 50, 0),
('a1000000-0000-0000-0000-000000000001', 'c1000000-0000-0000-0000-000000000007', 8, 0),
('a1000000-0000-0000-0000-000000000002', 'c1000000-0000-0000-0000-000000000004', 15, 0),
('a1000000-0000-0000-0000-000000000002', 'c1000000-0000-0000-0000-000000000006', 30, 0);

-- UI themes
INSERT INTO ui_themes (id, organization_id, name, mode, accent_color, is_system) VALUES
('01000000-0000-0000-0000-000000000001', NULL, 'Светлая', 'light', '#1890ff', true),
('01000000-0000-0000-0000-000000000002', NULL, 'Тёмная', 'dark', '#1890ff', true);
