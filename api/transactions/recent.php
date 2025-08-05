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
        $branchFilter = 'AND t.branch_id = ?';
        $params[] = $user['branch_id'];
    }
    
    // Get recent transactions
    $stmt = $pdo->prepare("
        SELECT 
            t.id,
            t.type,
            t.quantity,
            t.unit_price,
            t.total_amount,
            t.created_at,
            p.name as product_name,
            p.sku,
            b.name as branch_name,
            u.full_name as user_name
        FROM transactions t
        JOIN products p ON t.product_id = p.id
        JOIN branches b ON t.branch_id = b.id
        JOIN users u ON t.user_id = u.id
        WHERE t.created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY) $branchFilter
        ORDER BY t.created_at DESC
        LIMIT 10
    ");
    $stmt->execute($params);
    $transactions = $stmt->fetchAll();
    
    // Format transactions for display
    $formattedTransactions = array_map(function($transaction) {
        return [
            'id' => $transaction['id'],
            'type' => $transaction['type'],
            'quantity' => $transaction['quantity'],
            'unit_price' => $transaction['unit_price'],
            'total_amount' => $transaction['total_amount'],
            'created_at' => $transaction['created_at'],
            'product_name' => $transaction['product_name'],
            'sku' => $transaction['sku'],
            'branch_name' => $transaction['branch_name'],
            'user_name' => $transaction['user_name']
        ];
    }, $transactions);
    
    jsonResponse([
        'success' => true,
        'transactions' => $formattedTransactions
    ]);
    
} catch (Exception $e) {
    logError('Recent transactions error: ' . $e->getMessage());
    jsonResponse([
        'success' => false,
        'message' => 'Error loading recent transactions'
    ], 500);
}
?>