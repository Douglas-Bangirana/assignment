-- Sample data for Inventory Management System

-- Insert branches
INSERT INTO branches (name, code, country, city, address, phone, email, is_active) VALUES
('New York Branch', 'NYC', 'USA', 'New York', '123 Broadway, New York, NY 10001', '+1-212-555-0100', 'nyc@inventorypro.com', TRUE),
('London Branch', 'LON', 'UK', 'London', '456 Oxford Street, London W1A 0AB', '+44-20-7946-0958', 'london@inventorypro.com', TRUE),
('Tokyo Branch', 'TKY', 'Japan', 'Tokyo', '789 Shibuya, Tokyo 150-0002', '+81-3-1234-5678', 'tokyo@inventorypro.com', TRUE),
('Sydney Branch', 'SYD', 'Australia', 'Sydney', '321 George Street, Sydney NSW 2000', '+61-2-9876-5432', 'sydney@inventorypro.com', TRUE);

-- Insert categories
INSERT INTO categories (name, description, is_active) VALUES
('Electronics', 'Electronic devices and components', TRUE),
('Clothing', 'Apparel and fashion items', TRUE),
('Food & Beverages', 'Food products and drinks', TRUE),
('Books', 'Books and publications', TRUE),
('Home & Garden', 'Home improvement and garden supplies', TRUE),
('Sports & Recreation', 'Sports equipment and recreational items', TRUE),
('Health & Beauty', 'Health care and beauty products', TRUE),
('Automotive', 'Car parts and automotive supplies', TRUE);

-- Insert suppliers
INSERT INTO suppliers (name, contact_person, email, phone, address, country, is_active) VALUES
('TechCorp Solutions', 'John Smith', 'john@techcorp.com', '+1-555-0101', '100 Tech Drive, Silicon Valley, CA', 'USA', TRUE),
('Fashion Forward Ltd', 'Sarah Johnson', 'sarah@fashionforward.co.uk', '+44-20-1234-5678', '25 Fashion Street, London', 'UK', TRUE),
('Global Foods Inc', 'Mike Chen', 'mike@globalfoods.com', '+1-555-0202', '500 Food Plaza, Chicago, IL', 'USA', TRUE),
('BookWorld Publishers', 'Emma Wilson', 'emma@bookworld.com', '+1-555-0303', '200 Literature Lane, Boston, MA', 'USA', TRUE),
('HomeStyle Supplies', 'David Brown', 'david@homestyle.com', '+1-555-0404', '75 Home Avenue, Denver, CO', 'USA', TRUE),
('SportMax Equipment', 'Lisa Garcia', 'lisa@sportmax.com', '+1-555-0505', '300 Sports Blvd, Miami, FL', 'USA', TRUE),
('HealthPlus Products', 'Robert Taylor', 'robert@healthplus.com', '+1-555-0606', '150 Wellness Way, Seattle, WA', 'USA', TRUE),
('AutoParts Direct', 'Jennifer Lee', 'jennifer@autoparts.com', '+1-555-0707', '400 Motor Street, Detroit, MI', 'USA', TRUE);

-- Insert users
INSERT INTO users (username, email, password, role, branch_id, first_name, last_name, phone, is_active) VALUES
-- Manager (can access all branches)
('admin', 'admin@inventorypro.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'manager', 1, 'Admin', 'User', '+1-555-0001', TRUE),

-- Branch managers
('manager_nyc', 'manager.nyc@inventorypro.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'manager', 1, 'Alice', 'Manager', '+1-212-555-0001', TRUE),
('manager_lon', 'manager.london@inventorypro.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'manager', 2, 'Bob', 'Smith', '+44-20-7946-0001', TRUE),
('manager_tky', 'manager.tokyo@inventorypro.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'manager', 3, 'Yuki', 'Tanaka', '+81-3-1234-0001', TRUE),
('manager_syd', 'manager.sydney@inventorypro.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'manager', 4, 'Chris', 'Wilson', '+61-2-9876-0001', TRUE),

-- Employees
('employee', 'employee@inventorypro.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'employee', 1, 'Employee', 'User', '+1-555-0002', TRUE),
('emp_nyc_1', 'emp1.nyc@inventorypro.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'employee', 1, 'John', 'Doe', '+1-212-555-0002', TRUE),
('emp_nyc_2', 'emp2.nyc@inventorypro.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'employee', 1, 'Jane', 'Smith', '+1-212-555-0003', TRUE),
('emp_lon_1', 'emp1.london@inventorypro.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'employee', 2, 'Tom', 'Brown', '+44-20-7946-0002', TRUE),
('emp_lon_2', 'emp2.london@inventorypro.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'employee', 2, 'Emma', 'Davis', '+44-20-7946-0003', TRUE),
('emp_tky_1', 'emp1.tokyo@inventorypro.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'employee', 3, 'Hiroshi', 'Sato', '+81-3-1234-0002', TRUE),
('emp_tky_2', 'emp2.tokyo@inventorypro.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'employee', 3, 'Sakura', 'Yamamoto', '+81-3-1234-0003', TRUE),
('emp_syd_1', 'emp1.sydney@inventorypro.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'employee', 4, 'Matt', 'Johnson', '+61-2-9876-0002', TRUE),
('emp_syd_2', 'emp2.sydney@inventorypro.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'employee', 4, 'Sophie', 'Miller', '+61-2-9876-0003', TRUE);

-- Update branch managers
UPDATE branches SET manager_id = 2 WHERE id = 1;
UPDATE branches SET manager_id = 3 WHERE id = 2;
UPDATE branches SET manager_id = 4 WHERE id = 3;
UPDATE branches SET manager_id = 5 WHERE id = 4;

-- Insert products
INSERT INTO products (name, sku, barcode, description, category_id, supplier_id, unit_price, cost_price, min_stock_level, max_stock_level, reorder_point, unit_of_measure, has_expiry, shelf_life_days, is_active) VALUES
-- Electronics
('iPhone 15 Pro', 'IPHONE15PRO', '123456789012', 'Latest iPhone model with advanced features', 1, 1, 999.99, 750.00, 5, 100, 10, 'pieces', FALSE, NULL, TRUE),
('Samsung Galaxy S24', 'GALAXY-S24', '123456789013', 'Premium Android smartphone', 1, 1, 899.99, 650.00, 5, 100, 10, 'pieces', FALSE, NULL, TRUE),
('MacBook Air M3', 'MBA-M3-15', '123456789014', '15-inch MacBook Air with M3 chip', 1, 1, 1299.99, 950.00, 3, 50, 5, 'pieces', FALSE, NULL, TRUE),
('Dell XPS 13', 'DELL-XPS13', '123456789015', 'Ultra-portable business laptop', 1, 1, 1199.99, 850.00, 3, 50, 5, 'pieces', FALSE, NULL, TRUE),
('iPad Pro 12.9', 'IPAD-PRO-129', '123456789016', 'Professional tablet for creative work', 1, 1, 1099.99, 800.00, 5, 75, 8, 'pieces', FALSE, NULL, TRUE),

-- Clothing
('Men\'s Cotton T-Shirt', 'TSHIRT-M-COT', '223456789012', 'Comfortable cotton t-shirt for men', 2, 2, 29.99, 15.00, 20, 500, 50, 'pieces', FALSE, NULL, TRUE),
('Women\'s Jeans', 'JEANS-W-BLUE', '223456789013', 'Classic blue jeans for women', 2, 2, 79.99, 35.00, 15, 300, 30, 'pieces', FALSE, NULL, TRUE),
('Winter Jacket', 'JACKET-WINTER', '223456789014', 'Warm winter jacket with hood', 2, 2, 149.99, 75.00, 10, 200, 20, 'pieces', FALSE, NULL, TRUE),
('Running Shoes', 'SHOES-RUN-42', '223456789015', 'Professional running shoes size 42', 2, 2, 129.99, 65.00, 8, 150, 15, 'pairs', FALSE, NULL, TRUE),
('Business Suit', 'SUIT-BUS-M', '223456789016', 'Professional business suit for men', 2, 2, 399.99, 200.00, 5, 100, 10, 'pieces', FALSE, NULL, TRUE),

-- Food & Beverages
('Organic Coffee Beans', 'COFFEE-ORG-1KG', '323456789012', 'Premium organic coffee beans 1kg', 3, 3, 24.99, 12.00, 25, 1000, 50, 'kg', TRUE, 365, TRUE),
('Green Tea', 'TEA-GREEN-100', '323456789013', 'Premium green tea 100 bags', 3, 3, 15.99, 8.00, 30, 500, 60, 'boxes', TRUE, 730, TRUE),
('Whole Wheat Bread', 'BREAD-WW-500G', '323456789014', 'Fresh whole wheat bread 500g', 3, 3, 3.99, 2.00, 50, 200, 100, 'loaves', TRUE, 7, TRUE),
('Fresh Milk', 'MILK-FRESH-1L', '323456789015', 'Fresh whole milk 1 liter', 3, 3, 2.99, 1.50, 100, 500, 200, 'liters', TRUE, 14, TRUE),
('Energy Drink', 'ENERGY-DRINK', '323456789016', 'High energy sports drink 500ml', 3, 3, 2.49, 1.20, 200, 2000, 400, 'bottles', TRUE, 180, TRUE),

-- Books
('Programming Guide', 'BOOK-PROG-2024', '423456789012', 'Complete programming guide 2024 edition', 4, 4, 49.99, 25.00, 10, 200, 20, 'pieces', FALSE, NULL, TRUE),
('Business Strategy', 'BOOK-BIZ-STRAT', '423456789013', 'Modern business strategy handbook', 4, 4, 39.99, 20.00, 15, 300, 30, 'pieces', FALSE, NULL, TRUE),
('Cooking Masterclass', 'BOOK-COOK-MC', '423456789014', 'Professional cooking techniques', 4, 4, 29.99, 15.00, 20, 400, 40, 'pieces', FALSE, NULL, TRUE),
('History of Art', 'BOOK-ART-HIST', '423456789015', 'Comprehensive art history book', 4, 4, 59.99, 30.00, 8, 150, 15, 'pieces', FALSE, NULL, TRUE),
('Science Encyclopedia', 'BOOK-SCI-ENC', '423456789016', 'Complete science encyclopedia', 4, 4, 79.99, 40.00, 5, 100, 10, 'pieces', FALSE, NULL, TRUE),

-- Home & Garden
('LED Light Bulb', 'LED-BULB-10W', '523456789012', 'Energy efficient LED bulb 10W', 5, 5, 12.99, 6.00, 50, 1000, 100, 'pieces', FALSE, NULL, TRUE),
('Garden Hose', 'HOSE-GARDEN-15M', '523456789013', 'Flexible garden hose 15 meters', 5, 5, 34.99, 18.00, 20, 200, 40, 'pieces', FALSE, NULL, TRUE),
('Tool Set', 'TOOLS-SET-50PC', '523456789014', 'Complete tool set 50 pieces', 5, 5, 89.99, 45.00, 10, 100, 20, 'sets', FALSE, NULL, TRUE),
('Paint Brush Set', 'BRUSH-PAINT-SET', '523456789015', 'Professional paint brush set', 5, 5, 19.99, 10.00, 25, 300, 50, 'sets', FALSE, NULL, TRUE),
('Lawn Mower', 'MOWER-ELECTRIC', '523456789016', 'Electric lawn mower with battery', 5, 5, 299.99, 150.00, 5, 50, 10, 'pieces', FALSE, NULL, TRUE);

-- Insert inventory for all branches
INSERT INTO inventory (product_id, branch_id, quantity_available, quantity_reserved, quantity_damaged, updated_by) VALUES
-- New York Branch
(1, 1, 25, 2, 0, 2), (2, 1, 30, 1, 0, 2), (3, 1, 15, 0, 0, 2), (4, 1, 20, 1, 0, 2), (5, 1, 18, 0, 0, 2),
(6, 1, 150, 5, 2, 2), (7, 1, 80, 3, 1, 2), (8, 1, 45, 2, 0, 2), (9, 1, 35, 1, 0, 2), (10, 1, 12, 0, 0, 2),
(11, 1, 200, 10, 5, 2), (12, 1, 180, 8, 2, 2), (13, 1, 95, 5, 0, 2), (14, 1, 250, 15, 5, 2), (15, 1, 400, 20, 10, 2),
(16, 1, 45, 2, 0, 2), (17, 1, 60, 3, 1, 2), (18, 1, 75, 4, 1, 2), (19, 1, 25, 1, 0, 2), (20, 1, 15, 0, 0, 2),
(21, 1, 300, 15, 5, 2), (22, 1, 120, 6, 2, 2), (23, 1, 80, 4, 1, 2), (24, 1, 150, 8, 3, 2), (25, 1, 8, 0, 0, 2),

-- London Branch
(1, 2, 20, 1, 0, 3), (2, 2, 25, 2, 0, 3), (3, 2, 12, 1, 0, 3), (4, 2, 18, 0, 0, 3), (5, 2, 22, 1, 0, 3),
(6, 2, 180, 8, 3, 3), (7, 2, 95, 4, 2, 3), (8, 2, 50, 3, 1, 3), (9, 2, 40, 2, 0, 3), (10, 2, 15, 1, 0, 3),
(11, 2, 180, 8, 3, 3), (12, 2, 160, 6, 4, 3), (13, 2, 110, 6, 2, 3), (14, 2, 280, 18, 7, 3), (15, 2, 350, 18, 8, 3),
(16, 2, 50, 3, 1, 3), (17, 2, 70, 4, 2, 3), (18, 2, 85, 5, 2, 3), (19, 2, 30, 2, 1, 3), (20, 2, 18, 1, 0, 3),
(21, 2, 320, 18, 7, 3), (22, 2, 140, 8, 3, 3), (23, 2, 90, 5, 2, 3), (24, 2, 170, 10, 4, 3), (25, 2, 10, 1, 0, 3),

-- Tokyo Branch
(1, 3, 18, 1, 0, 4), (2, 3, 28, 2, 0, 4), (3, 3, 10, 0, 0, 4), (4, 3, 15, 1, 0, 4), (5, 3, 20, 0, 0, 4),
(6, 3, 200, 12, 4, 4), (7, 3, 110, 6, 3, 4), (8, 3, 60, 4, 2, 4), (9, 3, 45, 3, 1, 4), (10, 3, 18, 1, 0, 4),
(11, 3, 220, 12, 6, 4), (12, 3, 190, 10, 5, 4), (13, 3, 120, 8, 3, 4), (14, 3, 300, 20, 8, 4), (15, 3, 380, 22, 12, 4),
(16, 3, 55, 4, 2, 4), (17, 3, 75, 5, 2, 4), (18, 3, 90, 6, 3, 4), (19, 3, 35, 2, 1, 4), (20, 3, 20, 1, 0, 4),
(21, 3, 350, 20, 8, 4), (22, 3, 160, 10, 4, 4), (23, 3, 100, 6, 3, 4), (24, 3, 180, 12, 5, 4), (25, 3, 12, 1, 0, 4),

-- Sydney Branch
(1, 4, 22, 2, 0, 5), (2, 4, 32, 3, 1, 5), (3, 4, 14, 1, 0, 5), (4, 4, 25, 2, 0, 5), (5, 4, 16, 0, 0, 5),
(6, 4, 170, 10, 3, 5), (7, 4, 100, 5, 2, 5), (8, 4, 55, 3, 1, 5), (9, 4, 38, 2, 0, 5), (10, 4, 20, 1, 0, 5),
(11, 4, 190, 9, 4, 5), (12, 4, 170, 7, 3, 5), (13, 4, 105, 5, 2, 5), (14, 4, 270, 16, 6, 5), (15, 4, 360, 19, 9, 5),
(16, 4, 48, 3, 1, 5), (17, 4, 65, 4, 1, 5), (18, 4, 80, 5, 2, 5), (19, 4, 28, 2, 0, 5), (20, 4, 16, 0, 0, 5),
(21, 4, 310, 17, 6, 5), (22, 4, 130, 7, 3, 5), (23, 4, 85, 4, 2, 5), (24, 4, 160, 9, 4, 5), (25, 4, 9, 0, 0, 5);

-- Insert inventory batches for products with expiry dates
INSERT INTO inventory_batches (product_id, branch_id, batch_number, quantity, cost_price, expiry_date, received_date, supplier_id) VALUES
-- Coffee beans batches
(11, 1, 'COFFEE-2024-001', 100, 12.00, '2024-12-31', '2024-01-15', 3),
(11, 1, 'COFFEE-2024-002', 100, 12.00, '2025-01-31', '2024-02-01', 3),
(11, 2, 'COFFEE-2024-003', 90, 12.00, '2024-12-31', '2024-01-15', 3),
(11, 2, 'COFFEE-2024-004', 90, 12.00, '2025-01-31', '2024-02-01', 3),
(11, 3, 'COFFEE-2024-005', 110, 12.00, '2024-12-31', '2024-01-15', 3),
(11, 3, 'COFFEE-2024-006', 110, 12.00, '2025-01-31', '2024-02-01', 3),
(11, 4, 'COFFEE-2024-007', 95, 12.00, '2024-12-31', '2024-01-15', 3),
(11, 4, 'COFFEE-2024-008', 95, 12.00, '2025-01-31', '2024-02-01', 3),

-- Green tea batches
(12, 1, 'TEA-2024-001', 90, 8.00, '2025-12-31', '2024-01-20', 3),
(12, 1, 'TEA-2024-002', 90, 8.00, '2026-01-31', '2024-02-05', 3),
(12, 2, 'TEA-2024-003', 80, 8.00, '2025-12-31', '2024-01-20', 3),
(12, 2, 'TEA-2024-004', 80, 8.00, '2026-01-31', '2024-02-05', 3),
(12, 3, 'TEA-2024-005', 95, 8.00, '2025-12-31', '2024-01-20', 3),
(12, 3, 'TEA-2024-006', 95, 8.00, '2026-01-31', '2024-02-05', 3),
(12, 4, 'TEA-2024-007', 85, 8.00, '2025-12-31', '2024-01-20', 3),
(12, 4, 'TEA-2024-008', 85, 8.00, '2026-01-31', '2024-02-05', 3),

-- Bread batches (short expiry)
(13, 1, 'BREAD-2024-050', 50, 2.00, CURDATE() + INTERVAL 5 DAY, CURDATE() - INTERVAL 2 DAY, 3),
(13, 1, 'BREAD-2024-051', 45, 2.00, CURDATE() + INTERVAL 6 DAY, CURDATE() - INTERVAL 1 DAY, 3),
(13, 2, 'BREAD-2024-052', 55, 2.00, CURDATE() + INTERVAL 5 DAY, CURDATE() - INTERVAL 2 DAY, 3),
(13, 2, 'BREAD-2024-053', 55, 2.00, CURDATE() + INTERVAL 6 DAY, CURDATE() - INTERVAL 1 DAY, 3),
(13, 3, 'BREAD-2024-054', 60, 2.00, CURDATE() + INTERVAL 5 DAY, CURDATE() - INTERVAL 2 DAY, 3),
(13, 3, 'BREAD-2024-055', 60, 2.00, CURDATE() + INTERVAL 6 DAY, CURDATE() - INTERVAL 1 DAY, 3),
(13, 4, 'BREAD-2024-056', 52, 2.00, CURDATE() + INTERVAL 5 DAY, CURDATE() - INTERVAL 2 DAY, 3),
(13, 4, 'BREAD-2024-057', 53, 2.00, CURDATE() + INTERVAL 6 DAY, CURDATE() - INTERVAL 1 DAY, 3),

-- Milk batches (very short expiry)
(14, 1, 'MILK-2024-100', 125, 1.50, CURDATE() + INTERVAL 10 DAY, CURDATE() - INTERVAL 4 DAY, 3),
(14, 1, 'MILK-2024-101', 125, 1.50, CURDATE() + INTERVAL 12 DAY, CURDATE() - INTERVAL 2 DAY, 3),
(14, 2, 'MILK-2024-102', 140, 1.50, CURDATE() + INTERVAL 10 DAY, CURDATE() - INTERVAL 4 DAY, 3),
(14, 2, 'MILK-2024-103', 140, 1.50, CURDATE() + INTERVAL 12 DAY, CURDATE() - INTERVAL 2 DAY, 3),
(14, 3, 'MILK-2024-104', 150, 1.50, CURDATE() + INTERVAL 10 DAY, CURDATE() - INTERVAL 4 DAY, 3),
(14, 3, 'MILK-2024-105', 150, 1.50, CURDATE() + INTERVAL 12 DAY, CURDATE() - INTERVAL 2 DAY, 3),
(14, 4, 'MILK-2024-106', 135, 1.50, CURDATE() + INTERVAL 10 DAY, CURDATE() - INTERVAL 4 DAY, 3),
(14, 4, 'MILK-2024-107', 135, 1.50, CURDATE() + INTERVAL 12 DAY, CURDATE() - INTERVAL 2 DAY, 3),

-- Energy drink batches
(15, 1, 'ENERGY-2024-200', 200, 1.20, CURDATE() + INTERVAL 150 DAY, CURDATE() - INTERVAL 30 DAY, 3),
(15, 1, 'ENERGY-2024-201', 200, 1.20, CURDATE() + INTERVAL 170 DAY, CURDATE() - INTERVAL 10 DAY, 3),
(15, 2, 'ENERGY-2024-202', 175, 1.20, CURDATE() + INTERVAL 150 DAY, CURDATE() - INTERVAL 30 DAY, 3),
(15, 2, 'ENERGY-2024-203', 175, 1.20, CURDATE() + INTERVAL 170 DAY, CURDATE() - INTERVAL 10 DAY, 3),
(15, 3, 'ENERGY-2024-204', 190, 1.20, CURDATE() + INTERVAL 150 DAY, CURDATE() - INTERVAL 30 DAY, 3),
(15, 3, 'ENERGY-2024-205', 190, 1.20, CURDATE() + INTERVAL 170 DAY, CURDATE() - INTERVAL 10 DAY, 3),
(15, 4, 'ENERGY-2024-206', 180, 1.20, CURDATE() + INTERVAL 150 DAY, CURDATE() - INTERVAL 30 DAY, 3),
(15, 4, 'ENERGY-2024-207', 180, 1.20, CURDATE() + INTERVAL 170 DAY, CURDATE() - INTERVAL 10 DAY, 3);

-- Insert sample transactions
INSERT INTO transactions (transaction_type_id, product_id, branch_id, quantity, unit_price, total_amount, reference_number, notes, created_by, transaction_date) VALUES
-- Recent sales
(1, 1, 1, -2, 999.99, 1999.98, 'SALE-2024-001', 'Customer purchase - iPhone 15 Pro', 7, NOW() - INTERVAL 1 HOUR),
(1, 6, 1, -10, 29.99, 299.90, 'SALE-2024-002', 'Bulk t-shirt order', 7, NOW() - INTERVAL 2 HOUR),
(1, 11, 2, -5, 24.99, 124.95, 'SALE-2024-003', 'Coffee beans sale', 9, NOW() - INTERVAL 3 HOUR),
(1, 2, 3, -1, 899.99, 899.99, 'SALE-2024-004', 'Samsung Galaxy sale', 11, NOW() - INTERVAL 4 HOUR),
(1, 13, 4, -20, 3.99, 79.80, 'SALE-2024-005', 'Fresh bread sale', 13, NOW() - INTERVAL 5 HOUR),

-- Recent purchases
(2, 1, 1, 10, 999.99, 9999.90, 'PUR-2024-001', 'iPhone 15 Pro restock', 2, NOW() - INTERVAL 1 DAY),
(2, 11, 2, 50, 24.99, 1249.50, 'PUR-2024-002', 'Coffee beans purchase', 3, NOW() - INTERVAL 2 DAY),
(2, 6, 3, 100, 29.99, 2999.00, 'PUR-2024-003', 'T-shirt inventory', 4, NOW() - INTERVAL 3 DAY),
(2, 14, 4, 200, 2.99, 598.00, 'PUR-2024-004', 'Fresh milk delivery', 5, NOW() - INTERVAL 4 DAY),

-- Inter-branch transfers
(4, 3, 1, -2, 1299.99, 0, 'TRANS-2024-001', 'Transfer to London branch', 2, NOW() - INTERVAL 6 HOUR),
(3, 3, 2, 2, 1299.99, 0, 'TRANS-2024-001', 'Transfer from New York branch', 2, NOW() - INTERVAL 6 HOUR),
(4, 7, 2, -5, 79.99, 0, 'TRANS-2024-002', 'Transfer to Tokyo branch', 3, NOW() - INTERVAL 12 HOUR),
(3, 7, 3, 5, 79.99, 0, 'TRANS-2024-002', 'Transfer from London branch', 3, NOW() - INTERVAL 12 HOUR);

-- Insert some alerts for demonstration
INSERT INTO alerts (type, title, message, product_id, branch_id, priority, is_read, created_by) VALUES
('low_stock', 'Low Stock Alert', 'MacBook Air M3 is running low in New York Branch. Current stock: 15', 3, 1, 'high', FALSE, 1),
('low_stock', 'Low Stock Alert', 'iPad Pro 12.9 is running low in Sydney Branch. Current stock: 16', 5, 4, 'high', FALSE, 1),
('expiry_warning', 'Expiry Warning', 'Whole Wheat Bread will expire in 5 days in New York Branch', 13, 1, 'medium', FALSE, 1),
('expiry_warning', 'Expiry Warning', 'Fresh Milk will expire in 10 days in London Branch', 14, 2, 'medium', FALSE, 1),
('low_stock', 'Reorder Alert', 'Business Suit stock is below reorder point in Tokyo Branch', 10, 3, 'medium', FALSE, 1),
('system', 'System Notification', 'Daily inventory sync completed successfully', NULL, NULL, 'low', TRUE, 1);

-- Insert transfer requests
INSERT INTO transfer_requests (product_id, from_branch_id, to_branch_id, requested_quantity, status, reason, requested_by, requested_date) VALUES
(1, 1, 2, 5, 'pending', 'High demand for iPhone 15 Pro in London', 9, NOW() - INTERVAL 2 HOUR),
(7, 3, 4, 10, 'pending', 'Need more jeans inventory in Sydney', 13, NOW() - INTERVAL 4 HOUR),
(21, 2, 1, 20, 'approved', 'LED bulbs needed for store renovation', 7, NOW() - INTERVAL 1 DAY),
(11, 4, 3, 15, 'completed', 'Coffee promotion in Tokyo branch', 11, NOW() - INTERVAL 3 DAY);

-- Password for all demo accounts is 'password123'
-- The hash above corresponds to 'password123' using PHP's password_hash() function