# E-Commerce Full-Stack Platform

A production-oriented full-stack e-commerce application built from the ground up with **React + TypeScript** on the frontend and **Spring Boot + MySQL** on the backend.

The project covers the complete shopping lifecycle — from browsing and search to cart, checkout, coupons, order history, and a protected admin management experience.

## ✨ Highlights

- Customer registration and JWT authentication
- Product catalogue with search, filtering, sorting, and pagination
- Product detail pages with pricing, stock, and images
- Persistent shopping cart
- Address management
- Checkout and payment-method selection
- Coupon validation and discount application
- Customer order history and order details
- Protected admin dashboard
- Admin product and category management
- Admin order management and status updates
- Admin coupon creation, editing, activation/deactivation, and listing
- Graceful expired-JWT handling with HTTP 401 responses
- Responsive editorial-style UI

## 🖼️ Screenshots

> Add the project screenshots under `docs/screenshots/` and update the filenames below if necessary.

### Customer Experience

| Homepage | Products | Cart |
|---|---|---|
| ![Homepage](docs/screenshots/homepage.png) | ![Products](docs/screenshots/products.png) | ![Cart](docs/screenshots/cart.png) |

| Checkout | Payment | Order |
|---|---|---|
| ![Checkout](docs/screenshots/checkout.png) | ![Payment](docs/screenshots/payment.png) | ![Order](docs/screenshots/order.png) |

## 🏗️ Architecture

```text
┌──────────────────────────────┐
│        React Frontend        │
│   Vite + TypeScript + CSS    │
└──────────────┬───────────────┘
               │ HTTP / REST
               ▼
┌──────────────────────────────┐
│       Spring Boot API        │
│ Controllers → Services → JPA │
└──────────────┬───────────────┘
               │
               ▼
┌──────────────────────────────┐
│            MySQL             │
│        ecommerce_db          │
└──────────────────────────────┘
```

Authentication is handled with JWTs and Spring Security. The frontend uses Axios for API communication and TanStack React Query for server-state management.

## 🧰 Tech Stack

### Frontend

- React
- TypeScript
- Vite
- React Router
- TanStack React Query
- Axios
- Lucide React
- Responsive CSS

### Backend

- Java
- Spring Boot
- Spring Security
- JWT / JJWT
- Spring Data JPA / Hibernate
- MySQL
- Maven
- Swagger / OpenAPI

## 📦 Core Modules

### Customer

- Authentication
- Product browsing
- Search and filters
- Product details
- Cart management
- Address management
- Checkout
- Payment method selection
- Coupons
- Order history
- Order details

### Admin

- Dashboard
- Product management
- Category management
- Order management
- Order status updates
- Coupon management

## 🎟️ Coupon System

The coupon workflow is backed by real API validation rather than frontend-only calculations.

```text
Customer enters coupon
        ↓
POST /api/v1/coupons/validate
        ↓
Backend validates eligibility
        ↓
Discount + final amount returned
        ↓
Customer places order with couponCode
```

The frontend also clears a previously applied coupon when the cart subtotal changes, preventing stale discount previews.

## 🔐 Security

- JWT-based authentication
- Protected customer routes
- Protected admin routes
- Spring Security authorization
- Password hashing through the backend security configuration
- Graceful handling of expired/malformed JWTs
- Expired protected requests return HTTP 401 instead of an unhandled server error
- Secrets and database credentials are supplied through environment variables

## 🚀 Running Locally

### Prerequisites

- Java 17+ (or the version configured by the backend project)
- Maven Wrapper
- Node.js and npm
- MySQL

### 1. Clone

```bash
git clone git@github.com:Ayush0612005/ecommerce-fullstack.git
cd ecommerce-fullstack
```

### 2. Configure MySQL

Create a database named:

```sql
CREATE DATABASE ecommerce_db;
```

Configure the backend using environment variables rather than committing credentials:

```text
DB_URL=jdbc:mysql://localhost:3306/ecommerce_db
DB_USERNAME=your_mysql_username
DB_PASSWORD=your_mysql_password
JWT_SECRET=your_long_random_secret
JWT_EXPIRATION=86400000
```

### 3. Start the backend

```powershell
cd ecommerce-backend\ecommerce-backend
.\mvnw.cmd spring-boot:run
```

The backend runs on port `8080` by default.

### 4. Start the frontend

Open another terminal:

```powershell
cd ecommerce-frontend
npm install
npm run dev
```

The Vite development server runs on the port shown by Vite, typically `5173`.

## 🧪 Verification

Frontend production build:

```powershell
npm.cmd run build
```

Backend compilation/tests:

```powershell
.\mvnw.cmd test-compile
.\mvnw.cmd test
```

The project was also verified with a dedicated JWT filter test covering valid, expired, malformed, and missing-token scenarios.

## 📁 Repository Structure

```text
ecommerce-fullstack/
├── ecommerce-backend/
│   └── ecommerce-backend/
│       ├── src/
│       │   ├── main/java/
│       │   └── main/resources/
│       ├── pom.xml
│       └── mvnw / mvnw.cmd
│
├── ecommerce-frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── types/
│   │   └── styles/
│   ├── package.json
│   └── vite.config.*
│
└── README.md
```

## 📌 API Areas

The backend exposes REST APIs for the major application domains:

- Authentication
- Products
- Categories
- Cart
- Addresses
- Orders / Checkout
- Payments
- Coupons
- Reviews
- Admin orders

Swagger/OpenAPI configuration is included in the backend for API exploration.

## 🌍 Deployment

The application is designed to be deployed as separate frontend and backend services:

```text
Frontend → Vercel / equivalent static hosting
Backend  → Render / Railway / equivalent Java hosting
Database → Managed MySQL
```

Production deployment should use environment variables for database credentials, JWT secrets, server port, and the frontend's API configuration.

## 🔮 Future Improvements

- Product reviews and ratings UI expansion
- Wishlist persistence
- Advanced admin analytics
- Image upload/storage integration
- Automated CI/CD
- Comprehensive integration and end-to-end test coverage
- Production observability and structured logging

## 👨‍💻 Author

**Ayush Kulshreshtha**

- GitHub: [@Ayush0612005](https://github.com/Ayush0612005)
- Repository: [ecommerce-fullstack](https://github.com/Ayush0612005/ecommerce-fullstack)

---

Built as a full-stack engineering project covering authentication, REST APIs, database persistence, state management, security, administration, and the complete e-commerce customer journey.
