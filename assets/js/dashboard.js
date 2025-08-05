// Dashboard Module
class Dashboard {
    constructor() {
        this.charts = {};
        this.updateInterval = null;
    }

    static init() {
        Dashboard.loadDashboardData();
        Dashboard.initializeCharts();
        Dashboard.startRealTimeUpdates();
    }

    static async loadDashboardData() {
        try {
            App.showLoading();
            
            // Load recent transactions
            await Dashboard.loadRecentTransactions();
            
            // Load low stock alerts
            await Dashboard.loadLowStockAlerts();
            
            // Load expiring products
            await Dashboard.loadExpiringProducts();
            
            // Load branch overview (for managers)
            if (document.getElementById('branchOverview')) {
                await Dashboard.loadBranchOverview();
            }
            
        } catch (error) {
            console.error('Error loading dashboard data:', error);
            App.showToast('Error loading dashboard data', 'error');
        } finally {
            App.hideLoading();
        }
    }

    static async loadRecentTransactions() {
        try {
            const response = await fetch('api/transactions/recent.php');
            const data = await response.json();

            if (data.success) {
                Dashboard.renderRecentTransactions(data.transactions);
            }
        } catch (error) {
            console.error('Error loading recent transactions:', error);
        }
    }

    static renderRecentTransactions(transactions) {
        const container = document.getElementById('recentTransactions');
        if (!container) return;

        if (transactions.length === 0) {
            container.innerHTML = '<div class="no-data">No recent transactions</div>';
            return;
        }

        const transactionsHtml = transactions.map(transaction => `
            <div class="transaction-item">
                <div class="transaction-icon ${transaction.type}">
                    <i class="fas ${Dashboard.getTransactionIcon(transaction.type)}"></i>
                </div>
                <div class="transaction-details">
                    <div class="transaction-product">${transaction.product_name}</div>
                    <div class="transaction-info">
                        <span class="transaction-type">${transaction.type}</span>
                        <span class="transaction-quantity">${transaction.quantity} units</span>
                        <span class="transaction-amount">$${parseFloat(transaction.total_amount).toFixed(2)}</span>
                    </div>
                    <div class="transaction-time">${App.formatTime(transaction.created_at)}</div>
                </div>
            </div>
        `).join('');

        container.innerHTML = transactionsHtml;
    }

    static async loadLowStockAlerts() {
        try {
            const response = await fetch('api/alerts/low-stock.php');
            const data = await response.json();

            if (data.success) {
                Dashboard.renderLowStockAlerts(data.alerts);
            }
        } catch (error) {
            console.error('Error loading low stock alerts:', error);
        }
    }

    static renderLowStockAlerts(alerts) {
        const container = document.getElementById('lowStockAlerts');
        if (!container) return;

        if (alerts.length === 0) {
            container.innerHTML = '<div class="no-data">No low stock alerts</div>';
            return;
        }

        const alertsHtml = alerts.map(alert => `
            <div class="alert-item low-stock">
                <div class="alert-icon">
                    <i class="fas fa-exclamation-triangle"></i>
                </div>
                <div class="alert-details">
                    <div class="alert-product">${alert.product_name}</div>
                    <div class="alert-info">
                        <span class="alert-quantity">${alert.current_quantity} remaining</span>
                        <span class="alert-threshold">Threshold: ${alert.low_stock_threshold}</span>
                    </div>
                    <div class="alert-branch">${alert.branch_name}</div>
                </div>
            </div>
        `).join('');

        container.innerHTML = alertsHtml;
    }

    static async loadExpiringProducts() {
        try {
            const response = await fetch('api/alerts/expiring.php');
            const data = await response.json();

            if (data.success) {
                Dashboard.renderExpiringProducts(data.products);
            }
        } catch (error) {
            console.error('Error loading expiring products:', error);
        }
    }

    static renderExpiringProducts(products) {
        const container = document.getElementById('expiringProducts');
        if (!container) return;

        if (products.length === 0) {
            container.innerHTML = '<div class="no-data">No products expiring soon</div>';
            return;
        }

        const productsHtml = products.map(product => `
            <div class="expiry-item">
                <div class="expiry-icon">
                    <i class="fas fa-clock"></i>
                </div>
                <div class="expiry-details">
                    <div class="expiry-product">${product.name}</div>
                    <div class="expiry-info">
                        <span class="expiry-date">Expires: ${product.expiry_date}</span>
                        <span class="expiry-quantity">${product.quantity} units</span>
                    </div>
                    <div class="expiry-branch">${product.branch_name}</div>
                </div>
            </div>
        `).join('');

        container.innerHTML = productsHtml;
    }

    static async loadBranchOverview() {
        try {
            const response = await fetch('api/branches/overview.php');
            const data = await response.json();

            if (data.success) {
                Dashboard.renderBranchOverview(data.branches);
            }
        } catch (error) {
            console.error('Error loading branch overview:', error);
        }
    }

    static renderBranchOverview(branches) {
        const container = document.getElementById('branchOverview');
        if (!container) return;

        if (branches.length === 0) {
            container.innerHTML = '<div class="no-data">No branches found</div>';
            return;
        }

        const branchesHtml = branches.map(branch => `
            <div class="branch-item">
                <div class="branch-header">
                    <h4>${branch.name}</h4>
                    <span class="branch-status ${branch.status}">${branch.status}</span>
                </div>
                <div class="branch-stats">
                    <div class="branch-stat">
                        <span class="stat-label">Products</span>
                        <span class="stat-value">${branch.product_count}</span>
                    </div>
                    <div class="branch-stat">
                        <span class="stat-label">Value</span>
                        <span class="stat-value">$${parseFloat(branch.total_value).toFixed(2)}</span>
                    </div>
                    <div class="branch-stat">
                        <span class="stat-label">Manager</span>
                        <span class="stat-value">${branch.manager_name || 'Not assigned'}</span>
                    </div>
                </div>
            </div>
        `).join('');

        container.innerHTML = branchesHtml;
    }

    static initializeCharts() {
        // Initialize sales chart
        const salesChartCanvas = document.getElementById('salesChart');
        if (salesChartCanvas) {
            Dashboard.createSalesChart(salesChartCanvas);
        }

        // Initialize analytics charts
        const salesTrendChart = document.getElementById('salesTrendChart');
        if (salesTrendChart) {
            Dashboard.createSalesTrendChart(salesTrendChart);
        }

        const topProductsChart = document.getElementById('topProductsChart');
        if (topProductsChart) {
            Dashboard.createTopProductsChart(topProductsChart);
        }

        const categoryChart = document.getElementById('categoryChart');
        if (categoryChart) {
            Dashboard.createCategoryChart(categoryChart);
        }

        const stockLevelsChart = document.getElementById('stockLevelsChart');
        if (stockLevelsChart) {
            Dashboard.createStockLevelsChart(stockLevelsChart);
        }
    }

    static async createSalesChart(canvas) {
        try {
            const response = await fetch('api/analytics/sales-chart.php');
            const data = await response.json();

            if (data.success) {
                const ctx = canvas.getContext('2d');
                Dashboard.charts.sales = new Chart(ctx, {
                    type: 'line',
                    data: {
                        labels: data.labels,
                        datasets: [{
                            label: 'Sales',
                            data: data.values,
                            borderColor: '#667eea',
                            backgroundColor: 'rgba(102, 126, 234, 0.1)',
                            tension: 0.4,
                            fill: true
                        }]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                            legend: {
                                display: false
                            }
                        },
                        scales: {
                            y: {
                                beginAtZero: true,
                                grid: {
                                    color: 'rgba(0, 0, 0, 0.1)'
                                }
                            },
                            x: {
                                grid: {
                                    display: false
                                }
                            }
                        }
                    }
                });
            }
        } catch (error) {
            console.error('Error creating sales chart:', error);
        }
    }

    static async createSalesTrendChart(canvas) {
        try {
            const response = await fetch('api/analytics/sales-trend.php');
            const data = await response.json();

            if (data.success) {
                const ctx = canvas.getContext('2d');
                Dashboard.charts.salesTrend = new Chart(ctx, {
                    type: 'line',
                    data: {
                        labels: data.labels,
                        datasets: [{
                            label: 'Sales Trend',
                            data: data.values,
                            borderColor: '#38a169',
                            backgroundColor: 'rgba(56, 161, 105, 0.1)',
                            tension: 0.4,
                            fill: true
                        }]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                            legend: {
                                display: false
                            }
                        },
                        scales: {
                            y: {
                                beginAtZero: true,
                                grid: {
                                    color: 'rgba(0, 0, 0, 0.1)'
                                }
                            },
                            x: {
                                grid: {
                                    display: false
                                }
                            }
                        }
                    }
                });
            }
        } catch (error) {
            console.error('Error creating sales trend chart:', error);
        }
    }

    static async createTopProductsChart(canvas) {
        try {
            const response = await fetch('api/analytics/top-products.php');
            const data = await response.json();

            if (data.success) {
                const ctx = canvas.getContext('2d');
                Dashboard.charts.topProducts = new Chart(ctx, {
                    type: 'doughnut',
                    data: {
                        labels: data.labels,
                        datasets: [{
                            data: data.values,
                            backgroundColor: [
                                '#667eea',
                                '#764ba2',
                                '#f093fb',
                                '#f5576c',
                                '#4facfe'
                            ]
                        }]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                            legend: {
                                position: 'bottom'
                            }
                        }
                    }
                });
            }
        } catch (error) {
            console.error('Error creating top products chart:', error);
        }
    }

    static async createCategoryChart(canvas) {
        try {
            const response = await fetch('api/analytics/category-distribution.php');
            const data = await response.json();

            if (data.success) {
                const ctx = canvas.getContext('2d');
                Dashboard.charts.category = new Chart(ctx, {
                    type: 'pie',
                    data: {
                        labels: data.labels,
                        datasets: [{
                            data: data.values,
                            backgroundColor: [
                                '#667eea',
                                '#764ba2',
                                '#f093fb',
                                '#f5576c',
                                '#4facfe',
                                '#43e97b'
                            ]
                        }]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                            legend: {
                                position: 'bottom'
                            }
                        }
                    }
                });
            }
        } catch (error) {
            console.error('Error creating category chart:', error);
        }
    }

    static async createStockLevelsChart(canvas) {
        try {
            const response = await fetch('api/analytics/stock-levels.php');
            const data = await response.json();

            if (data.success) {
                const ctx = canvas.getContext('2d');
                Dashboard.charts.stockLevels = new Chart(ctx, {
                    type: 'bar',
                    data: {
                        labels: data.labels,
                        datasets: [{
                            label: 'In Stock',
                            data: data.inStock,
                            backgroundColor: '#38a169'
                        }, {
                            label: 'Low Stock',
                            data: data.lowStock,
                            backgroundColor: '#d69e2e'
                        }, {
                            label: 'Out of Stock',
                            data: data.outOfStock,
                            backgroundColor: '#e53e3e'
                        }]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                            legend: {
                                position: 'bottom'
                            }
                        },
                        scales: {
                            y: {
                                beginAtZero: true,
                                grid: {
                                    color: 'rgba(0, 0, 0, 0.1)'
                                }
                            },
                            x: {
                                grid: {
                                    display: false
                                }
                            }
                        }
                    }
                });
            }
        } catch (error) {
            console.error('Error creating stock levels chart:', error);
        }
    }

    static startRealTimeUpdates() {
        // Update dashboard data every 60 seconds
        Dashboard.updateInterval = setInterval(() => {
            Dashboard.loadDashboardData();
        }, 60000);
    }

    static stopRealTimeUpdates() {
        if (Dashboard.updateInterval) {
            clearInterval(Dashboard.updateInterval);
            Dashboard.updateInterval = null;
        }
    }

    static getTransactionIcon(type) {
        const icons = {
            'sale': 'fa-shopping-cart',
            'purchase': 'fa-truck',
            'transfer': 'fa-exchange-alt',
            'adjustment': 'fa-edit',
            'return': 'fa-undo'
        };
        return icons[type] || 'fa-exchange-alt';
    }

    // Sales period change handler
    static handleSalesPeriodChange() {
        const salesPeriod = document.getElementById('salesPeriod');
        if (salesPeriod) {
            salesPeriod.addEventListener('change', () => {
                Dashboard.updateSalesChart(salesPeriod.value);
            });
        }
    }

    static async updateSalesChart(period) {
        try {
            const response = await fetch(`api/analytics/sales-chart.php?period=${period}`);
            const data = await response.json();

            if (data.success && Dashboard.charts.sales) {
                Dashboard.charts.sales.data.labels = data.labels;
                Dashboard.charts.sales.data.datasets[0].data = data.values;
                Dashboard.charts.sales.update();
            }
        } catch (error) {
            console.error('Error updating sales chart:', error);
        }
    }

    // Analytics period change handler
    static handleAnalyticsPeriodChange() {
        const analyticsPeriod = document.getElementById('analyticsPeriod');
        if (analyticsPeriod) {
            analyticsPeriod.addEventListener('change', () => {
                Dashboard.updateAnalyticsCharts(analyticsPeriod.value);
            });
        }
    }

    static async updateAnalyticsCharts(period) {
        try {
            // Update all analytics charts with new period
            await Promise.all([
                Dashboard.updateSalesTrendChart(period),
                Dashboard.updateTopProductsChart(period),
                Dashboard.updateCategoryChart(period),
                Dashboard.updateStockLevelsChart(period)
            ]);
        } catch (error) {
            console.error('Error updating analytics charts:', error);
        }
    }

    static async updateSalesTrendChart(period) {
        try {
            const response = await fetch(`api/analytics/sales-trend.php?period=${period}`);
            const data = await response.json();

            if (data.success && Dashboard.charts.salesTrend) {
                Dashboard.charts.salesTrend.data.labels = data.labels;
                Dashboard.charts.salesTrend.data.datasets[0].data = data.values;
                Dashboard.charts.salesTrend.update();
            }
        } catch (error) {
            console.error('Error updating sales trend chart:', error);
        }
    }

    static async updateTopProductsChart(period) {
        try {
            const response = await fetch(`api/analytics/top-products.php?period=${period}`);
            const data = await response.json();

            if (data.success && Dashboard.charts.topProducts) {
                Dashboard.charts.topProducts.data.labels = data.labels;
                Dashboard.charts.topProducts.data.datasets[0].data = data.values;
                Dashboard.charts.topProducts.update();
            }
        } catch (error) {
            console.error('Error updating top products chart:', error);
        }
    }

    static async updateCategoryChart(period) {
        try {
            const response = await fetch(`api/analytics/category-distribution.php?period=${period}`);
            const data = await response.json();

            if (data.success && Dashboard.charts.category) {
                Dashboard.charts.category.data.labels = data.labels;
                Dashboard.charts.category.data.datasets[0].data = data.values;
                Dashboard.charts.category.update();
            }
        } catch (error) {
            console.error('Error updating category chart:', error);
        }
    }

    static async updateStockLevelsChart(period) {
        try {
            const response = await fetch(`api/analytics/stock-levels.php?period=${period}`);
            const data = await response.json();

            if (data.success && Dashboard.charts.stockLevels) {
                Dashboard.charts.stockLevels.data.labels = data.labels;
                Dashboard.charts.stockLevels.data.datasets[0].data = data.inStock;
                Dashboard.charts.stockLevels.data.datasets[1].data = data.lowStock;
                Dashboard.charts.stockLevels.data.datasets[2].data = data.outOfStock;
                Dashboard.charts.stockLevels.update();
            }
        } catch (error) {
            console.error('Error updating stock levels chart:', error);
        }
    }

    // Export dashboard data
    static exportDashboardData() {
        const params = new URLSearchParams({
            type: 'dashboard',
            date: new Date().toISOString().split('T')[0]
        });

        window.open(`api/export.php?${params.toString()}`, '_blank');
    }

    // Print dashboard
    static printDashboard() {
        window.print();
    }

    // Refresh dashboard
    static refreshDashboard() {
        Dashboard.loadDashboardData();
        App.showToast('Dashboard refreshed', 'success');
    }
}

// Initialize dashboard event listeners
document.addEventListener('DOMContentLoaded', function() {
    Dashboard.handleSalesPeriodChange();
    Dashboard.handleAnalyticsPeriodChange();
});