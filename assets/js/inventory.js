// Inventory Module
class Inventory {
    constructor() {
        this.isLoading = false;
    }

    init() {
        console.log('Inventory module initialized');
    }

    loadData() {
        console.log('Loading inventory data...');
    }
}

// Create global instance
const Inventory = new Inventory();

// Export for global access
window.Inventory = Inventory;