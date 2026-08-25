import { useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  CreditCard,
  Hash,
  Layers,
  Package,
  RefreshCw,
  Truck,
  XCircle,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";

import {
  useAdminOrderDetail,
  useAdminOrders,
} from "../../hooks/useAdminOrders";
import type { Order, OrderStatus } from "../../types/order";

import "../../styles/adminOrders.css";

const ALL_STATUSES: OrderStatus[] = [
  "PLACED",
  "CONFIRMED",
  "PACKED",
  "SHIPPED",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "CANCELLED",
];

function getStatusLabel(status?: OrderStatus | string): string {
  switch (status) {
    case "PLACED":
      return "Order Placed";
    case "CONFIRMED":
      return "Confirmed";
    case "PACKED":
      return "Packed";
    case "SHIPPED":
      return "Shipped";
    case "OUT_FOR_DELIVERY":
      return "Out for Delivery";
    case "DELIVERED":
      return "Delivered";
    case "CANCELLED":
      return "Cancelled";
    case "RETURNED":
      return "Returned";
    case "REFUNDED":
      return "Refunded";
    default:
      return status || "—";
  }
}

function getStatusBadgeClass(status?: OrderStatus | string): string {
  switch (status) {
    case "PLACED":
      return "placed";
    case "CONFIRMED":
      return "confirmed";
    case "PACKED":
      return "packed";
    case "SHIPPED":
      return "shipped";
    case "OUT_FOR_DELIVERY":
      return "out_for_delivery";
    case "DELIVERED":
      return "delivered";
    case "CANCELLED":
      return "cancelled";
    case "RETURNED":
      return "returned";
    case "REFUNDED":
      return "refunded";
    default:
      return "placed";
  }
}

function formatPaymentMethod(method?: string): string {
  switch (method) {
    case "COD":
      return "Cash on Delivery";
    case "CARD":
      return "Credit / Debit Card";
    case "UPI":
      return "UPI";
    case "NET_BANKING":
      return "Net Banking";
    default:
      return method || "—";
  }
}

function formatPaymentStatus(status?: string): string {
  switch (status) {
    case "PAID":
      return "Paid";
    case "PENDING":
      return "Pending";
    case "FAILED":
      return "Failed";
    case "REFUNDED":
      return "Refunded";
    default:
      return status || "Pending";
  }
}

function formatDate(dateString?: string | null): string {
  if (!dateString) return "—";
  try {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  } catch {
    return dateString;
  }
}

function formatMoney(amount?: number, currency: string = "INR"): string {
  const value = amount ?? 0;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(value);
}

/* =====================================================
   ADMIN ORDER TIMELINE COMPONENT
===================================================== */

interface TimelineStepConfig {
  status: OrderStatus;
  label: string;
  timestampKey: keyof Order;
}

const STANDARD_STEPS: TimelineStepConfig[] = [
  { status: "PLACED", label: "Order placed", timestampKey: "placedAt" },
  { status: "CONFIRMED", label: "Confirmed", timestampKey: "confirmedAt" },
  { status: "PACKED", label: "Packed", timestampKey: "packedAt" },
  { status: "SHIPPED", label: "Shipped", timestampKey: "shippedAt" },
  { status: "OUT_FOR_DELIVERY", label: "Out for delivery", timestampKey: "outForDeliveryAt" },
  { status: "DELIVERED", label: "Delivered", timestampKey: "deliveredAt" },
];

function AdminOrderTimeline({ order }: { order: Order }) {
  const isCancelled = order.orderStatus === "CANCELLED";

  const currentIndex = STANDARD_STEPS.findIndex(
    (step) => step.status === order.orderStatus
  );

  return (
    <div className="admin-timeline">
      {STANDARD_STEPS.map((step, index) => {
        const rawTime = order[step.timestampKey] as string | null | undefined;
        const hasTimestamp = Boolean(rawTime);

        // If not cancelled, steps up to currentIndex or with timestamps are completed
        const isCompleted = !isCancelled && (hasTimestamp || (currentIndex >= 0 && index < currentIndex));
        const isCurrent = !isCancelled && step.status === order.orderStatus;

        let stepClass = "admin-timeline-step";
        if (isCompleted) stepClass += " completed";
        if (isCurrent) stepClass += " active";

        return (
          <div key={step.status} className={stepClass}>
            <div className="admin-timeline-dot" />
            <div className="admin-timeline-title">{step.label}</div>
            <div className="admin-timeline-time">
              {rawTime ? formatDate(rawTime) : isCurrent ? "In progress" : "Pending"}
            </div>
          </div>
        );
      })}

      {/* Terminal Cancelled Step */}
      {isCancelled && (
        <div className="admin-timeline-step cancelled active">
          <div className="admin-timeline-dot" />
          <div className="admin-timeline-title">Cancelled</div>
          <div className="admin-timeline-time">
            {order.cancelledAt ? formatDate(order.cancelledAt) : "Order Cancelled"}
          </div>
        </div>
      )}
    </div>
  );
}

/* =====================================================
   ADMIN ORDER DETAILS PAGE
===================================================== */

export default function AdminOrderDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const orderId = Number(id);

  const {
    data: order,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useAdminOrderDetail(orderId);

  const { updateOrderStatus, isUpdatingStatus } = useAdminOrders();

  const [selectedStatus, setSelectedStatus] = useState<OrderStatus | "">("");
  const [updateError, setUpdateError] = useState<string | null>(null);
  const [updateSuccess, setUpdateSuccess] = useState<string | null>(null);

  // Sync selected status when order loads or updates
  useEffect(() => {
    if (order?.orderStatus) {
      setSelectedStatus(order.orderStatus);
    }
  }, [order?.orderStatus]);

  /* =====================================================
     STATUS UPDATE HANDLER
  ===================================================== */

  const handleUpdateStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStatus || !order || selectedStatus === order.orderStatus) {
      return;
    }

    setUpdateError(null);
    setUpdateSuccess(null);

    try {
      await updateOrderStatus({
        orderId: order.id,
        status: selectedStatus,
      });

      setUpdateSuccess(
        `Order status successfully updated to "${getStatusLabel(selectedStatus)}".`
      );
      await refetch();
    } catch (err: unknown) {
      const errorObj = err as { response?: { data?: { message?: string } }; message?: string };
      const msg =
        errorObj.response?.data?.message ||
        errorObj.message ||
        "Failed to update order status. Invalid transition.";
      setUpdateError(msg);
    }
  };

  /* =====================================================
     LOADING SKELETON
  ===================================================== */

  if (isLoading) {
    return (
      <main className="admin-orders-page">
        <div className="admin-orders-container">
          {/* Header Skeleton */}
          <div style={{ marginBottom: "28px" }}>
            <div
              className="admin-skeleton-box"
              style={{ width: "120px", height: "14px", marginBottom: "12px" }}
            />
            <div
              className="admin-skeleton-box"
              style={{ width: "240px", height: "36px", marginBottom: "10px" }}
            />
            <div
              className="admin-skeleton-box"
              style={{ width: "180px", height: "16px" }}
            />
          </div>

          {/* Grid Skeleton */}
          <div className="admin-order-details-grid">
            <div>
              {/* Timeline Card */}
              <div className="admin-order-card">
                <div
                  className="admin-skeleton-box"
                  style={{ width: "160px", height: "20px", marginBottom: "20px" }}
                />
                <div
                  className="admin-skeleton-box"
                  style={{ width: "100%", height: "180px" }}
                />
              </div>

              {/* Items Card */}
              <div className="admin-order-card">
                <div
                  className="admin-skeleton-box"
                  style={{ width: "140px", height: "20px", marginBottom: "20px" }}
                />
                <div
                  className="admin-skeleton-box"
                  style={{ width: "100%", height: "140px" }}
                />
              </div>
            </div>

            <div>
              {/* Status Update Skeleton */}
              <div className="admin-order-card">
                <div
                  className="admin-skeleton-box"
                  style={{ width: "140px", height: "20px", marginBottom: "16px" }}
                />
                <div
                  className="admin-skeleton-box"
                  style={{ width: "100%", height: "100px" }}
                />
              </div>

              {/* Summary Skeleton */}
              <div className="admin-order-card">
                <div
                  className="admin-skeleton-box"
                  style={{ width: "120px", height: "20px", marginBottom: "16px" }}
                />
                <div
                  className="admin-skeleton-box"
                  style={{ width: "100%", height: "120px" }}
                />
              </div>
            </div>
          </div>
        </div>
      </main>
    );
  }

  /* =====================================================
     ERROR / 404 STATE
  ===================================================== */

  if (isError || !order) {
    return (
      <main className="admin-orders-page">
        <div className="admin-orders-container">
          <Link to="/admin/orders" className="admin-order-back-link">
            <ArrowLeft size={15} />
            Back to orders
          </Link>

          <div className="admin-state-box">
            <AlertCircle
              size={38}
              style={{ color: "#c92a2a", margin: "0 auto 16px" }}
            />
            <h3>Order not found</h3>
            <p>
              We were unable to find the requested order in the store catalogue or
              an error occurred.
            </p>
            <div
              style={{
                display: "flex",
                gap: "12px",
                justifyContent: "center",
                flexWrap: "wrap",
              }}
            >
              <button
                type="button"
                className="admin-clear-search-btn"
                onClick={() => refetch()}
                disabled={isFetching}
              >
                {isFetching ? "Retrying..." : "Retry"}
              </button>
              <Link
                to="/admin/orders"
                className="admin-clear-search-btn"
                style={{ textDecoration: "none" }}
              >
                Back to orders
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  /* =====================================================
     MAIN RENDER
  ===================================================== */

  const isOrderCancelled = order.orderStatus === "CANCELLED";
  const isOrderDelivered = order.orderStatus === "DELIVERED";
  const paymentStatusClass = (order.paymentStatus || "PENDING").toLowerCase();

  return (
    <main className="admin-orders-page">
      <div className="admin-orders-container">

        {/* Back Link */}
        <Link to="/admin/orders" className="admin-order-back-link">
          <ArrowLeft size={15} />
          Back to orders
        </Link>

        {/* =================================================
            HEADER
        ================================================= */}

        <header className="admin-orders-header">
          <div>
            <p className="admin-orders-eyebrow">ADMIN / ORDERS / ORDER DETAILS</p>
            <div className="admin-orders-title-row">
              <h1>Order {order.orderNumber || `#${order.id}`}</h1>
              <span
                className={`order-badge ${getStatusBadgeClass(
                  order.orderStatus
                )}`}
              >
                {getStatusLabel(order.orderStatus)}
              </span>
            </div>
            <p className="admin-orders-description">
              Placed on {formatDate(order.placedAt)} · Total of {order.totalItems ?? order.items?.length ?? 0} items
            </p>
          </div>

          <button
            type="button"
            className="admin-lookup-btn"
            onClick={() => refetch()}
            disabled={isFetching}
            title="Refresh order details"
          >
            <RefreshCw
              size={14}
              style={{
                animation: isFetching
                  ? "admin-spin 0.8s linear infinite"
                  : "none",
              }}
            />
            {isFetching ? "Updating..." : "Refresh"}
          </button>
        </header>

        {/* =================================================
            FEEDBACK BANNERS
        ================================================= */}

        {updateSuccess && (
          <div className="admin-alert-banner success">
            <CheckCircle2 size={16} />
            <span>{updateSuccess}</span>
          </div>
        )}

        {updateError && (
          <div className="admin-alert-banner error">
            <AlertCircle size={16} />
            <span>{updateError}</span>
          </div>
        )}

        {/* =================================================
            DETAILS 2-COLUMN GRID
        ================================================= */}

        <div className="admin-order-details-grid">

          {/* ===============================================
              LEFT COLUMN: TIMELINE, ITEMS, ADDRESS
          =============================================== */}

          <div className="admin-order-main-col">

            {/* 1. Fulfillment Lifecycle Timeline */}
            <div className="admin-order-card">
              <div className="admin-order-card-header">
                <h2>Fulfillment timeline</h2>
                <span style={{ fontSize: "12px", color: "#777" }}>
                  {getStatusLabel(order.orderStatus)}
                </span>
              </div>

              <AdminOrderTimeline order={order} />
            </div>

            {/* 2. Order Items */}
            <div className="admin-order-card">
              <div className="admin-order-card-header">
                <h2>Order items</h2>
                <span className="admin-orders-count-badge">
                  {order.totalItems ?? order.items?.length ?? 0} items
                </span>
              </div>

              <div className="admin-order-items-list">
                {order.items && order.items.length > 0 ? (
                  order.items.map((item) => (
                    <div key={item.id} className="admin-order-item-row">
                      <div className="admin-order-item-main">
                        {item.productImage ? (
                          <img
                            src={item.productImage}
                            alt={item.productName}
                            className="admin-order-item-thumb"
                          />
                        ) : (
                          <div className="admin-order-item-thumb-placeholder">
                            <Package size={22} />
                          </div>
                        )}

                        <div className="admin-order-item-details">
                          <h4>{item.productName}</h4>
                          <div className="admin-order-item-meta">
                            <span>SKU: {item.productSku || "—"}</span>
                            <span>·</span>
                            <span>Qty: {item.quantity}</span>
                          </div>
                        </div>
                      </div>

                      <div className="admin-order-item-pricing">
                        <div className="admin-order-item-subtotal">
                          {formatMoney(item.subtotal, order.currency)}
                        </div>
                        <div className="admin-order-item-unit">
                          {formatMoney(item.price, order.currency)} × {item.quantity}
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <p style={{ color: "#777", fontSize: "14px", margin: 0 }}>
                    No items recorded for this order.
                  </p>
                )}
              </div>
            </div>

            {/* 3. Shipping Address */}
            <div className="admin-order-card">
              <div className="admin-order-card-header">
                <h2>Shipping address</h2>
              </div>

              <div className="admin-order-address-box">
                <div className="admin-order-address-icon">
                  <Truck size={18} />
                </div>
                <div>
                  <strong>{order.fullName || "Guest Customer"}</strong>
                  <p>{order.addressLine1}</p>
                  {order.addressLine2 && <p>{order.addressLine2}</p>}
                  {order.landmark && <p>Landmark: {order.landmark}</p>}
                  <p>
                    {order.city}
                    {order.state ? `, ${order.state}` : ""}
                    {order.postalCode ? ` - ${order.postalCode}` : ""}
                  </p>
                  <p>
                    {order.country} {order.countryCode ? `(${order.countryCode})` : ""}
                  </p>
                  {order.phoneNumber && (
                    <p className="admin-order-phone">
                      Phone: +91 {order.phoneNumber}
                    </p>
                  )}
                </div>
              </div>
            </div>

          </div>

          {/* ===============================================
              RIGHT COLUMN / SIDEBAR: STATUS UPDATE, PAYMENT, SUMMARY, METADATA
          =============================================== */}

          <div className="admin-order-sidebar">

            {/* 1. Status Management Card */}
            <div className="admin-order-card">
              <div className="admin-order-card-header">
                <h2>Status management</h2>
              </div>

              {isOrderCancelled ? (
                <div
                  style={{
                    padding: "12px 14px",
                    background: "#fef2f2",
                    border: "1px solid #fee2e2",
                    borderRadius: "8px",
                    fontSize: "13px",
                    color: "#991b1b",
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                  }}
                >
                  <XCircle size={16} />
                  <span>This order has been cancelled and cannot be transitioned further.</span>
                </div>
              ) : isOrderDelivered ? (
                <div
                  style={{
                    padding: "12px 14px",
                    background: "#f0fdf4",
                    border: "1px solid #dcfce7",
                    borderRadius: "8px",
                    fontSize: "13px",
                    color: "#166534",
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                  }}
                >
                  <Check size={16} />
                  <span>Order has been successfully delivered to customer.</span>
                </div>
              ) : (
                <form onSubmit={handleUpdateStatus} className="admin-status-update-box">
                  <div>
                    <label
                      htmlFor="admin-status-select"
                      style={{
                        display: "block",
                        fontSize: "12px",
                        fontWeight: 600,
                        color: "#666",
                        marginBottom: "6px",
                        textTransform: "uppercase",
                        letterSpacing: "0.04em",
                      }}
                    >
                      Update status
                    </label>
                    <select
                      id="admin-status-select"
                      className="admin-status-select"
                      value={selectedStatus}
                      onChange={(e) =>
                        setSelectedStatus(e.target.value as OrderStatus)
                      }
                      disabled={isUpdatingStatus}
                    >
                      {ALL_STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {getStatusLabel(status)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    type="submit"
                    className="admin-btn-update-status"
                    disabled={
                      isUpdatingStatus ||
                      !selectedStatus ||
                      selectedStatus === order.orderStatus
                    }
                  >
                    {isUpdatingStatus ? (
                      <>
                        <RefreshCw
                          size={13}
                          style={{
                            animation: "admin-spin 0.8s linear infinite",
                          }}
                        />
                        Updating status...
                      </>
                    ) : (
                      "Update status"
                    )}
                  </button>
                </form>
              )}
            </div>

            {/* 2. Order Summary Card */}
            <div className="admin-order-card">
              <div className="admin-order-card-header">
                <h2>Financial summary</h2>
              </div>

              <div className="admin-summary-rows">
                <div className="admin-summary-row">
                  <span>Subtotal</span>
                  <strong>{formatMoney(order.subtotal, order.currency)}</strong>
                </div>

                <div className="admin-summary-row">
                  <span>
                    Discount
                    {order.appliedCouponCode && (
                      <span
                        style={{
                          fontSize: "11px",
                          marginLeft: "6px",
                          padding: "2px 6px",
                          background: "#eff6ff",
                          color: "#1d4ed8",
                          borderRadius: "4px",
                          fontWeight: 600,
                        }}
                      >
                        {order.appliedCouponCode}
                      </span>
                    )}
                  </span>
                  <strong style={{ color: order.discount > 0 ? "#166534" : "#111" }}>
                    {order.discount > 0
                      ? `- ${formatMoney(order.discount, order.currency)}`
                      : formatMoney(0, order.currency)}
                  </strong>
                </div>

                <div className="admin-summary-row">
                  <span>Shipping</span>
                  <strong>
                    {order.shippingCharge === 0
                      ? "FREE"
                      : formatMoney(order.shippingCharge, order.currency)}
                  </strong>
                </div>

                <div className="admin-summary-row">
                  <span>Tax</span>
                  <strong>{formatMoney(order.tax, order.currency)}</strong>
                </div>

                <div className="admin-summary-row total">
                  <span>Total Amount</span>
                  <strong>{formatMoney(order.totalAmount, order.currency)}</strong>
                </div>
              </div>
            </div>

            {/* 3. Payment Details Card */}
            <div className="admin-order-card">
              <div className="admin-order-card-header">
                <h2>Payment details</h2>
              </div>

              <div className="admin-summary-rows">
                <div className="admin-summary-row">
                  <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    <CreditCard size={14} style={{ color: "#777" }} />
                    Method
                  </span>
                  <strong>{formatPaymentMethod(order.paymentMethod)}</strong>
                </div>

                <div className="admin-summary-row">
                  <span>Payment status</span>
                  <span className={`admin-payment-status ${paymentStatusClass}`}>
                    {formatPaymentStatus(order.paymentStatus)}
                  </span>
                </div>
              </div>
            </div>

            {/* 4. Order Metadata Card */}
            <div className="admin-order-card">
              <div className="admin-order-card-header">
                <h2>Order metadata</h2>
              </div>

              <div className="admin-metadata-list">
                <div className="admin-metadata-item">
                  <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    <Hash size={13} style={{ color: "#888" }} />
                    Order ID
                  </span>
                  <span>#{order.id}</span>
                </div>

                <div className="admin-metadata-item">
                  <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    <Calendar size={13} style={{ color: "#888" }} />
                    Placed at
                  </span>
                  <span>{formatDate(order.placedAt)}</span>
                </div>

                <div className="admin-metadata-item">
                  <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    <Layers size={13} style={{ color: "#888" }} />
                    Total items
                  </span>
                  <span>{order.totalItems ?? order.items?.length ?? 0}</span>
                </div>

                <div className="admin-metadata-item">
                  <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    <Clock size={13} style={{ color: "#888" }} />
                    Currency
                  </span>
                  <span>{order.currency || "INR"}</span>
                </div>
              </div>
            </div>

          </div>

        </div>

      </div>
    </main>
  );
}
