// Inventory Management Module
class Inventory {
    constructor() {
        this.currentPage = 1;
        this.itemsPerPage = 20;
        this.filters = {};
        this.selectedItems = [];
    }

    static init() {
        Inventory.initializeEventListeners();
        Inventory.loadInventoryData();
    }

    static initializeEventListeners() {
        // Filter event listeners
        const branchFilter = document.getElementById('inventoryBranchFilter');
        const categoryFilter = document.getElementById('inventoryCategoryFilter');
        const statusFilter = document.getElementById('inventoryStatusFilter');
        const searchInput = document.getElementById('inventorySearch');

        if (branchFilter) {
            branchFilter.addEventListener('change', () => {
                Inventory.filters.branch = branchFilter.value;
                Inventory.loadInventoryData();
            });
        }

        if (categoryFilter) {
            categoryFilter.addEventListener('change', () => {
                Inventory.filters.category = categoryFilter.value;
                Inventory.loadInventoryData();
            });
        }

        if (statusFilter) {
            statusFilter.addEventListener('change', () => {
                Inventory.filters.status = statusFilter.value;
                Inventory.loadInventoryData();
            });
        }

        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                clearTimeout(Inventory.searchTimeout);
                Inventory.searchTimeout = setTimeout(() => {
                    Inventory.filters.search = e.target.value;
                    Inventory.loadInventoryData();
                }, 300);
            });
        }

        // Select all checkbox
        const selectAllCheckbox = document.getElementById('selectAllInventory');
        if (selectAllCheckbox) {
            selectAllCheckbox.addEventListener('change', (e) => {
                Inventory.toggleSelectAll(e.target.checked);
            });
        }

        // Bulk actions button
        const bulkActionBtn = document.getElementById('bulkActionBtn');
        if (bulkActionBtn) {
            bulkActionBtn.addEventListener('click', () => {
                Inventory.showBulkActions();
            });
        }

        // Add inventory button
        const addInventoryBtn = document.getElementById('addInventoryBtn');
        if (addInventoryBtn) {
            addInventoryBtn.addEventListener('click', () => {
                Inventory.showAddInventoryModal();
            });
        }
    }

    static async loadInventoryData() {
        try {
            App.showLoading();
            
            const params = new URLSearchParams({
                page: Inventory.currentPage,
                limit: Inventory.itemsPerPage,
                ...Inventory.filters
            });

            const response = await fetch(`api/inventory/list.php?${params}`);
            const data = await response.json();

            if (data.success) {
                Inventory.renderInventoryTable(data.inventory);
                Inventory.renderPagination(data.pagination);
                Inventory.updateFilters();
            } else {
                App.showToast(data.message || 'Error loading inventory', 'error');
            }
        } catch (error) {
            console.error('Error loading inventory:', error);
            App.showToast('Error loading inventory data', 'error');
        } finally {
            App.hideLoading();
        }
    }

    static renderInventoryTable(inventory) {
        const tbody = document.getElementById('inventoryTable');
        if (!tbody) return;

        if (inventory.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="9" class="no-data">
                        <div class="empty-state">
                            <i class="fas fa-box-open"></i>
                            <h3>No inventory found</h3>
                            <p>Try adjusting your filters or add new inventory items.</p>
                        </div>
                    </td>
                </tr>
            `;
            return;
        }

        const rows = inventory.map(item => `
            <tr data-id="${item.id}">
                <td>
                    <input type="checkbox" class="inventory-checkbox" value="${item.id}">
                </td>
                <td>
                    <div class="product-info">
                        <div class="product-name">${item.product_name}</div>
                        <div class="product-sku">SKU: ${item.sku}</div>
                    </div>
                </td>
                <td>${item.sku}</td>
                <td>${item.branch_name}</td>
                <td>
                    <span class="quantity ${item.quantity <= item.low_stock_threshold ? 'low-stock' : ''}">
                        ${item.quantity}
                    </span>
                </td>
                <td>${item.low_stock_threshold}</td>
                <td>${App.formatTime(item.last_updated)}</td>
                <td>
                    <span class="status-badge ${Inventory.getStatusClass(item.quantity, item.low_stock_threshold)}">
                        ${Inventory.getStatusText(item.quantity, item.low_stock_threshold)}
                    </span>
                </td>
                <td>
                    <div class="action-buttons">
                        <button class="action-btn edit" onclick="Inventory.editInventory(${item.id})" title="Edit">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="action-btn view" onclick="Inventory.viewInventory(${item.id})" title="View Details">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button class="action-btn delete" onclick="Inventory.deleteInventory(${item.id})" title="Delete">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');

        tbody.innerHTML = rows;

        // Add event listeners to checkboxes
        const checkboxes = tbody.querySelectorAll('.inventory-checkbox');
        checkboxes.forEach(checkbox => {
            checkbox.addEventListener('change', (e) => {
                Inventory.toggleItemSelection(e.target.value, e.target.checked);
            });
        });
    }

    static renderPagination(pagination) {
        const container = document.getElementById('inventoryPagination');
        if (!container) return;

        const { current_page, total_pages, total_items } = pagination;
        
        let paginationHtml = '';
        
        // Previous button
        paginationHtml += `
            <button class="pagination-btn ${current_page <= 1 ? 'disabled' : ''}" 
                    onclick="Inventory.goToPage(${current_page - 1})" 
                    ${current_page <= 1 ? 'disabled' : ''}>
                <i class="fas fa-chevron-left"></i>
            </button>
        `;

        // Page numbers
        const startPage = Math.max(1, current_page - 2);
        const endPage = Math.min(total_pages, current_page + 2);

        for (let i = startPage; i <= endPage; i++) {
            paginationHtml += `
                <button class="pagination-btn ${i === current_page ? 'active' : ''}" 
                        onclick="Inventory.goToPage(${i})">
                    ${i}
                </button>
            `;
        }

        // Next button
        paginationHtml += `
            <button class="pagination-btn ${current_page >= total_pages ? 'disabled' : ''}" 
                    onclick="Inventory.goToPage(${current_page + 1})" 
                    ${current_page >= total_pages ? 'disabled' : ''}>
                <i class="fas fa-chevron-right"></i>
            </button>
        `;

        // Items info
        paginationHtml += `
            <div class="pagination-info">
                Showing ${((current_page - 1) * Inventory.itemsPerPage) + 1} to 
                ${Math.min(current_page * Inventory.itemsPerPage, total_items)} of ${total_items} items
            </div>
        `;

        container.innerHTML = paginationHtml;
    }

    static updateFilters() {
        // Load branch options
        Inventory.loadBranchOptions();
        
        // Load category options
        Inventory.loadCategoryOptions();
    }

    static async loadBranchOptions() {
        try {
            const response = await fetch('api/branches/list.php');
            const data = await response.json();

            if (data.success) {
                const branchFilter = document.getElementById('inventoryBranchFilter');
                if (branchFilter) {
                    const options = data.branches.map(branch => 
                        `<option value="${branch.id}">${branch.name}</option>`
                    ).join('');
                    
                    branchFilter.innerHTML = '<option value="">All Branches</option>' + options;
                }
            }
        } catch (error) {
            console.error('Error loading branch options:', error);
        }
    }

    static async loadCategoryOptions() {
        try {
            const response = await fetch('api/categories/list.php');
            const data = await response.json();

            if (data.success) {
                const categoryFilter = document.getElementById('inventoryCategoryFilter');
                if (categoryFilter) {
                    const options = data.categories.map(category => 
                        `<option value="${category.id}">${category.name}</option>`
                    ).join('');
                    
                    categoryFilter.innerHTML = '<option value="">All Categories</option>' + options;
                }
            }
        } catch (error) {
            console.error('Error loading category options:', error);
        }
    }

    static getStatusClass(quantity, threshold) {
        if (quantity === 0) return 'out-of-stock';
        if (quantity <= threshold) return 'low-stock';
        return 'in-stock';
    }

    static getStatusText(quantity, threshold) {
        if (quantity === 0) return 'Out of Stock';
        if (quantity <= threshold) return 'Low Stock';
        return 'In Stock';
    }

    static toggleSelectAll(checked) {
        const checkboxes = document.querySelectorAll('.inventory-checkbox');
        checkboxes.forEach(checkbox => {
            checkbox.checked = checked;
            Inventory.toggleItemSelection(checkbox.value, checked);
        });
    }

    static toggleItemSelection(itemId, selected) {
        if (selected) {
            if (!Inventory.selectedItems.includes(itemId)) {
                Inventory.selectedItems.push(itemId);
            }
        } else {
            Inventory.selectedItems = Inventory.selectedItems.filter(id => id !== itemId);
        }

        // Update bulk action button state
        const bulkActionBtn = document.getElementById('bulkActionBtn');
        if (bulkActionBtn) {
            bulkActionBtn.disabled = Inventory.selectedItems.length === 0;
        }
    }

    static showBulkActions() {
        if (Inventory.selectedItems.length === 0) {
            App.showToast('Please select items first', 'warning');
            return;
        }

        // Show bulk actions modal
        const modal = document.createElement('div');
        modal.className = 'modal show';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>Bulk Actions (${Inventory.selectedItems.length} items)</h3>
                    <button class="modal-close" onclick="this.closest('.modal').remove()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    <div class="bulk-actions">
                        <button class="btn btn-primary" onclick="Inventory.bulkUpdate()">
                            <i class="fas fa-edit"></i> Update Selected
                        </button>
                        <button class="btn btn-secondary" onclick="Inventory.bulkExport()">
                            <i class="fas fa-download"></i> Export Selected
                        </button>
                        <button class="btn btn-danger" onclick="Inventory.bulkDelete()">
                            <i class="fas fa-trash"></i> Delete Selected
                        </button>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(modal);
    }

    static async bulkUpdate() {
        // Implementation for bulk update
        App.showToast('Bulk update feature coming soon', 'info');
    }

    static async bulkExport() {
        try {
            const params = new URLSearchParams({
                ids: Inventory.selectedItems.join(',')
            });

            window.open(`api/inventory/export.php?${params.toString()}`, '_blank');
            App.showToast('Export started', 'success');
        } catch (error) {
            console.error('Bulk export error:', error);
            App.showToast('Export failed', 'error');
        }
    }

    static async bulkDelete() {
        if (!confirm(`Are you sure you want to delete ${Inventory.selectedItems.length} items?`)) {
            return;
        }

        try {
            const response = await fetch('api/inventory/bulk-delete.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    ids: Inventory.selectedItems
                })
            });

            const data = await response.json();
            if (data.success) {
                App.showToast('Items deleted successfully', 'success');
                Inventory.selectedItems = [];
                Inventory.loadInventoryData();
            } else {
                App.showToast(data.message || 'Delete failed', 'error');
            }
        } catch (error) {
            console.error('Bulk delete error:', error);
            App.showToast('Delete failed', 'error');
        }
    }

    static showAddInventoryModal() {
        // Implementation for add inventory modal
        App.showToast('Add inventory feature coming soon', 'info');
    }

    static async editInventory(id) {
        try {
            const response = await fetch(`api/inventory/get.php?id=${id}`);
            const data = await response.json();

            if (data.success) {
                Inventory.showEditModal(data.inventory);
            } else {
                App.showToast(data.message || 'Error loading inventory', 'error');
            }
        } catch (error) {
            console.error('Edit inventory error:', error);
            App.showToast('Error loading inventory', 'error');
        }
    }

    static showEditModal(inventory) {
        // Implementation for edit modal
        App.showToast('Edit inventory feature coming soon', 'info');
    }

    static async viewInventory(id) {
        try {
            const response = await fetch(`api/inventory/get.php?id=${id}`);
            const data = await response.json();

            if (data.success) {
                Inventory.showViewModal(data.inventory);
            } else {
                App.showToast(data.message || 'Error loading inventory', 'error');
            }
        } catch (error) {
            console.error('View inventory error:', error);
            App.showToast('Error loading inventory', 'error');
        }
    }

    static showViewModal(inventory) {
        // Implementation for view modal
        App.showToast('View inventory feature coming soon', 'info');
    }

    static async deleteInventory(id) {
        if (!confirm('Are you sure you want to delete this inventory item?')) {
            return;
        }

        try {
            const response = await fetch(`api/inventory/delete.php`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ id })
            });

            const data = await response.json();
            if (data.success) {
                App.showToast('Inventory deleted successfully', 'success');
                Inventory.loadInventoryData();
            } else {
                App.showToast(data.message || 'Delete failed', 'error');
            }
        } catch (error) {
            console.error('Delete inventory error:', error);
            App.showToast('Delete failed', 'error');
        }
    }

    static goToPage(page) {
        Inventory.currentPage = page;
        Inventory.loadInventoryData();
    }

    // Export functionality
    static exportInventory(filters = {}) {
        const params = new URLSearchParams({
            ...Inventory.filters,
            ...filters
        });

        window.open(`api/inventory/export.php?${params.toString()}`, '_blank');
    }

    // Import functionality
    static importInventory(file) {
        const formData = new FormData();
        formData.append('file', file);

        fetch('api/inventory/import.php', {
            method: 'POST',
            body: formData
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                App.showToast(`Successfully imported ${data.count} items`, 'success');
                Inventory.loadInventoryData();
            } else {
                App.showToast(data.message || 'Import failed', 'error');
            }
        })
        .catch(error => {
            console.error('Import error:', error);
            App.showToast('Import failed', 'error');
        });
    }
}

// Initialize inventory module
document.addEventListener('DOMContentLoaded', function() {
    Inventory.init();
});