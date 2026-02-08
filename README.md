# E-Commerce API (CRUD & Advanced Features)

A robust backend API for an e-commerce platform built with Node.js, Express, MongoDB, and Redis.

## 🚀 Features

- **Auth & Profiles**: JWT-based authentication, user registration, profiles, and administration.
- **Cart Management**: Stock-aware additions, quantity updates, and persistent user carts.
- **Order Processing**: Stock validation & deduction, automatic cart clearing, and role-based order history.
- **Advanced Listing**:
    - Pagination for products and orders.
    - Keyword search (regex) for products and cart items.
    - Status filtering (isPaid/isDelivered) for orders.
- **Security & Reliability**:
    - **Redis Rate Limiting**: Specific limiters for Auth (10/15min), General API (100/15min), and Orders (5/15min).
    - **Centralized Error Handling**: Meaningful messages for validation and database errors.
    - **Defense in Depth**: Helmet (security headers) and NoSQL injection protection.

## 🛠 Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB (Mongoose ODM)
- **Caching/Rate Limiting**: Redis
- **Security**: JWT, Bcrypt, Helmet, Express-Mongo-Sanitize

## ⚙️ Setup Instructions

### 1. Prerequisites
- [Node.js](https://nodejs.org/) installed.
- [MongoDB](https://www.mongodb.com/) account or local instance.
- [Redis](https://redis.io/) instance.

### 2. Environment Configuration
Copy `.env.example` to `.env` and fill in your credentials:
```bash
cp .env.example .env
```
Key variables:
- `MONGO_URI`: Your MongoDB connection string.
- `REDIS_URL`: Your Redis connection URL.
- `JWT_SECRET`: A secure string for token signing.

### 3. Installation
```bash
npm install
```

### 4. Running the Project
```bash
# Production mode
npm start

# Development mode (requires nodemon)
npm run dev
```

## 📡 API Endpoints

### Authentication
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Login and get token |
| GET | `/api/auth/profile` | Get user profile (Protected) |
| PUT | `/api/auth/profile` | Update user profile (Protected) |

### Products
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| GET | `/api/products` | Fetch all products (Paginated/Search) |
| GET | `/api/products/:id` | Fetch product by ID |
| POST | `/api/products` | Create product (Admin) |
| PUT | `/api/products/:id` | Update product (Admin) |
| DELETE | `/api/products/:id` | Delete product (Admin) |

### Cart
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| GET | `/api/cart` | Get user cart (Filterable) |
| POST | `/api/cart` | Add item/increase qty |
| PUT | `/api/cart` | Update item quantity |
| DELETE | `/api/cart/:productId` | Remove specific item |
| DELETE | `/api/cart/clear` | Clear entire cart |

### Orders
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| POST | `/api/orders` | Place new order (Rate limited) |
| GET | `/api/orders` | User history / All orders (Admin) |
| GET | `/api/orders/:id` | Fetch order details |
| PUT | `/api/orders/:id/deliver` | Mark as delivered (Admin) |

---
*Created for the E-Commerce API Expansion Task.*
