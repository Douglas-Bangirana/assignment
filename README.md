# InventoryPro - Multi-Branch Inventory Management System

A comprehensive, real-time inventory management system designed for companies with multiple branches across different countries. Built with PHP, MySQL, HTML, CSS, and JavaScript.

## 🚀 Features

### Core Functionality
- **Multi-Branch Support**: Manage inventory across multiple locations in different countries
- **Role-Based Access Control**: Manager and Employee roles with different permissions
- **Real-Time Updates**: Live inventory tracking with automatic refresh every 30 seconds
- **Transaction Management**: Sales, purchases, transfers, and adjustments
- **Expiry Tracking**: Monitor product expiration dates with alerts
- **Low Stock Alerts**: Automatic notifications when stock levels are low
- **Batch Management**: Track inventory batches with expiry dates

### User Roles & Permissions
- **Manager**: Full access to all branches, can edit/delete products, view all reports
- **Employee**: Access limited to assigned branch, can add transactions but cannot edit/delete

### Transaction Types
- **Sales**: Record customer purchases (reduces inventory)
- **Purchases**: Record supplier deliveries (increases inventory)
- **Transfers**: Move inventory between branches
- **Adjustments**: Handle damaged, lost, or found inventory
- **Returns**: Process customer returns

### Alerts & Notifications
- Low stock alerts when inventory falls below minimum levels
- Expiry warnings for products approaching expiration
- Real-time notifications in the header
- Priority-based alert system (Low, Medium, High, Critical)

### Reporting & Analytics
- Dashboard with key metrics and statistics
- Inventory value calculations
- Transaction history and trends
- Branch-wise performance overview
- Expiring products reports

## 🛠 Technology Stack

- **Backend**: PHP 7.4+
- **Database**: MySQL 5.7+
- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **UI Framework**: Custom responsive design with Font Awesome icons
- **Authentication**: Session-based with password hashing
- **Architecture**: MVC pattern with RESTful API design

## 📋 Requirements

- PHP 7.4 or higher
- MySQL 5.7 or higher
- Web server (Apache/Nginx)
- Modern web browser with JavaScript enabled

## 🔧 Installation

### 1. Clone the Repository
```bash
git clone <repository-url>
cd inventory-management-system
```

### 2. Database Setup
1. Create a MySQL database named `inventory_management`
2. Import the database schema:
```bash
mysql -u your_username -p inventory_management < database/schema.sql
```
3. Import sample data (optional):
```bash
mysql -u your_username -p inventory_management < database/sample_data.sql
```

### 3. Configuration
1. Update database credentials in `config/database.php`:
```php
private $host = 'localhost';
private $db_name = 'inventory_management';
private $username = 'your_username';
private $password = 'your_password';
```

### 4. Web Server Setup
1. Point your web server document root to the project directory
2. Ensure PHP has the following extensions enabled:
   - PDO
   - PDO_MySQL
   - JSON
   - Session

### 5. File Permissions
Ensure the web server has read/write permissions to the project directory.

## 🚀 Getting Started

### Default Login Credentials
After importing sample data, you can use these credentials:

**Manager Account:**
- Username: `admin`
- Password: `password123`

**Employee Account:**
- Username: `employee`
- Password: `password123`

### First Steps
1. Access the application via your web browser
2. Log in using the default credentials
3. Explore the dashboard to see sample data
4. Add your own branches, products, and users
5. Start recording transactions

## 📱 User Interface

### Dashboard
- Real-time statistics (Total Products, Low Stock, Expiring Items, Total Value)
- Recent transactions overview
- Low stock alerts
- Expiring products list
- Branch overview (for managers)

### Navigation
- **Dashboard**: Main overview and statistics
- **Inventory**: Current stock levels across branches
- **Products**: Product catalog management
- **Transactions**: Transaction history and new transaction entry
- **Alerts**: Notifications and alerts management
- **Reports**: Analytics and reporting tools
- **Users**: User management (managers only)
- **Branches**: Branch management (managers only)

### Quick Actions
- **Quick Add**: Fast transaction entry from any page
- **Global Search**: Search products by name, SKU, or barcode
- **Real-time Notifications**: Live alerts in the header

## 🔐 Security Features

- Password hashing using PHP's `password_hash()`
- Session-based authentication
- Role-based access control
- SQL injection prevention with prepared statements
- XSS protection with input sanitization
- CSRF protection for forms

## 📊 Database Schema

### Key Tables
- **users**: User accounts and roles
- **branches**: Store locations and details
- **products**: Product catalog with specifications
- **inventory**: Current stock levels per branch
- **inventory_batches**: Batch tracking with expiry dates
- **transactions**: All inventory movements
- **alerts**: System notifications
- **transfer_requests**: Inter-branch transfer requests

### Views
- **v_current_stock**: Real-time stock levels with status
- **v_expiring_products**: Products approaching expiration

## 🔄 Real-Time Features

The system includes several real-time features:
- **Auto-refresh**: Dashboard updates every 30 seconds
- **Live Notifications**: New alerts appear instantly
- **Stock Status**: Real-time stock level indicators
- **Transaction Updates**: Immediate inventory updates after transactions

## 📱 Responsive Design

The interface is fully responsive and works on:
- Desktop computers
- Tablets
- Mobile devices
- Various screen sizes and orientations

## 🌐 Multi-Language Support

The system is designed to support multiple countries and can be extended for:
- Different currencies
- Date/time formats
- Language localization
- Regional business rules

## 🔧 Customization

### Adding New Transaction Types
1. Insert new type in `transaction_types` table
2. Update API endpoints in `api/inventory.php`
3. Add UI elements in the frontend

### Custom Alerts
1. Define new alert types in database
2. Implement alert logic in `checkLowStockAlert()` function
3. Update notification display

### Additional Reports
1. Create new API endpoints
2. Add frontend components
3. Implement data visualization

## 🐛 Troubleshooting

### Common Issues

**Database Connection Error:**
- Check database credentials in `config/database.php`
- Ensure MySQL service is running
- Verify database exists and user has permissions

**Session Issues:**
- Check PHP session configuration
- Ensure proper file permissions
- Verify session storage path

**JavaScript Errors:**
- Check browser console for errors
- Ensure all JS files are loaded
- Verify API endpoints are accessible

### Debug Mode
Enable debug mode by adding to your PHP configuration:
```php
error_reporting(E_ALL);
ini_set('display_errors', 1);
```

## 📈 Performance Optimization

### Database Optimization
- Indexes on frequently queried columns
- Optimized views for complex queries
- Batch operations for bulk updates

### Frontend Optimization
- Minified CSS and JavaScript
- Efficient DOM manipulation
- Lazy loading for large datasets
- Caching for static resources

## 🔒 Backup & Recovery

### Regular Backups
```bash
# Database backup
mysqldump -u username -p inventory_management > backup_$(date +%Y%m%d).sql

# File backup
tar -czf files_backup_$(date +%Y%m%d).tar.gz /path/to/project
```

### Recovery Process
1. Restore database from backup
2. Restore application files
3. Update configuration if needed
4. Test system functionality

## 📞 Support

For support and questions:
1. Check the troubleshooting section
2. Review the code documentation
3. Submit issues via the repository

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 🔮 Future Enhancements

- **Barcode Scanning**: Mobile barcode scanning for quick product lookup
- **API Integration**: Connect with external suppliers and customers
- **Advanced Analytics**: Machine learning for demand forecasting
- **Mobile App**: Native mobile applications for iOS and Android
- **Multi-Currency**: Support for multiple currencies
- **Audit Trail**: Detailed logging of all system changes
- **Email Notifications**: Automated email alerts
- **Backup Integration**: Automated cloud backups

---

**Version**: 1.0.0  
**Last Updated**: December 2024  
**Author**: Development Team
