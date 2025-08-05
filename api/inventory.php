<?php
header('Content-Type: application/json');
require_once __DIR__ . '/../includes/auth.php';
require_once __DIR__ . '/../config/database.php';

class InventoryAPI {
    private $db;
    private $auth;
    
    public function __construct() {
        global $db, $auth;
        $this->db = $db;
        $this->auth = $auth;
    }
    
    public function handleRequest() {
        $method = $_SERVER['REQUEST_METHOD'];
        $action = $_GET['action'] ?? '';
        
        // Require authentication for all API calls
        if (!$this->auth->isLoggedIn()) {
            $this->sendResponse(['error' => 'Authentication required'], 401);
        }
        
        switch ($method) {
            case 'GET':
                $this->handleGet($action);
                break;
            case 'POST':
                $this->handlePost($action);
                break;
            case 'PUT':
                $this->handlePut($action);
                break;
            case 'DELETE':
                $this->handleDelete($action);
                break;
            default:
                $this->sendResponse(['error' => 'Method not allowed'], 405);
        }
    }
    
    private function handleGet($action) {
        switch ($action) {
            case 'stock':
                $this->getCurrentStock();
                break;
            case 'alerts':
                $this->getAlerts();
                break;
            case 'expiring':
                $this->getExpiringProducts();
                break;
            case 'low_stock':
                $this->getLowStockProducts();
                break;
            case 'transactions':
                $this->getTransactions();
                break;
            case 'dashboard':
                $this->getDashboardData();
                break;
            default:
                $this->sendResponse(['error' => 'Invalid action'], 400);
        }
    }
    
    private function handlePost($action) {
        $data = json_decode(file_get_contents('php://input'), true);
        
        switch ($action) {
            case 'sale':
                $this->recordSale($data);
                break;
            case 'purchase':
                $this->recordPurchase($data);
                break;
            case 'transfer':
                $this->recordTransfer($data);
                break;
            case 'adjustment':
                $this->recordAdjustment($data);
                break;
            case 'alert':
                $this->createAlert($data);
                break;
            default:
                $this->sendResponse(['error' => 'Invalid action'], 400);
        }
    }
    
    private function handlePut($action) {
        $data = json_decode(file_get_contents('php://input'), true);
        
        switch ($action) {
            case 'stock':
                if (!$this->auth->canEdit()) {
                    $this->sendResponse(['error' => 'Insufficient permissions'], 403);
                }
                $this->updateStock($data);
                break;
            case 'alert_read':
                $this->markAlertAsRead($data);
                break;
            default:
                $this->sendResponse(['error' => 'Invalid action'], 400);
        }
    }
    
    private function handleDelete($action) {
        if (!$this->auth->canDelete()) {
            $this->sendResponse(['error' => 'Insufficient permissions'], 403);
        }
        
        $id = $_GET['id'] ?? null;
        if (!$id) {
            $this->sendResponse(['error' => 'ID required'], 400);
        }
        
        switch ($action) {
            case 'product':
                $this->deleteProduct($id);
                break;
            case 'alert':
                $this->deleteAlert($id);
                break;
            default:
                $this->sendResponse(['error' => 'Invalid action'], 400);
        }
    }
    
    private function getCurrentStock() {
        $branchId = $_GET['branch_id'] ?? null;
        $user = $this->auth->getCurrentUser();
        
        // If not manager, restrict to user's branch
        if (!$this->auth->isManager() && $branchId && $branchId != $user['branch_id']) {
            $this->sendResponse(['error' => 'Access denied to this branch'], 403);
        }
        
        $sql = "SELECT * FROM v_current_stock";
        $params = [];
        
        if ($branchId) {
            $sql .= " WHERE branch_id = :branch_id";
            $params['branch_id'] = $branchId;
        } elseif (!$this->auth->isManager()) {
            $sql .= " WHERE branch_id = :branch_id";
            $params['branch_id'] = $user['branch_id'];
        }
        
        $sql .= " ORDER BY product_name";
        
        $stock = $this->db->fetchAll($sql, $params);
        $this->sendResponse(['stock' => $stock]);
    }
    
    private function getAlerts() {
        $user = $this->auth->getCurrentUser();
        
        $sql = "SELECT a.*, p.name as product_name, b.name as branch_name 
                FROM alerts a 
                LEFT JOIN products p ON a.product_id = p.id 
                LEFT JOIN branches b ON a.branch_id = b.id 
                WHERE a.is_read = FALSE";
        
        $params = [];
        
        // If not manager, show only alerts for user's branch
        if (!$this->auth->isManager()) {
            $sql .= " AND (a.branch_id = :branch_id OR a.assigned_to = :user_id)";
            $params['branch_id'] = $user['branch_id'];
            $params['user_id'] = $user['id'];
        }
        
        $sql .= " ORDER BY a.priority DESC, a.created_at DESC LIMIT 50";
        
        $alerts = $this->db->fetchAll($sql, $params);
        $this->sendResponse(['alerts' => $alerts]);
    }
    
    private function getExpiringProducts() {
        $user = $this->auth->getCurrentUser();
        
        $sql = "SELECT * FROM v_expiring_products WHERE expiry_status IN ('Critical', 'Warning')";
        $params = [];
        
        if (!$this->auth->isManager()) {
            $sql .= " AND branch_id = :branch_id";
            $params['branch_id'] = $user['branch_id'];
        }
        
        $sql .= " ORDER BY days_to_expiry ASC";
        
        $expiring = $this->db->fetchAll($sql, $params);
        $this->sendResponse(['expiring_products' => $expiring]);
    }
    
    private function getLowStockProducts() {
        $user = $this->auth->getCurrentUser();
        
        $sql = "SELECT * FROM v_current_stock WHERE stock_status IN ('Low Stock', 'Reorder Soon')";
        $params = [];
        
        if (!$this->auth->isManager()) {
            $sql .= " AND branch_id = :branch_id";
            $params['branch_id'] = $user['branch_id'];
        }
        
        $sql .= " ORDER BY quantity_available ASC";
        
        $lowStock = $this->db->fetchAll($sql, $params);
        $this->sendResponse(['low_stock_products' => $lowStock]);
    }
    
    private function getTransactions() {
        $user = $this->auth->getCurrentUser();
        $limit = $_GET['limit'] ?? 50;
        $offset = $_GET['offset'] ?? 0;
        
        $sql = "SELECT t.*, p.name as product_name, p.sku, 
                       tt.name as transaction_type, 
                       b.name as branch_name,
                       u.first_name, u.last_name
                FROM transactions t
                JOIN products p ON t.product_id = p.id
                JOIN transaction_types tt ON t.transaction_type_id = tt.id
                JOIN branches b ON t.branch_id = b.id
                JOIN users u ON t.created_by = u.id";
        
        $params = [];
        
        if (!$this->auth->isManager()) {
            $sql .= " WHERE t.branch_id = :branch_id";
            $params['branch_id'] = $user['branch_id'];
        }
        
        $sql .= " ORDER BY t.transaction_date DESC LIMIT :limit OFFSET :offset";
        $params['limit'] = (int)$limit;
        $params['offset'] = (int)$offset;
        
        $transactions = $this->db->fetchAll($sql, $params);
        $this->sendResponse(['transactions' => $transactions]);
    }
    
    private function getDashboardData() {
        $user = $this->auth->getCurrentUser();
        
        // Get branch filter
        $branchFilter = "";
        $params = [];
        if (!$this->auth->isManager()) {
            $branchFilter = " AND branch_id = :branch_id";
            $params['branch_id'] = $user['branch_id'];
        }
        
        // Total products
        $totalProducts = $this->db->fetchOne(
            "SELECT COUNT(*) as count FROM v_current_stock WHERE 1=1 $branchFilter", 
            $params
        )['count'];
        
        // Low stock count
        $lowStockCount = $this->db->fetchOne(
            "SELECT COUNT(*) as count FROM v_current_stock WHERE stock_status = 'Low Stock' $branchFilter", 
            $params
        )['count'];
        
        // Expiring products count
        $expiringCount = $this->db->fetchOne(
            "SELECT COUNT(*) as count FROM v_expiring_products WHERE expiry_status IN ('Critical', 'Warning') $branchFilter", 
            $params
        )['count'];
        
        // Total value
        $totalValue = $this->db->fetchOne(
            "SELECT SUM(quantity_available * unit_price) as total 
             FROM v_current_stock vcs 
             JOIN products p ON vcs.product_id = p.id 
             WHERE 1=1 $branchFilter", 
            $params
        )['total'] ?? 0;
        
        // Recent transactions
        $recentTransactions = $this->db->fetchAll(
            "SELECT t.*, p.name as product_name, tt.name as transaction_type 
             FROM transactions t 
             JOIN products p ON t.product_id = p.id 
             JOIN transaction_types tt ON t.transaction_type_id = tt.id 
             WHERE 1=1 $branchFilter 
             ORDER BY t.transaction_date DESC LIMIT 5", 
            $params
        );
        
        $dashboard = [
            'total_products' => $totalProducts,
            'low_stock_count' => $lowStockCount,
            'expiring_count' => $expiringCount,
            'total_value' => round($totalValue, 2),
            'recent_transactions' => $recentTransactions
        ];
        
        $this->sendResponse(['dashboard' => $dashboard]);
    }
    
    private function recordSale($data) {
        try {
            $this->db->beginTransaction();
            
            $user = $this->auth->getCurrentUser();
            $branchId = $data['branch_id'] ?? $user['branch_id'];
            
            // Verify user can access this branch
            if (!$this->auth->canAccessBranch($branchId)) {
                throw new Exception('Access denied to this branch');
            }
            
            // Get transaction type ID
            $transactionType = $this->db->fetchOne(
                "SELECT id FROM transaction_types WHERE code = 'SALE'"
            );
            
            // Insert transaction
            $transactionData = [
                'transaction_type_id' => $transactionType['id'],
                'product_id' => $data['product_id'],
                'branch_id' => $branchId,
                'quantity' => -abs($data['quantity']), // Negative for sale
                'unit_price' => $data['unit_price'],
                'total_amount' => $data['total_amount'],
                'reference_number' => $data['reference_number'] ?? null,
                'notes' => $data['notes'] ?? null,
                'customer_info' => isset($data['customer_info']) ? json_encode($data['customer_info']) : null,
                'created_by' => $user['id']
            ];
            
            $transactionId = $this->db->insert('transactions', $transactionData);
            
            // Update inventory
            $this->updateInventoryQuantity($data['product_id'], $branchId, -abs($data['quantity']));
            
            // Check for low stock and create alert if needed
            $this->checkLowStockAlert($data['product_id'], $branchId);
            
            $this->db->commit();
            $this->sendResponse(['success' => true, 'transaction_id' => $transactionId]);
            
        } catch (Exception $e) {
            $this->db->rollback();
            $this->sendResponse(['error' => $e->getMessage()], 500);
        }
    }
    
    private function recordPurchase($data) {
        try {
            $this->db->beginTransaction();
            
            $user = $this->auth->getCurrentUser();
            $branchId = $data['branch_id'] ?? $user['branch_id'];
            
            // Verify user can access this branch
            if (!$this->auth->canAccessBranch($branchId)) {
                throw new Exception('Access denied to this branch');
            }
            
            // Get transaction type ID
            $transactionType = $this->db->fetchOne(
                "SELECT id FROM transaction_types WHERE code = 'PURCHASE'"
            );
            
            // Insert transaction
            $transactionData = [
                'transaction_type_id' => $transactionType['id'],
                'product_id' => $data['product_id'],
                'branch_id' => $branchId,
                'quantity' => abs($data['quantity']), // Positive for purchase
                'unit_price' => $data['unit_price'],
                'total_amount' => $data['total_amount'],
                'reference_number' => $data['reference_number'] ?? null,
                'notes' => $data['notes'] ?? null,
                'supplier_info' => isset($data['supplier_info']) ? json_encode($data['supplier_info']) : null,
                'created_by' => $user['id']
            ];
            
            $transactionId = $this->db->insert('transactions', $transactionData);
            
            // Create batch if expiry date provided
            if (isset($data['expiry_date']) && $data['expiry_date']) {
                $batchData = [
                    'product_id' => $data['product_id'],
                    'branch_id' => $branchId,
                    'batch_number' => $data['batch_number'] ?? 'BATCH-' . date('YmdHis'),
                    'quantity' => abs($data['quantity']),
                    'cost_price' => $data['cost_price'] ?? $data['unit_price'],
                    'expiry_date' => $data['expiry_date'],
                    'received_date' => date('Y-m-d'),
                    'supplier_id' => $data['supplier_id'] ?? null,
                    'notes' => $data['notes'] ?? null
                ];
                
                $batchId = $this->db->insert('inventory_batches', $batchData);
                
                // Update transaction with batch ID
                $this->db->update('transactions', 
                    ['batch_id' => $batchId], 
                    'id = :id', 
                    ['id' => $transactionId]
                );
            }
            
            // Update inventory
            $this->updateInventoryQuantity($data['product_id'], $branchId, abs($data['quantity']));
            
            $this->db->commit();
            $this->sendResponse(['success' => true, 'transaction_id' => $transactionId]);
            
        } catch (Exception $e) {
            $this->db->rollback();
            $this->sendResponse(['error' => $e->getMessage()], 500);
        }
    }
    
    private function recordTransfer($data) {
        try {
            $this->db->beginTransaction();
            
            $user = $this->auth->getCurrentUser();
            
            // Verify user can access source branch
            if (!$this->auth->canAccessBranch($data['from_branch_id'])) {
                throw new Exception('Access denied to source branch');
            }
            
            // Get transaction type IDs
            $transferOutType = $this->db->fetchOne(
                "SELECT id FROM transaction_types WHERE code = 'TRANSFER_OUT'"
            );
            $transferInType = $this->db->fetchOne(
                "SELECT id FROM transaction_types WHERE code = 'TRANSFER_IN'"
            );
            
            // Record transfer out transaction
            $transferOutData = [
                'transaction_type_id' => $transferOutType['id'],
                'product_id' => $data['product_id'],
                'branch_id' => $data['from_branch_id'],
                'quantity' => -abs($data['quantity']),
                'unit_price' => $data['unit_price'] ?? 0,
                'reference_number' => $data['reference_number'] ?? null,
                'notes' => $data['notes'] ?? null,
                'from_branch_id' => $data['from_branch_id'],
                'to_branch_id' => $data['to_branch_id'],
                'created_by' => $user['id']
            ];
            
            $transferOutId = $this->db->insert('transactions', $transferOutData);
            
            // Record transfer in transaction
            $transferInData = [
                'transaction_type_id' => $transferInType['id'],
                'product_id' => $data['product_id'],
                'branch_id' => $data['to_branch_id'],
                'quantity' => abs($data['quantity']),
                'unit_price' => $data['unit_price'] ?? 0,
                'reference_number' => $data['reference_number'] ?? null,
                'notes' => $data['notes'] ?? null,
                'from_branch_id' => $data['from_branch_id'],
                'to_branch_id' => $data['to_branch_id'],
                'created_by' => $user['id']
            ];
            
            $transferInId = $this->db->insert('transactions', $transferInData);
            
            // Update inventory for both branches
            $this->updateInventoryQuantity($data['product_id'], $data['from_branch_id'], -abs($data['quantity']));
            $this->updateInventoryQuantity($data['product_id'], $data['to_branch_id'], abs($data['quantity']));
            
            // Check for low stock alert at source branch
            $this->checkLowStockAlert($data['product_id'], $data['from_branch_id']);
            
            $this->db->commit();
            $this->sendResponse([
                'success' => true, 
                'transfer_out_id' => $transferOutId,
                'transfer_in_id' => $transferInId
            ]);
            
        } catch (Exception $e) {
            $this->db->rollback();
            $this->sendResponse(['error' => $e->getMessage()], 500);
        }
    }
    
    private function updateInventoryQuantity($productId, $branchId, $quantityChange) {
        // Check if inventory record exists
        $existing = $this->db->fetchOne(
            "SELECT * FROM inventory WHERE product_id = :product_id AND branch_id = :branch_id",
            ['product_id' => $productId, 'branch_id' => $branchId]
        );
        
        if ($existing) {
            // Update existing record
            $newQuantity = max(0, $existing['quantity_available'] + $quantityChange);
            $this->db->update('inventory',
                [
                    'quantity_available' => $newQuantity,
                    'updated_by' => $this->auth->getCurrentUser()['id']
                ],
                'product_id = :product_id AND branch_id = :branch_id',
                ['product_id' => $productId, 'branch_id' => $branchId]
            );
        } else {
            // Create new record
            $this->db->insert('inventory', [
                'product_id' => $productId,
                'branch_id' => $branchId,
                'quantity_available' => max(0, $quantityChange),
                'updated_by' => $this->auth->getCurrentUser()['id']
            ]);
        }
    }
    
    private function checkLowStockAlert($productId, $branchId) {
        $stock = $this->db->fetchOne(
            "SELECT * FROM v_current_stock WHERE product_id = :product_id AND branch_id = :branch_id",
            ['product_id' => $productId, 'branch_id' => $branchId]
        );
        
        if ($stock && $stock['stock_status'] === 'Low Stock') {
            // Check if alert already exists
            $existingAlert = $this->db->fetchOne(
                "SELECT id FROM alerts WHERE type = 'low_stock' AND product_id = :product_id AND branch_id = :branch_id AND is_read = FALSE",
                ['product_id' => $productId, 'branch_id' => $branchId]
            );
            
            if (!$existingAlert) {
                $this->db->insert('alerts', [
                    'type' => 'low_stock',
                    'title' => 'Low Stock Alert',
                    'message' => "Product '{$stock['product_name']}' is running low in {$stock['branch_name']}. Current stock: {$stock['quantity_available']}",
                    'product_id' => $productId,
                    'branch_id' => $branchId,
                    'priority' => 'high',
                    'created_by' => $this->auth->getCurrentUser()['id']
                ]);
            }
        }
    }
    
    private function markAlertAsRead($data) {
        $alertId = $data['alert_id'];
        $this->db->update('alerts',
            ['is_read' => true, 'read_at' => date('Y-m-d H:i:s')],
            'id = :id',
            ['id' => $alertId]
        );
        
        $this->sendResponse(['success' => true]);
    }
    
    private function sendResponse($data, $statusCode = 200) {
        http_response_code($statusCode);
        echo json_encode($data);
        exit;
    }
}

// Handle the request
$api = new InventoryAPI();
$api->handleRequest();
?>