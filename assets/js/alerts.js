// Alerts Module
const Alerts = {
    currentPage: 1,
    itemsPerPage: 20,
    filters: {
        type: '',
        search: ''
    },

    init() {
        this.initFilters();
        this.initSearch();
        this.initClearButton();
        this.initPagination();
    },

    initFilters() {
        const typeFilter = document.getElementById('alertTypeFilter');
        if (typeFilter) {
            typeFilter.addEventListener('change', (e) => {
                this.filters.type = e.target.value;
                this.currentPage = 1; // Reset to first page
                this.loadAlertsData();
            });
        }
    },

    initSearch() {
        const searchInput = document.getElementById('alertSearch');
        let searchTimeout;

        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                clearTimeout(searchTimeout);
                searchTimeout = setTimeout(() => {
                    this.filters.search = e.target.value.trim();
                    this.currentPage = 1; // Reset to first page
                    this.loadAlertsData();
                }, 300);
            });
        }
    },

    initClearButton() {
        const clearBtn = document.getElementById('clearAlertsBtn');
        if (clearBtn) {
            clearBtn.addEventListener('click', () => {
                this.clearResolvedAlerts();
            });
        }
    },

    initPagination() {
        const paginationContainer = document.getElementById('alertsPagination');
        if (paginationContainer) {
            paginationContainer.addEventListener('click', (e) => {
                if (e.target.classList.contains('page-link')) {
                    e.preventDefault();
                    const page = parseInt(e.target.getAttribute('data-page'));
                    if (page && page !== this.currentPage) {
                        this.currentPage = page;
                        this.loadAlertsData();
                    }
                }
            });
        }
    },

    async loadAlertsData() {
        try {
            const params = new URLSearchParams({
                page: this.currentPage,
                limit: this.itemsPerPage,
                ...this.filters
            });

            const data = await App.apiCall(`alerts?${params}`);
            this.updateAlertsTable(data.alerts);
            this.updatePagination(data.pagination);
        } catch (error) {
            console.error('Failed to load alerts data:', error);
            App.showToast('Failed to load alerts data', 'error');
        }
    },

    updateAlertsTable(alerts) {
        const tbody = document.getElementById('alertsTable');
        if (!tbody) return;

        tbody.innerHTML = '';

        if (alerts.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="7" class="no-data">No alerts found</td>
                </tr>
            `;
            return;
        }

        alerts.forEach(alert => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${this.formatDate(alert.created_at)}</td>
                <td>
                    <span class="alert-type ${this.getAlertTypeClass(alert.type)}">
                        ${this.formatAlertType(alert.type)}
                    </span>
                </td>
                <td>${this.escapeHtml(alert.product_name)}</td>
                <td>${this.escapeHtml(alert.branch_name)}</td>
                <td>${this.escapeHtml(alert.message)}</td>
                <td>
                    <span class="status ${this.getStatusClass(alert.status)}">
                        ${this.formatStatus(alert.status)}
                    </span>
                </td>
                <td>
                    <div class="action-buttons">
                        <button class="btn btn-sm btn-info" onclick="Alerts.viewAlert(${alert.id})">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button class="btn btn-sm btn-success" onclick="Alerts.resolveAlert(${alert.id})">
                            <i class="fas fa-check"></i>
                        </button>
                        <button class="btn btn-sm btn-danger" onclick="Alerts.deleteAlert(${alert.id})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            `;
            tbody.appendChild(row);
        });
    },

    updatePagination(pagination) {
        const container = document.getElementById('alertsPagination');
        if (!container) return;

        container.innerHTML = '';

        if (pagination.total_pages <= 1) return;

        // Previous button
        if (pagination.current_page > 1) {
            const prevBtn = document.createElement('a');
            prevBtn.href = '#';
            prevBtn.className = 'page-link';
            prevBtn.setAttribute('data-page', pagination.current_page - 1);
            prevBtn.innerHTML = '<i class="fas fa-chevron-left"></i>';
            container.appendChild(prevBtn);
        }

        // Page numbers
        const startPage = Math.max(1, pagination.current_page - 2);
        const endPage = Math.min(pagination.total_pages, pagination.current_page + 2);

        for (let i = startPage; i <= endPage; i++) {
            const pageBtn = document.createElement('a');
            pageBtn.href = '#';
            pageBtn.className = `page-link ${i === pagination.current_page ? 'active' : ''}`;
            pageBtn.setAttribute('data-page', i);
            pageBtn.textContent = i;
            container.appendChild(pageBtn);
        }

        // Next button
        if (pagination.current_page < pagination.total_pages) {
            const nextBtn = document.createElement('a');
            nextBtn.href = '#';
            nextBtn.className = 'page-link';
            nextBtn.setAttribute('data-page', pagination.current_page + 1);
            nextBtn.innerHTML = '<i class="fas fa-chevron-right"></i>';
            container.appendChild(nextBtn);
        }
    },

    // Utility functions
    getAlertTypeClass(type) {
        const classes = {
            low_stock: 'type-low-stock',
            expiring: 'type-expiring',
            system: 'type-system'
        };
        return classes[type] || 'type-default';
    },

    formatAlertType(type) {
        const types = {
            low_stock: 'Low Stock',
            expiring: 'Expiring Soon',
            system: 'System Alert'
        };
        return types[type] || type;
    },

    getStatusClass(status) {
        const classes = {
            active: 'status-active',
            resolved: 'status-resolved',
            dismissed: 'status-dismissed'
        };
        return classes[status] || 'status-default';
    },

    formatStatus(status) {
        const statuses = {
            active: 'Active',
            resolved: 'Resolved',
            dismissed: 'Dismissed'
        };
        return statuses[status] || status;
    },

    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
    },

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    },

    // Action functions
    async viewAlert(alertId) {
        try {
            const alert = await App.apiCall(`alerts/${alertId}`);
            this.openViewAlertModal(alert);
        } catch (error) {
            console.error('Failed to load alert details:', error);
            App.showToast('Failed to load alert details', 'error');
        }
    },

    async resolveAlert(alertId) {
        if (confirm('Are you sure you want to mark this alert as resolved?')) {
            try {
                await App.apiCall(`alerts/${alertId}/resolve`, { method: 'POST' });
                App.showToast('Alert resolved successfully!', 'success');
                this.loadAlertsData();
            } catch (error) {
                console.error('Failed to resolve alert:', error);
                App.showToast('Failed to resolve alert', 'error');
            }
        }
    },

    async deleteAlert(alertId) {
        if (confirm('Are you sure you want to delete this alert? This action cannot be undone.')) {
            try {
                await App.apiCall(`alerts/${alertId}`, { method: 'DELETE' });
                App.showToast('Alert deleted successfully!', 'success');
                this.loadAlertsData();
            } catch (error) {
                console.error('Failed to delete alert:', error);
                App.showToast('Failed to delete alert', 'error');
            }
        }
    },

    async clearResolvedAlerts() {
        if (confirm('Are you sure you want to clear all resolved alerts? This action cannot be undone.')) {
            try {
                await App.apiCall('alerts/clear-resolved', { method: 'POST' });
                App.showToast('Resolved alerts cleared successfully!', 'success');
                this.loadAlertsData();
            } catch (error) {
                console.error('Failed to clear resolved alerts:', error);
                App.showToast('Failed to clear resolved alerts', 'error');
            }
        }
    },

    // Modal functions
    openViewAlertModal(alert) {
        if (!document.getElementById('viewAlertModal')) {
            this.createViewAlertModal();
        }
        this.populateViewForm(alert);
        App.openModal('viewAlertModal');
    },

    // Modal creation functions
    createViewAlertModal() {
        const modal = document.createElement('div');
        modal.id = 'viewAlertModal';
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>Alert Details</h3>
                    <button class="modal-close" data-modal="viewAlertModal">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    <div class="alert-details">
                        <div class="detail-row">
                            <label>Alert ID:</label>
                            <span id="viewAlertId"></span>
                        </div>
                        <div class="detail-row">
                            <label>Type:</label>
                            <span id="viewAlertType"></span>
                        </div>
                        <div class="detail-row">
                            <label>Product:</label>
                            <span id="viewAlertProduct"></span>
                        </div>
                        <div class="detail-row">
                            <label>Branch:</label>
                            <span id="viewAlertBranch"></span>
                        </div>
                        <div class="detail-row">
                            <label>Message:</label>
                            <span id="viewAlertMessage"></span>
                        </div>
                        <div class="detail-row">
                            <label>Status:</label>
                            <span id="viewAlertStatus"></span>
                        </div>
                        <div class="detail-row">
                            <label>Created:</label>
                            <span id="viewAlertCreated"></span>
                        </div>
                        <div class="detail-row">
                            <label>Resolved:</label>
                            <span id="viewAlertResolved"></span>
                        </div>
                        <div class="detail-row">
                            <label>Details:</label>
                            <span id="viewAlertDetails"></span>
                        </div>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
    },

    // Form population
    populateViewForm(alert) {
        document.getElementById('viewAlertId').textContent = alert.id;
        document.getElementById('viewAlertType').textContent = this.formatAlertType(alert.type);
        document.getElementById('viewAlertProduct').textContent = alert.product_name;
        document.getElementById('viewAlertBranch').textContent = alert.branch_name;
        document.getElementById('viewAlertMessage').textContent = alert.message;
        document.getElementById('viewAlertStatus').textContent = this.formatStatus(alert.status);
        document.getElementById('viewAlertCreated').textContent = this.formatDate(alert.created_at);
        document.getElementById('viewAlertResolved').textContent = alert.resolved_at ? this.formatDate(alert.resolved_at) : '-';
        document.getElementById('viewAlertDetails').textContent = alert.details || '-';
    }
};

// Export for use in other modules
window.Alerts = Alerts;