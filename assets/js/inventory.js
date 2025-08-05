// Inventory Module
const Inventory = {
    currentPage: 1,
    itemsPerPage: 20,
    filters: {
        branch: '',
        category: '',
        search: ''
    },

    init() {
        this.initFilters();
        this.initSearch();
        this.initAddButton();
        this.initPagination();
    },

    initFilters() {
        const branchFilter = document.getElementById('inventoryBranchFilter');
        const categoryFilter = document.getElementById('inventoryCategoryFilter');

        if (branchFilter) {
            branchFilter.addEventListener('change', (e) => {
                this.filters.branch = e.target.value;
                this.loadInventoryData();
            });
        }

        if (categoryFilter) {
            categoryFilter.addEventListener('change', (e) => {
                this.filters.category = e.target.value;
                this.loadInventoryData();
            });
        }

        // Load filter options
        this.loadFilterOptions();
    },

    initSearch() {
        const searchInput = document.getElementById('inventorySearch');
        let searchTimeout;

        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                clearTimeout(searchTimeout);
                searchTimeout = setTimeout(() => {
                    this.filters.search = e.target.value.trim();
                    this.currentPage = 1; // Reset to first page
                    this.loadInventoryData();
                }, 300);
            });
        }
    },

    initAddButton() {
        const addBtn = document.getElementById('addInventoryBtn');
        if (addBtn) {
            addBtn.addEventListener('click', () => {
                this.openAddInventoryModal();
            });
        }
    },

    initPagination() {
        const paginationContainer = document.getElementById('inventoryPagination');
        if (paginationContainer) {
            paginationContainer.addEventListener('click', (e) => {
                if (e.target.classList.contains('page-link')) {
                    e.preventDefault();
                    const page = parseInt(e.target.getAttribute('data-page'));
                    if (page && page !== this.currentPage) {
                        this.currentPage = page;
                        this.loadInventoryData();
                    }
                }
            });
        }
    },

    async loadFilterOptions() {
        try {
            const [branches, categories] = await Promise.all([
                App.apiCall('branches'),
                App.apiCall('categories')
            ]);

            this.populateBranchFilter(branches);
            this.populateCategoryFilter(categories);
        } catch (error) {
            console.error('Failed to load filter options:', error);
        }
    },

    populateBranchFilter(branches) {
        const branchFilter = document.getElementById('inventoryBranchFilter');
        if (!branchFilter) return;

        // Keep the "All Branches" option
        const allOption = branchFilter.querySelector('option[value=""]');
        branchFilter.innerHTML = '';
        if (allOption) {
            branchFilter.appendChild(allOption);
        }

        branches.forEach(branch => {
            const option = document.createElement('option');
            option.value = branch.id;
            option.textContent = branch.name;
            branchFilter.appendChild(option);
        });
    },

    populateCategoryFilter(categories) {
        const categoryFilter = document.getElementById('inventoryCategoryFilter');
        if (!categoryFilter) return;

        // Keep the "All Categories" option
        const allOption = categoryFilter.querySelector('option[value=""]');
        categoryFilter.innerHTML = '';
        if (allOption) {
            categoryFilter.appendChild(allOption);
        }

        categories.forEach(category => {
            const option = document.createElement('option');
            option.value = category.id;
            option.textContent = category.name;
            categoryFilter.appendChild(option);
        });
    },

    async loadInventoryData() {
        try {
            const params = new URLSearchParams({
                page: this.currentPage,
                limit: this.itemsPerPage,
                ...this.filters
            });

            const data = await App.apiCall(`inventory?${params}`);
            this.updateInventoryTable(data.inventory);
            this.updatePagination(data.pagination);
        } catch (error) {
            console.error('Failed to load inventory data:', error);
            App.showToast('Failed to load inventory data', 'error');
        }
    },

    updateInventoryTable(inventory) {
        const tbody = document.getElementById('inventoryTable');
        if (!tbody) return;

        tbody.innerHTML = '';

        if (inventory.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="7" class="no-data">No inventory items found</td>
                </tr>
            `;
            return;
        }

        inventory.forEach(item => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${this.escapeHtml(item.product_name)}</td>
                <td>${this.escapeHtml(item.sku)}</td>
                <td>${this.escapeHtml(item.branch_name)}</td>
                <td>
                    <span class="quantity ${this.getQuantityClass(item.quantity, item.low_stock_threshold)}">
                        ${item.quantity}
                    </span>
                </td>
                <td>${item.low_stock_threshold}</td>
                <td>
                    <span class="status ${this.getStatusClass(item.status)}">
                        ${this.formatStatus(item.status)}
                    </span>
                </td>
                <td>
                    <div class="action-buttons">
                        <button class="btn btn-sm btn-primary" onclick="Inventory.editItem(${item.id})">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-sm btn-info" onclick="Inventory.viewHistory(${item.id})">
                            <i class="fas fa-history"></i>
                        </button>
                        <button class="btn btn-sm btn-warning" onclick="Inventory.adjustStock(${item.id})">
                            <i class="fas fa-plus-minus"></i>
                        </button>
                    </div>
                </td>
            `;
            tbody.appendChild(row);
        });
    },

    updatePagination(pagination) {
        const container = document.getElementById('inventoryPagination');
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
    getQuantityClass(quantity, threshold) {
        if (quantity <= 0) return 'out-of-stock';
        if (quantity <= threshold) return 'low-stock';
        return 'in-stock';
    },

    getStatusClass(status) {
        const classes = {
            active: 'status-active',
            inactive: 'status-inactive',
            discontinued: 'status-discontinued'
        };
        return classes[status] || 'status-default';
    },

    formatStatus(status) {
        const statuses = {
            active: 'Active',
            inactive: 'Inactive',
            discontinued: 'Discontinued'
        };
        return statuses[status] || status;
    },

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    },

    // Action functions
    async editItem(itemId) {
        try {
            const item = await App.apiCall(`inventory/${itemId}`);
            this.openEditInventoryModal(item);
        } catch (error) {
            console.error('Failed to load item details:', error);
            App.showToast('Failed to load item details', 'error');
        }
    },

    async viewHistory(itemId) {
        try {
            const history = await App.apiCall(`inventory/${itemId}/history`);
            this.openHistoryModal(itemId, history);
        } catch (error) {
            console.error('Failed to load item history:', error);
            App.showToast('Failed to load item history', 'error');
        }
    },

    async adjustStock(itemId) {
        try {
            const item = await App.apiCall(`inventory/${itemId}`);
            this.openAdjustStockModal(item);
        } catch (error) {
            console.error('Failed to load item details:', error);
            App.showToast('Failed to load item details', 'error');
        }
    },

    // Modal functions
    openAddInventoryModal() {
        // Create modal HTML if it doesn't exist
        if (!document.getElementById('addInventoryModal')) {
            this.createAddInventoryModal();
        }
        App.openModal('addInventoryModal');
    },

    openEditInventoryModal(item) {
        // Create modal HTML if it doesn't exist
        if (!document.getElementById('editInventoryModal')) {
            this.createEditInventoryModal();
        }
        
        // Populate form with item data
        this.populateEditForm(item);
        App.openModal('editInventoryModal');
    },

    openHistoryModal(itemId, history) {
        // Create modal HTML if it doesn't exist
        if (!document.getElementById('historyModal')) {
            this.createHistoryModal();
        }
        
        // Populate history data
        this.populateHistoryTable(history);
        App.openModal('historyModal');
    },

    openAdjustStockModal(item) {
        // Create modal HTML if it doesn't exist
        if (!document.getElementById('adjustStockModal')) {
            this.createAdjustStockModal();
        }
        
        // Populate form with item data
        this.populateAdjustStockForm(item);
        App.openModal('adjustStockModal');
    },

    // Modal creation functions
    createAddInventoryModal() {
        const modal = document.createElement('div');
        modal.id = 'addInventoryModal';
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>Add Inventory Item</h3>
                    <button class="modal-close" data-modal="addInventoryModal">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    <form id="addInventoryForm">
                        <div class="form-row">
                            <div class="form-group">
                                <label for="addProductId">Product</label>
                                <select id="addProductId" name="product_id" required>
                                    <option value="">Select Product</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label for="addBranchId">Branch</label>
                                <select id="addBranchId" name="branch_id" required>
                                    <option value="">Select Branch</option>
                                </select>
                            </div>
                        </div>
                        <div class="form-row">
                            <div class="form-group">
                                <label for="addQuantity">Quantity</label>
                                <input type="number" id="addQuantity" name="quantity" min="0" required>
                            </div>
                            <div class="form-group">
                                <label for="addLowStockThreshold">Low Stock Threshold</label>
                                <input type="number" id="addLowStockThreshold" name="low_stock_threshold" min="0" required>
                            </div>
                        </div>
                        <div class="modal-actions">
                            <button type="button" class="btn btn-secondary" data-modal="addInventoryModal">Cancel</button>
                            <button type="submit" class="btn btn-primary">Add Item</button>
                        </div>
                    </form>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
        this.initAddInventoryForm();
    },

    createEditInventoryModal() {
        const modal = document.createElement('div');
        modal.id = 'editInventoryModal';
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>Edit Inventory Item</h3>
                    <button class="modal-close" data-modal="editInventoryModal">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    <form id="editInventoryForm">
                        <input type="hidden" id="editItemId" name="id">
                        <div class="form-row">
                            <div class="form-group">
                                <label for="editQuantity">Quantity</label>
                                <input type="number" id="editQuantity" name="quantity" min="0" required>
                            </div>
                            <div class="form-group">
                                <label for="editLowStockThreshold">Low Stock Threshold</label>
                                <input type="number" id="editLowStockThreshold" name="low_stock_threshold" min="0" required>
                            </div>
                        </div>
                        <div class="form-group">
                            <label for="editStatus">Status</label>
                            <select id="editStatus" name="status" required>
                                <option value="active">Active</option>
                                <option value="inactive">Inactive</option>
                                <option value="discontinued">Discontinued</option>
                            </select>
                        </div>
                        <div class="modal-actions">
                            <button type="button" class="btn btn-secondary" data-modal="editInventoryModal">Cancel</button>
                            <button type="submit" class="btn btn-primary">Update Item</button>
                        </div>
                    </form>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
        this.initEditInventoryForm();
    },

    createHistoryModal() {
        const modal = document.createElement('div');
        modal.id = 'historyModal';
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>Inventory History</h3>
                    <button class="modal-close" data-modal="historyModal">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    <div class="table-responsive">
                        <table class="data-table">
                            <thead>
                                <tr>
                                    <th>Date</th>
                                    <th>Type</th>
                                    <th>Quantity</th>
                                    <th>Previous</th>
                                    <th>New</th>
                                    <th>User</th>
                                </tr>
                            </thead>
                            <tbody id="historyTable">
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
    },

    createAdjustStockModal() {
        const modal = document.createElement('div');
        modal.id = 'adjustStockModal';
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>Adjust Stock</h3>
                    <button class="modal-close" data-modal="adjustStockModal">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    <form id="adjustStockForm">
                        <input type="hidden" id="adjustItemId" name="id">
                        <div class="form-group">
                            <label for="adjustType">Adjustment Type</label>
                            <select id="adjustType" name="adjustment_type" required>
                                <option value="">Select Type</option>
                                <option value="add">Add Stock</option>
                                <option value="remove">Remove Stock</option>
                                <option value="set">Set Stock Level</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label for="adjustQuantity">Quantity</label>
                            <input type="number" id="adjustQuantity" name="quantity" min="0" required>
                        </div>
                        <div class="form-group">
                            <label for="adjustReason">Reason</label>
                            <textarea id="adjustReason" name="reason" rows="3" required></textarea>
                        </div>
                        <div class="modal-actions">
                            <button type="button" class="btn btn-secondary" data-modal="adjustStockModal">Cancel</button>
                            <button type="submit" class="btn btn-primary">Adjust Stock</button>
                        </div>
                    </form>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
        this.initAdjustStockForm();
    },

    // Form initialization
    initAddInventoryForm() {
        const form = document.getElementById('addInventoryForm');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleAddInventory(e.target);
            });
        }
    },

    initEditInventoryForm() {
        const form = document.getElementById('editInventoryForm');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleEditInventory(e.target);
            });
        }
    },

    initAdjustStockForm() {
        const form = document.getElementById('adjustStockForm');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleAdjustStock(e.target);
            });
        }
    },

    // Form population
    populateEditForm(item) {
        const form = document.getElementById('editInventoryForm');
        if (!form) return;

        form.querySelector('#editItemId').value = item.id;
        form.querySelector('#editQuantity').value = item.quantity;
        form.querySelector('#editLowStockThreshold').value = item.low_stock_threshold;
        form.querySelector('#editStatus').value = item.status;
    },

    populateAdjustStockForm(item) {
        const form = document.getElementById('adjustStockForm');
        if (!form) return;

        form.querySelector('#adjustItemId').value = item.id;
        form.querySelector('#adjustQuantity').value = '';
        form.querySelector('#adjustReason').value = '';
    },

    populateHistoryTable(history) {
        const tbody = document.getElementById('historyTable');
        if (!tbody) return;

        tbody.innerHTML = '';

        if (history.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" class="no-data">No history found</td></tr>';
            return;
        }

        history.forEach(record => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${this.formatDate(record.created_at)}</td>
                <td>${this.formatTransactionType(record.type)}</td>
                <td>${record.quantity}</td>
                <td>${record.previous_quantity}</td>
                <td>${record.new_quantity}</td>
                <td>${this.escapeHtml(record.user_name)}</td>
            `;
            tbody.appendChild(row);
        });
    },

    // Form handlers
    async handleAddInventory(form) {
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());

        try {
            await App.apiCall('inventory', {
                method: 'POST',
                body: JSON.stringify(data)
            });

            App.showToast('Inventory item added successfully!', 'success');
            App.closeModal('addInventoryModal');
            form.reset();
            this.loadInventoryData();
        } catch (error) {
            console.error('Failed to add inventory item:', error);
        }
    },

    async handleEditInventory(form) {
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());
        const itemId = data.id;

        try {
            await App.apiCall(`inventory/${itemId}`, {
                method: 'PUT',
                body: JSON.stringify(data)
            });

            App.showToast('Inventory item updated successfully!', 'success');
            App.closeModal('editInventoryModal');
            this.loadInventoryData();
        } catch (error) {
            console.error('Failed to update inventory item:', error);
        }
    },

    async handleAdjustStock(form) {
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());
        const itemId = data.id;

        try {
            await App.apiCall(`inventory/${itemId}/adjust`, {
                method: 'POST',
                body: JSON.stringify(data)
            });

            App.showToast('Stock adjusted successfully!', 'success');
            App.closeModal('adjustStockModal');
            this.loadInventoryData();
        } catch (error) {
            console.error('Failed to adjust stock:', error);
        }
    },

    // Utility functions
    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
    },

    formatTransactionType(type) {
        const types = {
            sale: 'Sale',
            purchase: 'Purchase',
            transfer: 'Transfer',
            adjustment: 'Adjustment'
        };
        return types[type] || type;
    }
};

// Export for use in other modules
window.Inventory = Inventory;