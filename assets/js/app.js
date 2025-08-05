// Main Application Class
class App {
    constructor() {
        this.currentPage = 'dashboard';
        this.notifications = [];
        this.realTimeInterval = null;
        this.searchTimeout = null;
    }

    init() {
        this.initializeEventListeners();
        this.initializeSidebar();
        this.initializeNotifications();
        this.initializeModals();
        this.initializeGlobalSearch();
        this.loadInitialData();
    }

    initializeEventListeners() {
        // Sidebar toggle
        const sidebarToggle = document.getElementById('sidebarToggle');
        const mobileSidebarToggle = document.getElementById('mobileSidebarToggle');
        const sidebar = document.getElementById('sidebar');
        const mainContent = document.querySelector('.main-content');

        if (sidebarToggle) {
            sidebarToggle.addEventListener('click', () => {
                sidebar.classList.toggle('collapsed');
                mainContent.classList.toggle('expanded');
            });
        }

        if (mobileSidebarToggle) {
            mobileSidebarToggle.addEventListener('click', () => {
                sidebar.classList.toggle('show');
            });
        }

        // Navigation
        const navLinks = document.querySelectorAll('.nav-link[data-page]');
        navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const page = link.getAttribute('data-page');
                this.navigateToPage(page);
            });
        });

        // Quick add button
        const quickAddBtn = document.getElementById('quickAddBtn');
        if (quickAddBtn) {
            quickAddBtn.addEventListener('click', () => {
                this.showModal('quickAddModal');
            });
        }

        // Notification button
        const notificationBtn = document.getElementById('notificationBtn');
        if (notificationBtn) {
            notificationBtn.addEventListener('click', () => {
                this.toggleNotifications();
            });
        }

        // Mark all notifications as read
        const markAllReadBtn = document.getElementById('markAllRead');
        if (markAllReadBtn) {
            markAllReadBtn.addEventListener('click', () => {
                this.markAllNotificationsAsRead();
            });
        }

        // Close modals when clicking outside
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                this.hideModal(e.target.id);
            }
        });

        // Close dropdowns when clicking outside
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.notifications')) {
                this.hideNotifications();
            }
        });
    }

    initializeSidebar() {
        const sidebar = document.getElementById('sidebar');
        const mainContent = document.querySelector('.main-content');

        // Check if sidebar should be collapsed on mobile
        if (window.innerWidth <= 1024) {
            sidebar.classList.add('collapsed');
            mainContent.classList.add('expanded');
        }

        // Handle window resize
        window.addEventListener('resize', () => {
            if (window.innerWidth <= 1024) {
                sidebar.classList.remove('show');
            }
        });
    }

    initializeNotifications() {
        this.loadNotifications();
        this.updateNotificationCount();
    }

    initializeModals() {
        // Modal close buttons
        const modalCloseButtons = document.querySelectorAll('[data-modal]');
        modalCloseButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                const modalId = e.target.closest('[data-modal]').getAttribute('data-modal');
                this.hideModal(modalId);
            });
        });

        // Quick add form
        const quickAddForm = document.getElementById('quickAddForm');
        if (quickAddForm) {
            quickAddForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleQuickAdd();
            });
        }
    }

    initializeGlobalSearch() {
        const globalSearch = document.getElementById('globalSearch');
        if (globalSearch) {
            globalSearch.addEventListener('input', (e) => {
                clearTimeout(this.searchTimeout);
                this.searchTimeout = setTimeout(() => {
                    this.performGlobalSearch(e.target.value);
                }, 300);
            });
        }
    }

    navigateToPage(page) {
        // Hide all pages
        const pages = document.querySelectorAll('.page');
        pages.forEach(p => p.style.display = 'none');

        // Show target page
        const targetPage = document.getElementById(`${page}-page`);
        if (targetPage) {
            targetPage.style.display = 'block';
        }

        // Update active navigation
        const navItems = document.querySelectorAll('.nav-item');
        navItems.forEach(item => item.classList.remove('active'));

        const activeNavItem = document.querySelector(`[data-page="${page}"]`).closest('.nav-item');
        if (activeNavItem) {
            activeNavItem.classList.add('active');
        }

        // Update page title
        const pageTitle = document.getElementById('pageTitle');
        if (pageTitle) {
            pageTitle.textContent = this.getPageTitle(page);
        }

        this.currentPage = page;
        this.loadPageData(page);
    }

    getPageTitle(page) {
        const titles = {
            'dashboard': 'Dashboard',
            'inventory': 'Inventory',
            'products': 'Products',
            'transactions': 'Transactions',
            'alerts': 'Alerts',
            'reports': 'Reports',
            'analytics': 'Analytics',
            'suppliers': 'Suppliers',
            'users': 'User Management',
            'branches': 'Branch Management',
            'settings': 'Settings'
        };
        return titles[page] || 'Dashboard';
    }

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
            case 'analytics':
                Analytics.loadAnalyticsData();
                break;
            case 'suppliers':
                Suppliers.loadSuppliersData();
                break;
            case 'users':
                Users.loadUsersData();
                break;
            case 'branches':
                Branches.loadBranchesData();
                break;
            case 'settings':
                Settings.loadSettingsData();
                break;
        }
    }

    loadInitialData() {
        this.loadDashboardStats();
        this.loadNotifications();
    }

    async loadDashboardStats() {
        try {
            const response = await fetch('api/dashboard/stats.php');
            const data = await response.json();

            if (data.success) {
                this.updateDashboardStats(data.stats);
            }
        } catch (error) {
            console.error('Error loading dashboard stats:', error);
        }
    }

    updateDashboardStats(stats) {
        const elements = {
            'totalProducts': document.getElementById('totalProducts'),
            'lowStockCount': document.getElementById('lowStockCount'),
            'expiringCount': document.getElementById('expiringCount'),
            'totalValue': document.getElementById('totalValue')
        };

        for (const [key, element] of Object.entries(elements)) {
            if (element && stats[key] !== undefined) {
                element.textContent = this.formatNumber(stats[key]);
            }
        }
    }

    async loadNotifications() {
        try {
            const response = await fetch('api/notifications.php');
            const data = await response.json();

            if (data.success) {
                this.notifications = data.notifications;
                this.updateNotificationCount();
                this.renderNotifications();
            }
        } catch (error) {
            console.error('Error loading notifications:', error);
        }
    }

    updateNotificationCount() {
        const unreadCount = this.notifications.filter(n => !n.read).length;
        const notificationCount = document.getElementById('notificationCount');
        const alertBadge = document.getElementById('alertBadge');

        if (notificationCount) {
            notificationCount.textContent = unreadCount;
        }

        if (alertBadge) {
            alertBadge.textContent = unreadCount;
        }
    }

    renderNotifications() {
        const notificationList = document.getElementById('notificationList');
        if (!notificationList) return;

        if (this.notifications.length === 0) {
            notificationList.innerHTML = '<div class="no-notifications">No notifications</div>';
            return;
        }

        const notificationsHtml = this.notifications.map(notification => `
            <div class="notification-item ${notification.read ? 'read' : 'unread'}" data-id="${notification.id}">
                <div class="notification-icon">
                    <i class="fas ${this.getNotificationIcon(notification.type)}"></i>
                </div>
                <div class="notification-content">
                    <div class="notification-title">${notification.title}</div>
                    <div class="notification-message">${notification.message}</div>
                    <div class="notification-time">${this.formatTime(notification.created_at)}</div>
                </div>
            </div>
        `).join('');

        notificationList.innerHTML = notificationsHtml;
    }

    getNotificationIcon(type) {
        const icons = {
            'low_stock': 'fa-exclamation-triangle',
            'expiring': 'fa-clock',
            'overstock': 'fa-boxes',
            'price_change': 'fa-dollar-sign'
        };
        return icons[type] || 'fa-bell';
    }

    toggleNotifications() {
        const dropdown = document.getElementById('notificationDropdown');
        dropdown.classList.toggle('show');
    }

    hideNotifications() {
        const dropdown = document.getElementById('notificationDropdown');
        dropdown.classList.remove('show');
    }

    async markAllNotificationsAsRead() {
        try {
            const response = await fetch('api/notifications.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ action: 'mark_all_read' })
            });

            const data = await response.json();
            if (data.success) {
                this.notifications.forEach(n => n.read = true);
                this.updateNotificationCount();
                this.renderNotifications();
                this.showToast('All notifications marked as read', 'success');
            }
        } catch (error) {
            console.error('Error marking notifications as read:', error);
        }
    }

    showModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.add('show');
            document.body.style.overflow = 'hidden';
        }
    }

    hideModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('show');
            document.body.style.overflow = '';
        }
    }

    async handleQuickAdd() {
        const form = document.getElementById('quickAddForm');
        const formData = new FormData(form);

        try {
            this.showLoading();
            const response = await fetch('api/transactions/create.php', {
                method: 'POST',
                body: formData
            });

            const data = await response.json();
            if (data.success) {
                this.showToast('Transaction added successfully', 'success');
                this.hideModal('quickAddModal');
                form.reset();
                
                // Refresh current page data
                this.loadPageData(this.currentPage);
            } else {
                this.showToast(data.message || 'Error adding transaction', 'error');
            }
        } catch (error) {
            console.error('Error adding transaction:', error);
            this.showToast('Error adding transaction', 'error');
        } finally {
            this.hideLoading();
        }
    }

    async performGlobalSearch(query) {
        if (query.length < 2) return;

        try {
            const response = await fetch(`api/search.php?q=${encodeURIComponent(query)}`);
            const data = await response.json();

            if (data.success) {
                this.showSearchResults(data.results);
            }
        } catch (error) {
            console.error('Error performing search:', error);
        }
    }

    showSearchResults(results) {
        // Implementation for showing search results
        console.log('Search results:', results);
    }

    startRealTimeUpdates() {
        // Update dashboard stats every 30 seconds
        this.realTimeInterval = setInterval(() => {
            this.loadDashboardStats();
            this.loadNotifications();
        }, 30000);
    }

    stopRealTimeUpdates() {
        if (this.realTimeInterval) {
            clearInterval(this.realTimeInterval);
            this.realTimeInterval = null;
        }
    }

    showLoading() {
        const loadingOverlay = document.getElementById('loadingOverlay');
        if (loadingOverlay) {
            loadingOverlay.classList.add('show');
        }
    }

    hideLoading() {
        const loadingOverlay = document.getElementById('loadingOverlay');
        if (loadingOverlay) {
            loadingOverlay.classList.remove('show');
        }
    }

    showToast(message, type = 'info') {
        const toastContainer = document.getElementById('toastContainer');
        if (!toastContainer) return;

        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.innerHTML = `
            <i class="fas fa-${this.getToastIcon(type)}"></i>
            <span>${message}</span>
        `;

        toastContainer.appendChild(toast);

        setTimeout(() => {
            toast.classList.add('show');
        }, 100);

        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => {
                if (toastContainer.contains(toast)) {
                    toastContainer.removeChild(toast);
                }
            }, 300);
        }, 3000);
    }

    getToastIcon(type) {
        const icons = {
            'success': 'check-circle',
            'error': 'exclamation-circle',
            'warning': 'exclamation-triangle',
            'info': 'info-circle'
        };
        return icons[type] || 'info-circle';
    }

    formatNumber(number) {
        if (typeof number === 'number') {
            return number.toLocaleString();
        }
        return number;
    }

    formatTime(timestamp) {
        const date = new Date(timestamp);
        const now = new Date();
        const diff = now - date;

        if (diff < 60000) { // Less than 1 minute
            return 'Just now';
        } else if (diff < 3600000) { // Less than 1 hour
            const minutes = Math.floor(diff / 60000);
            return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
        } else if (diff < 86400000) { // Less than 1 day
            const hours = Math.floor(diff / 3600000);
            return `${hours} hour${hours > 1 ? 's' : ''} ago`;
        } else {
            return date.toLocaleDateString();
        }
    }

    // Utility methods for API calls
    async apiCall(endpoint, options = {}) {
        try {
            const response = await fetch(endpoint, {
                headers: {
                    'Content-Type': 'application/json',
                    ...options.headers
                },
                ...options
            });

            const data = await response.json();
            return data;
        } catch (error) {
            console.error('API call error:', error);
            throw error;
        }
    }

    // Data validation
    validateForm(formData) {
        const errors = [];

        for (const [key, value] of formData.entries()) {
            if (!value && key !== 'notes') {
                errors.push(`${key} is required`);
            }
        }

        return errors;
    }

    // Export functionality
    exportData(type, filters = {}) {
        const params = new URLSearchParams({
            type,
            ...filters
        });

        window.open(`api/export.php?${params.toString()}`, '_blank');
    }

    // Import functionality
    async importData(file, type) {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('type', type);

        try {
            this.showLoading();
            const response = await fetch('api/import.php', {
                method: 'POST',
                body: formData
            });

            const data = await response.json();
            if (data.success) {
                this.showToast(`Successfully imported ${data.count} items`, 'success');
                this.loadPageData(this.currentPage);
            } else {
                this.showToast(data.message || 'Import failed', 'error');
            }
        } catch (error) {
            console.error('Import error:', error);
            this.showToast('Import failed', 'error');
        } finally {
            this.hideLoading();
        }
    }
}

// Initialize the application
const App = new App();