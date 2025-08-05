<?php
require_once 'includes/auth.php';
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
                <li class="nav-item">
                    <a href="#analytics" class="nav-link" data-page="analytics">
                        <i class="fas fa-chart-line"></i>
                        <span>Analytics</span>
                    </a>
                </li>
                <li class="nav-item">
                    <a href="#suppliers" class="nav-link" data-page="suppliers">
                        <i class="fas fa-truck"></i>
                        <span>Suppliers</span>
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
                <li class="nav-item">
                    <a href="#settings" class="nav-link" data-page="settings">
                        <i class="fas fa-cog"></i>
                        <span>Settings</span>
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
                        <div class="stat-change positive" id="productsChange">+5.2%</div>
                    </div>
                </div>
                
                <div class="stat-card">
                    <div class="stat-icon red">
                        <i class="fas fa-exclamation-triangle"></i>
                    </div>
                    <div class="stat-content">
                        <div class="stat-number" id="lowStockCount">-</div>
                        <div class="stat-label">Low Stock Items</div>
                        <div class="stat-change negative" id="lowStockChange">+2.1%</div>
                    </div>
                </div>
                
                <div class="stat-card">
                    <div class="stat-icon orange">
                        <i class="fas fa-clock"></i>
                    </div>
                    <div class="stat-content">
                        <div class="stat-number" id="expiringCount">-</div>
                        <div class="stat-label">Expiring Soon</div>
                        <div class="stat-change neutral" id="expiringChange">0%</div>
                    </div>
                </div>
                
                <div class="stat-card">
                    <div class="stat-icon green">
                        <i class="fas fa-dollar-sign"></i>
                    </div>
                    <div class="stat-content">
                        <div class="stat-number" id="totalValue">-</div>
                        <div class="stat-label">Total Inventory Value</div>
                        <div class="stat-change positive" id="valueChange">+8.7%</div>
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
                
                <div class="dashboard-card">
                    <div class="card-header">
                        <h3>Sales Analytics</h3>
                        <div class="card-actions">
                            <select id="salesPeriod">
                                <option value="7">Last 7 days</option>
                                <option value="30" selected>Last 30 days</option>
                                <option value="90">Last 90 days</option>
                            </select>
                        </div>
                    </div>
                    <div class="card-content">
                        <canvas id="salesChart" width="400" height="200"></canvas>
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
        
        <!-- Inventory Page -->
        <div class="page" id="inventory-page" style="display: none;">
            <div class="dashboard-card">
                <div class="card-header">
                    <h3>Inventory Overview</h3>
                    <div class="card-actions">
                        <button class="btn btn-secondary" id="bulkActionBtn">
                            <i class="fas fa-tasks"></i> Bulk Actions
                        </button>
                        <button class="btn btn-primary" id="addInventoryBtn">
                            <i class="fas fa-plus"></i> Add Stock
                        </button>
                    </div>
                </div>
                <div class="card-content">
                    <div class="filter-bar">
                        <div class="form-group">
                            <label for="inventoryBranchFilter">Branch</label>
                            <select id="inventoryBranchFilter">
                                <option value="">All Branches</option>
                                <!-- Branch options loaded dynamically -->
                            </select>
                        </div>
                        <div class="form-group">
                            <label for="inventoryCategoryFilter">Category</label>
                            <select id="inventoryCategoryFilter">
                                <option value="">All Categories</option>
                                <!-- Category options loaded dynamically -->
                            </select>
                        </div>
                        <div class="form-group">
                            <label for="inventoryStatusFilter">Status</label>
                            <select id="inventoryStatusFilter">
                                <option value="">All Status</option>
                                <option value="in_stock">In Stock</option>
                                <option value="low_stock">Low Stock</option>
                                <option value="out_of_stock">Out of Stock</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <input type="text" id="inventorySearch" placeholder="Search inventory...">
                            <i class="fas fa-search"></i>
                        </div>
                    </div>
                    <div class="table-responsive">
                        <table class="data-table">
                            <thead>
                                <tr>
                                    <th><input type="checkbox" id="selectAllInventory"></th>
                                    <th>Product Name</th>
                                    <th>SKU</th>
                                    <th>Branch</th>
                                    <th>Quantity</th>
                                    <th>Low Stock Threshold</th>
                                    <th>Last Updated</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody id="inventoryTable">
                                <!-- Inventory data loaded dynamically -->
                            </tbody>
                        </table>
                    </div>
                    <div class="pagination" id="inventoryPagination">
                        <!-- Pagination controls loaded dynamically -->
                    </div>
                </div>
            </div>
        </div>
        
        <!-- Products Page -->
        <div class="page" id="products-page" style="display: none;">
            <div class="dashboard-card">
                <div class="card-header">
                    <h3>Product Catalog</h3>
                    <div class="card-actions">
                        <button class="btn btn-secondary" id="importProductsBtn">
                            <i class="fas fa-upload"></i> Import
                        </button>
                        <button class="btn btn-secondary" id="exportProductsBtn">
                            <i class="fas fa-download"></i> Export
                        </button>
                        <button class="btn btn-primary" id="addProductBtn">
                            <i class="fas fa-plus"></i> Add Product
                        </button>
                    </div>
                </div>
                <div class="card-content">
                    <div class="filter-bar">
                        <div class="form-group">
                            <label for="productCategoryFilter">Category</label>
                            <select id="productCategoryFilter">
                                <option value="">All Categories</option>
                                <!-- Category options loaded dynamically -->
                            </select>
                        </div>
                        <div class="form-group">
                            <label for="productStatusFilter">Status</label>
                            <select id="productStatusFilter">
                                <option value="">All Status</option>
                                <option value="active">Active</option>
                                <option value="inactive">Inactive</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <input type="text" id="productSearch" placeholder="Search products, SKU, barcode...">
                            <i class="fas fa-search"></i>
                        </div>
                    </div>
                    <div class="table-responsive">
                        <table class="data-table">
                            <thead>
                                <tr>
                                    <th>Product Name</th>
                                    <th>SKU</th>
                                    <th>Barcode</th>
                                    <th>Category</th>
                                    <th>Unit Price</th>
                                    <th>Cost Price</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody id="productsTable">
                                <!-- Product data loaded dynamically -->
                            </tbody>
                        </table>
                    </div>
                    <div class="pagination" id="productsPagination">
                        <!-- Pagination controls loaded dynamically -->
                    </div>
                </div>
            </div>
        </div>
        
        <!-- Transactions Page -->
        <div class="page" id="transactions-page" style="display: none;">
            <div class="dashboard-card">
                <div class="card-header">
                    <h3>Transaction History</h3>
                    <div class="card-actions">
                        <button class="btn btn-secondary" id="exportTransactionsBtn">
                            <i class="fas fa-download"></i> Export
                        </button>
                        <button class="btn btn-primary" id="addTransactionBtn">
                            <i class="fas fa-plus"></i> New Transaction
                        </button>
                    </div>
                </div>
                <div class="card-content">
                    <div class="filter-bar">
                        <div class="form-group">
                            <label for="transactionTypeFilter">Type</label>
                            <select id="transactionTypeFilter">
                                <option value="">All Types</option>
                                <option value="sale">Sale</option>
                                <option value="purchase">Purchase</option>
                                <option value="transfer">Transfer</option>
                                <option value="adjustment">Adjustment</option>
                                <option value="return">Return</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label for="transactionDateFilter">Date Range</label>
                            <input type="date" id="transactionDateStart">
                            <input type="date" id="transactionDateEnd">
                        </div>
                        <div class="form-group">
                            <input type="text" id="transactionSearch" placeholder="Search transactions...">
                            <i class="fas fa-search"></i>
                        </div>
                    </div>
                    <div class="table-responsive">
                        <table class="data-table">
                            <thead>
                                <tr>
                                    <th>Date</th>
                                    <th>Type</th>
                                    <th>Product</th>
                                    <th>Quantity</th>
                                    <th>Branch</th>
                                    <th>Unit Price</th>
                                    <th>Total Amount</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody id="transactionsTable">
                                <!-- Transaction data loaded dynamically -->
                            </tbody>
                        </table>
                    </div>
                    <div class="pagination" id="transactionsPagination">
                        <!-- Pagination controls loaded dynamically -->
                    </div>
                </div>
            </div>
        </div>
        
        <!-- Alerts Page -->
        <div class="page" id="alerts-page" style="display: none;">
            <div class="dashboard-card">
                <div class="card-header">
                    <h3>Alerts</h3>
                    <div class="card-actions">
                        <button class="btn btn-secondary" id="configureAlertsBtn">
                            <i class="fas fa-cog"></i> Configure
                        </button>
                        <button class="btn btn-primary" id="clearAlertsBtn">
                            <i class="fas fa-trash"></i> Clear Resolved
                        </button>
                    </div>
                </div>
                <div class="card-content">
                    <div class="filter-bar">
                        <div class="form-group">
                            <label for="alertTypeFilter">Alert Type</label>
                            <select id="alertTypeFilter">
                                <option value="">All Alerts</option>
                                <option value="low_stock">Low Stock</option>
                                <option value="expiring">Expiring Soon</option>
                                <option value="overstock">Overstock</option>
                                <option value="price_change">Price Change</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label for="alertPriorityFilter">Priority</label>
                            <select id="alertPriorityFilter">
                                <option value="">All Priorities</option>
                                <option value="high">High</option>
                                <option value="medium">Medium</option>
                                <option value="low">Low</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <input type="text" id="alertSearch" placeholder="Search alerts...">
                            <i class="fas fa-search"></i>
                        </div>
                    </div>
                    <div class="table-responsive">
                        <table class="data-table">
                            <thead>
                                <tr>
                                    <th>Date</th>
                                    <th>Type</th>
                                    <th>Priority</th>
                                    <th>Product</th>
                                    <th>Branch</th>
                                    <th>Message</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody id="alertsTable">
                                <!-- Alert data loaded dynamically -->
                            </tbody>
                        </table>
                    </div>
                    <div class="pagination" id="alertsPagination">
                        <!-- Pagination controls loaded dynamically -->
                    </div>
                </div>
            </div>
        </div>
        
        <!-- Reports Page -->
        <div class="page" id="reports-page" style="display: none;">
            <div class="dashboard-card">
                <div class="card-header">
                    <h3>Reports</h3>
                    <div class="card-actions">
                        <button class="btn btn-secondary" id="scheduleReportBtn">
                            <i class="fas fa-clock"></i> Schedule
                        </button>
                        <button class="btn btn-primary" id="generateReportBtn">
                            <i class="fas fa-download"></i> Generate Report
                        </button>
                    </div>
                </div>
                <div class="card-content">
                    <div class="filter-bar">
                        <div class="form-group">
                            <label for="reportType">Report Type</label>
                            <select id="reportType">
                                <option value="">Select Report</option>
                                <option value="inventory">Inventory Summary</option>
                                <option value="sales">Sales Report</option>
                                <option value="stock_movement">Stock Movement</option>
                                <option value="valuation">Inventory Valuation</option>
                                <option value="profit_loss">Profit & Loss</option>
                                <option value="supplier">Supplier Analysis</option>
                                <option value="category">Category Performance</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label for="reportDateRange">Date Range</label>
                            <input type="date" id="reportDateStart">
                            <input type="date" id="reportDateEnd">
                        </div>
                        <div class="form-group">
                            <label for="reportBranchFilter">Branch</label>
                            <select id="reportBranchFilter">
                                <option value="">All Branches</option>
                                <!-- Branch options loaded dynamically -->
                            </select>
                        </div>
                    </div>
                    <div class="report-preview" id="reportPreview">
                        <!-- Report data loaded dynamically -->
                    </div>
                </div>
            </div>
        </div>
        
        <!-- Analytics Page -->
        <div class="page" id="analytics-page" style="display: none;">
            <div class="dashboard-card">
                <div class="card-header">
                    <h3>Analytics Dashboard</h3>
                    <div class="card-actions">
                        <select id="analyticsPeriod">
                            <option value="7">Last 7 days</option>
                            <option value="30" selected>Last 30 days</option>
                            <option value="90">Last 90 days</option>
                            <option value="365">Last year</option>
                        </select>
                    </div>
                </div>
                <div class="card-content">
                    <div class="analytics-grid">
                        <div class="analytics-chart">
                            <h4>Sales Trend</h4>
                            <canvas id="salesTrendChart"></canvas>
                        </div>
                        <div class="analytics-chart">
                            <h4>Top Products</h4>
                            <canvas id="topProductsChart"></canvas>
                        </div>
                        <div class="analytics-chart">
                            <h4>Category Distribution</h4>
                            <canvas id="categoryChart"></canvas>
                        </div>
                        <div class="analytics-chart">
                            <h4>Stock Levels</h4>
                            <canvas id="stockLevelsChart"></canvas>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        
        <!-- Suppliers Page -->
        <div class="page" id="suppliers-page" style="display: none;">
            <div class="dashboard-card">
                <div class="card-header">
                    <h3>Supplier Management</h3>
                    <div class="card-actions">
                        <button class="btn btn-primary" id="addSupplierBtn">
                            <i class="fas fa-plus"></i> Add Supplier
                        </button>
                    </div>
                </div>
                <div class="card-content">
                    <div class="filter-bar">
                        <div class="form-group">
                            <input type="text" id="supplierSearch" placeholder="Search suppliers...">
                            <i class="fas fa-search"></i>
                        </div>
                    </div>
                    <div class="table-responsive">
                        <table class="data-table">
                            <thead>
                                <tr>
                                    <th>Supplier Name</th>
                                    <th>Contact Person</th>
                                    <th>Email</th>
                                    <th>Phone</th>
                                    <th>Products</th>
                                    <th>Rating</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody id="suppliersTable">
                                <!-- Supplier data loaded dynamically -->
                            </tbody>
                        </table>
                    </div>
                    <div class="pagination" id="suppliersPagination">
                        <!-- Pagination controls loaded dynamically -->
                    </div>
                </div>
            </div>
        </div>
        
        <?php if (isManager()): ?>
        <!-- Users Page -->
        <div class="page" id="users-page" style="display: none;">
            <div class="dashboard-card">
                <div class="card-header">
                    <h3>User Management</h3>
                    <div class="card-actions">
                        <button class="btn btn-primary" id="addUserBtn">
                            <i class="fas fa-plus"></i> Add User
                        </button>
                    </div>
                </div>
                <div class="card-content">
                    <div class="filter-bar">
                        <div class="form-group">
                            <label for="userRoleFilter">Role</label>
                            <select id="userRoleFilter">
                                <option value="">All Roles</option>
                                <option value="manager">Manager</option>
                                <option value="staff">Staff</option>
                                <option value="admin">Admin</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <input type="text" id="userSearch" placeholder="Search users...">
                            <i class="fas fa-search"></i>
                        </div>
                    </div>
                    <div class="table-responsive">
                        <table class="data-table">
                            <thead>
                                <tr>
                                    <th>Full Name</th>
                                    <th>Email</th>
                                    <th>Role</th>
                                    <th>Branch</th>
                                    <th>Last Login</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody id="usersTable">
                                <!-- User data loaded dynamically -->
                            </tbody>
                        </table>
                    </div>
                    <div class="pagination" id="usersPagination">
                        <!-- Pagination controls loaded dynamically -->
                    </div>
                </div>
            </div>
        </div>
        
        <!-- Branches Page -->
        <div class="page" id="branches-page" style="display: none;">
            <div class="dashboard-card">
                <div class="card-header">
                    <h3>Branch Management</h3>
                    <div class="card-actions">
                        <button class="btn btn-primary" id="addBranchBtn">
                            <i class="fas fa-plus"></i> Add Branch
                        </button>
                    </div>
                </div>
                <div class="card-content">
                    <div class="filter-bar">
                        <div class="form-group">
                            <input type="text" id="branchSearch" placeholder="Search branches...">
                            <i class="fas fa-search"></i>
                        </div>
                    </div>
                    <div class="table-responsive">
                        <table class="data-table">
                            <thead>
                                <tr>
                                    <th>Branch Name</th>
                                    <th>Location</th>
                                    <th>Manager</th>
                                    <th>Products</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody id="branchesTable">
                                <!-- Branch data loaded dynamically -->
                            </tbody>
                        </table>
                    </div>
                    <div class="pagination" id="branchesPagination">
                        <!-- Pagination controls loaded dynamically -->
                    </div>
                </div>
            </div>
        </div>
        
        <!-- Settings Page -->
        <div class="page" id="settings-page" style="display: none;">
            <div class="dashboard-card">
                <div class="card-header">
                    <h3>System Settings</h3>
                </div>
                <div class="card-content">
                    <div class="settings-grid">
                        <div class="settings-section">
                            <h4>General Settings</h4>
                            <form id="generalSettingsForm">
                                <div class="form-group">
                                    <label for="companyName">Company Name</label>
                                    <input type="text" id="companyName" name="company_name">
                                </div>
                                <div class="form-group">
                                    <label for="currency">Currency</label>
                                    <select id="currency" name="currency">
                                        <option value="USD">USD</option>
                                        <option value="EUR">EUR</option>
                                        <option value="GBP">GBP</option>
                                    </select>
                                </div>
                                <div class="form-group">
                                    <label for="timezone">Timezone</label>
                                    <select id="timezone" name="timezone">
                                        <option value="UTC">UTC</option>
                                        <option value="EST">EST</option>
                                        <option value="PST">PST</option>
                                    </select>
                                </div>
                                <button type="submit" class="btn btn-primary">Save Settings</button>
                            </form>
                        </div>
                        
                        <div class="settings-section">
                            <h4>Alert Settings</h4>
                            <form id="alertSettingsForm">
                                <div class="form-group">
                                    <label for="lowStockThreshold">Low Stock Threshold (%)</label>
                                    <input type="number" id="lowStockThreshold" name="low_stock_threshold" min="1" max="100">
                                </div>
                                <div class="form-group">
                                    <label for="expiryWarningDays">Expiry Warning (days)</label>
                                    <input type="number" id="expiryWarningDays" name="expiry_warning_days" min="1" max="365">
                                </div>
                                <div class="form-group">
                                    <label>
                                        <input type="checkbox" id="emailNotifications" name="email_notifications">
                                        Enable Email Notifications
                                    </label>
                                </div>
                                <button type="submit" class="btn btn-primary">Save Alert Settings</button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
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
                                <option value="return">Return</option>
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
    
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
    <script src="assets/js/app.js"></script>
    <script src="assets/js/dashboard.js"></script>
    <script src="assets/js/inventory.js"></script>
    <script src="assets/js/products.js"></script>
    <script src="assets/js/transactions.js"></script>
    <script src="assets/js/alerts.js"></script>
    <script src="assets/js/analytics.js"></script>
    <script src="assets/js/suppliers.js"></script>
    <script src="assets/js/users.js"></script>
    <script src="assets/js/branches.js"></script>
    <script src="assets/js/settings.js"></script>
    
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