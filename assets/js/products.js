// Products Module
class Products {
    constructor() {
        this.isLoading = false;
    }

    init() {
        console.log('Products module initialized');
    }

    loadData() {
        console.log('Loading products data...');
    }
}

// Create global instance
const Products = new Products();

// Export for global access
window.Products = Products;