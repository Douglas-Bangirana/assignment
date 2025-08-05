// Main Application JavaScript
class App {
    constructor() {
        this.currentPage = 'dashboard';
        this.realTimeInterval = null;
        this.updateInterval = 30000; // 30 seconds
        this.apiBase = '/api';
        this.isLoading = false;
    }

    init() {
        this.initEventListeners();
        this.initSidebar();
        this.initModals();
        this.initNotifications();
        this.loadInitialData();
    }

    initEventListeners() {
        // Navigation
        document.querySelectorAll('.nav-link[data-page]').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const page = link.dataset.page;
                this.navigateTo(page);
            });
        });

        // Sidebar toggle
        const sidebarToggle = document.getElementById('sidebarToggle');
        const mobileSidebarToggle = document.getElementById('mobileSidebarToggle');
        
        if (sidebarToggle) {
            sidebarToggle.addEventListener('click', () => {
                this.toggleSidebar();
            });
        }

        if (mobileSidebarToggle) {
            mobileSidebarToggle.addEventListener('click', () => {
                this.toggleMobileSidebar();
            });
        }

        // Global search
        const globalSearch = document.getElementById('globalSearch');
        if (globalSearch) {
            globalSearch.addEventListener('input', this.debounce((e) => {
                this.performGlobalSearch(e.target.value);
            }, 300));
        }

        // Quick add button
        const quickAddBtn = document.getElementById('quickAddBtn');
        if (quickAddBtn) {
            quickAddBtn.addEventListener('click', () => {
                this.showModal('quickAddModal');
            });
        }

        // Quick add form
        const quickAddForm = document.getElementById('quickAddForm');
        if (quickAddForm) {
            quickAddForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleQuickAdd(new FormData(quickAddForm));
            });
        }

        // Product search in quick add
        const productSearch = document.getElementById('productSearch');
        if (productSearch) {
            productSearch.addEventListener('input', this.debounce((e) => {
                this.searchProducts(e.target.value);
            }, 300));
        }

        // Modal close handlers
        document.querySelectorAll('[data-modal]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                this.hideModal(btn.dataset.modal);
            });
        });

        // Click outside modal to close
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                this.hideModal(e.target.id);
            }
        });

        // Notification handlers
        const notificationBtn = document.getElementById('notificationBtn');
        const markAllRead = document.getElementById('markAllRead');

        if (notificationBtn) {
            notificationBtn.addEventListener('click', () => {
                this.toggleNotifications();
            });
        }

        if (markAllRead) {
            markAllRead.addEventListener('click', () => {
                this.markAllNotificationsRead();
            });
        }

        // Close notifications when clicking outside
        document.addEventListener('click', (e) => {
            const notifications = document.getElementById('notifications');
            const dropdown = document.getElementById('notificationDropdown');
            
            if (notifications && !notifications.contains(e.target)) {
                dropdown?.classList.remove('show');
            }
        });
    }

    initSidebar() {
        const sidebar = document.getElementById('sidebar');
        const isCollapsed = localStorage.getItem('sidebarCollapsed') === 'true';
        
        if (isCollapsed) {
            sidebar?.classList.add('collapsed');
        }
    }

    initModals() {
        // Initialize modal functionality
        this.modals = {};
        document.querySelectorAll('.modal').forEach(modal => {
            this.modals[modal.id] = modal;
        });
    }

    initNotifications() {
        this.loadNotifications();
    }

    toggleSidebar() {
        const sidebar = document.getElementById('sidebar');
        sidebar?.classList.toggle('collapsed');
        
        const isCollapsed = sidebar?.classList.contains('collapsed');
        localStorage.setItem('sidebarCollapsed', isCollapsed);
    }

    toggleMobileSidebar() {
        const sidebar = document.getElementById('sidebar');
        sidebar?.classList.toggle('show');
    }

    navigateTo(page) {
        // Update active navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });
        
        document.querySelector(`[data-page="${page}"]`)?.parentElement.classList.add('active');

        // Update page title
        const pageTitle = document.getElementById('pageTitle');
        if (pageTitle) {
            pageTitle.textContent = this.getPageTitle(page);
        }

        // Show/hide pages
        document.querySelectorAll('.page').forEach(pageEl => {
            pageEl.style.display = 'none';
        });

        const targetPage = document.getElementById(`${page}-page`);
        if (targetPage) {
            targetPage.style.display = 'block';
            this.currentPage = page;
            
            // Load page-specific data
            this.loadPageData(page);
        }

        // Update URL without page reload
        window.history.pushState({page}, '', `#${page}`);
    }

    getPageTitle(page) {
        const titles = {
            dashboard: 'Dashboard',
            inventory: 'Inventory Management',
            products: 'Product Management',
            transactions: 'Transaction History',
            alerts: 'Alerts & Notifications',
            reports: 'Reports & Analytics',
            users: 'User Management',
            branches: 'Branch Management'
        };
        return titles[page] || 'Dashboard';
    }

    loadPageData(page) {
        switch (page) {
            case 'dashboard':
                if (window.Dashboard) Dashboard.loadData();
                break;
            case 'inventory':
                if (window.Inventory) Inventory.loadData();
                break;
            case 'products':
                if (window.Products) Products.loadData();
                break;
            case 'transactions':
                if (window.Transactions) Transactions.loadData();
                break;
            case 'alerts':
                if (window.Alerts) Alerts.loadData();
                break;
        }
    }

    loadInitialData() {
        this.loadNotifications();
        this.loadDashboardData();
    }

    async loadDashboardData() {
        try {
            const response = await this.apiCall('GET', '/inventory.php?action=dashboard');
            if (response.dashboard) {
                this.updateDashboardStats(response.dashboard);
            }
        } catch (error) {
            console.error('Failed to load dashboard data:', error);
        }
    }

    updateDashboardStats(data) {
        const elements = {
            totalProducts: document.getElementById('totalProducts'),
            lowStockCount: document.getElementById('lowStockCount'),
            expiringCount: document.getElementById('expiringCount'),
            totalValue: document.getElementById('totalValue')
        };

        if (elements.totalProducts) elements.totalProducts.textContent = data.total_products || 0;
        if (elements.lowStockCount) elements.lowStockCount.textContent = data.low_stock_count || 0;
        if (elements.expiringCount) elements.expiringCount.textContent = data.expiring_count || 0;
        if (elements.totalValue) elements.totalValue.textContent = `$${this.formatNumber(data.total_value || 0)}`;

        // Update alert badge
        const alertBadge = document.getElementById('alertBadge');
        if (alertBadge) {
            const totalAlerts = (data.low_stock_count || 0) + (data.expiring_count || 0);
            alertBadge.textContent = totalAlerts;
            alertBadge.style.display = totalAlerts > 0 ? 'inline' : 'none';
        }
    }

    async loadNotifications() {
        try {
            const response = await this.apiCall('GET', '/inventory.php?action=alerts');
            if (response.alerts) {
                this.updateNotifications(response.alerts);
            }
        } catch (error) {
            console.error('Failed to load notifications:', error);
        }
    }

    updateNotifications(alerts) {
        const notificationCount = document.getElementById('notificationCount');
        const notificationList = document.getElementById('notificationList');

        if (notificationCount) {
            notificationCount.textContent = alerts.length;
            notificationCount.style.display = alerts.length > 0 ? 'inline' : 'none';
        }

        if (notificationList) {
            notificationList.innerHTML = '';
            
            if (alerts.length === 0) {
                notificationList.innerHTML = '<div class="notification-item">No new notifications</div>';
                return;
            }

            alerts.forEach(alert => {
                const item = document.createElement('div');
                item.className = `notification-item ${alert.is_read ? '' : 'unread'}`;
                item.innerHTML = `
                    <div class="notification-title">${this.escapeHtml(alert.title)}</div>
                    <div class="notification-message">${this.escapeHtml(alert.message)}</div>
                    <div class="notification-time">${this.formatDate(alert.created_at)}</div>
                `;
                
                item.addEventListener('click', () => {
                    this.markNotificationRead(alert.id);
                });
                
                notificationList.appendChild(item);
            });
        }
    }

    toggleNotifications() {
        const dropdown = document.getElementById('notificationDropdown');
        dropdown?.classList.toggle('show');
    }

    async markNotificationRead(alertId) {
        try {
            await this.apiCall('PUT', '/inventory.php?action=alert_read', {
                alert_id: alertId
            });
            this.loadNotifications();
        } catch (error) {
            console.error('Failed to mark notification as read:', error);
        }
    }

    async markAllNotificationsRead() {
        try {
            const alerts = await this.apiCall('GET', '/inventory.php?action=alerts');
            if (alerts.alerts) {
                for (const alert of alerts.alerts) {
                    if (!alert.is_read) {
                        await this.markNotificationRead(alert.id);
                    }
                }
            }
        } catch (error) {
            console.error('Failed to mark all notifications as read:', error);
        }
    }

    async performGlobalSearch(query) {
        if (!query || query.length < 2) {
            return;
        }

        try {
            const response = await this.apiCall('GET', `/products.php?action=search&q=${encodeURIComponent(query)}`);
            if (response.products) {
                this.showSearchResults(response.products);
            }
        } catch (error) {
            console.error('Search failed:', error);
        }
    }

    showSearchResults(products) {
        // Implementation for showing search results
        console.log('Search results:', products);
    }

    async searchProducts(query) {
        if (!query || query.length < 2) {
            document.getElementById('productSearchResults').innerHTML = '';
            return;
        }

        try {
            const response = await this.apiCall('GET', `/products.php?action=search&q=${encodeURIComponent(query)}&limit=5`);
            if (response.products) {
                this.showProductSearchResults(response.products);
            }
        } catch (error) {
            console.error('Product search failed:', error);
        }
    }

    showProductSearchResults(products) {
        const resultsContainer = document.getElementById('productSearchResults');
        if (!resultsContainer) return;

        resultsContainer.innerHTML = '';

        if (products.length === 0) {
            resultsContainer.innerHTML = '<div class="search-result-item">No products found</div>';
            return;
        }

        products.forEach(product => {
            const item = document.createElement('div');
            item.className = 'search-result-item';
            item.innerHTML = `
                <div class="product-name">${this.escapeHtml(product.name)}</div>
                <div class="product-sku">SKU: ${this.escapeHtml(product.sku)}</div>
                <div class="product-price">$${product.unit_price}</div>
            `;
            
            item.addEventListener('click', () => {
                this.selectProduct(product);
            });
            
            resultsContainer.appendChild(item);
        });
    }

    selectProduct(product) {
        const productSearch = document.getElementById('productSearch');
        const unitPrice = document.getElementById('unitPrice');
        
        if (productSearch) {
            productSearch.value = `${product.name} (${product.sku})`;
            productSearch.dataset.productId = product.id;
        }
        
        if (unitPrice) {
            unitPrice.value = product.unit_price;
        }
        
        document.getElementById('productSearchResults').innerHTML = '';
    }

    async handleQuickAdd(formData) {
        const productSearch = document.getElementById('productSearch');
        const productId = productSearch?.dataset.productId;
        
        if (!productId) {
            this.showToast('error', 'Error', 'Please select a product');
            return;
        }

        const transactionType = formData.get('transaction_type');
        const quantity = parseInt(formData.get('quantity'));
        const unitPrice = parseFloat(formData.get('unit_price')) || 0;
        const notes = formData.get('notes');

        const data = {
            product_id: productId,
            quantity: quantity,
            unit_price: unitPrice,
            total_amount: quantity * unitPrice,
            notes: notes
        };

        try {
            this.showLoading();
            const response = await this.apiCall('POST', `/inventory.php?action=${transactionType}`, data);
            
            if (response.success) {
                this.showToast('success', 'Success', 'Transaction added successfully');
                this.hideModal('quickAddModal');
                document.getElementById('quickAddForm').reset();
                this.loadDashboardData();
                
                // Reload current page data
                this.loadPageData(this.currentPage);
            } else {
                this.showToast('error', 'Error', response.error || 'Failed to add transaction');
            }
        } catch (error) {
            console.error('Quick add failed:', error);
            this.showToast('error', 'Error', 'Failed to add transaction');
        } finally {
            this.hideLoading();
        }
    }

    showModal(modalId) {
        const modal = this.modals[modalId];
        if (modal) {
            modal.classList.add('show');
        }
    }

    hideModal(modalId) {
        const modal = this.modals[modalId];
        if (modal) {
            modal.classList.remove('show');
        }
    }

    showLoading() {
        const overlay = document.getElementById('loadingOverlay');
        if (overlay) {
            overlay.classList.add('show');
        }
        this.isLoading = true;
    }

    hideLoading() {
        const overlay = document.getElementById('loadingOverlay');
        if (overlay) {
            overlay.classList.remove('show');
        }
        this.isLoading = false;
    }

    showToast(type, title, message) {
        const container = document.getElementById('toastContainer');
        if (!container) return;

        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        const icon = this.getToastIcon(type);
        
        toast.innerHTML = `
            <div class="toast-icon">${icon}</div>
            <div class="toast-content">
                <div class="toast-title">${this.escapeHtml(title)}</div>
                <div class="toast-message">${this.escapeHtml(message)}</div>
            </div>
            <button class="toast-close">&times;</button>
        `;

        const closeBtn = toast.querySelector('.toast-close');
        closeBtn.addEventListener('click', () => {
            this.removeToast(toast);
        });

        container.appendChild(toast);

        // Auto remove after 5 seconds
        setTimeout(() => {
            this.removeToast(toast);
        }, 5000);
    }

    removeToast(toast) {
        toast.style.animation = 'slideOut 0.3s ease forwards';
        setTimeout(() => {
            toast.remove();
        }, 300);
    }

    getToastIcon(type) {
        const icons = {
            success: '<i class="fas fa-check-circle"></i>',
            error: '<i class="fas fa-exclamation-circle"></i>',
            warning: '<i class="fas fa-exclamation-triangle"></i>',
            info: '<i class="fas fa-info-circle"></i>'
        };
        return icons[type] || icons.info;
    }

    startRealTimeUpdates() {
        if (this.realTimeInterval) {
            clearInterval(this.realTimeInterval);
        }

        this.realTimeInterval = setInterval(() => {
            if (!this.isLoading) {
                this.loadNotifications();
                this.loadDashboardData();
                
                // Update current page data
                if (this.currentPage === 'dashboard') {
                    this.loadPageData(this.currentPage);
                }
            }
        }, this.updateInterval);
    }

    stopRealTimeUpdates() {
        if (this.realTimeInterval) {
            clearInterval(this.realTimeInterval);
            this.realTimeInterval = null;
        }
    }

    async apiCall(method, endpoint, data = null) {
        const url = this.apiBase + endpoint;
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

    // Utility functions
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    escapeHtml(text) {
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
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        }).format(date);
    }

    formatCurrency(amount) {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(amount);
    }
}

// Initialize the app
const App = new App();

// Handle browser back/forward
window.addEventListener('popstate', (e) => {
    if (e.state && e.state.page) {
        App.navigateTo(e.state.page);
    }
});

// Handle page load
document.addEventListener('DOMContentLoaded', () => {
    // Check for hash in URL
    const hash = window.location.hash.slice(1);
    if (hash && hash !== 'dashboard') {
        App.navigateTo(hash);
    }
});

// Export for global access
window.App = App;