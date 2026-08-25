import { useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Package,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import { Link } from "react-router-dom";

import { useAdminOrdersList } from "../../hooks/useAdminOrders";
import type { Order, OrderStatus } from "../../types/order";

import "../../styles/adminOrders.css";

const PAGE_SIZE = 10;

const STATUS_TABS: { label: string; value: string }[] = [
  { label: "All", value: "ALL" },
  { label: "Placed", value: "PLACED" },
  { label: "Confirmed", value: "CONFIRMED" },
  { label: "Packed", value: "PACKED" },
  { label: "Shipped", value: "SHIPPED" },
  { label: "Out for delivery", value: "OUT_FOR_DELIVERY" },
  { label: "Delivered", value: "DELIVERED" },
  { label: "Cancelled", value: "CANCELLED" },
];

function getStatusLabel(status: OrderStatus): string {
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
    case "RETURNED":
      return "Returned";
    case "REFUNDED":
      return "Refunded";
    default:
      return status;
  }
}

function getStatusBadgeClass(status: OrderStatus): string {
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
      return "Card";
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

function formatDate(dateString?: string): string {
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

export default function AdminOrdersPage() {
  const [page, setPage] = useState<number>(0);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const {
    data: orderPageData,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useAdminOrdersList({
    page,
    size: PAGE_SIZE,
    sort: "createdAt,desc",
  });

  const orders: Order[] = orderPageData?.content ?? [];
  const totalElements = orderPageData?.totalElements ?? 0;
  const totalPages = orderPageData?.totalPages ?? 0;
  const currentPage = orderPageData?.number ?? 0;

  /* =====================================================
     LOCAL FILTERING (CURRENT PAGE)
  ===================================================== */

  const displayedOrders = useMemo(() => {
    let result = orders;

    if (statusFilter !== "ALL") {
      result = result.filter((order) => order.orderStatus === statusFilter);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      result = result.filter(
        (order) =>
          (order.orderNumber && order.orderNumber.toLowerCase().includes(q)) ||
          (order.fullName && order.fullName.toLowerCase().includes(q)) ||
          (order.phoneNumber && order.phoneNumber.toLowerCase().includes(q)) ||
          (order.city && order.city.toLowerCase().includes(q)) ||
          (order.appliedCouponCode &&
            order.appliedCouponCode.toLowerCase().includes(q))
      );
    }

    return result;
  }, [orders, statusFilter, searchQuery]);

  /* =====================================================
     PAGINATION HANDLER
  ===================================================== */

  const changePage = (newPage: number) => {
    if (newPage < 0 || newPage >= totalPages) return;
    setPage(newPage);
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleClearFilter = () => {
    setStatusFilter("ALL");
    setSearchQuery("");
  };

  /* =====================================================
     ERROR STATE
  ===================================================== */

  if (isError) {
    return (
      <main className="admin-orders-page">
        <div className="admin-orders-container">
          <header className="admin-orders-header">
            <div>
              <p className="admin-orders-eyebrow">ADMIN / ORDERS</p>
              <div className="admin-orders-title-row">
                <h1>Orders</h1>
              </div>
              <p className="admin-orders-description">
                Manage customer orders and track their fulfillment status.
              </p>
            </div>
          </header>

          <div className="admin-state-box">
            <AlertCircle
              size={36}
              style={{ color: "#c92a2a", margin: "0 auto 16px" }}
            />
            <h3>Unable to load orders</h3>
            <p>
              Please try again. An error occurred while retrieving orders from the
              backend service.
            </p>
            <button
              type="button"
              className="admin-clear-search-btn"
              onClick={() => refetch()}
              disabled={isFetching}
            >
              {isFetching ? "Retrying..." : "Retry"}
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="admin-orders-page">
      <div className="admin-orders-container">

        {/* =================================================
            HEADER
        ================================================= */}

        <header className="admin-orders-header">
          <div>
            <p className="admin-orders-eyebrow">ADMIN / ORDERS</p>
            <div className="admin-orders-title-row">
              <h1>Orders</h1>
              {!isLoading && (
                <span className="admin-orders-count-badge">
                  {totalElements} {totalElements === 1 ? "order" : "orders"}
                </span>
              )}
            </div>
            <p className="admin-orders-description">
              Manage customer orders and track their fulfillment status.
            </p>
          </div>

          <button
            type="button"
            className="admin-lookup-btn"
            onClick={() => refetch()}
            disabled={isFetching}
            title="Refresh orders list"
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
            TOOLBAR (SEARCH & STATUS FILTER TABS)
        ================================================= */}

        <div className="admin-orders-toolbar">
          <div className="admin-orders-controls-row">
            {/* Status Filter Tabs */}
            <div className="admin-status-filters" role="tablist">
              {STATUS_TABS.map((tab) => (
                <button
                  key={tab.value}
                  type="button"
                  role="tab"
                  aria-selected={statusFilter === tab.value}
                  className={`admin-filter-pill ${
                    statusFilter === tab.value ? "active" : ""
                  }`}
                  onClick={() => setStatusFilter(tab.value)}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Current Page Search */}
            <div className="admin-orders-search">
              <Search size={15} className="admin-orders-search-icon" />
              <input
                type="text"
                className="admin-orders-search-input"
                placeholder="Search on this page..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button
                  type="button"
                  className="admin-orders-search-clear"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* =================================================
            EMPTY STATE (STORE HAS 0 ORDERS)
        ================================================= */}

        {!isLoading && totalElements === 0 ? (
          <div className="admin-state-box">
            <Package
              size={36}
              style={{ color: "#888888", margin: "0 auto 16px" }}
            />
            <h3>No orders yet</h3>
            <p>Customer orders will appear here once placed in the store.</p>
          </div>
        ) : (
          /* =================================================
              ORDERS TABLE
          ================================================= */
          <div className="admin-orders-table-wrapper">
            <table className="admin-orders-table">
              <thead>
                <tr>
                  <th style={{ width: "16%" }}>Order</th>
                  <th style={{ width: "20%" }}>Customer</th>
                  <th style={{ width: "15%" }}>Date</th>
                  <th style={{ width: "8%", textAlign: "center" }}>Items</th>
                  <th style={{ width: "12%" }}>Total</th>
                  <th style={{ width: "14%" }}>Payment</th>
                  <th style={{ width: "15%" }}>Status</th>
                  <th style={{ width: "10%", textAlign: "right" }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  // Skeleton Loading Rows
                  [...Array(6)].map((_, i) => (
                    <tr key={i}>
                      <td>
                        <div
                          className="admin-skeleton-box"
                          style={{ height: "16px", width: "110px" }}
                        />
                      </td>
                      <td>
                        <div
                          className="admin-skeleton-box"
                          style={{
                            height: "16px",
                            width: "120px",
                            marginBottom: "4px",
                          }}
                        />
                        <div
                          className="admin-skeleton-box"
                          style={{ height: "12px", width: "80px" }}
                        />
                      </td>
                      <td>
                        <div
                          className="admin-skeleton-box"
                          style={{ height: "14px", width: "110px" }}
                        />
                      </td>
                      <td style={{ textAlign: "center" }}>
                        <div
                          className="admin-skeleton-box"
                          style={{
                            height: "14px",
                            width: "24px",
                            margin: "0 auto",
                          }}
                        />
                      </td>
                      <td>
                        <div
                          className="admin-skeleton-box"
                          style={{ height: "16px", width: "70px" }}
                        />
                      </td>
                      <td>
                        <div
                          className="admin-skeleton-box"
                          style={{
                            height: "14px",
                            width: "80px",
                            marginBottom: "4px",
                          }}
                        />
                        <div
                          className="admin-skeleton-box"
                          style={{ height: "12px", width: "50px" }}
                        />
                      </td>
                      <td>
                        <div
                          className="admin-skeleton-box"
                          style={{
                            height: "22px",
                            width: "80px",
                            borderRadius: "999px",
                          }}
                        />
                      </td>
                      <td style={{ textAlign: "right" }}>
                        <div
                          className="admin-skeleton-box"
                          style={{
                            height: "28px",
                            width: "84px",
                            borderRadius: "999px",
                            marginLeft: "auto",
                          }}
                        />
                      </td>
                    </tr>
                  ))
                ) : displayedOrders.length === 0 ? (
                  // Filter Empty State
                  <tr>
                    <td colSpan={8} style={{ padding: "48px 20px", textAlign: "center" }}>
                      <p style={{ color: "#777", margin: "0 0 12px", fontSize: "14px" }}>
                        No orders match the selected filter on this page.
                      </p>
                      <button
                        type="button"
                        className="admin-clear-search-btn"
                        onClick={handleClearFilter}
                      >
                        Clear filters
                      </button>
                    </td>
                  </tr>
                ) : (
                  // Order Rows
                  displayedOrders.map((order) => {
                    const paymentStatusClass = (
                      order.paymentStatus || "PENDING"
                    ).toLowerCase();

                    return (
                      <tr key={order.id}>
                        {/* Order Number */}
                        <td>
                          <div style={{ fontWeight: 600, color: "#111" }}>
                            {order.orderNumber || `#${order.id}`}
                          </div>
                        </td>

                        {/* Customer */}
                        <td>
                          <div className="admin-customer-cell">
                            <span className="admin-customer-name">
                              {order.fullName || "Guest Customer"}
                            </span>
                            {order.city && (
                              <span className="admin-customer-sub">
                                {order.city}
                                {order.state ? `, ${order.state}` : ""}
                              </span>
                            )}
                          </div>
                        </td>

                        {/* Date */}
                        <td>
                          <span style={{ fontSize: "13px", color: "#555" }}>
                            {formatDate(order.placedAt)}
                          </span>
                        </td>

                        {/* Items */}
                        <td style={{ textAlign: "center" }}>
                          <span style={{ fontWeight: 500 }}>
                            {order.totalItems ?? order.items?.length ?? 0}
                          </span>
                        </td>

                        {/* Total Amount */}
                        <td>
                          <div style={{ fontWeight: 600, color: "#111" }}>
                            ₹{(order.totalAmount ?? 0).toLocaleString("en-IN")}
                          </div>
                        </td>

                        {/* Payment */}
                        <td>
                          <div className="admin-payment-cell">
                            <span className="admin-payment-method">
                              {formatPaymentMethod(order.paymentMethod)}
                            </span>
                            <span
                              className={`admin-payment-status ${paymentStatusClass}`}
                            >
                              {formatPaymentStatus(order.paymentStatus)}
                            </span>
                          </div>
                        </td>

                        {/* Status */}
                        <td>
                          <span
                            className={`order-badge ${getStatusBadgeClass(
                              order.orderStatus
                            )}`}
                          >
                            {getStatusLabel(order.orderStatus)}
                          </span>
                        </td>

                        {/* Action */}
                        <td style={{ textAlign: "right" }}>
                          <Link
                            to={`/admin/orders/${order.id}`}
                            className="admin-view-order-link"
                            aria-label={`View order ${order.orderNumber}`}
                          >
                            View order
                            <ArrowRight size={13} />
                          </Link>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>

            {/* =================================================
                PAGINATION
            ================================================= */}

            {!isLoading && totalPages > 1 && (
              <footer className="admin-orders-pagination">
                <div className="admin-orders-pagination-info">
                  Showing Page <strong>{currentPage + 1}</strong> of{" "}
                  <strong>{totalPages}</strong> (
                  <strong>{totalElements}</strong> total orders)
                  {isFetching && (
                    <span style={{ marginLeft: "10px", color: "#888" }}>
                      Updating...
                    </span>
                  )}
                </div>

                <div className="admin-orders-pagination-controls">
                  <button
                    type="button"
                    className="admin-orders-pagination-btn"
                    disabled={currentPage === 0 || isFetching}
                    onClick={() => changePage(currentPage - 1)}
                    aria-label="Previous page"
                  >
                    <ChevronLeft size={16} />
                  </button>

                  <span style={{ padding: "0 8px", fontSize: "13px" }}>
                    {currentPage + 1} / {totalPages}
                  </span>

                  <button
                    type="button"
                    className="admin-orders-pagination-btn"
                    disabled={currentPage >= totalPages - 1 || isFetching}
                    onClick={() => changePage(currentPage + 1)}
                    aria-label="Next page"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </footer>
            )}
          </div>
        )}

      </div>
    </main>
  );
}
