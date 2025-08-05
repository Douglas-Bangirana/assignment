<?php
require_once '../includes/auth.php';
requireLogin();

header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    // Handle POST requests (mark as read, etc.)
    $input = json_decode(file_get_contents('php://input'), true);
    $action = $input['action'] ?? '';
    
    try {
        $pdo = getDBConnection();
        
        switch ($action) {
            case 'mark_all_read':
                $stmt = $pdo->prepare("
                    UPDATE alerts 
                    SET status = 'resolved', resolved_at = NOW() 
                    WHERE status = 'active'
                ");
                $stmt->execute();
                
                jsonResponse([
                    'success' => true,
                    'message' => 'All notifications marked as read'
                ]);
                break;
                
            case 'mark_read':
                $alertId = $input['alert_id'] ?? null;
                if (!$alertId) {
                    jsonResponse([
                        'success' => false,
                        'message' => 'Alert ID required'
                    ], 400);
                }
                
                $stmt = $pdo->prepare("
                    UPDATE alerts 
                    SET status = 'resolved', resolved_at = NOW() 
                    WHERE id = ?
                ");
                $stmt->execute([$alertId]);
                
                jsonResponse([
                    'success' => true,
                    'message' => 'Notification marked as read'
                ]);
                break;
                
            default:
                jsonResponse([
                    'success' => false,
                    'message' => 'Invalid action'
                ], 400);
        }
        
    } catch (Exception $e) {
        logError('Notification action error: ' . $e->getMessage());
        jsonResponse([
            'success' => false,
            'message' => 'Error processing notification action'
        ], 500);
    }
} else {
    // Handle GET requests (fetch notifications)
    try {
        $pdo = getDBConnection();
        
        // Get user's branch filter
        $user = getCurrentUser();
        $branchFilter = '';
        $params = [];
        
        if ($user['role'] !== 'admin' && $user['branch_id']) {
            $branchFilter = 'AND a.branch_id = ?';
            $params[] = $user['branch_id'];
        }
        
        // Get active notifications
        $stmt = $pdo->prepare("
            SELECT 
                a.id,
                a.type,
                a.priority,
                a.message,
                a.status,
                a.created_at,
                p.name as product_name,
                b.name as branch_name
            FROM alerts a
            LEFT JOIN products p ON a.product_id = p.id
            LEFT JOIN branches b ON a.branch_id = b.id
            WHERE a.status = 'active' $branchFilter
            ORDER BY 
                CASE a.priority 
                    WHEN 'high' THEN 1 
                    WHEN 'medium' THEN 2 
                    WHEN 'low' THEN 3 
                END,
                a.created_at DESC
            LIMIT 20
        ");
        $stmt->execute($params);
        $notifications = $stmt->fetchAll();
        
        // Format notifications for display
        $formattedNotifications = array_map(function($notification) {
            return [
                'id' => $notification['id'],
                'type' => $notification['type'],
                'priority' => $notification['priority'],
                'message' => $notification['message'],
                'status' => $notification['status'],
                'created_at' => $notification['created_at'],
                'product_name' => $notification['product_name'],
                'branch_name' => $notification['branch_name'],
                'read' => $notification['status'] === 'resolved'
            ];
        }, $notifications);
        
        jsonResponse([
            'success' => true,
            'notifications' => $formattedNotifications
        ]);
        
    } catch (Exception $e) {
        logError('Notifications error: ' . $e->getMessage());
        jsonResponse([
            'success' => false,
            'message' => 'Error loading notifications'
        ], 500);
    }
}
?>