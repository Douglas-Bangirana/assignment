<?php
session_start();
require_once __DIR__ . '/../config/database.php';

class Auth {
    private $db;
    
    public function __construct() {
        global $db;
        $this->db = $db;
    }
    
    public function login($username, $password) {
        try {
            $sql = "SELECT u.*, b.name as branch_name, b.code as branch_code 
                    FROM users u 
                    LEFT JOIN branches b ON u.branch_id = b.id 
                    WHERE u.username = :username AND u.is_active = TRUE";
            
            $user = $this->db->fetchOne($sql, ['username' => $username]);
            
            if ($user && password_verify($password, $user['password'])) {
                // Set session variables
                $_SESSION['user_id'] = $user['id'];
                $_SESSION['username'] = $user['username'];
                $_SESSION['role'] = $user['role'];
                $_SESSION['branch_id'] = $user['branch_id'];
                $_SESSION['branch_name'] = $user['branch_name'];
                $_SESSION['branch_code'] = $user['branch_code'];
                $_SESSION['full_name'] = $user['first_name'] . ' ' . $user['last_name'];
                $_SESSION['login_time'] = time();
                
                // Update last login
                $this->db->update('users', 
                    ['updated_at' => date('Y-m-d H:i:s')], 
                    'id = :id', 
                    ['id' => $user['id']]
                );
                
                return ['success' => true, 'user' => $user];
            } else {
                return ['success' => false, 'message' => 'Invalid username or password'];
            }
        } catch (Exception $e) {
            error_log("Login error: " . $e->getMessage());
            return ['success' => false, 'message' => 'Login failed. Please try again.'];
        }
    }
    
    public function logout() {
        session_destroy();
        return true;
    }
    
    public function isLoggedIn() {
        return isset($_SESSION['user_id']);
    }
    
    public function getCurrentUser() {
        if (!$this->isLoggedIn()) {
            return null;
        }
        
        return [
            'id' => $_SESSION['user_id'],
            'username' => $_SESSION['username'],
            'role' => $_SESSION['role'],
            'branch_id' => $_SESSION['branch_id'],
            'branch_name' => $_SESSION['branch_name'],
            'branch_code' => $_SESSION['branch_code'],
            'full_name' => $_SESSION['full_name']
        ];
    }
    
    public function hasRole($role) {
        return $this->isLoggedIn() && $_SESSION['role'] === $role;
    }
    
    public function isManager() {
        return $this->hasRole('manager');
    }
    
    public function isEmployee() {
        return $this->hasRole('employee');
    }
    
    public function canEdit() {
        return $this->isManager();
    }
    
    public function canDelete() {
        return $this->isManager();
    }
    
    public function canAccessBranch($branchId) {
        if ($this->isManager()) {
            return true; // Managers can access all branches
        }
        return $_SESSION['branch_id'] == $branchId;
    }
    
    public function requireLogin() {
        if (!$this->isLoggedIn()) {
            header('Location: /login.php');
            exit();
        }
    }
    
    public function requireManager() {
        $this->requireLogin();
        if (!$this->isManager()) {
            header('Location: /unauthorized.php');
            exit();
        }
    }
    
    public function registerUser($userData) {
        try {
            // Check if username or email already exists
            $existingUser = $this->db->fetchOne(
                "SELECT id FROM users WHERE username = :username OR email = :email",
                ['username' => $userData['username'], 'email' => $userData['email']]
            );
            
            if ($existingUser) {
                return ['success' => false, 'message' => 'Username or email already exists'];
            }
            
            // Hash password
            $hashedPassword = password_hash($userData['password'], PASSWORD_DEFAULT);
            
            // Prepare user data
            $insertData = [
                'username' => $userData['username'],
                'email' => $userData['email'],
                'password' => $hashedPassword,
                'role' => $userData['role'] ?? 'employee',
                'branch_id' => $userData['branch_id'],
                'first_name' => $userData['first_name'],
                'last_name' => $userData['last_name'],
                'phone' => $userData['phone'] ?? null
            ];
            
            $userId = $this->db->insert('users', $insertData);
            
            return ['success' => true, 'user_id' => $userId];
        } catch (Exception $e) {
            error_log("User registration error: " . $e->getMessage());
            return ['success' => false, 'message' => 'Registration failed. Please try again.'];
        }
    }
    
    public function updatePassword($userId, $newPassword) {
        try {
            $hashedPassword = password_hash($newPassword, PASSWORD_DEFAULT);
            $this->db->update('users', 
                ['password' => $hashedPassword], 
                'id = :id', 
                ['id' => $userId]
            );
            return ['success' => true];
        } catch (Exception $e) {
            error_log("Password update error: " . $e->getMessage());
            return ['success' => false, 'message' => 'Password update failed'];
        }
    }
    
    public function validateSession() {
        if ($this->isLoggedIn()) {
            // Check session timeout (24 hours)
            if (time() - $_SESSION['login_time'] > 86400) {
                $this->logout();
                return false;
            }
            return true;
        }
        return false;
    }
}

// Create global auth instance
$auth = new Auth();

// Helper functions
function requireLogin() {
    global $auth;
    $auth->requireLogin();
}

function requireManager() {
    global $auth;
    $auth->requireManager();
}

function getCurrentUser() {
    global $auth;
    return $auth->getCurrentUser();
}

function isManager() {
    global $auth;
    return $auth->isManager();
}

function canEdit() {
    global $auth;
    return $auth->canEdit();
}

function canDelete() {
    global $auth;
    return $auth->canDelete();
}
?>