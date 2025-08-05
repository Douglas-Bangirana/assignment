// Products Module
const Products = {
    currentPage: 1,
    itemsPerPage: 20,
    filters: {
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
        const categoryFilter = document.getElementById('productCategoryFilter');
        if (categoryFilter) {
            categoryFilter.addEventListener('change', (e) => {
                this.filters.category = e.target.value;
                this.currentPage = 1; // Reset to first page
                this.loadProductsData();
            });
        }

        // Load filter options
        this.loadFilterOptions();
    },

    initSearch() {
        const searchInput = document.getElementById('productSearch');
        let searchTimeout;

        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                clearTimeout(searchTimeout);
                searchTimeout = setTimeout(() => {
                    this.filters.search = e.target.value.trim();
                    this.currentPage = 1; // Reset to first page
                    this.loadProductsData();
                }, 300);
            });
        }
    },

    initAddButton() {
        const addBtn = document.getElementById('addProductBtn');
        if (addBtn) {
            addBtn.addEventListener('click', () => {
                this.openAddProductModal();
            });
        }
    },

    initPagination() {
        const paginationContainer = document.getElementById('productsPagination');
        if (paginationContainer) {
            paginationContainer.addEventListener('click', (e) => {
                if (e.target.classList.contains('page-link')) {
                    e.preventDefault();
                    const page = parseInt(e.target.getAttribute('data-page'));
                    if (page && page !== this.currentPage) {
                        this.currentPage = page;
                        this.loadProductsData();
                    }
                }
            });
        }
    },

    async loadFilterOptions() {
        try {
            const categories = await App.apiCall('categories');
            this.populateCategoryFilter(categories);
        } catch (error) {
            console.error('Failed to load filter options:', error);
        }
    },

    populateCategoryFilter(categories) {
        const categoryFilter = document.getElementById('productCategoryFilter');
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

    async loadProductsData() {
        try {
            const params = new URLSearchParams({
                page: this.currentPage,
                limit: this.itemsPerPage,
                ...this.filters
            });

            const data = await App.apiCall(`products?${params}`);
            this.updateProductsTable(data.products);
            this.updatePagination(data.pagination);
        } catch (error) {
            console.error('Failed to load products data:', error);
            App.showToast('Failed to load products data', 'error');
        }
    },

    updateProductsTable(products) {
        const tbody = document.getElementById('productsTable');
        if (!tbody) return;

        tbody.innerHTML = '';

        if (products.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="7" class="no-data">No products found</td>
                </tr>
            `;
            return;
        }

        products.forEach(product => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${this.escapeHtml(product.name)}</td>
                <td>${this.escapeHtml(product.sku)}</td>
                <td>${this.escapeHtml(product.barcode || '-')}</td>
                <td>${this.escapeHtml(product.category_name)}</td>
                <td>${this.formatCurrency(product.unit_price)}</td>
                <td>
                    <span class="status ${this.getStatusClass(product.status)}">
                        ${this.formatStatus(product.status)}
                    </span>
                </td>
                <td>
                    <div class="action-buttons">
                        <button class="btn btn-sm btn-primary" onclick="Products.editProduct(${product.id})">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-sm btn-info" onclick="Products.viewProduct(${product.id})">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button class="btn btn-sm btn-warning" onclick="Products.duplicateProduct(${product.id})">
                            <i class="fas fa-copy"></i>
                        </button>
                        <button class="btn btn-sm btn-danger" onclick="Products.deleteProduct(${product.id})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            `;
            tbody.appendChild(row);
        });
    },

    updatePagination(pagination) {
        const container = document.getElementById('productsPagination');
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

    formatCurrency(amount) {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(amount);
    },

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    },

    // Action functions
    async editProduct(productId) {
        try {
            const product = await App.apiCall(`products/${productId}`);
            this.openEditProductModal(product);
        } catch (error) {
            console.error('Failed to load product details:', error);
            App.showToast('Failed to load product details', 'error');
        }
    },

    async viewProduct(productId) {
        try {
            const product = await App.apiCall(`products/${productId}`);
            this.openViewProductModal(product);
        } catch (error) {
            console.error('Failed to load product details:', error);
            App.showToast('Failed to load product details', 'error');
        }
    },

    async duplicateProduct(productId) {
        try {
            const product = await App.apiCall(`products/${productId}`);
            this.openDuplicateProductModal(product);
        } catch (error) {
            console.error('Failed to load product details:', error);
            App.showToast('Failed to load product details', 'error');
        }
    },

    async deleteProduct(productId) {
        if (confirm('Are you sure you want to delete this product? This action cannot be undone.')) {
            try {
                await App.apiCall(`products/${productId}`, { method: 'DELETE' });
                App.showToast('Product deleted successfully!', 'success');
                this.loadProductsData();
            } catch (error) {
                console.error('Failed to delete product:', error);
                App.showToast('Failed to delete product', 'error');
            }
        }
    },

    // Modal functions
    openAddProductModal() {
        if (!document.getElementById('addProductModal')) {
            this.createAddProductModal();
        }
        App.openModal('addProductModal');
    },

    openEditProductModal(product) {
        if (!document.getElementById('editProductModal')) {
            this.createEditProductModal();
        }
        this.populateEditForm(product);
        App.openModal('editProductModal');
    },

    openViewProductModal(product) {
        if (!document.getElementById('viewProductModal')) {
            this.createViewProductModal();
        }
        this.populateViewForm(product);
        App.openModal('viewProductModal');
    },

    openDuplicateProductModal(product) {
        if (!document.getElementById('duplicateProductModal')) {
            this.createDuplicateProductModal();
        }
        this.populateDuplicateForm(product);
        App.openModal('duplicateProductModal');
    },

    // Modal creation functions
    createAddProductModal() {
        const modal = document.createElement('div');
        modal.id = 'addProductModal';
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>Add New Product</h3>
                    <button class="modal-close" data-modal="addProductModal">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    <form id="addProductForm">
                        <div class="form-row">
                            <div class="form-group">
                                <label for="addProductName">Product Name</label>
                                <input type="text" id="addProductName" name="name" required>
                            </div>
                            <div class="form-group">
                                <label for="addProductSku">SKU</label>
                                <input type="text" id="addProductSku" name="sku" required>
                            </div>
                        </div>
                        <div class="form-row">
                            <div class="form-group">
                                <label for="addProductBarcode">Barcode</label>
                                <input type="text" id="addProductBarcode" name="barcode">
                            </div>
                            <div class="form-group">
                                <label for="addProductCategory">Category</label>
                                <select id="addProductCategory" name="category_id" required>
                                    <option value="">Select Category</option>
                                </select>
                            </div>
                        </div>
                        <div class="form-row">
                            <div class="form-group">
                                <label for="addProductPrice">Unit Price</label>
                                <input type="number" id="addProductPrice" name="unit_price" step="0.01" min="0" required>
                            </div>
                            <div class="form-group">
                                <label for="addProductStatus">Status</label>
                                <select id="addProductStatus" name="status" required>
                                    <option value="active">Active</option>
                                    <option value="inactive">Inactive</option>
                                </select>
                            </div>
                        </div>
                        <div class="form-group">
                            <label for="addProductDescription">Description</label>
                            <textarea id="addProductDescription" name="description" rows="3"></textarea>
                        </div>
                        <div class="modal-actions">
                            <button type="button" class="btn btn-secondary" data-modal="addProductModal">Cancel</button>
                            <button type="submit" class="btn btn-primary">Add Product</button>
                        </div>
                    </form>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
        this.initAddProductForm();
        this.loadCategoryOptions('addProductCategory');
    },

    createEditProductModal() {
        const modal = document.createElement('div');
        modal.id = 'editProductModal';
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>Edit Product</h3>
                    <button class="modal-close" data-modal="editProductModal">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    <form id="editProductForm">
                        <input type="hidden" id="editProductId" name="id">
                        <div class="form-row">
                            <div class="form-group">
                                <label for="editProductName">Product Name</label>
                                <input type="text" id="editProductName" name="name" required>
                            </div>
                            <div class="form-group">
                                <label for="editProductSku">SKU</label>
                                <input type="text" id="editProductSku" name="sku" required>
                            </div>
                        </div>
                        <div class="form-row">
                            <div class="form-group">
                                <label for="editProductBarcode">Barcode</label>
                                <input type="text" id="editProductBarcode" name="barcode">
                            </div>
                            <div class="form-group">
                                <label for="editProductCategory">Category</label>
                                <select id="editProductCategory" name="category_id" required>
                                    <option value="">Select Category</option>
                                </select>
                            </div>
                        </div>
                        <div class="form-row">
                            <div class="form-group">
                                <label for="editProductPrice">Unit Price</label>
                                <input type="number" id="editProductPrice" name="unit_price" step="0.01" min="0" required>
                            </div>
                            <div class="form-group">
                                <label for="editProductStatus">Status</label>
                                <select id="editProductStatus" name="status" required>
                                    <option value="active">Active</option>
                                    <option value="inactive">Inactive</option>
                                    <option value="discontinued">Discontinued</option>
                                </select>
                            </div>
                        </div>
                        <div class="form-group">
                            <label for="editProductDescription">Description</label>
                            <textarea id="editProductDescription" name="description" rows="3"></textarea>
                        </div>
                        <div class="modal-actions">
                            <button type="button" class="btn btn-secondary" data-modal="editProductModal">Cancel</button>
                            <button type="submit" class="btn btn-primary">Update Product</button>
                        </div>
                    </form>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
        this.initEditProductForm();
        this.loadCategoryOptions('editProductCategory');
    },

    createViewProductModal() {
        const modal = document.createElement('div');
        modal.id = 'viewProductModal';
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>Product Details</h3>
                    <button class="modal-close" data-modal="viewProductModal">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    <div class="product-details">
                        <div class="detail-row">
                            <label>Product Name:</label>
                            <span id="viewProductName"></span>
                        </div>
                        <div class="detail-row">
                            <label>SKU:</label>
                            <span id="viewProductSku"></span>
                        </div>
                        <div class="detail-row">
                            <label>Barcode:</label>
                            <span id="viewProductBarcode"></span>
                        </div>
                        <div class="detail-row">
                            <label>Category:</label>
                            <span id="viewProductCategory"></span>
                        </div>
                        <div class="detail-row">
                            <label>Unit Price:</label>
                            <span id="viewProductPrice"></span>
                        </div>
                        <div class="detail-row">
                            <label>Status:</label>
                            <span id="viewProductStatus"></span>
                        </div>
                        <div class="detail-row">
                            <label>Description:</label>
                            <span id="viewProductDescription"></span>
                        </div>
                        <div class="detail-row">
                            <label>Created:</label>
                            <span id="viewProductCreated"></span>
                        </div>
                        <div class="detail-row">
                            <label>Last Updated:</label>
                            <span id="viewProductUpdated"></span>
                        </div>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
    },

    createDuplicateProductModal() {
        const modal = document.createElement('div');
        modal.id = 'duplicateProductModal';
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>Duplicate Product</h3>
                    <button class="modal-close" data-modal="duplicateProductModal">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    <form id="duplicateProductForm">
                        <div class="form-row">
                            <div class="form-group">
                                <label for="duplicateProductName">Product Name</label>
                                <input type="text" id="duplicateProductName" name="name" required>
                            </div>
                            <div class="form-group">
                                <label for="duplicateProductSku">SKU</label>
                                <input type="text" id="duplicateProductSku" name="sku" required>
                            </div>
                        </div>
                        <div class="form-row">
                            <div class="form-group">
                                <label for="duplicateProductBarcode">Barcode</label>
                                <input type="text" id="duplicateProductBarcode" name="barcode">
                            </div>
                            <div class="form-group">
                                <label for="duplicateProductCategory">Category</label>
                                <select id="duplicateProductCategory" name="category_id" required>
                                    <option value="">Select Category</option>
                                </select>
                            </div>
                        </div>
                        <div class="form-row">
                            <div class="form-group">
                                <label for="duplicateProductPrice">Unit Price</label>
                                <input type="number" id="duplicateProductPrice" name="unit_price" step="0.01" min="0" required>
                            </div>
                            <div class="form-group">
                                <label for="duplicateProductStatus">Status</label>
                                <select id="duplicateProductStatus" name="status" required>
                                    <option value="active">Active</option>
                                    <option value="inactive">Inactive</option>
                                </select>
                            </div>
                        </div>
                        <div class="form-group">
                            <label for="duplicateProductDescription">Description</label>
                            <textarea id="duplicateProductDescription" name="description" rows="3"></textarea>
                        </div>
                        <div class="modal-actions">
                            <button type="button" class="btn btn-secondary" data-modal="duplicateProductModal">Cancel</button>
                            <button type="submit" class="btn btn-primary">Duplicate Product</button>
                        </div>
                    </form>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
        this.initDuplicateProductForm();
        this.loadCategoryOptions('duplicateProductCategory');
    },

    // Form initialization
    initAddProductForm() {
        const form = document.getElementById('addProductForm');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleAddProduct(e.target);
            });
        }
    },

    initEditProductForm() {
        const form = document.getElementById('editProductForm');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleEditProduct(e.target);
            });
        }
    },

    initDuplicateProductForm() {
        const form = document.getElementById('duplicateProductForm');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleDuplicateProduct(e.target);
            });
        }
    },

    // Form population
    populateEditForm(product) {
        const form = document.getElementById('editProductForm');
        if (!form) return;

        form.querySelector('#editProductId').value = product.id;
        form.querySelector('#editProductName').value = product.name;
        form.querySelector('#editProductSku').value = product.sku;
        form.querySelector('#editProductBarcode').value = product.barcode || '';
        form.querySelector('#editProductCategory').value = product.category_id;
        form.querySelector('#editProductPrice').value = product.unit_price;
        form.querySelector('#editProductStatus').value = product.status;
        form.querySelector('#editProductDescription').value = product.description || '';
    },

    populateViewForm(product) {
        document.getElementById('viewProductName').textContent = product.name;
        document.getElementById('viewProductSku').textContent = product.sku;
        document.getElementById('viewProductBarcode').textContent = product.barcode || '-';
        document.getElementById('viewProductCategory').textContent = product.category_name;
        document.getElementById('viewProductPrice').textContent = this.formatCurrency(product.unit_price);
        document.getElementById('viewProductStatus').textContent = this.formatStatus(product.status);
        document.getElementById('viewProductDescription').textContent = product.description || '-';
        document.getElementById('viewProductCreated').textContent = this.formatDate(product.created_at);
        document.getElementById('viewProductUpdated').textContent = this.formatDate(product.updated_at);
    },

    populateDuplicateForm(product) {
        const form = document.getElementById('duplicateProductForm');
        if (!form) return;

        form.querySelector('#duplicateProductName').value = `${product.name} (Copy)`;
        form.querySelector('#duplicateProductSku').value = `${product.sku}_COPY`;
        form.querySelector('#duplicateProductBarcode').value = '';
        form.querySelector('#duplicateProductCategory').value = product.category_id;
        form.querySelector('#duplicateProductPrice').value = product.unit_price;
        form.querySelector('#duplicateProductStatus').value = 'active';
        form.querySelector('#duplicateProductDescription').value = product.description || '';
    },

    // Form handlers
    async handleAddProduct(form) {
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());

        try {
            await App.apiCall('products', {
                method: 'POST',
                body: JSON.stringify(data)
            });

            App.showToast('Product added successfully!', 'success');
            App.closeModal('addProductModal');
            form.reset();
            this.loadProductsData();
        } catch (error) {
            console.error('Failed to add product:', error);
        }
    },

    async handleEditProduct(form) {
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());
        const productId = data.id;

        try {
            await App.apiCall(`products/${productId}`, {
                method: 'PUT',
                body: JSON.stringify(data)
            });

            App.showToast('Product updated successfully!', 'success');
            App.closeModal('editProductModal');
            this.loadProductsData();
        } catch (error) {
            console.error('Failed to update product:', error);
        }
    },

    async handleDuplicateProduct(form) {
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());

        try {
            await App.apiCall('products/duplicate', {
                method: 'POST',
                body: JSON.stringify(data)
            });

            App.showToast('Product duplicated successfully!', 'success');
            App.closeModal('duplicateProductModal');
            form.reset();
            this.loadProductsData();
        } catch (error) {
            console.error('Failed to duplicate product:', error);
        }
    },

    // Utility functions
    async loadCategoryOptions(selectId) {
        try {
            const categories = await App.apiCall('categories');
            const select = document.getElementById(selectId);
            if (!select) return;

            // Keep the first option
            const firstOption = select.querySelector('option');
            select.innerHTML = '';
            if (firstOption) {
                select.appendChild(firstOption);
            }

            categories.forEach(category => {
                const option = document.createElement('option');
                option.value = category.id;
                option.textContent = category.name;
                select.appendChild(option);
            });
        } catch (error) {
            console.error('Failed to load categories:', error);
        }
    },

    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
    }
};

// Export for use in other modules
window.Products = Products;