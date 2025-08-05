<?php
require_once '../../includes/auth.php';
requireLogin();

// Only managers and admins can access branch overview
if (!isManager()) {
    jsonResponse([
        'success' => false,
        'message' => 'Access denied'
    ], 403);
}

header('Content-Type: application/json');

try {
    $pdo = getDBConnection();
    
    // Get branch overview
    $stmt = $pdo->prepare("
        SELECT 
            b.id,
            b.name,
            b.location,
            b.status,
            COUNT(DISTINCT i.product_id) as product_count,
            SUM(i.quantity * p.unit_price) as total_value,
            u.full_name as manager_name
        FROM branches b
        LEFT JOIN inventory i ON b.id = i.branch_id
        LEFT JOIN products p ON i.product_id = p.id AND p.status = 'active'
        LEFT JOIN users u ON b.manager_id = u.id
        WHERE b.status = 'active'
        GROUP BY b.id, b.name, b.location, b.status, u.full_name
        ORDER BY b.name
    ");
    $stmt->execute();
    $branches = $stmt->fetchAll();
    
    // Format branches for display
    $formattedBranches = array_map(function($branch) {
        return [
            'id' => $branch['id'],
            'name' => $branch['name'],
            'location' => $branch['location'],
            'status' => $branch['status'],
            'product_count' => $branch['product_count'] ?? 0,
            'total_value' => $branch['total_value'] ?? 0,
            'manager_name' => $branch['manager_name']
        ];
    }, $branches);
    
    jsonResponse([
        'success' => true,
        'branches' => $formattedBranches
    ]);
    
} catch (Exception $e) {
    logError('Branch overview error: ' . $e->getMessage());
    jsonResponse([
        'success' => false,
        'message' => 'Error loading branch overview'
    ], 500);
}
?>