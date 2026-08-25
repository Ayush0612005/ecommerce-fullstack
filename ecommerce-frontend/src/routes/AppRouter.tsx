import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from "react-router-dom";

// =====================================================
// AUTH PAGES
// =====================================================

import LoginPage from "../pages/auth/LoginPage";
import RegisterPage from "../pages/auth/RegisterPage";

// =====================================================
// SHOP PAGES
// =====================================================

import HomePage from "../pages/shop/HomePage";
import ProductsPage from "../pages/shop/ProductsPage";
import ProductDetailsPage from "../pages/shop/ProductDetailsPage";

import CartPage from "../pages/shop/CartPage";
import CheckoutPage from "../pages/shop/CheckoutPage";

import OrdersPage from "../pages/shop/OrdersPage";
import OrderDetailsPage from "../pages/shop/OrderDetailsPage";

import AddressesPage from "../pages/shop/AddressesPage";
import AccountPage from "../pages/shop/AccountPage";

// =====================================================
// ADMIN PAGES
// =====================================================

import AdminDashboardPage
  from "../pages/admin/AdminDashboardPage";
import AdminCategoriesPage
  from "../pages/admin/AdminCategoriesPage";
import AdminCouponsPage
  from "../pages/admin/AdminCouponsPage";
import AdminCouponFormPage
  from "../pages/admin/AdminCouponFormPage";
import AdminProductsPage
  from "../pages/admin/AdminProductsPage";
import AdminProductFormPage
  from "../pages/admin/AdminProductFormPage";
import AdminOrdersPage
  from "../pages/admin/AdminOrdersPage";
import AdminOrderDetailsPage
  from "../pages/admin/AdminOrderDetailsPage";

// =====================================================
// LAYOUT
// =====================================================

import MainLayout from "../layouts/MainLayout";

// =====================================================
// ROUTE GUARDS
// =====================================================

import ProtectedRoute from "./ProtectedRoute";
import CustomerRoute from "./CustomerRoute";
import AdminRoute from "./AdminRoute";

// =====================================================
// APP ROUTER
// =====================================================

export default function AppRouter() {
  return (
    <BrowserRouter>

      <Routes>

        {/* =================================================
            MAIN LAYOUT
        ================================================= */}

        <Route element={<MainLayout />}>

          {/* =================================================
              PUBLIC ROUTES
          ================================================= */}

          {/* HOME */}

          <Route
            path="/"
            element={<HomePage />}
          />


          {/* PRODUCTS */}

          <Route
            path="/products"
            element={<ProductsPage />}
          />


          {/* PRODUCT DETAILS */}

          <Route
            path="/products/:id"
            element={<ProductDetailsPage />}
          />


          {/* LOGIN */}

          <Route
            path="/login"
            element={<LoginPage />}
          />


          {/* REGISTER */}

          <Route
            path="/register"
            element={<RegisterPage />}
          />


          {/* =================================================
              CUSTOMER ROUTES
          ================================================= */}

          <Route element={<ProtectedRoute />}>

            <Route element={<CustomerRoute />}>

              {/* =================================================
                  CART
              ================================================= */}

              <Route
                path="/cart"
                element={<CartPage />}
              />


              {/* =================================================
                  CHECKOUT
              ================================================= */}

              <Route
                path="/checkout"
                element={<CheckoutPage />}
              />


              {/* =================================================
                  ORDERS
              ================================================= */}

              <Route
                path="/orders"
                element={<OrdersPage />}
              />


              {/* =================================================
                  ORDER DETAILS
              ================================================= */}

              <Route
                path="/orders/:id"
                element={<OrderDetailsPage />}
              />


              {/* =================================================
                  ADDRESSES
              ================================================= */}

              <Route
                path="/addresses"
                element={<AddressesPage />}
              />


              {/* =================================================
                  ACCOUNT
              ================================================= */}

              <Route
                path="/account"
                element={<AccountPage />}
              />

            </Route>

          </Route>


          {/* =================================================
              ADMIN ROUTES
          ================================================= */}

          <Route element={<ProtectedRoute />}>

            <Route element={<AdminRoute />}>

              {/* =================================================
                  ADMIN DASHBOARD
              ================================================= */}

              <Route
                path="/admin"
                element={<AdminDashboardPage />}
              />


              {/* =================================================
                  ADMIN PRODUCTS
              ================================================= */}

              <Route
                path="/admin/products"
                element={<AdminProductsPage />}
              />


              {/* =================================================
                  CREATE PRODUCT
              ================================================= */}

              <Route
                path="/admin/products/new"
                element={<AdminProductFormPage />}
              />


              {/* =================================================
                  EDIT PRODUCT
              ================================================= */}

              <Route
                path="/admin/products/:id/edit"
                element={<AdminProductFormPage />}
              />


              {/* =================================================
                  ADMIN CATEGORIES
              ================================================= */}

              <Route
                path="/admin/categories"
                element={<AdminCategoriesPage />}
              />


              {/* =================================================
                  ADMIN COUPONS
              ================================================= */}

              <Route
                path="/admin/coupons"
                element={<AdminCouponsPage />}
              />

              <Route
                path="/admin/coupons/new"
                element={<AdminCouponFormPage />}
              />

              <Route
                path="/admin/coupons/:id/edit"
                element={<AdminCouponFormPage />}
              />


              {/* =================================================
                  ADMIN ORDERS
              ================================================= */}

              <Route
                path="/admin/orders"
                element={<AdminOrdersPage />}
              />


              {/* =================================================
                  ADMIN ORDER DETAILS
              ================================================= */}

              <Route
                path="/admin/orders/:id"
                element={<AdminOrderDetailsPage />}
              />

            </Route>

          </Route>


          {/* =================================================
              FALLBACK
          ================================================= */}

          <Route
            path="*"
            element={
              <Navigate
                to="/"
                replace
              />
            }
          />

        </Route>

      </Routes>

    </BrowserRouter>
  );
}