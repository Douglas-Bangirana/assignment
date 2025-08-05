# Inventory Management System

A comprehensive multi-branch inventory management system with real-time updates, role-based access control, and automated alerts. Built with FastAPI (backend) and React (frontend).

## Features

### 🏢 Multi-Branch Support
- Manage inventory across multiple branches in different countries
- Branch-specific user access and permissions
- Inter-branch inventory transfers
- Centralized admin oversight

### 👥 Role-Based Access Control
- **Admin**: Full system access, user management, branch management
- **Manager**: Inventory editing/deleting, user oversight within branch
- **Employee**: Add products after sale/purchase/transfer, view inventory

### 📊 Real-Time Updates
- WebSocket connections for live inventory updates
- Real-time alerts and notifications
- Instant synchronization across all connected clients

### 🔔 Automated Alerts
- Low stock alerts based on minimum thresholds
- Expiry warnings (7 days before expiration)
- Expired product notifications
- Overstock alerts
- Critical priority system with visual indicators

### 📈 Analytics & Reporting
- Dashboard with key metrics and charts
- Sales analytics and trends
- Inventory valuation reports
- Transaction history tracking
- Low stock and expiry reports

### 🏷️ Product Management
- Comprehensive product catalog
- SKU and barcode support
- Category and brand organization
- Perishable product tracking with expiry dates
- Cost and selling price management
- Min/max stock level configuration

### 📦 Inventory Tracking
- Batch number tracking
- Expiry date management
- Location-based storage
- Reserved quantity for pending orders
- Available vs total quantity tracking

### 🔄 Transaction Management
- Purchase, sale, transfer, adjustment, and return tracking
- Reference number support (invoices, POs)
- User activity logging
- Automated inventory updates

## Technology Stack

### Backend
- **FastAPI**: Modern, fast web framework for building APIs
- **SQLAlchemy**: SQL toolkit and ORM
- **PostgreSQL**: Primary database
- **Redis**: Caching and session management
- **WebSockets**: Real-time communication
- **JWT**: Authentication and authorization
- **Celery**: Background task processing
- **Alembic**: Database migrations

### Frontend
- **React 18**: Modern UI library
- **Material-UI (MUI)**: Component library
- **React Router**: Client-side routing
- **Axios**: HTTP client
- **Socket.IO Client**: Real-time updates
- **Recharts**: Data visualization
- **React Hook Form**: Form management
- **React Toastify**: Notifications

## Installation & Setup

### Prerequisites
- Python 3.8+
- Node.js 16+
- PostgreSQL 12+
- Redis 6+

### Backend Setup

1. **Clone the repository**
```bash
git clone <repository-url>
cd inventory-management-system
```

2. **Set up Python environment**
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
```

3. **Configure environment variables**
```bash
cp .env.example .env
# Edit .env with your database and configuration settings
```

4. **Set up database**
```bash
# Create PostgreSQL database
createdb inventory_db

# Run migrations
alembic upgrade head
```

5. **Start the backend server**
```bash
python main.py
```

The API will be available at `http://localhost:8000`

### Frontend Setup

1. **Install dependencies**
```bash
cd frontend
npm install
```

2. **Start the development server**
```bash
npm start
```

The frontend will be available at `http://localhost:3000`

## API Documentation

Once the backend is running, visit:
- **Swagger UI**: `http://localhost:8000/docs`
- **ReDoc**: `http://localhost:8000/redoc`

## Default Users

The system comes with demo credentials:

- **Admin**: `admin` / `admin123`
- **Manager**: `manager` / `manager123`
- **Employee**: `employee` / `employee123`

## Key Features in Detail

### Real-Time Updates
The system uses WebSocket connections to provide real-time updates:
- Inventory changes are broadcast instantly
- Alerts appear immediately across all connected clients
- Transaction updates are synchronized in real-time

### Automated Monitoring
Background tasks continuously monitor:
- Stock levels against minimum thresholds
- Product expiry dates
- Overstock conditions
- System health and performance

### Multi-Branch Operations
- Each user is assigned to a specific branch
- Employees can only access their branch data
- Managers can edit within their branch
- Admins have global access across all branches
- Inter-branch transfers are tracked and logged

### Security Features
- JWT-based authentication
- Role-based access control
- Password hashing with bcrypt
- CORS protection
- Input validation and sanitization

## Database Schema

### Core Tables
- **users**: User accounts and roles
- **branches**: Company locations
- **products**: Product catalog
- **inventory**: Stock levels per branch
- **transactions**: All inventory movements
- **alerts**: System notifications

### Key Relationships
- Users belong to branches
- Inventory is branch-specific
- Transactions link users, products, and branches
- Alerts can be product or branch-specific

## Development

### Running Tests
```bash
# Backend tests
cd backend
pytest

# Frontend tests
cd frontend
npm test
```

### Code Structure

**Backend Structure:**
```
backend/
├── main.py              # FastAPI application entry point
├── database.py          # Database configuration
├── models/              # SQLAlchemy models
├── schemas/             # Pydantic schemas
├── routers/             # API route handlers
├── utils/               # Utility functions
└── requirements.txt     # Python dependencies
```

**Frontend Structure:**
```
frontend/
├── src/
│   ├── components/      # Reusable UI components
│   ├── pages/           # Page components
│   ├── contexts/        # React contexts
│   ├── utils/           # Utility functions
│   └── App.js           # Main application component
└── package.json         # Node.js dependencies
```

## Deployment

### Production Considerations
1. **Environment Variables**: Set secure production values
2. **Database**: Use production PostgreSQL instance
3. **Redis**: Configure Redis for production
4. **SSL/TLS**: Enable HTTPS
5. **Reverse Proxy**: Use Nginx or similar
6. **Process Management**: Use PM2 or systemd
7. **Monitoring**: Set up logging and monitoring

### Docker Deployment
```bash
# Build and run with Docker Compose
docker-compose up -d
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions:
- Create an issue on GitHub
- Check the API documentation
- Review the code comments and docstrings

## Roadmap

### Future Enhancements
- [ ] Mobile app support
- [ ] Advanced reporting and analytics
- [ ] Integration with external systems (ERP, accounting)
- [ ] Barcode scanning functionality
- [ ] Automated reorder points
- [ ] Supplier management
- [ ] Purchase order generation
- [ ] Advanced user permissions
- [ ] Audit trail and compliance features
- [ ] Multi-language support

---

Built with ❤️ for efficient inventory management across multiple locations.
