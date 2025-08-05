// Dashboard Module
class Dashboard {
    constructor() {
        this.refreshInterval = null;
        this.isLoading = false;
    }

    init() {
        this.loadData();
        this.initEventListeners();
    }

    initEventListeners() {
        // View all links
        document.querySelectorAll('.view-all').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const href = link.getAttribute('href');
                if (href && href.startsWith('#')) {
                    const page = href.substring(1);
                    if (window.App) {
                        window.App.navigateTo(page);
                    }
                }
            });
        });

        // Stat card clicks
        document.querySelectorAll('.stat-card').forEach(card => {
            card.addEventListener('click', () => {
                this.handleStatCardClick(card);
            });
        });
    }

    handleStatCardClick(card) {
        const statLabel = card.querySelector('.stat-label')?.textContent;
        
        switch (statLabel) {
            case 'Total Products':
                if (window.App) window.App.navigateTo('products');
                break;
            case 'Low Stock Items':
                if (window.App) window.App.navigateTo('alerts');
                break;
            case 'Expiring Soon':
                if (window.App) window.App.navigateTo('alerts');
                break;
            case 'Total Inventory Value':
                if (window.App) window.App.navigateTo('inventory');
                break;
        }
    }

    async loadData() {
        if (this.isLoading) return;
        
        try {
            this.isLoading = true;
            
            // Load dashboard data
            const response = await this.apiCall('GET', '/inventory.php?action=dashboard');
            if (response.dashboard) {
                this.updateDashboard(response.dashboard);
            }

            // Load recent transactions
            this.loadRecentTransactions();
            
            // Load low stock alerts
            this.loadLowStockAlerts();
            
            // Load expiring products
            this.loadExpiringProducts();

        } catch (error) {
            console.error('Failed to load dashboard data:', error);
        } finally {
            this.isLoading = false;
        }
    }

    updateDashboard(data) {
        // Update stat cards
        this.updateElement('totalProducts', data.total_products || 0);
        this.updateElement('lowStockCount', data.low_stock_count || 0);
        this.updateElement('expiringCount', data.expiring_count || 0);
        this.updateElement('totalValue', `$${this.formatNumber(data.total_value || 0)}`);

        // Update recent transactions
        if (data.recent_transactions) {
            this.updateRecentTransactions(data.recent_transactions);
        }
    }

    async loadRecentTransactions() {
        try {
            const response = await this.apiCall('GET', '/inventory.php?action=transactions&limit=5');
            if (response.transactions) {
                this.updateRecentTransactions(response.transactions);
            }
        } catch (error) {
            console.error('Failed to load recent transactions:', error);
        }
    }

    updateRecentTransactions(transactions) {
        const container = document.getElementById('recentTransactions');
        if (!container) return;

        if (transactions.length === 0) {
            container.innerHTML = '<div class="no-data">No recent transactions</div>';
            return;
        }

        container.innerHTML = transactions.map(transaction => `
            <div class="transaction-item">
                <div class="transaction-info">
                    <div class="transaction-product">${this.escapeHtml(transaction.product_name)}</div>
                    <div class="transaction-details">
                        <span class="transaction-type ${this.getTransactionTypeClass(transaction.transaction_type)}">${transaction.transaction_type}</span>
                        <span class="transaction-quantity">${Math.abs(transaction.quantity)} units</span>
                        <span class="transaction-branch">${this.escapeHtml(transaction.branch_name)}</span>
                    </div>
                </div>
                <div class="transaction-meta">
                    <div class="transaction-amount">$${this.formatNumber(Math.abs(transaction.total_amount || 0))}</div>
                    <div class="transaction-time">${this.formatTimeAgo(transaction.transaction_date)}</div>
                </div>
            </div>
        `).join('');
    }

    async loadLowStockAlerts() {
        try {
            const response = await this.apiCall('GET', '/inventory.php?action=low_stock');
            if (response.low_stock_products) {
                this.updateLowStockAlerts(response.low_stock_products);
            }
        } catch (error) {
            console.error('Failed to load low stock alerts:', error);
        }
    }

    updateLowStockAlerts(products) {
        const container = document.getElementById('lowStockAlerts');
        if (!container) return;

        if (products.length === 0) {
            container.innerHTML = '<div class="no-data">No low stock alerts</div>';
            return;
        }

        container.innerHTML = products.slice(0, 5).map(product => `
            <div class="alert-item low-stock">
                <div class="alert-icon">
                    <i class="fas fa-exclamation-triangle"></i>
                </div>
                <div class="alert-content">
                    <div class="alert-title">${this.escapeHtml(product.product_name)}</div>
                    <div class="alert-details">
                        <span class="stock-level">${product.quantity_available} remaining</span>
                        <span class="branch-name">${this.escapeHtml(product.branch_name)}</span>
                    </div>
                </div>
                <div class="alert-status ${product.stock_status.toLowerCase().replace(' ', '-')}">
                    ${product.stock_status}
                </div>
            </div>
        `).join('');
    }

    async loadExpiringProducts() {
        try {
            const response = await this.apiCall('GET', '/inventory.php?action=expiring');
            if (response.expiring_products) {
                this.updateExpiringProducts(response.expiring_products);
            }
        } catch (error) {
            console.error('Failed to load expiring products:', error);
        }
    }

    updateExpiringProducts(products) {
        const container = document.getElementById('expiringProducts');
        if (!container) return;

        if (products.length === 0) {
            container.innerHTML = '<div class="no-data">No expiring products</div>';
            return;
        }

        container.innerHTML = products.slice(0, 5).map(product => `
            <div class="expiry-item ${product.expiry_status.toLowerCase()}">
                <div class="expiry-icon">
                    <i class="fas fa-clock"></i>
                </div>
                <div class="expiry-content">
                    <div class="expiry-title">${this.escapeHtml(product.product_name)}</div>
                    <div class="expiry-details">
                        <span class="batch-number">Batch: ${this.escapeHtml(product.batch_number)}</span>
                        <span class="branch-name">${this.escapeHtml(product.branch_name)}</span>
                    </div>
                </div>
                <div class="expiry-time">
                    <div class="days-remaining">${product.days_to_expiry} days</div>
                    <div class="expiry-date">${this.formatDate(product.expiry_date)}</div>
                </div>
            </div>
        `).join('');
    }

    getTransactionTypeClass(type) {
        const typeClasses = {
            'Sale': 'sale',
            'Purchase': 'purchase',
            'Transfer In': 'transfer-in',
            'Transfer Out': 'transfer-out',
            'Adjustment': 'adjustment',
            'Return': 'return'
        };
        return typeClasses[type] || 'default';
    }

    updateElement(id, value) {
        const element = document.getElementById(id);
        if (element) {
            element.textContent = value;
        }
    }

    // Utility functions
    async apiCall(method, endpoint, data = null) {
        if (window.App && window.App.apiCall) {
            return await window.App.apiCall(method, endpoint, data);
        }
        
        // Fallback API call
        const url = '/api' + endpoint;
        const options = {
            method: method,
            headers: {
                'Content-Type': 'application/json',
            }
        };

        if (data && (method === 'POST' || method === 'PUT')) {
            options.body = JSON.stringify(data);
        }

        const response = await fetch(url, options);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        return await response.json();
    }

    escapeHtml(text) {
        if (!text) return '';
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return text.replace(/[&<>"']/g, (m) => map[m]);
    }

    formatNumber(number) {
        return new Intl.NumberFormat('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }).format(number);
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        return new Intl.DateTimeFormat('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        }).format(date);
    }

    formatTimeAgo(dateString) {
        const date = new Date(dateString);
        const now = new Date();
        const diffInSeconds = Math.floor((now - date) / 1000);

        if (diffInSeconds < 60) {
            return 'Just now';
        } else if (diffInSeconds < 3600) {
            const minutes = Math.floor(diffInSeconds / 60);
            return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
        } else if (diffInSeconds < 86400) {
            const hours = Math.floor(diffInSeconds / 3600);
            return `${hours} hour${hours > 1 ? 's' : ''} ago`;
        } else {
            const days = Math.floor(diffInSeconds / 86400);
            return `${days} day${days > 1 ? 's' : ''} ago`;
        }
    }
}

// Create global instance
const Dashboard = new Dashboard();

// Export for global access
window.Dashboard = Dashboard;