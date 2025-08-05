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
    
    // Get low stock alerts
    $stmt = $pdo->prepare("
        SELECT 
            i.id,
            i.quantity as current_quantity,
            i.low_stock_threshold,
            p.name as product_name,
            p.sku,
            b.name as branch_name,
            c.name as category_name
        FROM inventory i
        JOIN products p ON i.product_id = p.id
        JOIN branches b ON i.branch_id = b.id
        LEFT JOIN categories c ON p.category_id = c.id
        WHERE i.quantity <= i.low_stock_threshold 
        AND p.status = 'active' $branchFilter
        ORDER BY i.quantity ASC
        LIMIT 10
    ");
    $stmt->execute($params);
    $alerts = $stmt->fetchAll();
    
    // Format alerts for display
    $formattedAlerts = array_map(function($alert) {
        return [
            'id' => $alert['id'],
            'current_quantity' => $alert['current_quantity'],
            'low_stock_threshold' => $alert['low_stock_threshold'],
            'product_name' => $alert['product_name'],
            'sku' => $alert['sku'],
            'branch_name' => $alert['branch_name'],
            'category_name' => $alert['category_name']
        ];
    }, $alerts);
    
    jsonResponse([
        'success' => true,
        'alerts' => $formattedAlerts
    ]);
    
} catch (Exception $e) {
    logError('Low stock alerts error: ' . $e->getMessage());
    jsonResponse([
        'success' => false,
        'message' => 'Error loading low stock alerts'
    ], 500);
}
?>