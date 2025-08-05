// Dashboard Module
const Dashboard = {
    init() {
        this.initDashboardCards();
        this.initViewAllLinks();
    },

    initDashboardCards() {
        // Add click handlers for dashboard cards
        const statCards = document.querySelectorAll('.stat-card');
        statCards.forEach(card => {
            card.addEventListener('click', () => {
                const type = this.getStatCardType(card);
                this.handleStatCardClick(type);
            });
        });
    },

    getStatCardType(card) {
        const icon = card.querySelector('.stat-icon i');
        if (icon.classList.contains('fa-boxes')) return 'products';
        if (icon.classList.contains('fa-exclamation-triangle')) return 'low_stock';
        if (icon.classList.contains('fa-clock')) return 'expiring';
        if (icon.classList.contains('fa-dollar-sign')) return 'value';
        return null;
    },

    handleStatCardClick(type) {
        switch (type) {
            case 'products':
                App.navigateToPage('products');
                break;
            case 'low_stock':
            case 'expiring':
                App.navigateToPage('alerts');
                break;
            case 'value':
                App.navigateToPage('reports');
                break;
        }
    },

    initViewAllLinks() {
        const viewAllLinks = document.querySelectorAll('.view-all');
        viewAllLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const href = link.getAttribute('href');
                if (href.startsWith('#')) {
                    const page = href.substring(1);
                    App.navigateToPage(page);
                }
            });
        });
    },

    async loadDashboardData() {
        try {
            const [stats, recentTransactions, lowStockAlerts, expiringProducts, branchOverview] = await Promise.all([
                this.loadStats(),
                this.loadRecentTransactions(),
                this.loadLowStockAlerts(),
                this.loadExpiringProducts(),
                this.loadBranchOverview()
            ]);

            this.updateStats(stats);
            this.updateRecentTransactions(recentTransactions);
            this.updateLowStockAlerts(lowStockAlerts);
            this.updateExpiringProducts(expiringProducts);
            this.updateBranchOverview(branchOverview);
        } catch (error) {
            console.error('Failed to load dashboard data:', error);
            App.showToast('Failed to load dashboard data', 'error');
        }
    },

    async loadStats() {
        try {
            return await App.apiCall('dashboard/stats');
        } catch (error) {
            console.error('Failed to load stats:', error);
            return {
                total_products: 0,
                low_stock_count: 0,
                expiring_count: 0,
                total_value: 0
            };
        }
    },

    async loadRecentTransactions() {
        try {
            return await App.apiCall('transactions/recent');
        } catch (error) {
            console.error('Failed to load recent transactions:', error);
            return [];
        }
    },

    async loadLowStockAlerts() {
        try {
            return await App.apiCall('alerts/low-stock');
        } catch (error) {
            console.error('Failed to load low stock alerts:', error);
            return [];
        }
    },

    async loadExpiringProducts() {
        try {
            return await App.apiCall('alerts/expiring');
        } catch (error) {
            console.error('Failed to load expiring products:', error);
            return [];
        }
    },

    async loadBranchOverview() {
        try {
            return await App.apiCall('dashboard/branch-overview');
        } catch (error) {
            console.error('Failed to load branch overview:', error);
            return [];
        }
    },

    updateStats(stats) {
        const totalProducts = document.getElementById('totalProducts');
        const lowStockCount = document.getElementById('lowStockCount');
        const expiringCount = document.getElementById('expiringCount');
        const totalValue = document.getElementById('totalValue');

        if (totalProducts) {
            totalProducts.textContent = this.formatNumber(stats.total_products);
        }
        if (lowStockCount) {
            lowStockCount.textContent = this.formatNumber(stats.low_stock_count);
        }
        if (expiringCount) {
            expiringCount.textContent = this.formatNumber(stats.expiring_count);
        }
        if (totalValue) {
            totalValue.textContent = this.formatCurrency(stats.total_value);
        }
    },

    updateRecentTransactions(transactions) {
        const container = document.getElementById('recentTransactions');
        if (!container) return;

        container.innerHTML = '';

        if (transactions.length === 0) {
            container.innerHTML = '<div class="no-data">No recent transactions</div>';
            return;
        }

        transactions.forEach(transaction => {
            const item = document.createElement('div');
            item.className = 'transaction-item';
            item.innerHTML = `
                <div class="transaction-icon ${this.getTransactionIconClass(transaction.type)}">
                    <i class="fas fa-${this.getTransactionIcon(transaction.type)}"></i>
                </div>
                <div class="transaction-content">
                    <div class="transaction-title">${transaction.product_name}</div>
                    <div class="transaction-details">
                        <span class="transaction-type">${this.formatTransactionType(transaction.type)}</span>
                        <span class="transaction-quantity">${transaction.quantity} units</span>
                        <span class="transaction-amount">${this.formatCurrency(transaction.total_amount)}</span>
                    </div>
                    <div class="transaction-time">${this.formatTime(transaction.created_at)}</div>
                </div>
            `;

            item.addEventListener('click', () => {
                this.viewTransaction(transaction.id);
            });

            container.appendChild(item);
        });
    },

    updateLowStockAlerts(alerts) {
        const container = document.getElementById('lowStockAlerts');
        if (!container) return;

        container.innerHTML = '';

        if (alerts.length === 0) {
            container.innerHTML = '<div class="no-data">No low stock alerts</div>';
            return;
        }

        alerts.forEach(alert => {
            const item = document.createElement('div');
            item.className = 'alert-item low-stock';
            item.innerHTML = `
                <div class="alert-icon">
                    <i class="fas fa-exclamation-triangle"></i>
                </div>
                <div class="alert-content">
                    <div class="alert-title">${alert.product_name}</div>
                    <div class="alert-message">Low stock: ${alert.current_quantity} remaining</div>
                    <div class="alert-time">${this.formatTime(alert.created_at)}</div>
                </div>
            `;

            item.addEventListener('click', () => {
                this.viewProduct(alert.product_id);
            });

            container.appendChild(item);
        });
    },

    updateExpiringProducts(products) {
        const container = document.getElementById('expiringProducts');
        if (!container) return;

        container.innerHTML = '';

        if (products.length === 0) {
            container.innerHTML = '<div class="no-data">No expiring products</div>';
            return;
        }

        products.forEach(product => {
            const item = document.createElement('div');
            item.className = 'alert-item expiring';
            item.innerHTML = `
                <div class="alert-icon">
                    <i class="fas fa-clock"></i>
                </div>
                <div class="alert-content">
                    <div class="alert-title">${product.name}</div>
                    <div class="alert-message">Expires: ${this.formatDate(product.expiry_date)}</div>
                    <div class="alert-time">${this.formatTime(product.created_at)}</div>
                </div>
            `;

            item.addEventListener('click', () => {
                this.viewProduct(product.id);
            });

            container.appendChild(item);
        });
    },

    updateBranchOverview(branches) {
        const container = document.getElementById('branchOverview');
        if (!container) return;

        container.innerHTML = '';

        if (branches.length === 0) {
            container.innerHTML = '<div class="no-data">No branch data available</div>';
            return;
        }

        branches.forEach(branch => {
            const item = document.createElement('div');
            item.className = 'branch-item';
            item.innerHTML = `
                <div class="branch-header">
                    <div class="branch-name">${branch.name}</div>
                    <div class="branch-status ${branch.status}">${branch.status}</div>
                </div>
                <div class="branch-stats">
                    <div class="branch-stat">
                        <span class="stat-label">Products:</span>
                        <span class="stat-value">${branch.product_count}</span>
                    </div>
                    <div class="branch-stat">
                        <span class="stat-label">Value:</span>
                        <span class="stat-value">${this.formatCurrency(branch.total_value)}</span>
                    </div>
                </div>
            `;

            item.addEventListener('click', () => {
                this.viewBranch(branch.id);
            });

            container.appendChild(item);
        });
    },

    // Utility functions
    formatNumber(num) {
        return new Intl.NumberFormat().format(num);
    },

    formatCurrency(amount) {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(amount);
    },

    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString();
    },

    formatTime(timestamp) {
        const date = new Date(timestamp);
        const now = new Date();
        const diff = now - date;
        
        if (diff < 60000) { // Less than 1 minute
            return 'Just now';
        } else if (diff < 3600000) { // Less than 1 hour
            const minutes = Math.floor(diff / 60000);
            return `${minutes}m ago`;
        } else if (diff < 86400000) { // Less than 1 day
            const hours = Math.floor(diff / 3600000);
            return `${hours}h ago`;
        } else {
            return date.toLocaleDateString();
        }
    },

    getTransactionIcon(type) {
        const icons = {
            sale: 'arrow-down',
            purchase: 'arrow-up',
            transfer: 'exchange-alt',
            adjustment: 'edit'
        };
        return icons[type] || 'exchange-alt';
    },

    getTransactionIconClass(type) {
        const classes = {
            sale: 'sale',
            purchase: 'purchase',
            transfer: 'transfer',
            adjustment: 'adjustment'
        };
        return classes[type] || 'default';
    },

    formatTransactionType(type) {
        const types = {
            sale: 'Sale',
            purchase: 'Purchase',
            transfer: 'Transfer',
            adjustment: 'Adjustment'
        };
        return types[type] || type;
    },

    // Navigation functions
    viewTransaction(transactionId) {
        // Navigate to transactions page and highlight specific transaction
        App.navigateToPage('transactions');
        // Could implement highlighting or filtering to show specific transaction
    },

    viewProduct(productId) {
        // Navigate to products page and highlight specific product
        App.navigateToPage('products');
        // Could implement highlighting or filtering to show specific product
    },

    viewBranch(branchId) {
        // Navigate to branches page and highlight specific branch
        App.navigateToPage('branches');
        // Could implement highlighting or filtering to show specific branch
    }
};

// Export for use in other modules
window.Dashboard = Dashboard;