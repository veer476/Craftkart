# CraftKart Backend API

CraftKart is a multi-vendor e-commerce platform for handmade crafts and local artisans. This is the backend API built with Node.js, Express.js, TypeScript, and MongoDB.

## 🚀 Features

- **Multi-vendor marketplace** with seller management
- **Secure authentication** with JWT tokens  
- **Product management** with categories and customizations
- **Order processing** with payment integration
- **Wallet system** for sellers with commission tracking
- **File upload** support for images
- **Search and filtering** capabilities
- **Admin dashboard** functionality

## 🛠 Tech Stack

- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **Payment**: Stripe integration
- **File Upload**: Multer middleware
- **Security**: bcrypt for password hashing, CORS

## 📁 Project Structure

```
src/
├── models/          # MongoDB schemas
│   ├── User.ts      # User model (buyers, sellers, admin)
│   ├── Shop.ts      # Shop/store model
│   ├── Product.ts   # Product model with variants
│   ├── Order.ts     # Order management
│   ├── Wallet.ts    # Seller wallet & commissions
│   └── index.ts     # Model exports
├── routes/          # API route handlers
├── controllers/     # Business logic
├── middleware/      # Custom middleware (auth, validation)
├── utils/          # Helper functions
├── config/         # Configuration files
└── index.ts        # Main server file
```

## 🔗 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user profile

### Users
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update user profile
- `DELETE /api/users/account` - Delete user account

### Shops
- `POST /api/shops` - Create shop (sellers only)
- `GET /api/shops/:id` - Get shop details
- `PUT /api/shops/:id` - Update shop (owner only)
- `GET /api/shops` - List all approved shops

### Products
- `POST /api/products` - Create product (sellers only)
- `GET /api/products` - List products with filtering
- `GET /api/products/:id` - Get product details
- `PUT /api/products/:id` - Update product (owner only)
- `DELETE /api/products/:id` - Delete product (owner only)

### Orders
- `POST /api/orders` - Create new order
- `GET /api/orders` - Get user orders
- `GET /api/orders/:id` - Get order details
- `PUT /api/orders/:id/status` - Update order status (sellers)

### Payments
- `POST /api/payments/create-intent` - Create Stripe payment intent
- `POST /api/payments/webhook` - Handle Stripe webhooks

### Wallet
- `GET /api/wallet` - Get seller wallet
- `POST /api/wallet/withdraw` - Request withdrawal
- `GET /api/wallet/transactions` - Get transaction history

## 🔧 Environment Variables

Create a `.env` file in the root directory:

```env
NODE_ENV=development
PORT=5000

# Database
MONGODB_URI=mongodb://localhost:27017/craftkart

# JWT Secret
JWT_SECRET=your-super-secret-jwt-key

# Stripe
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret

# File Upload
MAX_FILE_SIZE=5242880
UPLOAD_PATH=uploads/
```

## 🚀 Getting Started

1. **Clone the repository**
   ```bash
   cd craftkart-backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. **Start MongoDB**
   ```bash
   # Make sure MongoDB is running on your system
   mongod
   ```

5. **Run development server**
   ```bash
   npm run dev
   ```

6. **Build for production**
   ```bash
   npm run build
   npm start
   ```

## 📊 Database Models

### User Model
- Supports buyers, sellers, and admin roles
- Profile management with addresses
- Email verification system

### Shop Model  
- Seller shop profiles with business details
- Approval system for new shops
- Rating and review system

### Product Model
- Rich product details with multiple images
- Category and tag system
- Inventory tracking
- Customization options
- SEO optimization

### Order Model
- Complete order lifecycle management
- Multi-seller order support  
- Payment and shipping tracking
- Order status updates

### Wallet Model
- Seller earnings tracking
- Commission calculation
- Withdrawal management
- Transaction history

## 🔒 Authentication & Authorization

- JWT-based authentication
- Role-based access control (buyer/seller/admin)
- Protected routes with middleware
- Password hashing with bcrypt

## 💳 Payment Integration

- Stripe payment processing
- Commission calculation
- Automated seller payouts
- Webhook handling for payment events

## 🧪 API Testing

The server provides a health check endpoint:
- `GET /api/health` - Check server status

Test the API using tools like Postman or curl:
```bash
curl http://localhost:5000/api/health
```

## 📝 Development Status

- [x] Project setup and configuration
- [x] Database models and schemas  
- [x] Basic server structure
- [ ] Authentication system
- [ ] User management
- [ ] Shop management
- [ ] Product CRUD operations
- [ ] Order processing
- [ ] Payment integration
- [ ] Seller wallet system
- [ ] Admin functionality
- [ ] File upload handling
- [ ] Email notifications
- [ ] API documentation

## 🤝 Contributing

This is an educational project. Contributions and suggestions are welcome!

## 📄 License

This project is for educational purposes.