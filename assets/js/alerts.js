// Alerts Module
class Alerts {
    constructor() {
        this.isLoading = false;
    }

    init() {
        console.log('Alerts module initialized');
    }

    loadData() {
        console.log('Loading alerts data...');
    }
}

// Create global instance
const Alerts = new Alerts();

// Export for global access
window.Alerts = Alerts;