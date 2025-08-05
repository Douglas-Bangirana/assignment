# InventoryPro - Enhanced Inventory Management System

A modern, feature-rich inventory management system built with PHP, MySQL, and JavaScript. This system provides comprehensive inventory tracking, real-time analytics, and multi-branch management capabilities.

## 🚀 Features

### Core Features
- **Multi-branch Inventory Management** - Manage inventory across multiple locations
- **Real-time Dashboard** - Live statistics and analytics with auto-refresh
- **Advanced Analytics** - Interactive charts and reports using Chart.js
- **Role-based Access Control** - Admin, Manager, and Staff roles with different permissions
- **Barcode/SKU Support** - Complete product tracking with unique identifiers
- **Transaction History** - Comprehensive audit trail for all inventory movements
- **Alert System** - Low stock, expiring products, and custom alerts
- **Supplier Management** - Track suppliers and their performance
- **Export/Import** - CSV/Excel export and import capabilities
- **Mobile Responsive** - Works seamlessly on all devices

### Enhanced Features
- **Real-time Notifications** - Live alerts and notifications
- **Advanced Search** - Global search across products, SKUs, and barcodes
- **Bulk Operations** - Mass actions for inventory management
- **Analytics Dashboard** - Sales trends, top products, category distribution
- **Report Generation** - Customizable reports with scheduling
- **Settings Management** - System configuration and preferences
- **Activity Logging** - Complete audit trail of user actions
- **Security Features** - CSRF protection, input sanitization, session management

## 🛠️ Technology Stack

- **Backend**: PHP 7.4+
- **Database**: MySQL 5.7+
- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Charts**: Chart.js
- **Icons**: Font Awesome 6.0
- **Fonts**: Inter (Google Fonts)

## 📋 Requirements

- PHP 7.4 or higher
- MySQL 5.7 or higher
- Web server (Apache/Nginx)
- Modern web browser with JavaScript enabled

## 🚀 Installation

1. **Clone or download the project**
   ```bash
   git clone <repository-url>
   cd inventory-management-system
   ```

2. **Set up the database**
   - Create a MySQL database named `inventory_system`
   - Update database credentials in `includes/auth.php`

3. **Configure the web server**
   - Point your web server to the project directory
   - Ensure PHP has write permissions for logs

4. **Access the system**
   - Navigate to `http://your-domain/login.php`
   - Use default credentials:
     - Email: `admin@inventory.com`
     - Password: `admin123`

## 📊 Database Schema

The system automatically creates the following tables:

- **users** - User accounts and authentication
- **branches** - Branch/location management
- **categories** - Product categories
- **products** - Product catalog
- **inventory** - Stock levels per branch
- **transactions** - All inventory movements
- **alerts** - System notifications
- **suppliers** - Supplier information
- **login_attempts** - Security tracking
- **activity_logs** - User activity audit

## 🔐 Security Features

- **Password Hashing** - Secure password storage using PHP's password_hash()
- **Session Management** - Secure session handling with timeout
- **CSRF Protection** - Cross-site request forgery protection
- **Input Sanitization** - All user inputs are sanitized
- **SQL Injection Prevention** - Prepared statements throughout
- **Account Lockout** - Brute force protection
- **Role-based Access** - Granular permissions per user role

## 📱 User Roles

### Admin
- Full system access
- User management
- System settings
- All reports and analytics

### Manager
- Branch management
- Inventory management
- Reports and analytics
- User management (branch level)

### Staff
- View inventory
- Create transactions
- View reports
- Basic operations

## 🔄 Real-time Features

- **Live Dashboard Updates** - Statistics refresh every 30 seconds
- **Notification System** - Real-time alerts and notifications
- **Auto-save** - Form data is automatically saved
- **Live Search** - Instant search results as you type

## 📈 Analytics & Reporting

- **Sales Analytics** - Trend analysis and forecasting
- **Inventory Valuation** - Real-time inventory value calculation
- **Stock Movement** - Track inventory flow across branches
- **Supplier Performance** - Supplier rating and analysis
- **Category Performance** - Product category analysis
- **Custom Reports** - Generate custom reports with filters

## 🎨 UI/UX Features

- **Modern Design** - Clean, professional interface
- **Responsive Layout** - Works on desktop, tablet, and mobile
- **Dark Mode Support** - Easy on the eyes
- **Interactive Charts** - Beautiful data visualization
- **Toast Notifications** - User-friendly feedback
- **Loading States** - Smooth user experience
- **Keyboard Shortcuts** - Power user features

## 🔧 Configuration

### Database Configuration
Edit `includes/auth.php`:
```php
define('DB_HOST', 'localhost');
define('DB_USER', 'your_username');
define('DB_PASS', 'your_password');
define('DB_NAME', 'inventory_system');
```

### Security Settings
```php
define('SESSION_TIMEOUT', 3600); // 1 hour
define('MAX_LOGIN_ATTEMPTS', 5);
define('LOCKOUT_TIME', 900); // 15 minutes
```

## 📁 File Structure

```
inventory-management-system/
├── index.php                 # Main dashboard
├── login.php                 # Login page
├── logout.php                # Logout handler
├── includes/
│   └── auth.php             # Authentication & database
├── assets/
│   ├── css/
│   │   └── style.css        # Main stylesheet
│   └── js/
│       ├── app.js           # Main application
│       ├── dashboard.js     # Dashboard functionality
│       ├── inventory.js     # Inventory management
│       ├── products.js      # Product management
│       ├── transactions.js  # Transaction handling
│       ├── alerts.js        # Alert system
│       ├── analytics.js     # Analytics & charts
│       ├── suppliers.js     # Supplier management
│       ├── users.js         # User management
│       ├── branches.js      # Branch management
│       └── settings.js      # System settings
└── api/
    ├── dashboard/           # Dashboard APIs
    ├── transactions/        # Transaction APIs
    ├── alerts/             # Alert APIs
    ├── analytics/          # Analytics APIs
    ├── branches/           # Branch APIs
    └── notifications.php   # Notification API
```

## 🚀 Quick Start

1. **Set up the database**
   ```sql
   CREATE DATABASE inventory_system;
   ```

2. **Configure the application**
   - Update database credentials in `includes/auth.php`
   - Ensure web server has proper permissions

3. **Access the system**
   - Visit `http://your-domain/login.php`
   - Login with default admin credentials

4. **Start using the system**
   - Add branches and users
   - Create product categories
   - Add products to inventory
   - Start tracking transactions

## 🔧 Customization

### Adding New Features
1. Create API endpoints in the `api/` directory
2. Add JavaScript modules in `assets/js/`
3. Update the main dashboard in `index.php`
4. Add corresponding CSS styles

### Styling
- Main styles are in `assets/css/style.css`
- Uses CSS Grid and Flexbox for layout
- Responsive design with mobile-first approach

### JavaScript Modules
- Each feature has its own JavaScript module
- Follows ES6+ class-based architecture
- Real-time updates and interactive features

## 📊 Performance Optimization

- **Database Indexing** - Optimized queries with proper indexes
- **Caching** - Session-based caching for frequently accessed data
- **Lazy Loading** - Load data only when needed
- **Minification** - CSS and JS files are optimized
- **Image Optimization** - Compressed images for faster loading

## 🔒 Security Best Practices

- All user inputs are sanitized
- SQL injection prevention with prepared statements
- XSS protection with output encoding
- CSRF tokens for all forms
- Secure session management
- Password hashing with bcrypt
- Account lockout for failed attempts

## 📈 Monitoring & Logging

- **Activity Logs** - Track all user actions
- **Error Logging** - Comprehensive error tracking
- **Performance Monitoring** - Query optimization
- **Security Logs** - Failed login attempts and suspicious activity

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- Check the documentation
- Review the code comments
- Create an issue on GitHub

## 🔄 Updates & Maintenance

- Regular security updates
- Performance optimizations
- New feature additions
- Bug fixes and improvements

---

**InventoryPro** - Professional inventory management made simple and powerful.
