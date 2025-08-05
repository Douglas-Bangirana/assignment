<?php
session_start();

// Database configuration
define('DB_HOST', 'localhost');
define('DB_USER', 'root');
define('DB_PASS', '');
define('DB_NAME', 'inventory_system');

// Database connection
function getDBConnection() {
    try {
        $pdo = new PDO(
            "mysql:host=" . DB_HOST . ";dbname=" . DB_NAME . ";charset=utf8mb4",
            DB_USER,
            DB_PASS,
            [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES => false
            ]
        );
        return $pdo;
    } catch (PDOException $e) {
        error_log("Database connection failed: " . $e->getMessage());
        return null;
    }
}

// Authentication functions
function requireLogin() {
    if (!isLoggedIn()) {
        header('Location: login.php');
        exit();
    }
}

function isLoggedIn() {
    return isset($_SESSION['user_id']) && !empty($_SESSION['user_id']);
}

function getCurrentUser() {
    if (!isLoggedIn()) {
        return null;
    }

    $pdo = getDBConnection();
    if (!$pdo) {
        return null;
    }

    try {
        $stmt = $pdo->prepare("
            SELECT u.*, b.name as branch_name 
            FROM users u 
            LEFT JOIN branches b ON u.branch_id = b.id 
            WHERE u.id = ?
        ");
        $stmt->execute([$_SESSION['user_id']]);
        return $stmt->fetch();
    } catch (PDOException $e) {
        error_log("Error getting current user: " . $e->getMessage());
        return null;
    }
}

function isManager() {
    $user = getCurrentUser();
    return $user && $user['role'] === 'manager';
}

function isStaff() {
    $user = getCurrentUser();
    return $user && $user['role'] === 'staff';
}

function login($email, $password) {
    $pdo = getDBConnection();
    if (!$pdo) {
        return ['success' => false, 'message' => 'Database connection failed'];
    }

    try {
        $stmt = $pdo->prepare("
            SELECT u.*, b.name as branch_name 
            FROM users u 
            LEFT JOIN branches b ON u.branch_id = b.id 
            WHERE u.email = ? AND u.status = 'active'
        ");
        $stmt->execute([$email]);
        $user = $stmt->fetch();

        if ($user && password_verify($password, $user['password'])) {
            $_SESSION['user_id'] = $user['id'];
            $_SESSION['user_email'] = $user['email'];
            $_SESSION['user_role'] = $user['role'];
            
            // Update last login
            $updateStmt = $pdo->prepare("UPDATE users SET last_login = NOW() WHERE id = ?");
            $updateStmt->execute([$user['id']]);
            
            return ['success' => true, 'user' => $user];
        } else {
            return ['success' => false, 'message' => 'Invalid email or password'];
        }
    } catch (PDOException $e) {
        error_log("Login error: " . $e->getMessage());
        return ['success' => false, 'message' => 'Login failed'];
    }
}

function logout() {
    session_destroy();
    header('Location: login.php');
    exit();
}

function register($userData) {
    $pdo = getDBConnection();
    if (!$pdo) {
        return ['success' => false, 'message' => 'Database connection failed'];
    }

    try {
        // Check if email already exists
        $checkStmt = $pdo->prepare("SELECT id FROM users WHERE email = ?");
        $checkStmt->execute([$userData['email']]);
        if ($checkStmt->fetch()) {
            return ['success' => false, 'message' => 'Email already exists'];
        }

        // Hash password
        $hashedPassword = password_hash($userData['password'], PASSWORD_DEFAULT);

        $stmt = $pdo->prepare("
            INSERT INTO users (full_name, email, password, role, branch_id, status, created_at) 
            VALUES (?, ?, ?, ?, ?, 'active', NOW())
        ");
        
        $stmt->execute([
            $userData['full_name'],
            $userData['email'],
            $hashedPassword,
            $userData['role'],
            $userData['branch_id'] ?? null
        ]);

        return ['success' => true, 'message' => 'User registered successfully'];
    } catch (PDOException $e) {
        error_log("Registration error: " . $e->getMessage());
        return ['success' => false, 'message' => 'Registration failed'];
    }
}

function updateUser($userId, $userData) {
    $pdo = getDBConnection();
    if (!$pdo) {
        return ['success' => false, 'message' => 'Database connection failed'];
    }

    try {
        $updates = [];
        $params = [];

        if (isset($userData['full_name'])) {
            $updates[] = "full_name = ?";
            $params[] = $userData['full_name'];
        }

        if (isset($userData['email'])) {
            $updates[] = "email = ?";
            $params[] = $userData['email'];
        }

        if (isset($userData['role'])) {
            $updates[] = "role = ?";
            $params[] = $userData['role'];
        }

        if (isset($userData['branch_id'])) {
            $updates[] = "branch_id = ?";
            $params[] = $userData['branch_id'];
        }

        if (isset($userData['status'])) {
            $updates[] = "status = ?";
            $params[] = $userData['status'];
        }

        if (isset($userData['password']) && !empty($userData['password'])) {
            $updates[] = "password = ?";
            $params[] = password_hash($userData['password'], PASSWORD_DEFAULT);
        }

        if (empty($updates)) {
            return ['success' => false, 'message' => 'No fields to update'];
        }

        $updates[] = "updated_at = NOW()";
        $params[] = $userId;

        $sql = "UPDATE users SET " . implode(", ", $updates) . " WHERE id = ?";
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);

        return ['success' => true, 'message' => 'User updated successfully'];
    } catch (PDOException $e) {
        error_log("Update user error: " . $e->getMessage());
        return ['success' => false, 'message' => 'Update failed'];
    }
}

function deleteUser($userId) {
    $pdo = getDBConnection();
    if (!$pdo) {
        return ['success' => false, 'message' => 'Database connection failed'];
    }

    try {
        $stmt = $pdo->prepare("DELETE FROM users WHERE id = ?");
        $stmt->execute([$userId]);
        
        return ['success' => true, 'message' => 'User deleted successfully'];
    } catch (PDOException $e) {
        error_log("Delete user error: " . $e->getMessage());
        return ['success' => false, 'message' => 'Delete failed'];
    }
}

function getAllUsers() {
    $pdo = getDBConnection();
    if (!$pdo) {
        return [];
    }

    try {
        $stmt = $pdo->prepare("
            SELECT u.*, b.name as branch_name 
            FROM users u 
            LEFT JOIN branches b ON u.branch_id = b.id 
            ORDER BY u.created_at DESC
        ");
        $stmt->execute();
        return $stmt->fetchAll();
    } catch (PDOException $e) {
        error_log("Get users error: " . $e->getMessage());
        return [];
    }
}

function getUserById($userId) {
    $pdo = getDBConnection();
    if (!$pdo) {
        return null;
    }

    try {
        $stmt = $pdo->prepare("
            SELECT u.*, b.name as branch_name 
            FROM users u 
            LEFT JOIN branches b ON u.branch_id = b.id 
            WHERE u.id = ?
        ");
        $stmt->execute([$userId]);
        return $stmt->fetch();
    } catch (PDOException $e) {
        error_log("Get user error: " . $e->getMessage());
        return null;
    }
}

// Branch management functions
function getAllBranches() {
    $pdo = getDBConnection();
    if (!$pdo) {
        return [];
    }

    try {
        $stmt = $pdo->prepare("SELECT * FROM branches ORDER BY name");
        $stmt->execute();
        return $stmt->fetchAll();
    } catch (PDOException $e) {
        error_log("Get branches error: " . $e->getMessage());
        return [];
    }
}

function getBranchById($branchId) {
    $pdo = getDBConnection();
    if (!$pdo) {
        return null;
    }

    try {
        $stmt = $pdo->prepare("SELECT * FROM branches WHERE id = ?");
        $stmt->execute([$branchId]);
        return $stmt->fetch();
    } catch (PDOException $e) {
        error_log("Get branch error: " . $e->getMessage());
        return null;
    }
}

function createBranch($branchData) {
    $pdo = getDBConnection();
    if (!$pdo) {
        return ['success' => false, 'message' => 'Database connection failed'];
    }

    try {
        $stmt = $pdo->prepare("
            INSERT INTO branches (name, location, manager_id, status, created_at) 
            VALUES (?, ?, ?, 'active', NOW())
        ");
        
        $stmt->execute([
            $branchData['name'],
            $branchData['location'],
            $branchData['manager_id'] ?? null
        ]);

        return ['success' => true, 'message' => 'Branch created successfully'];
    } catch (PDOException $e) {
        error_log("Create branch error: " . $e->getMessage());
        return ['success' => false, 'message' => 'Branch creation failed'];
    }
}

function updateBranch($branchId, $branchData) {
    $pdo = getDBConnection();
    if (!$pdo) {
        return ['success' => false, 'message' => 'Database connection failed'];
    }

    try {
        $stmt = $pdo->prepare("
            UPDATE branches 
            SET name = ?, location = ?, manager_id = ?, status = ?, updated_at = NOW() 
            WHERE id = ?
        ");
        
        $stmt->execute([
            $branchData['name'],
            $branchData['location'],
            $branchData['manager_id'] ?? null,
            $branchData['status'],
            $branchId
        ]);

        return ['success' => true, 'message' => 'Branch updated successfully'];
    } catch (PDOException $e) {
        error_log("Update branch error: " . $e->getMessage());
        return ['success' => false, 'message' => 'Branch update failed'];
    }
}

function deleteBranch($branchId) {
    $pdo = getDBConnection();
    if (!$pdo) {
        return ['success' => false, 'message' => 'Database connection failed'];
    }

    try {
        $stmt = $pdo->prepare("DELETE FROM branches WHERE id = ?");
        $stmt->execute([$branchId]);
        
        return ['success' => true, 'message' => 'Branch deleted successfully'];
    } catch (PDOException $e) {
        error_log("Delete branch error: " . $e->getMessage());
        return ['success' => false, 'message' => 'Branch deletion failed'];
    }
}

// Category management functions
function getAllCategories() {
    $pdo = getDBConnection();
    if (!$pdo) {
        return [];
    }

    try {
        $stmt = $pdo->prepare("SELECT * FROM categories ORDER BY name");
        $stmt->execute();
        return $stmt->fetchAll();
    } catch (PDOException $e) {
        error_log("Get categories error: " . $e->getMessage());
        return [];
    }
}

function getCategoryById($categoryId) {
    $pdo = getDBConnection();
    if (!$pdo) {
        return null;
    }

    try {
        $stmt = $pdo->prepare("SELECT * FROM categories WHERE id = ?");
        $stmt->execute([$categoryId]);
        return $stmt->fetch();
    } catch (PDOException $e) {
        error_log("Get category error: " . $e->getMessage());
        return null;
    }
}

function createCategory($categoryData) {
    $pdo = getDBConnection();
    if (!$pdo) {
        return ['success' => false, 'message' => 'Database connection failed'];
    }

    try {
        $stmt = $pdo->prepare("
            INSERT INTO categories (name, description, created_at) 
            VALUES (?, ?, NOW())
        ");
        
        $stmt->execute([
            $categoryData['name'],
            $categoryData['description'] ?? null
        ]);

        return ['success' => true, 'message' => 'Category created successfully'];
    } catch (PDOException $e) {
        error_log("Create category error: " . $e->getMessage());
        return ['success' => false, 'message' => 'Category creation failed'];
    }
}

function updateCategory($categoryId, $categoryData) {
    $pdo = getDBConnection();
    if (!$pdo) {
        return ['success' => false, 'message' => 'Database connection failed'];
    }

    try {
        $stmt = $pdo->prepare("
            UPDATE categories 
            SET name = ?, description = ?, updated_at = NOW() 
            WHERE id = ?
        ");
        
        $stmt->execute([
            $categoryData['name'],
            $categoryData['description'] ?? null,
            $categoryId
        ]);

        return ['success' => true, 'message' => 'Category updated successfully'];
    } catch (PDOException $e) {
        error_log("Update category error: " . $e->getMessage());
        return ['success' => false, 'message' => 'Category update failed'];
    }
}

function deleteCategory($categoryId) {
    $pdo = getDBConnection();
    if (!$pdo) {
        return ['success' => false, 'message' => 'Database connection failed'];
    }

    try {
        $stmt = $pdo->prepare("DELETE FROM categories WHERE id = ?");
        $stmt->execute([$categoryId]);
        
        return ['success' => true, 'message' => 'Category deleted successfully'];
    } catch (PDOException $e) {
        error_log("Delete category error: " . $e->getMessage());
        return ['success' => false, 'message' => 'Category deletion failed'];
    }
}

// Utility functions
function sanitizeInput($input) {
    return htmlspecialchars(trim($input), ENT_QUOTES, 'UTF-8');
}

function validateEmail($email) {
    return filter_var($email, FILTER_VALIDATE_EMAIL);
}

function generateCSRFToken() {
    if (!isset($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf_token'];
}

function validateCSRFToken($token) {
    return isset($_SESSION['csrf_token']) && hash_equals($_SESSION['csrf_token'], $token);
}

function logActivity($userId, $action, $details = null) {
    $pdo = getDBConnection();
    if (!$pdo) {
        return false;
    }

    try {
        $stmt = $pdo->prepare("
            INSERT INTO activity_logs (user_id, action, details, ip_address, created_at) 
            VALUES (?, ?, ?, ?, NOW())
        ");
        
        $stmt->execute([
            $userId,
            $action,
            $details,
            $_SERVER['REMOTE_ADDR'] ?? 'unknown'
        ]);

        return true;
    } catch (PDOException $e) {
        error_log("Log activity error: " . $e->getMessage());
        return false;
    }
}

// Initialize database tables if they don't exist
function initializeDatabase() {
    $pdo = getDBConnection();
    if (!$pdo) {
        return false;
    }

    try {
        // Create users table
        $pdo->exec("
            CREATE TABLE IF NOT EXISTS users (
                id INT AUTO_INCREMENT PRIMARY KEY,
                full_name VARCHAR(255) NOT NULL,
                email VARCHAR(255) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL,
                role ENUM('manager', 'staff') DEFAULT 'staff',
                branch_id INT,
                status ENUM('active', 'inactive') DEFAULT 'active',
                last_login DATETIME,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            )
        ");

        // Create branches table
        $pdo->exec("
            CREATE TABLE IF NOT EXISTS branches (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                location TEXT,
                manager_id INT,
                status ENUM('active', 'inactive') DEFAULT 'active',
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            )
        ");

        // Create categories table
        $pdo->exec("
            CREATE TABLE IF NOT EXISTS categories (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                description TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            )
        ");

        // Create products table
        $pdo->exec("
            CREATE TABLE IF NOT EXISTS products (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                sku VARCHAR(100) UNIQUE NOT NULL,
                barcode VARCHAR(100),
                category_id INT,
                unit_price DECIMAL(10,2) DEFAULT 0.00,
                description TEXT,
                status ENUM('active', 'inactive', 'discontinued') DEFAULT 'active',
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
            )
        ");

        // Create inventory table
        $pdo->exec("
            CREATE TABLE IF NOT EXISTS inventory (
                id INT AUTO_INCREMENT PRIMARY KEY,
                product_id INT NOT NULL,
                branch_id INT NOT NULL,
                quantity INT DEFAULT 0,
                low_stock_threshold INT DEFAULT 10,
                status ENUM('active', 'inactive', 'discontinued') DEFAULT 'active',
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
                FOREIGN KEY (branch_id) REFERENCES branches(id) ON DELETE CASCADE,
                UNIQUE KEY unique_product_branch (product_id, branch_id)
            )
        ");

        // Create transactions table
        $pdo->exec("
            CREATE TABLE IF NOT EXISTS transactions (
                id INT AUTO_INCREMENT PRIMARY KEY,
                type ENUM('sale', 'purchase', 'transfer', 'adjustment') NOT NULL,
                product_id INT NOT NULL,
                branch_id INT NOT NULL,
                quantity INT NOT NULL,
                unit_price DECIMAL(10,2) NOT NULL,
                total_amount DECIMAL(10,2) NOT NULL,
                user_id INT NOT NULL,
                notes TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
                FOREIGN KEY (branch_id) REFERENCES branches(id) ON DELETE CASCADE,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            )
        ");

        // Create alerts table
        $pdo->exec("
            CREATE TABLE IF NOT EXISTS alerts (
                id INT AUTO_INCREMENT PRIMARY KEY,
                type ENUM('low_stock', 'expiring', 'system') NOT NULL,
                product_id INT,
                branch_id INT,
                message TEXT NOT NULL,
                status ENUM('active', 'resolved', 'dismissed') DEFAULT 'active',
                details JSON,
                resolved_at DATETIME,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
                FOREIGN KEY (branch_id) REFERENCES branches(id) ON DELETE CASCADE
            )
        ");

        // Create notifications table
        $pdo->exec("
            CREATE TABLE IF NOT EXISTS notifications (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                type VARCHAR(50) NOT NULL,
                title VARCHAR(255) NOT NULL,
                message TEXT NOT NULL,
                read_at DATETIME,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            )
        ");

        // Create activity_logs table
        $pdo->exec("
            CREATE TABLE IF NOT EXISTS activity_logs (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT,
                action VARCHAR(255) NOT NULL,
                details TEXT,
                ip_address VARCHAR(45),
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
            )
        ");

        return true;
    } catch (PDOException $e) {
        error_log("Database initialization error: " . $e->getMessage());
        return false;
    }
}

// Initialize database on first load
initializeDatabase();
?>