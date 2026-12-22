# E-commerce platform

[![ci](https://github.com/Ayush0612005/ecommerce-fullstack/actions/workflows/ci.yml/badge.svg)](https://github.com/Ayush0612005/ecommerce-fullstack/actions/workflows/ci.yml)

A full-stack shop: a Spring Boot REST API, a React and TypeScript storefront, and an admin dashboard. Customers can
search, fill a cart, apply coupons and place orders. Admins manage products, categories, orders and coupons.

**[Live demo](https://ecommerce-frontend-3oyq.onrender.com)** · [API](https://ecommerce-fullstack-qmt1.onrender.com)
· Both run on a free tier and sleep when idle, so the first request can be slow.

| Home | Products | Cart |
| --- | --- | --- |
| ![Home page](docs/screenshots/homepage.png) | ![Product list](docs/screenshots/products.png) | ![Cart](docs/screenshots/cart.png) |
| **Checkout** | **Payment** | **Order** |
| ![Checkout](docs/screenshots/checkout.png) | ![Payment method](docs/screenshots/payment.png) | ![Order details](docs/screenshots/order.png) |

## Architecture

```mermaid
flowchart LR
    U[React + TypeScript<br/>React Query, Axios] -- "REST + JWT" --> S[Spring Security<br/>JWT filter]
    S --> C[Controllers] --> V[Services] --> R[Spring Data JPA]
    R --> D[(MySQL / TiDB Cloud)]
```

The frontend and the API are deployed as separate services on Render. The database is TiDB Cloud, which is
MySQL-compatible.

## What it does

- **Catalogue:** search, category, brand and price filters, sorting and pagination.
- **Cart and wishlist:** saved on the server for each user, with stock checks.
- **Checkout:** saved addresses, payment-method selection, coupons, order history and status.
- **Admin:** products, categories, orders and coupons, behind an admin role.

## Design notes

- **Coupons are priced on the server.** The API checks dates, minimum order, total uses and uses per customer, then
  calculates the discount. The client only displays the result, and drops the coupon when the cart total changes.
- **Authentication is stateless.** Passwords are hashed with BCrypt, and expired or malformed tokens get a `401`.
- **Entities stay inside the service layer.** Requests and responses use DTOs, mapped with MapStruct.

## Stack

| Part | Built with |
| --- | --- |
| Backend | Java 25, Spring Boot 4, Spring Security, Spring Data JPA, MapStruct, JJWT, springdoc |
| Frontend | React 19, TypeScript, Vite, React Router, TanStack Query, Axios |
| Data | MySQL locally, TiDB Cloud in production |
| Delivery | Docker, GitHub Actions, Render |

## Run it locally

You need JDK 25, Node.js 22 and MySQL.

```bash
git clone https://github.com/Ayush0612005/ecommerce-fullstack.git
cd ecommerce-fullstack
mysql -u root -p -e "CREATE DATABASE ecommerce_db"
```

Set the backend's environment variables, then start it on port 8080:

| Variable | Value |
| --- | --- |
| `DB_URL` | default `jdbc:mysql://localhost:3306/ecommerce_db` |
| `DB_USERNAME`, `DB_PASSWORD` | your MySQL login |
| `JWT_SECRET` | a long random key |
| `JWT_EXPIRATION` | milliseconds, default 24 hours |

```bash
cd ecommerce-backend/ecommerce-backend
./mvnw spring-boot:run          # Windows: .\mvnw.cmd spring-boot:run
```

Start the frontend in a second terminal. It runs on port 5173:

```bash
cd ecommerce-frontend
npm install
npm run dev
```

## Tests

```bash
cd ecommerce-backend/ecommerce-backend
./mvnw test
```

Unit tests cover the coupon rules and the JWT filter, and one test starts the whole application against MySQL. CI
runs them on every push, along with the frontend's type check and production build.
