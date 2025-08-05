-- Inventory Management System Database Schema

CREATE DATABASE IF NOT EXISTS inventory_management;
USE inventory_management;

-- Users table with role-based access
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('manager', 'employee') DEFAULT 'employee',
    branch_id INT,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    phone VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    is_active BOOLEAN DEFAULT TRUE
);

-- Branches table for multi-location support
CREATE TABLE branches (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    code VARCHAR(10) UNIQUE NOT NULL,
    country VARCHAR(50) NOT NULL,
    city VARCHAR(50) NOT NULL,
    address TEXT,
    phone VARCHAR(20),
    email VARCHAR(100),
    manager_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    is_active BOOLEAN DEFAULT TRUE
);

-- Categories table for product organization
CREATE TABLE categories (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    is_active BOOLEAN DEFAULT TRUE
);

-- Suppliers table
CREATE TABLE suppliers (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    contact_person VARCHAR(100),
    email VARCHAR(100),
    phone VARCHAR(20),
    address TEXT,
    country VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    is_active BOOLEAN DEFAULT TRUE
);

-- Products table
CREATE TABLE products (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(200) NOT NULL,
    sku VARCHAR(50) UNIQUE NOT NULL,
    barcode VARCHAR(100),
    description TEXT,
    category_id INT,
    supplier_id INT,
    unit_price DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    cost_price DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    min_stock_level INT DEFAULT 10,
    max_stock_level INT DEFAULT 1000,
    reorder_point INT DEFAULT 20,
    unit_of_measure VARCHAR(20) DEFAULT 'pieces',
    weight DECIMAL(8,2),
    dimensions VARCHAR(50),
    image_url VARCHAR(255),
    has_expiry BOOLEAN DEFAULT FALSE,
    shelf_life_days INT DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    is_active BOOLEAN DEFAULT TRUE,
    FOREIGN KEY (category_id) REFERENCES categories(id),
    FOREIGN KEY (supplier_id) REFERENCES suppliers(id)
);

-- Inventory table for tracking stock levels per branch
CREATE TABLE inventory (
    id INT PRIMARY KEY AUTO_INCREMENT,
    product_id INT NOT NULL,
    branch_id INT NOT NULL,
    quantity_available INT NOT NULL DEFAULT 0,
    quantity_reserved INT NOT NULL DEFAULT 0,
    quantity_damaged INT NOT NULL DEFAULT 0,
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    updated_by INT,
    UNIQUE KEY unique_product_branch (product_id, branch_id),
    FOREIGN KEY (product_id) REFERENCES products(id),
    FOREIGN KEY (branch_id) REFERENCES branches(id),
    FOREIGN KEY (updated_by) REFERENCES users(id)
);

-- Inventory batches for expiry tracking
CREATE TABLE inventory_batches (
    id INT PRIMARY KEY AUTO_INCREMENT,
    product_id INT NOT NULL,
    branch_id INT NOT NULL,
    batch_number VARCHAR(50) NOT NULL,
    quantity INT NOT NULL,
    cost_price DECIMAL(10,2),
    expiry_date DATE,
    received_date DATE NOT NULL,
    supplier_id INT,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id),
    FOREIGN KEY (branch_id) REFERENCES branches(id),
    FOREIGN KEY (supplier_id) REFERENCES suppliers(id)
);

-- Transaction types
CREATE TABLE transaction_types (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(50) NOT NULL,
    code VARCHAR(20) UNIQUE NOT NULL,
    description TEXT
);

-- Insert default transaction types
INSERT INTO transaction_types (name, code, description) VALUES
('Sale', 'SALE', 'Product sold to customer'),
('Purchase', 'PURCHASE', 'Product purchased from supplier'),
('Transfer In', 'TRANSFER_IN', 'Product transferred from another branch'),
('Transfer Out', 'TRANSFER_OUT', 'Product transferred to another branch'),
('Adjustment', 'ADJUSTMENT', 'Stock adjustment (damage, loss, found)'),
('Return', 'RETURN', 'Product returned by customer');

-- Transactions table for all inventory movements
CREATE TABLE transactions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    transaction_type_id INT NOT NULL,
    product_id INT NOT NULL,
    branch_id INT NOT NULL,
    batch_id INT,
    quantity INT NOT NULL,
    unit_price DECIMAL(10,2),
    total_amount DECIMAL(12,2),
    reference_number VARCHAR(100),
    notes TEXT,
    transaction_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by INT NOT NULL,
    approved_by INT,
    from_branch_id INT, -- For transfers
    to_branch_id INT,   -- For transfers
    customer_info JSON, -- For sales
    supplier_info JSON, -- For purchases
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (transaction_type_id) REFERENCES transaction_types(id),
    FOREIGN KEY (product_id) REFERENCES products(id),
    FOREIGN KEY (branch_id) REFERENCES branches(id),
    FOREIGN KEY (batch_id) REFERENCES inventory_batches(id),
    FOREIGN KEY (created_by) REFERENCES users(id),
    FOREIGN KEY (approved_by) REFERENCES users(id),
    FOREIGN KEY (from_branch_id) REFERENCES branches(id),
    FOREIGN KEY (to_branch_id) REFERENCES branches(id)
);

-- Alerts table for notifications
CREATE TABLE alerts (
    id INT PRIMARY KEY AUTO_INCREMENT,
    type ENUM('low_stock', 'expiry_warning', 'expired', 'transfer_request', 'system') NOT NULL,
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    product_id INT,
    branch_id INT,
    priority ENUM('low', 'medium', 'high', 'critical') DEFAULT 'medium',
    is_read BOOLEAN DEFAULT FALSE,
    assigned_to INT,
    created_by INT,
    expires_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    read_at TIMESTAMP NULL,
    FOREIGN KEY (product_id) REFERENCES products(id),
    FOREIGN KEY (branch_id) REFERENCES branches(id),
    FOREIGN KEY (assigned_to) REFERENCES users(id),
    FOREIGN KEY (created_by) REFERENCES users(id)
);

-- Transfer requests table
CREATE TABLE transfer_requests (
    id INT PRIMARY KEY AUTO_INCREMENT,
    product_id INT NOT NULL,
    from_branch_id INT NOT NULL,
    to_branch_id INT NOT NULL,
    requested_quantity INT NOT NULL,
    approved_quantity INT DEFAULT 0,
    status ENUM('pending', 'approved', 'rejected', 'completed', 'cancelled') DEFAULT 'pending',
    reason TEXT,
    requested_by INT NOT NULL,
    approved_by INT,
    requested_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    approved_date TIMESTAMP NULL,
    completed_date TIMESTAMP NULL,
    notes TEXT,
    FOREIGN KEY (product_id) REFERENCES products(id),
    FOREIGN KEY (from_branch_id) REFERENCES branches(id),
    FOREIGN KEY (to_branch_id) REFERENCES branches(id),
    FOREIGN KEY (requested_by) REFERENCES users(id),
    FOREIGN KEY (approved_by) REFERENCES users(id)
);

-- System settings table
CREATE TABLE system_settings (
    id INT PRIMARY KEY AUTO_INCREMENT,
    setting_key VARCHAR(100) UNIQUE NOT NULL,
    setting_value TEXT,
    description TEXT,
    updated_by INT,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (updated_by) REFERENCES users(id)
);

-- Insert default system settings
INSERT INTO system_settings (setting_key, setting_value, description) VALUES
('low_stock_threshold_days', '7', 'Days before low stock alert'),
('expiry_warning_days', '30', 'Days before expiry warning'),
('auto_reorder_enabled', 'false', 'Enable automatic reorder suggestions'),
('currency_symbol', '$', 'Default currency symbol'),
('timezone', 'UTC', 'System timezone'),
('company_name', 'Multi-Branch Inventory Co.', 'Company name'),
('max_file_upload_size', '5', 'Maximum file upload size in MB');

-- Add foreign key constraints
ALTER TABLE users ADD FOREIGN KEY (branch_id) REFERENCES branches(id);
ALTER TABLE branches ADD FOREIGN KEY (manager_id) REFERENCES users(id);

-- Create indexes for better performance
CREATE INDEX idx_products_sku ON products(sku);
CREATE INDEX idx_products_name ON products(name);
CREATE INDEX idx_inventory_product_branch ON inventory(product_id, branch_id);
CREATE INDEX idx_transactions_date ON transactions(transaction_date);
CREATE INDEX idx_transactions_product ON transactions(product_id);
CREATE INDEX idx_transactions_branch ON transactions(branch_id);
CREATE INDEX idx_alerts_type_priority ON alerts(type, priority);
CREATE INDEX idx_alerts_branch ON alerts(branch_id);
CREATE INDEX idx_batches_expiry ON inventory_batches(expiry_date);
CREATE INDEX idx_batches_product_branch ON inventory_batches(product_id, branch_id);

-- Create views for common queries
CREATE VIEW v_current_stock AS
SELECT 
    p.id as product_id,
    p.name as product_name,
    p.sku,
    b.id as branch_id,
    b.name as branch_name,
    b.code as branch_code,
    i.quantity_available,
    i.quantity_reserved,
    i.quantity_damaged,
    (i.quantity_available - i.quantity_reserved) as available_for_sale,
    p.min_stock_level,
    p.reorder_point,
    CASE 
        WHEN i.quantity_available <= p.min_stock_level THEN 'Low Stock'
        WHEN i.quantity_available <= p.reorder_point THEN 'Reorder Soon'
        ELSE 'Normal'
    END as stock_status
FROM products p
JOIN inventory i ON p.id = i.product_id
JOIN branches b ON i.branch_id = b.id
WHERE p.is_active = TRUE AND b.is_active = TRUE;

CREATE VIEW v_expiring_products AS
SELECT 
    ib.id as batch_id,
    p.id as product_id,
    p.name as product_name,
    p.sku,
    b.id as branch_id,
    b.name as branch_name,
    ib.batch_number,
    ib.quantity,
    ib.expiry_date,
    DATEDIFF(ib.expiry_date, CURDATE()) as days_to_expiry,
    CASE 
        WHEN ib.expiry_date < CURDATE() THEN 'Expired'
        WHEN DATEDIFF(ib.expiry_date, CURDATE()) <= 7 THEN 'Critical'
        WHEN DATEDIFF(ib.expiry_date, CURDATE()) <= 30 THEN 'Warning'
        ELSE 'Normal'
    END as expiry_status
FROM inventory_batches ib
JOIN products p ON ib.product_id = p.id
JOIN branches b ON ib.branch_id = b.id
WHERE p.has_expiry = TRUE 
AND ib.quantity > 0
AND p.is_active = TRUE 
AND b.is_active = TRUE
ORDER BY ib.expiry_date ASC;