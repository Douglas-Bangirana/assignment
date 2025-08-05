// Transactions Module
class Transactions {
    constructor() {
        this.isLoading = false;
    }

    init() {
        console.log('Transactions module initialized');
    }

    loadData() {
        console.log('Loading transactions data...');
    }
}

// Create global instance
const Transactions = new Transactions();

// Export for global access
window.Transactions = Transactions;