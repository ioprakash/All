# ShopHub - Full-Featured E-commerce Platform

A modern, fully functional e-commerce application similar to Daraz, built with React and Node.js.

## Features

### Customer Features
- 🛍️ Browse products with advanced filtering and search
- 🛒 Shopping cart management
- 💳 Multiple payment methods (COD, eSewa, Khalti, Card)
- 📦 Order tracking and management
- ❤️ Wishlist functionality
- ⭐ Product reviews and ratings
- 👤 User profile management
- 📍 Multiple shipping addresses

### Admin Features
- 📊 Dashboard with analytics
- 📦 Product management (CRUD operations)
- 🚚 Order management and status updates
- 👥 User management

### Technical Features
- Responsive design for all devices
- JWT authentication
- RESTful API
- MongoDB database
- Modern UI with smooth animations
- Toast notifications
- Protected routes

## Tech Stack

**Frontend:**
- React 18
- React Router v6
- Axios
- React Toastify
- React Icons

**Backend:**
- Node.js
- Express.js
- MongoDB with Mongoose
- JWT for authentication
- bcryptjs for password hashing

## Installation

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or Atlas)

### Setup

1. **Install dependencies:**
```bash
# Install backend dependencies
npm install

# Install frontend dependencies
cd client
npm install
cd ..
```

2. **Configure environment variables:**
The `.env` file is already created with default values. Update if needed.

3. **Start MongoDB:**
Make sure MongoDB is running on your system.

4. **Seed the database:**
```bash
npm run seed
```

5. **Start the application:**
```bash
# Start both backend and frontend
npm run dev:full

# Or start separately:
# Backend only
npm run dev

# Frontend only (in another terminal)
npm run client
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## Demo Credentials

**Admin Account:**
- Email: admin@ecommerce.com
- Password: admin123

**User Account:**
- Email: john@example.com
- Password: password123

## API Endpoints

### Authentication
- POST `/api/auth/register` - Register new user
- POST `/api/auth/login` - Login user
- GET `/api/auth/me` - Get current user

### Products
- GET `/api/products` - Get all products (with filters)
- GET `/api/products/:id` - Get single product
- POST `/api/products` - Create product (Admin)
- PUT `/api/products/:id` - Update product (Admin)
- DELETE `/api/products/:id` - Delete product (Admin)

### Cart
- GET `/api/cart` - Get user cart
- POST `/api/cart` - Add item to cart
- PUT `/api/cart/:itemId` - Update cart item
- DELETE `/api/cart/:itemId` - Remove from cart

### Orders
- POST `/api/orders` - Create order
- GET `/api/orders/myorders` - Get user orders
- GET `/api/orders/:id` - Get order details
- PUT `/api/orders/:id/status` - Update order status (Admin)

### Wishlist
- GET `/api/wishlist` - Get user wishlist
- POST `/api/wishlist/:productId` - Add to wishlist
- DELETE `/api/wishlist/:productId` - Remove from wishlist

## Project Structure

```
ecommerce-app/
├── client/                 # React frontend
│   ├── public/
│   └── src/
│       ├── components/     # Reusable components
│       ├── context/        # Context providers
│       ├── pages/          # Page components
│       └── App.js
├── server/                 # Express backend
│   ├── config/            # Database config
│   ├── controllers/       # Route controllers
│   ├── middleware/        # Custom middleware
│   ├── models/            # Mongoose models
│   ├── routes/            # API routes
│   └── index.js
└── package.json
```

## Features Implemented

✅ User authentication and authorization
✅ Product browsing with filters
✅ Shopping cart functionality
✅ Checkout process
✅ Order management
✅ Wishlist
✅ Product reviews
✅ Admin dashboard
✅ Responsive design
✅ Search functionality

## Future Enhancements

- Payment gateway integration
- Email notifications
- Advanced analytics
- Product recommendations
- Social media integration
- Multi-language support

## License

MIT

## Author

Created with ❤️ for e-commerce enthusiasts
