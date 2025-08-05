<?php
header('Content-Type: application/json');
require_once __DIR__ . '/../includes/auth.php';
require_once __DIR__ . '/../config/database.php';

class ProductsAPI {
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
            case 'list':
                $this->getProducts();
                break;
            case 'detail':
                $this->getProduct();
                break;
            case 'search':
                $this->searchProducts();
                break;
            case 'categories':
                $this->getCategories();
                break;
            case 'suppliers':
                $this->getSuppliers();
                break;
            case 'branches':
                $this->getBranches();
                break;
            default:
                $this->sendResponse(['error' => 'Invalid action'], 400);
        }
    }
    
    private function handlePost($action) {
        $data = json_decode(file_get_contents('php://input'), true);
        
        switch ($action) {
            case 'create':
                $this->createProduct($data);
                break;
            case 'category':
                $this->createCategory($data);
                break;
            case 'supplier':
                $this->createSupplier($data);
                break;
            default:
                $this->sendResponse(['error' => 'Invalid action'], 400);
        }
    }
    
    private function handlePut($action) {
        if (!$this->auth->canEdit()) {
            $this->sendResponse(['error' => 'Insufficient permissions'], 403);
        }
        
        $data = json_decode(file_get_contents('php://input'), true);
        
        switch ($action) {
            case 'update':
                $this->updateProduct($data);
                break;
            case 'category':
                $this->updateCategory($data);
                break;
            case 'supplier':
                $this->updateSupplier($data);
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
            case 'category':
                $this->deleteCategory($id);
                break;
            case 'supplier':
                $this->deleteSupplier($id);
                break;
            default:
                $this->sendResponse(['error' => 'Invalid action'], 400);
        }
    }
    
    private function getProducts() {
        $page = (int)($_GET['page'] ?? 1);
        $limit = (int)($_GET['limit'] ?? 20);
        $offset = ($page - 1) * $limit;
        $categoryId = $_GET['category_id'] ?? null;
        $supplierId = $_GET['supplier_id'] ?? null;
        
        $sql = "SELECT p.*, c.name as category_name, s.name as supplier_name
                FROM products p
                LEFT JOIN categories c ON p.category_id = c.id
                LEFT JOIN suppliers s ON p.supplier_id = s.id
                WHERE p.is_active = TRUE";
        
        $params = [];
        
        if ($categoryId) {
            $sql .= " AND p.category_id = :category_id";
            $params['category_id'] = $categoryId;
        }
        
        if ($supplierId) {
            $sql .= " AND p.supplier_id = :supplier_id";
            $params['supplier_id'] = $supplierId;
        }
        
        $sql .= " ORDER BY p.name LIMIT :limit OFFSET :offset";
        $params['limit'] = $limit;
        $params['offset'] = $offset;
        
        $products = $this->db->fetchAll($sql, $params);
        
        // Get total count
        $countSql = "SELECT COUNT(*) as total FROM products p WHERE p.is_active = TRUE";
        $countParams = [];
        
        if ($categoryId) {
            $countSql .= " AND p.category_id = :category_id";
            $countParams['category_id'] = $categoryId;
        }
        
        if ($supplierId) {
            $countSql .= " AND p.supplier_id = :supplier_id";
            $countParams['supplier_id'] = $supplierId;
        }
        
        $total = $this->db->fetchOne($countSql, $countParams)['total'];
        
        $this->sendResponse([
            'products' => $products,
            'pagination' => [
                'page' => $page,
                'limit' => $limit,
                'total' => $total,
                'pages' => ceil($total / $limit)
            ]
        ]);
    }
    
    private function getProduct() {
        $id = $_GET['id'] ?? null;
        if (!$id) {
            $this->sendResponse(['error' => 'Product ID required'], 400);
        }
        
        $sql = "SELECT p.*, c.name as category_name, s.name as supplier_name
                FROM products p
                LEFT JOIN categories c ON p.category_id = c.id
                LEFT JOIN suppliers s ON p.supplier_id = s.id
                WHERE p.id = :id AND p.is_active = TRUE";
        
        $product = $this->db->fetchOne($sql, ['id' => $id]);
        
        if (!$product) {
            $this->sendResponse(['error' => 'Product not found'], 404);
        }
        
        // Get inventory levels for all branches
        $inventorySql = "SELECT i.*, b.name as branch_name, b.code as branch_code
                         FROM inventory i
                         JOIN branches b ON i.branch_id = b.id
                         WHERE i.product_id = :product_id AND b.is_active = TRUE";
        
        $inventory = $this->db->fetchAll($inventorySql, ['product_id' => $id]);
        
        // Get recent transactions
        $transactionsSql = "SELECT t.*, tt.name as transaction_type, b.name as branch_name
                           FROM transactions t
                           JOIN transaction_types tt ON t.transaction_type_id = tt.id
                           JOIN branches b ON t.branch_id = b.id
                           WHERE t.product_id = :product_id
                           ORDER BY t.transaction_date DESC
                           LIMIT 10";
        
        $transactions = $this->db->fetchAll($transactionsSql, ['product_id' => $id]);
        
        $this->sendResponse([
            'product' => $product,
            'inventory' => $inventory,
            'recent_transactions' => $transactions
        ]);
    }
    
    private function searchProducts() {
        $query = $_GET['q'] ?? '';
        $limit = (int)($_GET['limit'] ?? 20);
        
        if (empty($query)) {
            $this->sendResponse(['products' => []]);
        }
        
        $sql = "SELECT p.*, c.name as category_name, s.name as supplier_name
                FROM products p
                LEFT JOIN categories c ON p.category_id = c.id
                LEFT JOIN suppliers s ON p.supplier_id = s.id
                WHERE p.is_active = TRUE 
                AND (p.name LIKE :query 
                     OR p.sku LIKE :query 
                     OR p.barcode LIKE :query 
                     OR p.description LIKE :query)
                ORDER BY p.name
                LIMIT :limit";
        
        $searchQuery = '%' . $query . '%';
        $products = $this->db->fetchAll($sql, [
            'query' => $searchQuery,
            'limit' => $limit
        ]);
        
        $this->sendResponse(['products' => $products]);
    }
    
    private function createProduct($data) {
        try {
            // Validate required fields
            $required = ['name', 'sku', 'unit_price', 'cost_price'];
            foreach ($required as $field) {
                if (!isset($data[$field]) || empty($data[$field])) {
                    $this->sendResponse(['error' => "Field '$field' is required"], 400);
                }
            }
            
            // Check if SKU already exists
            $existingSku = $this->db->fetchOne(
                "SELECT id FROM products WHERE sku = :sku",
                ['sku' => $data['sku']]
            );
            
            if ($existingSku) {
                $this->sendResponse(['error' => 'SKU already exists'], 400);
            }
            
            $productData = [
                'name' => $data['name'],
                'sku' => $data['sku'],
                'barcode' => $data['barcode'] ?? null,
                'description' => $data['description'] ?? null,
                'category_id' => $data['category_id'] ?? null,
                'supplier_id' => $data['supplier_id'] ?? null,
                'unit_price' => $data['unit_price'],
                'cost_price' => $data['cost_price'],
                'min_stock_level' => $data['min_stock_level'] ?? 10,
                'max_stock_level' => $data['max_stock_level'] ?? 1000,
                'reorder_point' => $data['reorder_point'] ?? 20,
                'unit_of_measure' => $data['unit_of_measure'] ?? 'pieces',
                'weight' => $data['weight'] ?? null,
                'dimensions' => $data['dimensions'] ?? null,
                'image_url' => $data['image_url'] ?? null,
                'has_expiry' => $data['has_expiry'] ?? false,
                'shelf_life_days' => $data['shelf_life_days'] ?? null
            ];
            
            $productId = $this->db->insert('products', $productData);
            
            // Initialize inventory for all branches if initial stock provided
            if (isset($data['initial_stock']) && is_array($data['initial_stock'])) {
                foreach ($data['initial_stock'] as $branchStock) {
                    if ($branchStock['quantity'] > 0) {
                        $this->db->insert('inventory', [
                            'product_id' => $productId,
                            'branch_id' => $branchStock['branch_id'],
                            'quantity_available' => $branchStock['quantity'],
                            'updated_by' => $this->auth->getCurrentUser()['id']
                        ]);
                    }
                }
            }
            
            $this->sendResponse(['success' => true, 'product_id' => $productId]);
            
        } catch (Exception $e) {
            error_log("Product creation error: " . $e->getMessage());
            $this->sendResponse(['error' => 'Failed to create product'], 500);
        }
    }
    
    private function updateProduct($data) {
        try {
            $id = $data['id'] ?? null;
            if (!$id) {
                $this->sendResponse(['error' => 'Product ID required'], 400);
            }
            
            // Check if product exists
            $existing = $this->db->fetchOne(
                "SELECT id FROM products WHERE id = :id AND is_active = TRUE",
                ['id' => $id]
            );
            
            if (!$existing) {
                $this->sendResponse(['error' => 'Product not found'], 404);
            }
            
            // Check if SKU already exists for other products
            if (isset($data['sku'])) {
                $existingSku = $this->db->fetchOne(
                    "SELECT id FROM products WHERE sku = :sku AND id != :id",
                    ['sku' => $data['sku'], 'id' => $id]
                );
                
                if ($existingSku) {
                    $this->sendResponse(['error' => 'SKU already exists'], 400);
                }
            }
            
            $updateData = [];
            $allowedFields = [
                'name', 'sku', 'barcode', 'description', 'category_id', 'supplier_id',
                'unit_price', 'cost_price', 'min_stock_level', 'max_stock_level',
                'reorder_point', 'unit_of_measure', 'weight', 'dimensions',
                'image_url', 'has_expiry', 'shelf_life_days'
            ];
            
            foreach ($allowedFields as $field) {
                if (isset($data[$field])) {
                    $updateData[$field] = $data[$field];
                }
            }
            
            if (empty($updateData)) {
                $this->sendResponse(['error' => 'No valid fields to update'], 400);
            }
            
            $this->db->update('products', $updateData, 'id = :id', ['id' => $id]);
            
            $this->sendResponse(['success' => true]);
            
        } catch (Exception $e) {
            error_log("Product update error: " . $e->getMessage());
            $this->sendResponse(['error' => 'Failed to update product'], 500);
        }
    }
    
    private function deleteProduct($id) {
        try {
            // Check if product exists
            $existing = $this->db->fetchOne(
                "SELECT id FROM products WHERE id = :id AND is_active = TRUE",
                ['id' => $id]
            );
            
            if (!$existing) {
                $this->sendResponse(['error' => 'Product not found'], 404);
            }
            
            // Check if product has inventory or transactions
            $hasInventory = $this->db->fetchOne(
                "SELECT COUNT(*) as count FROM inventory WHERE product_id = :id AND quantity_available > 0",
                ['id' => $id]
            )['count'] > 0;
            
            $hasTransactions = $this->db->fetchOne(
                "SELECT COUNT(*) as count FROM transactions WHERE product_id = :id",
                ['id' => $id]
            )['count'] > 0;
            
            if ($hasInventory || $hasTransactions) {
                // Soft delete
                $this->db->update('products', ['is_active' => false], 'id = :id', ['id' => $id]);
            } else {
                // Hard delete
                $this->db->delete('products', 'id = :id', ['id' => $id]);
            }
            
            $this->sendResponse(['success' => true]);
            
        } catch (Exception $e) {
            error_log("Product deletion error: " . $e->getMessage());
            $this->sendResponse(['error' => 'Failed to delete product'], 500);
        }
    }
    
    private function getCategories() {
        $categories = $this->db->fetchAll(
            "SELECT * FROM categories WHERE is_active = TRUE ORDER BY name"
        );
        
        $this->sendResponse(['categories' => $categories]);
    }
    
    private function createCategory($data) {
        try {
            $required = ['name'];
            foreach ($required as $field) {
                if (!isset($data[$field]) || empty($data[$field])) {
                    $this->sendResponse(['error' => "Field '$field' is required"], 400);
                }
            }
            
            $categoryData = [
                'name' => $data['name'],
                'description' => $data['description'] ?? null
            ];
            
            $categoryId = $this->db->insert('categories', $categoryData);
            
            $this->sendResponse(['success' => true, 'category_id' => $categoryId]);
            
        } catch (Exception $e) {
            error_log("Category creation error: " . $e->getMessage());
            $this->sendResponse(['error' => 'Failed to create category'], 500);
        }
    }
    
    private function updateCategory($data) {
        try {
            $id = $data['id'] ?? null;
            if (!$id) {
                $this->sendResponse(['error' => 'Category ID required'], 400);
            }
            
            $updateData = [];
            $allowedFields = ['name', 'description'];
            
            foreach ($allowedFields as $field) {
                if (isset($data[$field])) {
                    $updateData[$field] = $data[$field];
                }
            }
            
            if (empty($updateData)) {
                $this->sendResponse(['error' => 'No valid fields to update'], 400);
            }
            
            $this->db->update('categories', $updateData, 'id = :id', ['id' => $id]);
            
            $this->sendResponse(['success' => true]);
            
        } catch (Exception $e) {
            error_log("Category update error: " . $e->getMessage());
            $this->sendResponse(['error' => 'Failed to update category'], 500);
        }
    }
    
    private function deleteCategory($id) {
        try {
            // Check if category has products
            $hasProducts = $this->db->fetchOne(
                "SELECT COUNT(*) as count FROM products WHERE category_id = :id AND is_active = TRUE",
                ['id' => $id]
            )['count'] > 0;
            
            if ($hasProducts) {
                $this->sendResponse(['error' => 'Cannot delete category with products'], 400);
            }
            
            $this->db->update('categories', ['is_active' => false], 'id = :id', ['id' => $id]);
            
            $this->sendResponse(['success' => true]);
            
        } catch (Exception $e) {
            error_log("Category deletion error: " . $e->getMessage());
            $this->sendResponse(['error' => 'Failed to delete category'], 500);
        }
    }
    
    private function getSuppliers() {
        $suppliers = $this->db->fetchAll(
            "SELECT * FROM suppliers WHERE is_active = TRUE ORDER BY name"
        );
        
        $this->sendResponse(['suppliers' => $suppliers]);
    }
    
    private function createSupplier($data) {
        try {
            $required = ['name'];
            foreach ($required as $field) {
                if (!isset($data[$field]) || empty($data[$field])) {
                    $this->sendResponse(['error' => "Field '$field' is required"], 400);
                }
            }
            
            $supplierData = [
                'name' => $data['name'],
                'contact_person' => $data['contact_person'] ?? null,
                'email' => $data['email'] ?? null,
                'phone' => $data['phone'] ?? null,
                'address' => $data['address'] ?? null,
                'country' => $data['country'] ?? null
            ];
            
            $supplierId = $this->db->insert('suppliers', $supplierData);
            
            $this->sendResponse(['success' => true, 'supplier_id' => $supplierId]);
            
        } catch (Exception $e) {
            error_log("Supplier creation error: " . $e->getMessage());
            $this->sendResponse(['error' => 'Failed to create supplier'], 500);
        }
    }
    
    private function updateSupplier($data) {
        try {
            $id = $data['id'] ?? null;
            if (!$id) {
                $this->sendResponse(['error' => 'Supplier ID required'], 400);
            }
            
            $updateData = [];
            $allowedFields = ['name', 'contact_person', 'email', 'phone', 'address', 'country'];
            
            foreach ($allowedFields as $field) {
                if (isset($data[$field])) {
                    $updateData[$field] = $data[$field];
                }
            }
            
            if (empty($updateData)) {
                $this->sendResponse(['error' => 'No valid fields to update'], 400);
            }
            
            $this->db->update('suppliers', $updateData, 'id = :id', ['id' => $id]);
            
            $this->sendResponse(['success' => true]);
            
        } catch (Exception $e) {
            error_log("Supplier update error: " . $e->getMessage());
            $this->sendResponse(['error' => 'Failed to update supplier'], 500);
        }
    }
    
    private function deleteSupplier($id) {
        try {
            // Check if supplier has products
            $hasProducts = $this->db->fetchOne(
                "SELECT COUNT(*) as count FROM products WHERE supplier_id = :id AND is_active = TRUE",
                ['id' => $id]
            )['count'] > 0;
            
            if ($hasProducts) {
                $this->sendResponse(['error' => 'Cannot delete supplier with products'], 400);
            }
            
            $this->db->update('suppliers', ['is_active' => false], 'id = :id', ['id' => $id]);
            
            $this->sendResponse(['success' => true]);
            
        } catch (Exception $e) {
            error_log("Supplier deletion error: " . $e->getMessage());
            $this->sendResponse(['error' => 'Failed to delete supplier'], 500);
        }
    }
    
    private function getBranches() {
        $user = $this->auth->getCurrentUser();
        
        $sql = "SELECT * FROM branches WHERE is_active = TRUE";
        $params = [];
        
        // If not manager, only show user's branch
        if (!$this->auth->isManager()) {
            $sql .= " AND id = :branch_id";
            $params['branch_id'] = $user['branch_id'];
        }
        
        $sql .= " ORDER BY name";
        
        $branches = $this->db->fetchAll($sql, $params);
        
        $this->sendResponse(['branches' => $branches]);
    }
    
    private function sendResponse($data, $statusCode = 200) {
        http_response_code($statusCode);
        echo json_encode($data);
        exit;
    }
}

// Handle the request
$api = new ProductsAPI();
$api->handleRequest();
?>