<?php
require_once __DIR__ . '/includes/auth.php';
requireLogin();

$user = getCurrentUser();
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Inventory Management System - Dashboard</title>
    <link rel="stylesheet" href="assets/css/style.css">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
</head>
<body>
    <div class="app-container">
        <!-- Sidebar -->
        <nav class="sidebar" id="sidebar">
            <div class="sidebar-header">
                <div class="logo">
                    <i class="fas fa-boxes"></i>
                    <span>InventoryPro</span>
                </div>
                <button class="sidebar-toggle" id="sidebarToggle">
                    <i class="fas fa-bars"></i>
                </button>
            </div>
            
            <div class="user-info">
                <div class="user-avatar">
                    <i class="fas fa-user"></i>
                </div>
                <div class="user-details">
                    <div class="user-name"><?= htmlspecialchars($user['full_name']) ?></div>
                    <div class="user-role"><?= ucfirst($user['role']) ?></div>
                    <div class="user-branch"><?= htmlspecialchars($user['branch_name'] ?? 'All Branches') ?></div>
                </div>
            </div>
            
            <ul class="nav-menu">
                <li class="nav-item active">
                    <a href="#dashboard" class="nav-link" data-page="dashboard">
                        <i class="fas fa-tachometer-alt"></i>
                        <span>Dashboard</span>
                    </a>
                </li>
                <li class="nav-item">
                    <a href="#inventory" class="nav-link" data-page="inventory">
                        <i class="fas fa-warehouse"></i>
                        <span>Inventory</span>
                    </a>
                </li>
                <li class="nav-item">
                    <a href="#products" class="nav-link" data-page="products">
                        <i class="fas fa-box"></i>
                        <span>Products</span>
                    </a>
                </li>
                <li class="nav-item">
                    <a href="#transactions" class="nav-link" data-page="transactions">
                        <i class="fas fa-exchange-alt"></i>
                        <span>Transactions</span>
                    </a>
                </li>
                <li class="nav-item">
                    <a href="#alerts" class="nav-link" data-page="alerts">
                        <i class="fas fa-bell"></i>
                        <span>Alerts</span>
                        <span class="badge" id="alertBadge">0</span>
                    </a>
                </li>
                <li class="nav-item">
                    <a href="#reports" class="nav-link" data-page="reports">
                        <i class="fas fa-chart-bar"></i>
                        <span>Reports</span>
                    </a>
                </li>
                <?php if (isManager()): ?>
                <li class="nav-item">
                    <a href="#users" class="nav-link" data-page="users">
                        <i class="fas fa-users"></i>
                        <span>Users</span>
                    </a>
                </li>
                <li class="nav-item">
                    <a href="#branches" class="nav-link" data-page="branches">
                        <i class="fas fa-building"></i>
                        <span>Branches</span>
                    </a>
                </li>
                <?php endif; ?>
            </ul>
            
            <div class="sidebar-footer">
                <a href="logout.php" class="nav-link logout">
                    <i class="fas fa-sign-out-alt"></i>
                    <span>Logout</span>
                </a>
            </div>
        </nav>
        
        <!-- Main Content -->
        <main class="main-content">
            <!-- Header -->
            <header class="header">
                <div class="header-left">
                    <button class="mobile-sidebar-toggle" id="mobileSidebarToggle">
                        <i class="fas fa-bars"></i>
                    </button>
                    <h1 class="page-title" id="pageTitle">Dashboard</h1>
                </div>
                
                <div class="header-right">
                    <div class="search-box">
                        <input type="text" id="globalSearch" placeholder="Search products, SKU, barcode...">
                        <i class="fas fa-search"></i>
                    </div>
                    
                    <div class="header-actions">
                        <button class="btn btn-primary" id="quickAddBtn">
                            <i class="fas fa-plus"></i>
                            Quick Add
                        </button>
                        
                        <div class="notifications" id="notifications">
                            <button class="notification-btn" id="notificationBtn">
                                <i class="fas fa-bell"></i>
                                <span class="notification-count" id="notificationCount">0</span>
                            </button>
                            <div class="notification-dropdown" id="notificationDropdown">
                                <div class="notification-header">
                                    <h3>Notifications</h3>
                                    <button class="mark-all-read" id="markAllRead">Mark all as read</button>
                                </div>
                                <div class="notification-list" id="notificationList">
                                    <!-- Notifications will be loaded here -->
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </header>
            
            <!-- Page Content -->
            <div class="page-content" id="pageContent">
                <!-- Dashboard Content -->
                <div class="page" id="dashboard-page" style="display: block;">
                    <div class="stats-grid">
                        <div class="stat-card">
                            <div class="stat-icon blue">
                                <i class="fas fa-boxes"></i>
                            </div>
                            <div class="stat-content">
                                <div class="stat-number" id="totalProducts">-</div>
                                <div class="stat-label">Total Products</div>
                            </div>
                        </div>
                        
                        <div class="stat-card">
                            <div class="stat-icon red">
                                <i class="fas fa-exclamation-triangle"></i>
                            </div>
                            <div class="stat-content">
                                <div class="stat-number" id="lowStockCount">-</div>
                                <div class="stat-label">Low Stock Items</div>
                            </div>
                        </div>
                        
                        <div class="stat-card">
                            <div class="stat-icon orange">
                                <i class="fas fa-clock"></i>
                            </div>
                            <div class="stat-content">
                                <div class="stat-number" id="expiringCount">-</div>
                                <div class="stat-label">Expiring Soon</div>
                            </div>
                        </div>
                        
                        <div class="stat-card">
                            <div class="stat-icon green">
                                <i class="fas fa-dollar-sign"></i>
                            </div>
                            <div class="stat-content">
                                <div class="stat-number" id="totalValue">-</div>
                                <div class="stat-label">Total Inventory Value</div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="dashboard-grid">
                        <div class="dashboard-card">
                            <div class="card-header">
                                <h3>Recent Transactions</h3>
                                <a href="#transactions" class="view-all">View All</a>
                            </div>
                            <div class="card-content">
                                <div class="transaction-list" id="recentTransactions">
                                    <!-- Recent transactions will be loaded here -->
                                </div>
                            </div>
                        </div>
                        
                        <div class="dashboard-card">
                            <div class="card-header">
                                <h3>Low Stock Alerts</h3>
                                <a href="#alerts" class="view-all">View All</a>
                            </div>
                            <div class="card-content">
                                <div class="alert-list" id="lowStockAlerts">
                                    <!-- Low stock alerts will be loaded here -->
                                </div>
                            </div>
                        </div>
                        
                        <div class="dashboard-card">
                            <div class="card-header">
                                <h3>Expiring Products</h3>
                                <a href="#alerts" class="view-all">View All</a>
                            </div>
                            <div class="card-content">
                                <div class="expiry-list" id="expiringProducts">
                                    <!-- Expiring products will be loaded here -->
                                </div>
                            </div>
                        </div>
                        
                        <?php if (isManager()): ?>
                        <div class="dashboard-card">
                            <div class="card-header">
                                <h3>Branch Overview</h3>
                            </div>
                            <div class="card-content">
                                <div class="branch-overview" id="branchOverview">
                                    <!-- Branch overview will be loaded here -->
                                </div>
                            </div>
                        </div>
                        <?php endif; ?>
                    </div>
                </div>
                
                <!-- Other pages will be loaded dynamically -->
                <div class="page" id="inventory-page" style="display: none;">
                    <!-- Inventory page content will be loaded here -->
                </div>
                
                <div class="page" id="products-page" style="display: none;">
                    <!-- Products page content will be loaded here -->
                </div>
                
                <div class="page" id="transactions-page" style="display: none;">
                    <!-- Transactions page content will be loaded here -->
                </div>
                
                <div class="page" id="alerts-page" style="display: none;">
                    <!-- Alerts page content will be loaded here -->
                </div>
                
                <div class="page" id="reports-page" style="display: none;">
                    <!-- Reports page content will be loaded here -->
                </div>
                
                <?php if (isManager()): ?>
                <div class="page" id="users-page" style="display: none;">
                    <!-- Users page content will be loaded here -->
                </div>
                
                <div class="page" id="branches-page" style="display: none;">
                    <!-- Branches page content will be loaded here -->
                </div>
                <?php endif; ?>
            </div>
        </main>
    </div>
    
    <!-- Modals -->
    <div class="modal" id="quickAddModal">
        <div class="modal-content">
            <div class="modal-header">
                <h3>Quick Add Transaction</h3>
                <button class="modal-close" data-modal="quickAddModal">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="modal-body">
                <form id="quickAddForm">
                    <div class="form-row">
                        <div class="form-group">
                            <label for="transactionType">Transaction Type</label>
                            <select id="transactionType" name="transaction_type" required>
                                <option value="">Select Type</option>
                                <option value="sale">Sale</option>
                                <option value="purchase">Purchase</option>
                                <option value="transfer">Transfer</option>
                                <option value="adjustment">Adjustment</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label for="productSearch">Product</label>
                            <input type="text" id="productSearch" placeholder="Search by name, SKU, or barcode" required>
                            <div class="search-results" id="productSearchResults"></div>
                        </div>
                    </div>
                    
                    <div class="form-row">
                        <div class="form-group">
                            <label for="quantity">Quantity</label>
                            <input type="number" id="quantity" name="quantity" min="1" required>
                        </div>
                        <div class="form-group">
                            <label for="unitPrice">Unit Price</label>
                            <input type="number" id="unitPrice" name="unit_price" step="0.01" min="0">
                        </div>
                    </div>
                    
                    <div class="form-group">
                        <label for="notes">Notes</label>
                        <textarea id="notes" name="notes" rows="3"></textarea>
                    </div>
                    
                    <div class="modal-actions">
                        <button type="button" class="btn btn-secondary" data-modal="quickAddModal">Cancel</button>
                        <button type="submit" class="btn btn-primary">Add Transaction</button>
                    </div>
                </form>
            </div>
        </div>
    </div>
    
    <!-- Loading Overlay -->
    <div class="loading-overlay" id="loadingOverlay">
        <div class="loading-spinner">
            <i class="fas fa-spinner fa-spin"></i>
            <span>Loading...</span>
        </div>
    </div>
    
    <!-- Toast Notifications -->
    <div class="toast-container" id="toastContainer"></div>
    
    <script src="assets/js/app.js"></script>
    <script src="assets/js/dashboard.js"></script>
    <script src="assets/js/inventory.js"></script>
    <script src="assets/js/products.js"></script>
    <script src="assets/js/transactions.js"></script>
    <script src="assets/js/alerts.js"></script>
    
    <script>
        // Initialize the application
        document.addEventListener('DOMContentLoaded', function() {
            App.init();
            Dashboard.init();
            
            // Start real-time updates
            App.startRealTimeUpdates();
        });
    </script>
</body>
</html>