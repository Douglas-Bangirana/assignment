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
    
    // Get expiring products (placeholder - would need expiry_date field)
    // For now, we'll return empty array since we don't have expiry dates in the schema
    $products = [];
    
    // If you add expiry_date to products table, use this query:
    /*
    $stmt = $pdo->prepare("
        SELECT 
            p.id,
            p.name,
            p.sku,
            p.expiry_date,
            i.quantity,
            b.name as branch_name,
            c.name as category_name
        FROM products p
        JOIN inventory i ON p.id = i.product_id
        JOIN branches b ON i.branch_id = b.id
        LEFT JOIN categories c ON p.category_id = c.id
        WHERE p.expiry_date BETWEEN NOW() AND DATE_ADD(NOW(), INTERVAL 30 DAY)
        AND p.status = 'active' $branchFilter
        ORDER BY p.expiry_date ASC
        LIMIT 10
    ");
    $stmt->execute($params);
    $products = $stmt->fetchAll();
    */
    
    // Format products for display
    $formattedProducts = array_map(function($product) {
        return [
            'id' => $product['id'],
            'name' => $product['name'],
            'sku' => $product['sku'],
            'expiry_date' => $product['expiry_date'] ?? null,
            'quantity' => $product['quantity'],
            'branch_name' => $product['branch_name'],
            'category_name' => $product['category_name']
        ];
    }, $products);
    
    jsonResponse([
        'success' => true,
        'products' => $formattedProducts
    ]);
    
} catch (Exception $e) {
    logError('Expiring products error: ' . $e->getMessage());
    jsonResponse([
        'success' => false,
        'message' => 'Error loading expiring products'
    ], 500);
}
?>