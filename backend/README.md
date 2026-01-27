# Multi-Tenant POS System Backend

A comprehensive multi-tenant Point of Sale (POS) system backend built with Node.js, Express, TypeScript, and PostgreSQL.

## Features

### Multi-Tenant Architecture
- **Complete tenant isolation** - Each tenant has completely isolated data
- **Role-based access control** - Super Admin, Tenant Admin, Manager, Cashier, Accountant
- **Tenant-aware middleware** - Automatic tenant context injection
- **Schema-based multi-tenancy** - Scalable database architecture

### Core Modules
- **Authentication & Authorization** - JWT-based with tenant context
- **Tenant Management** - Complete tenant lifecycle management
- **Store Management** - Multi-channel store support (Physical, Online, Hybrid)
- **Product Management** - Inventory tracking with low-stock alerts
- **Order Management** - Complete order lifecycle with multiple payment methods
- **Customer Management** - Customer database with loyalty programs
- **POS Operations** - Point of Sale functionality with real-time processing
- **Reporting & Analytics** - Comprehensive sales and business reports

### Sales Channels
- **In-Store POS** - Traditional point of sale operations
- **Online Store** - E-commerce integration
- **Phone Orders** - Telephone order processing
- **Delivery** - Delivery management
- **Pickup** - Click and collect functionality

## Technology Stack

- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: PostgreSQL 14+
- **ORM**: TypeORM
- **Authentication**: JWT
- **Validation**: Express Validator
- **Security**: Helmet, CORS, bcryptjs
- **Logging**: Winston

## Installation

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- npm or yarn

### Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd multi-pos/backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Configuration**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` with your configuration:
   ```env
   # Database
   DB_HOST=localhost
   DB_PORT=5432
   DB_USERNAME=postgres
   DB_PASSWORD=your_password
   DB_DATABASE=multi_pos
   
   # JWT
   JWT_SECRET=your_super_secret_jwt_key
   
   # Server
   PORT=5000
   NODE_ENV=development
   ```

4. **Database Setup**
   ```bash
   # Create database
   createdb multi_pos
   
   # Run migrations
   npm run build
   npm run migration:run
   ```

5. **Start the server**
   ```bash
   # Development
   npm run dev
   
   # Production
   npm run build
   npm start
   ```

## API Documentation

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `POST /api/auth/forgot-password` - Forgot password
- `POST /api/auth/reset-password` - Reset password
- `PATCH /api/auth/update-password` - Update password

### Tenants (Super Admin only)
- `GET /api/tenants` - List all tenants
- `POST /api/tenants` - Create new tenant
- `GET /api/tenants/:id` - Get tenant details
- `PUT /api/tenants/:id` - Update tenant
- `DELETE /api/tenants/:id` - Delete tenant
- `PATCH /api/tenants/:id/suspend` - Suspend tenant
- `PATCH /api/tenants/:id/activate` - Activate tenant

### Stores
- `GET /api/stores` - List stores (filtered by user permissions)
- `POST /api/stores` - Create new store
- `GET /api/stores/:id` - Get store details
- `PUT /api/stores/:id` - Update store
- `DELETE /api/stores/:id` - Delete store

### Products
- `GET /api/products` - List products
- `POST /api/products` - Create new product
- `GET /api/products/:id` - Get product details
- `PUT /api/products/:id` - Update product
- `DELETE /api/products/:id` - Delete product
- `PATCH /api/products/:id/stock` - Update product stock
- `GET /api/products/low-stock` - Get low stock products

### Orders
- `GET /api/orders` - List orders
- `POST /api/orders` - Create new order
- `GET /api/orders/:id` - Get order details
- `PUT /api/orders/:id` - Update order
- `PATCH /api/orders/:id/status` - Update order status
- `POST /api/orders/:id/payments` - Add payment to order
- `GET /api/orders/sales-report` - Get sales report

### Customers
- `GET /api/customers` - List customers
- `POST /api/customers` - Create new customer
- `GET /api/customers/:id` - Get customer details
- `PUT /api/customers/:id` - Update customer
- `DELETE /api/customers/:id` - Delete customer
- `PATCH /api/customers/:id/loyalty` - Update customer loyalty

### POS Operations
- `GET /api/pos` - Get POS data (products, customers, recent orders)
- `POST /api/pos/quick-sale` - Process quick sale
- `GET /api/pos/search/products` - Search products for POS
- `GET /api/pos/search/customers` - Search customers for POS
- `GET /api/pos/today-sales` - Get today's sales summary
- `POST /api/pos/open-cash-drawer` - Open cash drawer

## Database Schema

### Core Tables
- **tenants** - Tenant information and settings
- **users** - User accounts with role-based access
- **stores** - Store information with multi-channel support
- **products** - Product catalog with inventory tracking
- **customers** - Customer database with loyalty programs
- **orders** - Order management with payment tracking

### Key Features
- **Tenant Isolation**: All business tables include `tenant_id` for data isolation
- **Indexing**: Optimized indexes for performance
- **Foreign Keys**: Proper referential integrity
- **JSONB Fields**: Flexible data storage for settings and metadata

## Security Features

### Authentication
- JWT-based authentication with tenant context
- Password hashing with bcrypt
- Password reset functionality
- Session management

### Authorization
- Role-based access control (RBAC)
- Tenant-aware permissions
- Resource-level access control
- API endpoint protection

### Data Security
- Input validation and sanitization
- SQL injection prevention
- XSS protection
- CORS configuration
- Rate limiting

## Multi-Tenant Features

### Tenant Isolation
- Complete data isolation using `tenant_id`
- Tenant-specific database schemas
- Cross-tenant query prevention
- Tenant-aware middleware

### Tenant Management
- Tenant onboarding and configuration
- Subscription and plan management
- Resource limits and quotas
- Tenant suspension/activation

### Scalability
- Horizontal scaling support
- Database connection pooling
- Caching with Redis
- Load balancer ready

## Development

### Scripts
- `npm run dev` - Start development server
- `npm run build` - Build TypeScript
- `npm start` - Start production server
- `npm test` - Run tests
- `npm run lint` - Lint code
- `npm run migration:run` - Run migrations
- `npm run migration:generate` - Generate new migration

### Project Structure
```
src/
├── controllers/     # API controllers
├── entities/        # Database entities
├── middleware/      # Express middleware
├── routes/         # API routes
├── config/         # Configuration files
├── migrations/     # Database migrations
├── utils/          # Utility functions
└── index.ts        # Application entry point
```

## Production Deployment

### Environment Variables
Required environment variables for production:
- `NODE_ENV=production`
- `DB_HOST`, `DB_PORT`, `DB_USERNAME`, `DB_PASSWORD`, `DB_DATABASE`
- `JWT_SECRET` (long, random string)
- `CORS_ORIGIN` (frontend URL)

### Database Setup
1. Create production database
2. Run migrations: `npm run migration:run`
3. Create indexes for performance
4. Set up database backups

### Security Considerations
1. Use HTTPS in production
2. Set strong JWT secret
3. Configure CORS properly
4. Enable rate limiting
5. Set up monitoring and logging
6. Regular security updates

## Monitoring & Logging

### Logging
- Structured logging with Winston
- Different log levels (error, warn, info, debug)
- Log rotation and archiving
- Request/response logging

### Health Checks
- `/api/health` endpoint
- Database connectivity check
- Application status monitoring

## Contributing

1. Fork the repository
2. Create feature branch
3. Make your changes
4. Add tests for new features
5. Submit pull request

## License

This project is licensed under the MIT License.

## Support

For support and questions, please contact the development team.
