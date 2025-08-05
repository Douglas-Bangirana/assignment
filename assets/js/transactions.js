// Transactions Module
const Transactions = {
    currentPage: 1,
    itemsPerPage: 20,
    filters: {
        type: '',
        date_start: '',
        date_end: '',
        search: ''
    },

    init() {
        this.initFilters();
        this.initSearch();
        this.initAddButton();
        this.initPagination();
        this.initDateFilters();
    },

    initFilters() {
        const typeFilter = document.getElementById('transactionTypeFilter');
        if (typeFilter) {
            typeFilter.addEventListener('change', (e) => {
                this.filters.type = e.target.value;
                this.currentPage = 1; // Reset to first page
                this.loadTransactionsData();
            });
        }
    },

    initDateFilters() {
        const dateStart = document.getElementById('transactionDateStart');
        const dateEnd = document.getElementById('transactionDateEnd');

        if (dateStart) {
            dateStart.addEventListener('change', (e) => {
                this.filters.date_start = e.target.value;
                this.currentPage = 1;
                this.loadTransactionsData();
            });
        }

        if (dateEnd) {
            dateEnd.addEventListener('change', (e) => {
                this.filters.date_end = e.target.value;
                this.currentPage = 1;
                this.loadTransactionsData();
            });
        }
    },

    initSearch() {
        const searchInput = document.getElementById('transactionSearch');
        let searchTimeout;

        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                clearTimeout(searchTimeout);
                searchTimeout = setTimeout(() => {
                    this.filters.search = e.target.value.trim();
                    this.currentPage = 1; // Reset to first page
                    this.loadTransactionsData();
                }, 300);
            });
        }
    },

    initAddButton() {
        const addBtn = document.getElementById('addTransactionBtn');
        if (addBtn) {
            addBtn.addEventListener('click', () => {
                this.openAddTransactionModal();
            });
        }
    },

    initPagination() {
        const paginationContainer = document.getElementById('transactionsPagination');
        if (paginationContainer) {
            paginationContainer.addEventListener('click', (e) => {
                if (e.target.classList.contains('page-link')) {
                    e.preventDefault();
                    const page = parseInt(e.target.getAttribute('data-page'));
                    if (page && page !== this.currentPage) {
                        this.currentPage = page;
                        this.loadTransactionsData();
                    }
                }
            });
        }
    },

    async loadTransactionsData() {
        try {
            const params = new URLSearchParams({
                page: this.currentPage,
                limit: this.itemsPerPage,
                ...this.filters
            });

            const data = await App.apiCall(`transactions?${params}`);
            this.updateTransactionsTable(data.transactions);
            this.updatePagination(data.pagination);
        } catch (error) {
            console.error('Failed to load transactions data:', error);
            App.showToast('Failed to load transactions data', 'error');
        }
    },

    updateTransactionsTable(transactions) {
        const tbody = document.getElementById('transactionsTable');
        if (!tbody) return;

        tbody.innerHTML = '';

        if (transactions.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="7" class="no-data">No transactions found</td>
                </tr>
            `;
            return;
        }

        transactions.forEach(transaction => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${this.formatDate(transaction.created_at)}</td>
                <td>
                    <span class="transaction-type ${this.getTransactionTypeClass(transaction.type)}">
                        ${this.formatTransactionType(transaction.type)}
                    </span>
                </td>
                <td>${this.escapeHtml(transaction.product_name)}</td>
                <td>${transaction.quantity}</td>
                <td>${this.escapeHtml(transaction.branch_name)}</td>
                <td>${this.formatCurrency(transaction.total_amount)}</td>
                <td>
                    <div class="action-buttons">
                        <button class="btn btn-sm btn-info" onclick="Transactions.viewTransaction(${transaction.id})">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button class="btn btn-sm btn-warning" onclick="Transactions.editTransaction(${transaction.id})">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-sm btn-danger" onclick="Transactions.deleteTransaction(${transaction.id})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            `;
            tbody.appendChild(row);
        });
    },

    updatePagination(pagination) {
        const container = document.getElementById('transactionsPagination');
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
    getTransactionTypeClass(type) {
        const classes = {
            sale: 'type-sale',
            purchase: 'type-purchase',
            transfer: 'type-transfer',
            adjustment: 'type-adjustment'
        };
        return classes[type] || 'type-default';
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

    formatCurrency(amount) {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(amount);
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
    async viewTransaction(transactionId) {
        try {
            const transaction = await App.apiCall(`transactions/${transactionId}`);
            this.openViewTransactionModal(transaction);
        } catch (error) {
            console.error('Failed to load transaction details:', error);
            App.showToast('Failed to load transaction details', 'error');
        }
    },

    async editTransaction(transactionId) {
        try {
            const transaction = await App.apiCall(`transactions/${transactionId}`);
            this.openEditTransactionModal(transaction);
        } catch (error) {
            console.error('Failed to load transaction details:', error);
            App.showToast('Failed to load transaction details', 'error');
        }
    },

    async deleteTransaction(transactionId) {
        if (confirm('Are you sure you want to delete this transaction? This action cannot be undone.')) {
            try {
                await App.apiCall(`transactions/${transactionId}`, { method: 'DELETE' });
                App.showToast('Transaction deleted successfully!', 'success');
                this.loadTransactionsData();
            } catch (error) {
                console.error('Failed to delete transaction:', error);
                App.showToast('Failed to delete transaction', 'error');
            }
        }
    },

    // Modal functions
    openAddTransactionModal() {
        if (!document.getElementById('addTransactionModal')) {
            this.createAddTransactionModal();
        }
        App.openModal('addTransactionModal');
    },

    openViewTransactionModal(transaction) {
        if (!document.getElementById('viewTransactionModal')) {
            this.createViewTransactionModal();
        }
        this.populateViewForm(transaction);
        App.openModal('viewTransactionModal');
    },

    openEditTransactionModal(transaction) {
        if (!document.getElementById('editTransactionModal')) {
            this.createEditTransactionModal();
        }
        this.populateEditForm(transaction);
        App.openModal('editTransactionModal');
    },

    // Modal creation functions
    createAddTransactionModal() {
        const modal = document.createElement('div');
        modal.id = 'addTransactionModal';
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>Add New Transaction</h3>
                    <button class="modal-close" data-modal="addTransactionModal">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    <form id="addTransactionForm">
                        <div class="form-row">
                            <div class="form-group">
                                <label for="addTransactionType">Transaction Type</label>
                                <select id="addTransactionType" name="type" required>
                                    <option value="">Select Type</option>
                                    <option value="sale">Sale</option>
                                    <option value="purchase">Purchase</option>
                                    <option value="transfer">Transfer</option>
                                    <option value="adjustment">Adjustment</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label for="addTransactionProduct">Product</label>
                                <select id="addTransactionProduct" name="product_id" required>
                                    <option value="">Select Product</option>
                                </select>
                            </div>
                        </div>
                        <div class="form-row">
                            <div class="form-group">
                                <label for="addTransactionQuantity">Quantity</label>
                                <input type="number" id="addTransactionQuantity" name="quantity" min="1" required>
                            </div>
                            <div class="form-group">
                                <label for="addTransactionUnitPrice">Unit Price</label>
                                <input type="number" id="addTransactionUnitPrice" name="unit_price" step="0.01" min="0" required>
                            </div>
                        </div>
                        <div class="form-row">
                            <div class="form-group">
                                <label for="addTransactionBranch">Branch</label>
                                <select id="addTransactionBranch" name="branch_id" required>
                                    <option value="">Select Branch</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label for="addTransactionDate">Date</label>
                                <input type="datetime-local" id="addTransactionDate" name="created_at" required>
                            </div>
                        </div>
                        <div class="form-group">
                            <label for="addTransactionNotes">Notes</label>
                            <textarea id="addTransactionNotes" name="notes" rows="3"></textarea>
                        </div>
                        <div class="modal-actions">
                            <button type="button" class="btn btn-secondary" data-modal="addTransactionModal">Cancel</button>
                            <button type="submit" class="btn btn-primary">Add Transaction</button>
                        </div>
                    </form>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
        this.initAddTransactionForm();
        this.loadProductOptions('addTransactionProduct');
        this.loadBranchOptions('addTransactionBranch');
    },

    createViewTransactionModal() {
        const modal = document.createElement('div');
        modal.id = 'viewTransactionModal';
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>Transaction Details</h3>
                    <button class="modal-close" data-modal="viewTransactionModal">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    <div class="transaction-details">
                        <div class="detail-row">
                            <label>Transaction ID:</label>
                            <span id="viewTransactionId"></span>
                        </div>
                        <div class="detail-row">
                            <label>Type:</label>
                            <span id="viewTransactionType"></span>
                        </div>
                        <div class="detail-row">
                            <label>Product:</label>
                            <span id="viewTransactionProduct"></span>
                        </div>
                        <div class="detail-row">
                            <label>Quantity:</label>
                            <span id="viewTransactionQuantity"></span>
                        </div>
                        <div class="detail-row">
                            <label>Unit Price:</label>
                            <span id="viewTransactionUnitPrice"></span>
                        </div>
                        <div class="detail-row">
                            <label>Total Amount:</label>
                            <span id="viewTransactionTotalAmount"></span>
                        </div>
                        <div class="detail-row">
                            <label>Branch:</label>
                            <span id="viewTransactionBranch"></span>
                        </div>
                        <div class="detail-row">
                            <label>Date:</label>
                            <span id="viewTransactionDate"></span>
                        </div>
                        <div class="detail-row">
                            <label>Notes:</label>
                            <span id="viewTransactionNotes"></span>
                        </div>
                        <div class="detail-row">
                            <label>Created By:</label>
                            <span id="viewTransactionUser"></span>
                        </div>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
    },

    createEditTransactionModal() {
        const modal = document.createElement('div');
        modal.id = 'editTransactionModal';
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>Edit Transaction</h3>
                    <button class="modal-close" data-modal="editTransactionModal">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    <form id="editTransactionForm">
                        <input type="hidden" id="editTransactionId" name="id">
                        <div class="form-row">
                            <div class="form-group">
                                <label for="editTransactionType">Transaction Type</label>
                                <select id="editTransactionType" name="type" required>
                                    <option value="">Select Type</option>
                                    <option value="sale">Sale</option>
                                    <option value="purchase">Purchase</option>
                                    <option value="transfer">Transfer</option>
                                    <option value="adjustment">Adjustment</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label for="editTransactionProduct">Product</label>
                                <select id="editTransactionProduct" name="product_id" required>
                                    <option value="">Select Product</option>
                                </select>
                            </div>
                        </div>
                        <div class="form-row">
                            <div class="form-group">
                                <label for="editTransactionQuantity">Quantity</label>
                                <input type="number" id="editTransactionQuantity" name="quantity" min="1" required>
                            </div>
                            <div class="form-group">
                                <label for="editTransactionUnitPrice">Unit Price</label>
                                <input type="number" id="editTransactionUnitPrice" name="unit_price" step="0.01" min="0" required>
                            </div>
                        </div>
                        <div class="form-row">
                            <div class="form-group">
                                <label for="editTransactionBranch">Branch</label>
                                <select id="editTransactionBranch" name="branch_id" required>
                                    <option value="">Select Branch</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label for="editTransactionDate">Date</label>
                                <input type="datetime-local" id="editTransactionDate" name="created_at" required>
                            </div>
                        </div>
                        <div class="form-group">
                            <label for="editTransactionNotes">Notes</label>
                            <textarea id="editTransactionNotes" name="notes" rows="3"></textarea>
                        </div>
                        <div class="modal-actions">
                            <button type="button" class="btn btn-secondary" data-modal="editTransactionModal">Cancel</button>
                            <button type="submit" class="btn btn-primary">Update Transaction</button>
                        </div>
                    </form>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
        this.initEditTransactionForm();
        this.loadProductOptions('editTransactionProduct');
        this.loadBranchOptions('editTransactionBranch');
    },

    // Form initialization
    initAddTransactionForm() {
        const form = document.getElementById('addTransactionForm');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleAddTransaction(e.target);
            });
        }
    },

    initEditTransactionForm() {
        const form = document.getElementById('editTransactionForm');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleEditTransaction(e.target);
            });
        }
    },

    // Form population
    populateViewForm(transaction) {
        document.getElementById('viewTransactionId').textContent = transaction.id;
        document.getElementById('viewTransactionType').textContent = this.formatTransactionType(transaction.type);
        document.getElementById('viewTransactionProduct').textContent = transaction.product_name;
        document.getElementById('viewTransactionQuantity').textContent = transaction.quantity;
        document.getElementById('viewTransactionUnitPrice').textContent = this.formatCurrency(transaction.unit_price);
        document.getElementById('viewTransactionTotalAmount').textContent = this.formatCurrency(transaction.total_amount);
        document.getElementById('viewTransactionBranch').textContent = transaction.branch_name;
        document.getElementById('viewTransactionDate').textContent = this.formatDate(transaction.created_at);
        document.getElementById('viewTransactionNotes').textContent = transaction.notes || '-';
        document.getElementById('viewTransactionUser').textContent = transaction.user_name;
    },

    populateEditForm(transaction) {
        const form = document.getElementById('editTransactionForm');
        if (!form) return;

        form.querySelector('#editTransactionId').value = transaction.id;
        form.querySelector('#editTransactionType').value = transaction.type;
        form.querySelector('#editTransactionProduct').value = transaction.product_id;
        form.querySelector('#editTransactionQuantity').value = transaction.quantity;
        form.querySelector('#editTransactionUnitPrice').value = transaction.unit_price;
        form.querySelector('#editTransactionBranch').value = transaction.branch_id;
        form.querySelector('#editTransactionDate').value = this.formatDateTimeLocal(transaction.created_at);
        form.querySelector('#editTransactionNotes').value = transaction.notes || '';
    },

    // Form handlers
    async handleAddTransaction(form) {
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());

        try {
            await App.apiCall('transactions', {
                method: 'POST',
                body: JSON.stringify(data)
            });

            App.showToast('Transaction added successfully!', 'success');
            App.closeModal('addTransactionModal');
            form.reset();
            this.loadTransactionsData();
        } catch (error) {
            console.error('Failed to add transaction:', error);
        }
    },

    async handleEditTransaction(form) {
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());
        const transactionId = data.id;

        try {
            await App.apiCall(`transactions/${transactionId}`, {
                method: 'PUT',
                body: JSON.stringify(data)
            });

            App.showToast('Transaction updated successfully!', 'success');
            App.closeModal('editTransactionModal');
            this.loadTransactionsData();
        } catch (error) {
            console.error('Failed to update transaction:', error);
        }
    },

    // Utility functions
    async loadProductOptions(selectId) {
        try {
            const products = await App.apiCall('products');
            const select = document.getElementById(selectId);
            if (!select) return;

            // Keep the first option
            const firstOption = select.querySelector('option');
            select.innerHTML = '';
            if (firstOption) {
                select.appendChild(firstOption);
            }

            products.forEach(product => {
                const option = document.createElement('option');
                option.value = product.id;
                option.textContent = product.name;
                select.appendChild(option);
            });
        } catch (error) {
            console.error('Failed to load products:', error);
        }
    },

    async loadBranchOptions(selectId) {
        try {
            const branches = await App.apiCall('branches');
            const select = document.getElementById(selectId);
            if (!select) return;

            // Keep the first option
            const firstOption = select.querySelector('option');
            select.innerHTML = '';
            if (firstOption) {
                select.appendChild(firstOption);
            }

            branches.forEach(branch => {
                const option = document.createElement('option');
                option.value = branch.id;
                option.textContent = branch.name;
                select.appendChild(option);
            });
        } catch (error) {
            console.error('Failed to load branches:', error);
        }
    },

    formatDateTimeLocal(dateString) {
        const date = new Date(dateString);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        return `${year}-${month}-${day}T${hours}:${minutes}`;
    }
};

// Export for use in other modules
window.Transactions = Transactions;