<?php
// Setup script for InventoryPro
// This script helps configure the system and create initial data

require_once 'includes/auth.php';

// Check if system is already set up
$pdo = getDBConnection();
$stmt = $pdo->query("SELECT COUNT(*) as count FROM users");
$result = $stmt->fetch();

if ($result['count'] > 0) {
    echo "System is already set up. Please go to <a href='login.php'>login.php</a> to access the system.";
    exit();
}

// Handle setup form submission
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    try {
        // Create default categories
        $categories = [
            ['name' => 'Electronics', 'description' => 'Electronic devices and accessories'],
            ['name' => 'Clothing', 'description' => 'Apparel and fashion items'],
            ['name' => 'Books', 'description' => 'Books and publications'],
            ['name' => 'Home & Garden', 'description' => 'Home improvement and garden supplies'],
            ['name' => 'Sports', 'description' => 'Sports equipment and accessories'],
            ['name' => 'Food & Beverages', 'description' => 'Food and beverage products'],
            ['name' => 'Health & Beauty', 'description' => 'Health and beauty products'],
            ['name' => 'Automotive', 'description' => 'Automotive parts and accessories']
        ];

        $stmt = $pdo->prepare("INSERT INTO categories (name, description) VALUES (?, ?)");
        foreach ($categories as $category) {
            $stmt->execute([$category['name'], $category['description']]);
        }

        // Create default branches
        $branches = [
            ['name' => 'Main Branch', 'location' => '123 Main Street, City, State 12345'],
            ['name' => 'North Branch', 'location' => '456 North Avenue, City, State 12345'],
            ['name' => 'South Branch', 'location' => '789 South Road, City, State 12345']
        ];

        $stmt = $pdo->prepare("INSERT INTO branches (name, location) VALUES (?, ?)");
        foreach ($branches as $branch) {
            $stmt->execute([$branch['name'], $branch['location']]);
        }

        // Create sample products
        $products = [
            [
                'name' => 'Laptop Computer',
                'sku' => 'LAP001',
                'barcode' => '1234567890123',
                'category_id' => 1,
                'description' => 'High-performance laptop computer',
                'unit_price' => 999.99,
                'cost_price' => 750.00
            ],
            [
                'name' => 'T-Shirt',
                'sku' => 'TSH001',
                'barcode' => '1234567890124',
                'category_id' => 2,
                'description' => 'Cotton t-shirt',
                'unit_price' => 19.99,
                'cost_price' => 12.00
            ],
            [
                'name' => 'Programming Book',
                'sku' => 'BK001',
                'barcode' => '1234567890125',
                'category_id' => 3,
                'description' => 'Learn programming fundamentals',
                'unit_price' => 49.99,
                'cost_price' => 30.00
            ],
            [
                'name' => 'Garden Tool Set',
                'sku' => 'GARD001',
                'barcode' => '1234567890126',
                'category_id' => 4,
                'description' => 'Complete garden tool set',
                'unit_price' => 89.99,
                'cost_price' => 60.00
            ],
            [
                'name' => 'Basketball',
                'sku' => 'SPORT001',
                'barcode' => '1234567890127',
                'category_id' => 5,
                'description' => 'Official size basketball',
                'unit_price' => 29.99,
                'cost_price' => 20.00
            ]
        ];

        $stmt = $pdo->prepare("
            INSERT INTO products (name, sku, barcode, category_id, description, unit_price, cost_price) 
            VALUES (?, ?, ?, ?, ?, ?, ?)
        ");
        foreach ($products as $product) {
            $stmt->execute([
                $product['name'],
                $product['sku'],
                $product['barcode'],
                $product['category_id'],
                $product['description'],
                $product['unit_price'],
                $product['cost_price']
            ]);
        }

        // Create sample inventory
        $inventory = [
            ['product_id' => 1, 'branch_id' => 1, 'quantity' => 10, 'low_stock_threshold' => 5],
            ['product_id' => 1, 'branch_id' => 2, 'quantity' => 8, 'low_stock_threshold' => 5],
            ['product_id' => 2, 'branch_id' => 1, 'quantity' => 50, 'low_stock_threshold' => 20],
            ['product_id' => 2, 'branch_id' => 2, 'quantity' => 35, 'low_stock_threshold' => 20],
            ['product_id' => 3, 'branch_id' => 1, 'quantity' => 25, 'low_stock_threshold' => 10],
            ['product_id' => 4, 'branch_id' => 1, 'quantity' => 15, 'low_stock_threshold' => 8],
            ['product_id' => 5, 'branch_id' => 1, 'quantity' => 30, 'low_stock_threshold' => 15],
            ['product_id' => 5, 'branch_id' => 2, 'quantity' => 12, 'low_stock_threshold' => 15]
        ];

        $stmt = $pdo->prepare("
            INSERT INTO inventory (product_id, branch_id, quantity, low_stock_threshold) 
            VALUES (?, ?, ?, ?)
        ");
        foreach ($inventory as $item) {
            $stmt->execute([
                $item['product_id'],
                $item['branch_id'],
                $item['quantity'],
                $item['low_stock_threshold']
            ]);
        }

        // Create sample transactions
        $transactions = [
            ['type' => 'purchase', 'product_id' => 1, 'branch_id' => 1, 'quantity' => 5, 'unit_price' => 750.00, 'total_amount' => 3750.00, 'user_id' => 1],
            ['type' => 'sale', 'product_id' => 1, 'branch_id' => 1, 'quantity' => 2, 'unit_price' => 999.99, 'total_amount' => 1999.98, 'user_id' => 1],
            ['type' => 'purchase', 'product_id' => 2, 'branch_id' => 1, 'quantity' => 100, 'unit_price' => 12.00, 'total_amount' => 1200.00, 'user_id' => 1],
            ['type' => 'sale', 'product_id' => 2, 'branch_id' => 1, 'quantity' => 10, 'unit_price' => 19.99, 'total_amount' => 199.90, 'user_id' => 1],
            ['type' => 'transfer', 'product_id' => 1, 'branch_id' => 1, 'quantity' => 3, 'unit_price' => 0, 'total_amount' => 0, 'user_id' => 1]
        ];

        $stmt = $pdo->prepare("
            INSERT INTO transactions (type, product_id, branch_id, quantity, unit_price, total_amount, user_id) 
            VALUES (?, ?, ?, ?, ?, ?, ?)
        ");
        foreach ($transactions as $transaction) {
            $stmt->execute([
                $transaction['type'],
                $transaction['product_id'],
                $transaction['branch_id'],
                $transaction['quantity'],
                $transaction['unit_price'],
                $transaction['total_amount'],
                $transaction['user_id']
            ]);
        }

        // Create sample suppliers
        $suppliers = [
            ['name' => 'Tech Supplies Inc.', 'contact_person' => 'John Smith', 'email' => 'john@techsupplies.com', 'phone' => '555-123-4567', 'address' => '123 Tech Street, Tech City, TC 12345'],
            ['name' => 'Fashion Wholesale', 'contact_person' => 'Sarah Johnson', 'email' => 'sarah@fashionwholesale.com', 'phone' => '555-234-5678', 'address' => '456 Fashion Ave, Style City, SC 12345'],
            ['name' => 'Book Distributors', 'contact_person' => 'Mike Wilson', 'email' => 'mike@bookdistributors.com', 'phone' => '555-345-6789', 'address' => '789 Book Lane, Read City, RC 12345']
        ];

        $stmt = $pdo->prepare("
            INSERT INTO suppliers (name, contact_person, email, phone, address) 
            VALUES (?, ?, ?, ?, ?)
        ");
        foreach ($suppliers as $supplier) {
            $stmt->execute([
                $supplier['name'],
                $supplier['contact_person'],
                $supplier['email'],
                $supplier['phone'],
                $supplier['address']
            ]);
        }

        echo "<div style='text-align: center; padding: 50px;'>";
        echo "<h1>✅ Setup Complete!</h1>";
        echo "<p>The inventory management system has been successfully set up with sample data.</p>";
        echo "<p><strong>Default Admin Credentials:</strong></p>";
        echo "<p>Email: admin@inventory.com<br>Password: admin123</p>";
        echo "<p><a href='login.php' style='background: #667eea; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; display: inline-block; margin-top: 20px;'>Go to Login</a></p>";
        echo "</div>";

    } catch (Exception $e) {
        echo "<div style='text-align: center; padding: 50px;'>";
        echo "<h1>❌ Setup Error</h1>";
        echo "<p>Error during setup: " . htmlspecialchars($e->getMessage()) . "</p>";
        echo "<p>Please check your database configuration and try again.</p>";
        echo "</div>";
    }
    exit();
}
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>InventoryPro Setup</title>
    <link rel="stylesheet" href="assets/css/style.css">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
</head>
<body class="login-page">
    <div class="login-container">
        <div class="login-card">
            <div class="login-header">
                <div class="logo">
                    <i class="fas fa-boxes"></i>
                    <span>InventoryPro</span>
                </div>
                <h1>System Setup</h1>
                <p>Welcome to InventoryPro! Let's get your system configured.</p>
            </div>
            
            <div class="setup-info">
                <h3>What will be created:</h3>
                <ul>
                    <li><i class="fas fa-check"></i> Default admin user</li>
                    <li><i class="fas fa-check"></i> Sample product categories</li>
                    <li><i class="fas fa-check"></i> Sample branches</li>
                    <li><i class="fas fa-check"></i> Sample products</li>
                    <li><i class="fas fa-check"></i> Sample inventory</li>
                    <li><i class="fas fa-check"></i> Sample transactions</li>
                    <li><i class="fas fa-check"></i> Sample suppliers</li>
                </ul>
            </div>
            
            <form method="POST" class="setup-form">
                <div class="setup-warning">
                    <i class="fas fa-exclamation-triangle"></i>
                    <p><strong>Warning:</strong> This will create sample data. Only run this on a fresh installation.</p>
                </div>
                
                <button type="submit" class="btn btn-primary btn-block">
                    <i class="fas fa-rocket"></i>
                    Start Setup
                </button>
            </form>
            
            <div class="setup-footer">
                <p><strong>Default Admin Credentials:</strong></p>
                <div class="demo-credentials">
                    <div class="credential">
                        <strong>Email:</strong> admin@inventory.com
                    </div>
                    <div class="credential">
                        <strong>Password:</strong> admin123
                    </div>
                </div>
            </div>
        </div>
        
        <div class="login-background">
            <div class="background-pattern"></div>
            <div class="background-overlay"></div>
        </div>
    </div>
</body>
</html>

<style>
.setup-info {
    background: #f7fafc;
    border-radius: 8px;
    padding: 20px;
    margin-bottom: 20px;
}

.setup-info h3 {
    margin-bottom: 15px;
    color: #2d3748;
}

.setup-info ul {
    list-style: none;
    padding: 0;
}

.setup-info li {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 8px;
    color: #4a5568;
}

.setup-info i {
    color: #38a169;
}

.setup-warning {
    background: #fef5e7;
    border: 1px solid #fbd38d;
    border-radius: 8px;
    padding: 16px;
    margin-bottom: 20px;
    display: flex;
    align-items: center;
    gap: 12px;
    color: #d69e2e;
}

.setup-warning i {
    font-size: 18px;
}

.setup-footer {
    margin-top: 30px;
    padding-top: 20px;
    border-top: 1px solid #e2e8f0;
    text-align: center;
}

.setup-footer p {
    color: #718096;
    margin-bottom: 12px;
    font-size: 14px;
}
</style>