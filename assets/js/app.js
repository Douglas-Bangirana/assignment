// Main Application JavaScript
const App = {
    currentPage: 'dashboard',
    isLoading: false,
    realTimeInterval: null,

    init() {
        this.initNavigation();
        this.initModals();
        this.initNotifications();
        this.initSearch();
        this.initSidebar();
        this.initQuickAdd();
        this.loadInitialData();
    },

    // Navigation handling
    initNavigation() {
        const navLinks = document.querySelectorAll('.nav-link[data-page]');
        navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const page = link.getAttribute('data-page');
                this.navigateToPage(page);
            });
        });

        // Handle browser back/forward
        window.addEventListener('popstate', (e) => {
            if (e.state && e.state.page) {
                this.showPage(e.state.page);
            }
        });

        // Handle hash changes
        window.addEventListener('hashchange', () => {
            const hash = window.location.hash.substring(1);
            if (hash) {
                this.navigateToPage(hash);
            }
        });

        // Check initial hash
        const hash = window.location.hash.substring(1);
        if (hash) {
            this.navigateToPage(hash);
        }
    },

    navigateToPage(page) {
        this.showPage(page);
        window.history.pushState({ page }, '', `#${page}`);
        this.updatePageTitle(page);
    },

    showPage(page) {
        // Hide all pages
        const pages = document.querySelectorAll('.page');
        pages.forEach(p => p.style.display = 'none');

        // Show target page
        const targetPage = document.getElementById(`${page}-page`);
        if (targetPage) {
            targetPage.style.display = 'block';
            this.currentPage = page;
        }

        // Update navigation active state
        const navItems = document.querySelectorAll('.nav-item');
        navItems.forEach(item => item.classList.remove('active'));
        
        const activeLink = document.querySelector(`[data-page="${page}"]`);
        if (activeLink) {
            activeLink.parentElement.classList.add('active');
        }

        // Load page-specific data
        this.loadPageData(page);
    },

    updatePageTitle(page) {
        const titles = {
            dashboard: 'Dashboard',
            inventory: 'Inventory',
            products: 'Products',
            transactions: 'Transactions',
            alerts: 'Alerts',
            reports: 'Reports',
            users: 'User Management',
            branches: 'Branch Management'
        };

        const pageTitle = document.getElementById('pageTitle');
        if (pageTitle && titles[page]) {
            pageTitle.textContent = titles[page];
        }
    },

    // Modal handling
    initModals() {
        // Modal open buttons
        const modalTriggers = document.querySelectorAll('[data-modal]');
        modalTriggers.forEach(trigger => {
            trigger.addEventListener('click', (e) => {
                e.preventDefault();
                const modalId = trigger.getAttribute('data-modal');
                this.openModal(modalId);
            });
        });

        // Modal close buttons
        const modalCloses = document.querySelectorAll('.modal-close');
        modalCloses.forEach(close => {
            close.addEventListener('click', (e) => {
                e.preventDefault();
                const modalId = close.getAttribute('data-modal');
                this.closeModal(modalId);
            });
        });

        // Close modal on outside click
        const modals = document.querySelectorAll('.modal');
        modals.forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.closeModal(modal.id);
                }
            });
        });

        // Close modal on escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeAllModals();
            }
        });
    },

    openModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.add('active');
            document.body.classList.add('modal-open');
        }
    },

    closeModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('active');
            document.body.classList.remove('modal-open');
        }
    },

    closeAllModals() {
        const modals = document.querySelectorAll('.modal');
        modals.forEach(modal => {
            modal.classList.remove('active');
        });
        document.body.classList.remove('modal-open');
    },

    // Sidebar handling
    initSidebar() {
        const sidebarToggle = document.getElementById('sidebarToggle');
        const mobileSidebarToggle = document.getElementById('mobileSidebarToggle');
        const sidebar = document.getElementById('sidebar');

        if (sidebarToggle) {
            sidebarToggle.addEventListener('click', () => {
                sidebar.classList.toggle('collapsed');
            });
        }

        if (mobileSidebarToggle) {
            mobileSidebarToggle.addEventListener('click', () => {
                sidebar.classList.toggle('mobile-open');
            });
        }

        // Close mobile sidebar when clicking outside
        document.addEventListener('click', (e) => {
            if (sidebar && sidebar.classList.contains('mobile-open')) {
                if (!sidebar.contains(e.target) && !mobileSidebarToggle.contains(e.target)) {
                    sidebar.classList.remove('mobile-open');
                }
            }
        });
    },

    // Notification handling
    initNotifications() {
        const notificationBtn = document.getElementById('notificationBtn');
        const notificationDropdown = document.getElementById('notificationDropdown');
        const markAllRead = document.getElementById('markAllRead');

        if (notificationBtn) {
            notificationBtn.addEventListener('click', () => {
                notificationDropdown.classList.toggle('active');
            });
        }

        if (markAllRead) {
            markAllRead.addEventListener('click', () => {
                this.markAllNotificationsAsRead();
            });
        }

        // Close dropdown when clicking outside
        document.addEventListener('click', (e) => {
            if (notificationDropdown && notificationDropdown.classList.contains('active')) {
                if (!notificationBtn.contains(e.target) && !notificationDropdown.contains(e.target)) {
                    notificationDropdown.classList.remove('active');
                }
            }
        });
    },

    // Search functionality
    initSearch() {
        const globalSearch = document.getElementById('globalSearch');
        if (globalSearch) {
            globalSearch.addEventListener('input', (e) => {
                const query = e.target.value.trim();
                if (query.length >= 2) {
                    this.performGlobalSearch(query);
                }
            });
        }
    },

    // Quick Add functionality
    initQuickAdd() {
        const quickAddBtn = document.getElementById('quickAddBtn');
        const quickAddForm = document.getElementById('quickAddForm');

        if (quickAddBtn) {
            quickAddBtn.addEventListener('click', () => {
                this.openModal('quickAddModal');
            });
        }

        if (quickAddForm) {
            quickAddForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleQuickAdd(e.target);
            });
        }

        // Product search in quick add modal
        const productSearch = document.getElementById('productSearch');
        if (productSearch) {
            productSearch.addEventListener('input', (e) => {
                const query = e.target.value.trim();
                if (query.length >= 2) {
                    this.searchProducts(query);
                }
            });
        }
    },

    // Data loading
    loadInitialData() {
        this.loadNotifications();
        this.loadAlertCount();
    },

    loadPageData(page) {
        switch (page) {
            case 'dashboard':
                Dashboard.loadDashboardData();
                break;
            case 'inventory':
                Inventory.loadInventoryData();
                break;
            case 'products':
                Products.loadProductsData();
                break;
            case 'transactions':
                Transactions.loadTransactionsData();
                break;
            case 'alerts':
                Alerts.loadAlertsData();
                break;
            case 'reports':
                Reports.loadReportsData();
                break;
            case 'users':
                Users.loadUsersData();
                break;
            case 'branches':
                Branches.loadBranchesData();
                break;
        }
    },

    // API calls
    async apiCall(endpoint, options = {}) {
        this.showLoading();
        
        try {
            const response = await fetch(`api/${endpoint}`, {
                headers: {
                    'Content-Type': 'application/json',
                    ...options.headers
                },
                ...options
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            return data;
        } catch (error) {
            console.error('API call failed:', error);
            this.showToast('Error: ' + error.message, 'error');
            throw error;
        } finally {
            this.hideLoading();
        }
    },

    // Loading states
    showLoading() {
        this.isLoading = true;
        const overlay = document.getElementById('loadingOverlay');
        if (overlay) {
            overlay.style.display = 'flex';
        }
    },

    hideLoading() {
        this.isLoading = false;
        const overlay = document.getElementById('loadingOverlay');
        if (overlay) {
            overlay.style.display = 'none';
        }
    },

    // Toast notifications
    showToast(message, type = 'info', duration = 5000) {
        const container = document.getElementById('toastContainer');
        if (!container) return;

        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.innerHTML = `
            <div class="toast-content">
                <i class="fas fa-${this.getToastIcon(type)}"></i>
                <span>${message}</span>
            </div>
            <button class="toast-close">
                <i class="fas fa-times"></i>
            </button>
        `;

        container.appendChild(toast);

        // Auto remove
        setTimeout(() => {
            if (toast.parentNode) {
                toast.remove();
            }
        }, duration);

        // Manual close
        const closeBtn = toast.querySelector('.toast-close');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                toast.remove();
            });
        }
    },

    getToastIcon(type) {
        const icons = {
            success: 'check-circle',
            error: 'exclamation-circle',
            warning: 'exclamation-triangle',
            info: 'info-circle'
        };
        return icons[type] || 'info-circle';
    },

    // Global search
    async performGlobalSearch(query) {
        try {
            const results = await this.apiCall(`search?q=${encodeURIComponent(query)}`);
            this.displaySearchResults(results);
        } catch (error) {
            console.error('Global search failed:', error);
        }
    },

    displaySearchResults(results) {
        // Implementation for displaying search results
        console.log('Search results:', results);
    },

    // Product search for quick add
    async searchProducts(query) {
        try {
            const results = await this.apiCall(`products/search?q=${encodeURIComponent(query)}`);
            this.displayProductSearchResults(results);
        } catch (error) {
            console.error('Product search failed:', error);
        }
    },

    displayProductSearchResults(results) {
        const container = document.getElementById('productSearchResults');
        if (!container) return;

        container.innerHTML = '';
        
        if (results.length === 0) {
            container.innerHTML = '<div class="no-results">No products found</div>';
            return;
        }

        results.forEach(product => {
            const item = document.createElement('div');
            item.className = 'search-result-item';
            item.innerHTML = `
                <div class="product-info">
                    <div class="product-name">${product.name}</div>
                    <div class="product-sku">SKU: ${product.sku}</div>
                </div>
                <div class="product-price">$${product.unit_price}</div>
            `;
            
            item.addEventListener('click', () => {
                this.selectProductForQuickAdd(product);
            });
            
            container.appendChild(item);
        });
    },

    selectProductForQuickAdd(product) {
        const productSearch = document.getElementById('productSearch');
        const unitPrice = document.getElementById('unitPrice');
        const searchResults = document.getElementById('productSearchResults');

        if (productSearch) {
            productSearch.value = product.name;
        }
        if (unitPrice) {
            unitPrice.value = product.unit_price;
        }
        if (searchResults) {
            searchResults.innerHTML = '';
        }
    },

    // Quick add transaction
    async handleQuickAdd(form) {
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());

        try {
            const response = await this.apiCall('transactions', {
                method: 'POST',
                body: JSON.stringify(data)
            });

            this.showToast('Transaction added successfully!', 'success');
            this.closeModal('quickAddModal');
            form.reset();
            
            // Refresh current page data
            this.loadPageData(this.currentPage);
        } catch (error) {
            console.error('Quick add failed:', error);
        }
    },

    // Notifications
    async loadNotifications() {
        try {
            const notifications = await this.apiCall('notifications');
            this.displayNotifications(notifications);
        } catch (error) {
            console.error('Failed to load notifications:', error);
        }
    },

    displayNotifications(notifications) {
        const container = document.getElementById('notificationList');
        const count = document.getElementById('notificationCount');
        
        if (!container) return;

        container.innerHTML = '';
        
        if (notifications.length === 0) {
            container.innerHTML = '<div class="no-notifications">No notifications</div>';
        } else {
            notifications.forEach(notification => {
                const item = document.createElement('div');
                item.className = `notification-item ${notification.read ? 'read' : 'unread'}`;
                item.innerHTML = `
                    <div class="notification-icon">
                        <i class="fas fa-${this.getNotificationIcon(notification.type)}"></i>
                    </div>
                    <div class="notification-content">
                        <div class="notification-message">${notification.message}</div>
                        <div class="notification-time">${this.formatTime(notification.created_at)}</div>
                    </div>
                `;
                container.appendChild(item);
            });
        }

        if (count) {
            const unreadCount = notifications.filter(n => !n.read).length;
            count.textContent = unreadCount;
            count.style.display = unreadCount > 0 ? 'block' : 'none';
        }
    },

    getNotificationIcon(type) {
        const icons = {
            low_stock: 'exclamation-triangle',
            expiring: 'clock',
            transaction: 'exchange-alt',
            system: 'cog'
        };
        return icons[type] || 'bell';
    },

    async markAllNotificationsAsRead() {
        try {
            await this.apiCall('notifications/mark-read', { method: 'POST' });
            this.loadNotifications();
            this.showToast('All notifications marked as read', 'success');
        } catch (error) {
            console.error('Failed to mark notifications as read:', error);
        }
    },

    async loadAlertCount() {
        try {
            const alerts = await this.apiCall('alerts/count');
            const badge = document.getElementById('alertBadge');
            if (badge) {
                badge.textContent = alerts.count;
                badge.style.display = alerts.count > 0 ? 'block' : 'none';
            }
        } catch (error) {
            console.error('Failed to load alert count:', error);
        }
    },

    // Utility functions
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

    // Real-time updates
    startRealTimeUpdates() {
        this.realTimeInterval = setInterval(() => {
            this.loadAlertCount();
            this.loadNotifications();
        }, 30000); // Update every 30 seconds
    },

    stopRealTimeUpdates() {
        if (this.realTimeInterval) {
            clearInterval(this.realTimeInterval);
            this.realTimeInterval = null;
        }
    }
};

// Export for use in other modules
window.App = App;