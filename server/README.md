# Electronics E-commerce Platform

A full-featured e-commerce platform built with Node.js, Express, PostgreSQL, and Sequelize ORM for selling electronics products.

## Features

- ✅ **User Authentication** - JWT-based authentication with role-based access control
- ✅ **Product Management** - Complete CRUD operations for products
- ✅ **Multiple Media Support** - Products can have multiple images and videos
- ✅ **Shopping Cart** - Full shopping cart functionality
- ✅ **Categories** - Hierarchical category system
- ✅ **Reviews & Ratings** - Product review system
- ✅ **Order Management** - Complete order processing system
- ✅ **File Uploads** - Support for image and video uploads
- ✅ **Advanced Search** - Search and filter products
- ✅ **Security** - Helmet, CORS, rate limiting, and input validation

## Tech Stack

- **Backend**: Node.js, Express.js
- **Database**: PostgreSQL
- **ORM**: Sequelize
- **Authentication**: JWT (JSON Web Tokens)
- **File Upload**: Multer
- **Security**: Helmet, bcryptjs, express-rate-limit

## Project Structure

```
ecoomerce/
├── src/
│   ├── config/
│   │   └── database.js          # Database configuration
│   ├── models/                  # Sequelize models
│   │   ├── User.js
│   │   ├── Product.js
│   │   ├── ProductImage.js
│   │   ├── ProductVideo.js
│   │   ├── Category.js
│   │   ├── Order.js
│   │   ├── OrderItem.js
│   │   ├── Review.js
│   │   ├── Cart.js
│   │   ├── CartItem.js
│   │   └── index.js
│   ├── controllers/             # Route controllers
│   │   ├── authController.js
│   │   ├── productController.js
│   │   └── cartController.js
│   ├── routes/                  # API routes
│   │   ├── authRoutes.js
│   │   ├── productRoutes.js
│   │   └── cartRoutes.js
│   ├── middleware/              # Custom middleware
│   │   ├── auth.js
│   │   ├── errorHandler.js
│   │   └── upload.js
│   └── server.js                # Application entry point
├── uploads/                     # Uploaded files
│   ├── images/
│   └── videos/
├── .env                         # Environment variables
├── .env.example                 # Environment variables template
├── .gitignore
├── package.json
└── README.md
```

## Installation

### Prerequisites

- Node.js (v14 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

### Steps

1. **Clone the repository** (or you're already in it!)

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   - Copy `.env.example` to `.env`
   - Update the values as needed (database credentials are already configured)

4. **Ensure PostgreSQL is running**
   ```bash
   sudo systemctl status postgresql
   # If not running:
   sudo systemctl start postgresql
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

   The server will start at `http://localhost:3000`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (Protected)

### Products
- `GET /api/products` - Get all products (with filters, search, pagination)
- `GET /api/products/:id` - Get single product
- `POST /api/products` - Create product (Admin/Seller only)
- `PUT /api/products/:id` - Update product (Admin/Seller only)
- `DELETE /api/products/:id` - Delete product (Admin/Seller only)
- `POST /api/products/:id/images` - Upload product images (Admin/Seller only)
- `POST /api/products/:id/videos` - Upload product video (Admin/Seller only)

### Cart
- `GET /api/cart` - Get user cart (Protected)
- `POST /api/cart/items` - Add item to cart (Protected)
- `PUT /api/cart/items/:id` - Update cart item quantity (Protected)
- `DELETE /api/cart/items/:id` - Remove item from cart (Protected)
- `DELETE /api/cart` - Clear cart (Protected)

## Database Models

### User
- Authentication and user management
- Roles: customer, admin, seller
- Password hashing with bcrypt

### Product
- Complete product information
- Pricing, inventory, specifications
- Brand, model, warranty details
- SEO-friendly slugs

### ProductImage
- Multiple images per product
- Primary image designation
- Display ordering

### ProductVideo
- Multiple videos per product
- Support for uploads and external links
- Video metadata

### Category
- Hierarchical category structure
- Parent-child relationships

### Order & OrderItem
- Order management
- Status tracking
- Payment and shipping info

### Review
- Product reviews and ratings
- Verified purchase badges
- Approval system

### Cart & CartItem
- Shopping cart functionality
- Stock validation

## Environment Variables

```env
# Server
NODE_ENV=development
PORT=3000

# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=ecommerce_db
DB_USER=ecommerce_user
DB_PASSWORD=ecommerce_pass123

# JWT
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRE=7d

# File Upload
MAX_FILE_SIZE=10485760
UPLOAD_PATH=./uploads

# CORS
CORS_ORIGIN=http://localhost:3000

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

## Scripts

- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon
- `npm run migrate` - Run database migrations
- `npm run seed` - Seed database with sample data
- `npm run db:reset` - Reset database

## Security Features

- **Helmet** - Sets various HTTP headers for security
- **CORS** - Cross-Origin Resource Sharing configuration
- **Rate Limiting** - Prevents abuse and DDoS attacks
- **JWT Authentication** - Secure token-based authentication
- **Password Hashing** - bcrypt for password security
- **Input Validation** - express-validator for request validation
- **File Upload Validation** - File type and size restrictions

## Product Query Examples

### Get all products
```
GET /api/products
```

### Filter by category
```
GET /api/products?category=uuid-here
```

### Search products
```
GET /api/products?search=laptop
```

### Filter by price range
```
GET /api/products?minPrice=100&maxPrice=1000
```

### Get featured products
```
GET /api/products?featured=true
```

### Sort and paginate
```
GET /api/products?page=1&limit=20&sort=price&order=ASC
```

## File Upload

### Upload Product Images
```bash
POST /api/products/:id/images
Content-Type: multipart/form-data

images: [file1, file2, file3, ...]
```

### Upload Product Video
```bash
POST /api/products/:id/videos
Content-Type: multipart/form-data

video: file
```

**Supported Image Formats**: JPEG, PNG, GIF, WebP  
**Supported Video Formats**: MP4, AVI, MOV, WMV, FLV, WebM  
**Max File Size**: 10MB (configurable)

## Development

### Database Sync
The application automatically syncs the database schema on startup. In development mode, it uses `alter: true` to update tables without dropping data.

### Adding New Models
1. Create model file in `src/models/`
2. Define associations in `src/models/index.js`
3. Create controller in `src/controllers/`
4. Create routes in `src/routes/`
5. Register routes in `src/server.js`

## Production Deployment

1. Set `NODE_ENV=production`
2. Change all default passwords and secrets
3. Set up proper CORS origins
4. Configure rate limiting appropriately
5. Set up SSL/TLS
6. Use a process manager (PM2, systemd)
7. Set up database backups
8. Configure proper logging
9. Use environment-specific database

## License

ISC

## Support

For issues and questions, please create an issue in the repository.
