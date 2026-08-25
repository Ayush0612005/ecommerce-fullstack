# E-Commerce Frontend

React + TypeScript + Vite frontend for the E-Commerce Full-Stack Platform.

## Stack

- React
- TypeScript
- Vite
- React Router
- TanStack React Query
- Axios
- Lucide React
- CSS

## Features

- Responsive storefront
- Product search, filtering, sorting, and pagination
- Product details
- Authentication flows
- Cart management
- Checkout
- Coupon validation and application
- Customer order history and order details
- Address management
- Protected admin dashboard
- Admin products, categories, orders, and coupons

## Development

```powershell
npm install
npm run dev
```

## Production Build

```powershell
npm.cmd run build
```

## Structure

```text
src/
├── api/          # Axios services
├── components/   # Reusable UI components
├── hooks/        # React Query and application hooks
├── pages/        # Customer and admin pages
├── routes/       # Application routing and route guards
├── styles/       # Page/component styles
└── types/        # TypeScript domain types
```

The frontend expects the backend API to be available through the project's configured Axios/Vite API setup.
