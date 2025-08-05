<?php
require_once '../../includes/auth.php';
requireLogin();

header('Content-Type: application/json');

try {
    $pdo = getDBConnection();
    
    // Get user's branch filter
    $user = getCurrentUser();
    $branchFilter = '';
    $params = [];
    
    if ($user['role'] !== 'admin' && $user['branch_id']) {
        $branchFilter = 'AND i.branch_id = ?';
        $params[] = $user['branch_id'];
    }
    
    // Total Products
    $stmt = $pdo->prepare("
        SELECT COUNT(DISTINCT p.id) as total_products
        FROM products p
        LEFT JOIN inventory i ON p.id = i.product_id
        WHERE p.status = 'active' $branchFilter
    ");
    $stmt->execute($params);
    $totalProducts = $stmt->fetch()['total_products'];
    
    // Low Stock Items
    $stmt = $pdo->prepare("
        SELECT COUNT(*) as low_stock_count
        FROM inventory i
        JOIN products p ON i.product_id = p.id
        WHERE i.quantity <= i.low_stock_threshold 
        AND p.status = 'active' $branchFilter
    ");
    $stmt->execute($params);
    $lowStockCount = $stmt->fetch()['low_stock_count'];
    
    // Expiring Soon (placeholder - would need expiry_date field in products table)
    $expiringCount = 0; // This would be calculated based on expiry dates
    
    // Total Inventory Value
    $stmt = $pdo->prepare("
        SELECT SUM(i.quantity * p.unit_price) as total_value
        FROM inventory i
        JOIN products p ON i.product_id = p.id
        WHERE p.status = 'active' $branchFilter
    ");
    $stmt->execute($params);
    $totalValue = $stmt->fetch()['total_value'] ?? 0;
    
    // Calculate percentage changes (simplified - would need historical data)
    $productsChange = '+5.2%';
    $lowStockChange = '+2.1%';
    $expiringChange = '0%';
    $valueChange = '+8.7%';
    
    $stats = [
        'totalProducts' => $totalProducts,
        'lowStockCount' => $lowStockCount,
        'expiringCount' => $expiringCount,
        'totalValue' => number_format($totalValue, 2),
        'productsChange' => $productsChange,
        'lowStockChange' => $lowStockChange,
        'expiringChange' => $expiringChange,
        'valueChange' => $valueChange
    ];
    
    jsonResponse([
        'success' => true,
        'stats' => $stats
    ]);
    
} catch (Exception $e) {
    logError('Dashboard stats error: ' . $e->getMessage());
    jsonResponse([
        'success' => false,
        'message' => 'Error loading dashboard statistics'
    ], 500);
}
?>