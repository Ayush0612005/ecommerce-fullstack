import {
    ArrowRight,
    Package,
    ShoppingBag,
  } from "lucide-react";
  
  import { Link } from "react-router-dom";
  
  import { useOrders } from "../../hooks/useOrders";

  import "../../styles/orders.css";
  
  import type {
    Order,
    OrderStatus,
  } from "../../types/order";
  
  
  // =====================================================
  // STATUS LABEL
  // =====================================================
  
  function getStatusLabel(
    status: OrderStatus
  ): string {
  
    switch (status) {
  
      case "PLACED":
        return "Placed";
  
      case "CONFIRMED":
        return "Confirmed";
  
      case "PACKED":
        return "Packed";
  
      case "SHIPPED":
        return "Shipped";
  
      case "OUT_FOR_DELIVERY":
        return "Out for delivery";
  
      case "DELIVERED":
        return "Delivered";
  
      case "CANCELLED":
        return "Cancelled";
  
      default:
        return status;
    }
  }
  
  
  // =====================================================
  // STATUS CLASS
  // =====================================================
  
  function getStatusClass(
    status: OrderStatus
  ): string {
  
    switch (status) {
  
      case "DELIVERED":
        return "order-status delivered";
  
      case "CANCELLED":
        return "order-status cancelled";
  
      case "SHIPPED":
      case "OUT_FOR_DELIVERY":
        return "order-status shipped";
  
      default:
        return "order-status active";
    }
  }
  
  
  // =====================================================
  // FORMAT DATE
  // =====================================================
  
  function formatDate(
    date: string
  ): string {
  
    return new Date(date).toLocaleDateString(
      "en-IN",
      {
        day: "numeric",
        month: "short",
        year: "numeric",
      }
    );
  }
  
  
  // =====================================================
  // FORMAT MONEY
  // =====================================================
  
  function formatMoney(
    amount: number,
    currency: string = "INR"
  ): string {
  
    return new Intl.NumberFormat(
      "en-IN",
      {
        style: "currency",
        currency,
        maximumFractionDigits: 0,
      }
    ).format(amount);
  }
  
  
  // =====================================================
  // ORDER CARD
  // =====================================================
  
  function OrderCard({
    order,
  }: {
    order: Order;
  }) {
  
    const firstItem = order.items[0];
  
    return (
      <article className="order-card">
  
        {/* =================================================
            HEADER
        ================================================= */}
  
        <div className="order-card-header">
  
          <div>
  
            <p className="order-label">
              Order
            </p>
  
            <h2>
              {order.orderNumber}
            </h2>
  
            <p className="order-date">
              Placed on {formatDate(order.placedAt)}
            </p>
  
          </div>
  
  
          <span
            className={getStatusClass(
              order.orderStatus
            )}
          >
            {getStatusLabel(
              order.orderStatus
            )}
          </span>
  
        </div>
  
  
        {/* =================================================
            PRODUCT
        ================================================= */}
  
        <div className="order-card-product">
  
          {firstItem?.productImage ? (
  
            <img
              src={firstItem.productImage}
              alt={firstItem.productName}
            />
  
          ) : (
  
            <div className="order-product-placeholder">
              <Package size={28} />
            </div>
  
          )}
  
  
          <div className="order-product-info">
  
            <h3>
              {firstItem?.productName}
            </h3>
  
            <p>
              {order.totalItems}{" "}
              {order.totalItems === 1
                ? "item"
                : "items"}
            </p>
  
            {order.items.length > 1 && (
              <p>
                + {order.items.length - 1} more product
                {order.items.length - 1 > 1
                  ? "s"
                  : ""}
              </p>
            )}
  
          </div>
  
  
          <div className="order-card-total">
  
            <strong>
              {formatMoney(
                order.totalAmount,
                order.currency
              )}
            </strong>
  
            <span>
              {order.paymentMethod}
            </span>
  
            {order.appliedCouponCode && (
              <span
                style={{
                  display: "inline-block",
                  marginTop: "4px",
                  fontSize: "11px",
                  fontWeight: 600,
                  color: "#15803d",
                  fontFamily: "monospace",
                }}
              >
                Coupon: {order.appliedCouponCode}
              </span>
            )}
  
          </div>
  
        </div>
  
  
        {/* =================================================
            FOOTER
        ================================================= */}
  
        <div className="order-card-footer">
  
          <span>
            Payment:{" "}
            <strong>
              {order.paymentStatus}
            </strong>
          </span>
  
  
          <Link
            to={`/orders/${order.id}`}
            className="order-view-button"
          >
            View order
            <ArrowRight size={17} />
          </Link>
  
        </div>
  
      </article>
    );
  }
  
  
  // =====================================================
  // ORDERS PAGE
  // =====================================================
  
  export default function OrdersPage() {
  
    const {
      orders,
      isLoading,
      isError,
    } = useOrders();
  
  
    // =====================================================
    // LOADING
    // =====================================================
  
    if (isLoading) {
  
      return (
        <main className="orders-page">
  
          <div className="orders-container">
  
            <div className="orders-loading">
  
              <Package size={32} />
  
              <p>
                Loading your orders...
              </p>
  
            </div>
  
          </div>
  
        </main>
      );
    }
  
  
    // =====================================================
    // ERROR
    // =====================================================
  
    if (isError) {
  
      return (
        <main className="orders-page">
  
          <div className="orders-container">
  
            <div className="orders-error">
  
              <h1>
                Unable to load orders
              </h1>
  
              <p>
                Something went wrong while
                loading your orders.
              </p>
  
            </div>
  
          </div>
  
        </main>
      );
    }
  
  
    // =====================================================
    // EMPTY
    // =====================================================
  
    if (orders.length === 0) {
  
      return (
        <main className="orders-page">
  
          <div className="orders-container">
  
            <div className="orders-header">
  
              <div>
                <p className="orders-eyebrow">
                  ACCOUNT
                </p>
  
                <h1>
                  My Orders
                </h1>
  
                <p>
                  Track and manage your orders.
                </p>
              </div>
  
            </div>
  
  
            <div className="orders-empty">
  
              <ShoppingBag size={48} />
  
              <h2>
                No orders yet
              </h2>
  
              <p>
                Your orders will appear here
                once you place your first order.
              </p>
  
              <Link
                to="/products"
                className="orders-shop-button"
              >
                Start shopping
              </Link>
  
            </div>
  
          </div>
  
        </main>
      );
    }
  
  
    // =====================================================
    // ORDERS
    // =====================================================
  
    return (
      <main className="orders-page">
  
        <div className="orders-container">
  
          {/* =================================================
              HEADER
          ================================================= */}
  
          <header className="orders-header">
  
            <div>
  
              <p className="orders-eyebrow">
                ACCOUNT
              </p>
  
              <h1>
                My Orders
              </h1>
  
              <p>
                Track and manage your orders.
              </p>
  
            </div>
  
            <span className="orders-count">
              {orders.length}{" "}
              {orders.length === 1
                ? "order"
                : "orders"}
            </span>
  
          </header>
  
  
          {/* =================================================
              ORDER LIST
          ================================================= */}
  
          <section className="orders-list">
  
            {orders.map((order) => (
  
              <OrderCard
                key={order.id}
                order={order}
              />
  
            ))}
  
          </section>
  
        </div>
  
      </main>
    );
  }