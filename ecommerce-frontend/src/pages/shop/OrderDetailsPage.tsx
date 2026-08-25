import {
  ArrowLeft,
  Check,
  Package,
  Truck,
  XCircle,
} from "lucide-react";

import { Link, useNavigate, useParams } from "react-router-dom";

import { useQuery } from "@tanstack/react-query";

import orderService from "../../api/orderService";
import { useOrders } from "../../hooks/useOrders";

import type {
  OrderItem,
  OrderStatus,
} from "../../types/order";

import "../../styles/orderDetails.css";


// =====================================================
// STATUS LABEL
// =====================================================

function getStatusLabel(status: OrderStatus): string {

  switch (status) {

    case "PLACED":
      return "Order placed";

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
// DATE
// =====================================================

function formatDate(date: string): string {

  return new Date(date).toLocaleDateString(
    "en-IN",
    {
      day: "numeric",
      month: "long",
      year: "numeric",
    }
  );
}


// =====================================================
// MONEY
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
// STATUS TIMELINE
// =====================================================

function OrderTimeline({
  orderStatus,
}: {
  orderStatus: OrderStatus;
}) {

  const steps = [
    {
      status: "PLACED",
      label: "Order placed",
    },
    {
      status: "CONFIRMED",
      label: "Confirmed",
    },
    {
      status: "PACKED",
      label: "Packed",
    },
    {
      status: "SHIPPED",
      label: "Shipped",
    },
    {
      status: "OUT_FOR_DELIVERY",
      label: "Out for delivery",
    },
    {
      status: "DELIVERED",
      label: "Delivered",
    },
  ];

  const statusIndex =
    steps.findIndex(
      (step) => step.status === orderStatus
    );

  const cancelled =
    orderStatus === "CANCELLED";

  return (
    <section className="order-details-section">

      <div className="order-details-section-heading">

        <div>

          <p className="order-details-eyebrow">
            TRACKING
          </p>

          <h2>
            Order status
          </h2>

        </div>

        <span
          className={`order-details-status ${
            cancelled
              ? "cancelled"
              : "active"
          }`}
        >
          {getStatusLabel(orderStatus)}
        </span>

      </div>


      {cancelled ? (

        <div className="order-cancelled-state">

          <div className="order-cancelled-icon">
            <XCircle size={24} />
          </div>

          <div>

            <strong>
              This order has been cancelled.
            </strong>

            <p>
              The order will not be processed.
            </p>

          </div>

        </div>

      ) : (

        <div className="order-timeline">

          {steps.map((step, index) => {

            const completed =
              statusIndex >= index;

            const current =
              statusIndex === index;

            return (
              <div
                key={step.status}
                className="order-timeline-step"
              >

                <div
                  className={`order-timeline-marker ${
                    completed
                      ? "completed"
                      : ""
                  } ${
                    current
                      ? "current"
                      : ""
                  }`}
                >

                  {completed ? (
                    <Check size={15} />
                  ) : (
                    <span>
                      {index + 1}
                    </span>
                  )}

                </div>


                <div className="order-timeline-content">

                  <strong>
                    {step.label}
                  </strong>

                  {current && (
                    <span>
                      Current status
                    </span>
                  )}

                </div>

              </div>
            );

          })}

        </div>

      )}

    </section>
  );
}


// =====================================================
// ORDER DETAILS PAGE
// =====================================================

export default function OrderDetailsPage() {

  const { id } = useParams();

  const navigate = useNavigate();

  const orderId = Number(id);


  // =====================================================
  // ORDER ACTIONS
  // =====================================================

  const {
    cancelOrder,
    isCancelling,
  } = useOrders();


  // =====================================================
  // GET ORDER
  // =====================================================

  const {
    data: order,
    isLoading,
    isError,
  } = useQuery({

    queryKey: ["order", orderId],

    queryFn: () =>
      orderService.getOrder(orderId),

    enabled:
      Number.isFinite(orderId),

  });


  // =====================================================
  // LOADING
  // =====================================================

  if (isLoading) {

    return (
      <main className="order-details-page">

        <div className="order-details-container">

          <div className="order-details-loading">

            <Package size={28} />

            <p>
              Loading order...
            </p>

          </div>

        </div>

      </main>
    );
  }


  // =====================================================
  // ERROR
  // =====================================================

  if (isError || !order) {

    return (
      <main className="order-details-page">

        <div className="order-details-container">

          <div className="order-details-error">

            <Package size={32} />

            <h1>
              Order not found
            </h1>

            <p>
              We couldn't find the order you're
              looking for.
            </p>

            <Link to="/orders">
              ← Back to orders
            </Link>

          </div>

        </div>

      </main>
    );
  }


  // =====================================================
  // CANCEL ORDER
  // =====================================================

  const canCancel =
    order.orderStatus === "PLACED" ||
    order.orderStatus === "CONFIRMED";


  const handleCancel = async () => {

    const confirmed =
      window.confirm(
        "Are you sure you want to cancel this order?"
      );

    if (!confirmed) {
      return;
    }

    try {

      await cancelOrder(order.id);

      navigate(`/orders/${order.id}`);

    } catch (error) {

      console.error(error);

      alert(
        "Unable to cancel this order."
      );
    }
  };


  // =====================================================
  // RENDER
  // =====================================================

  return (

    <main className="order-details-page">

      <div className="order-details-container">


        {/* =================================================
            BACK
        ================================================= */}

        <Link
          to="/orders"
          className="order-details-back"
        >
          <ArrowLeft size={16} />
          Back to orders
        </Link>


        {/* =================================================
            HEADER
        ================================================= */}

        <header className="order-details-header">

          <div>

            <p className="order-details-eyebrow">
              ORDER CONFIRMATION
            </p>

            <h1>
              {order.orderNumber}
            </h1>

            <p className="order-details-date">
              Placed on {formatDate(order.placedAt)}
            </p>

          </div>


          <div className="order-details-header-total">

            <span>
              Total
            </span>

            <strong>
              {formatMoney(
                order.totalAmount,
                order.currency
              )}
            </strong>

          </div>

        </header>


        {/* =================================================
            STATUS
        ================================================= */}

        <OrderTimeline
          orderStatus={order.orderStatus}
        />


        {/* =================================================
            MAIN GRID
        ================================================= */}

        <div className="order-details-grid">


          {/* =================================================
              ITEMS
          ================================================= */}

          <section className="order-details-section">

            <div className="order-details-section-heading">

              <div>

                <p className="order-details-eyebrow">
                  ORDER
                </p>

                <h2>
                  Items
                </h2>

              </div>

              <span className="order-item-count">
                {order.totalItems}{" "}
                {order.totalItems === 1
                  ? "item"
                  : "items"}
              </span>

            </div>


            <div className="order-items">

              {order.items.map(
                (item: OrderItem) => (

                  <div
                    key={item.id}
                    className="order-detail-item"
                  >

                    <div className="order-detail-image">

                      {item.productImage ? (

                        <img
                          src={item.productImage}
                          alt={item.productName}
                        />

                      ) : (

                        <Package size={25} />

                      )}

                    </div>


                    <div className="order-detail-item-info">

                      <h3>
                        {item.productName}
                      </h3>

                      <p>
                        SKU · {item.productSku}
                      </p>

                      <span>
                        Qty {item.quantity}
                      </span>

                    </div>


                    <div className="order-detail-item-price">

                      <span>
                        {formatMoney(
                          item.price,
                          order.currency
                        )}{" "}
                        × {item.quantity}
                      </span>

                      <strong>
                        {formatMoney(
                          item.subtotal,
                          order.currency
                        )}
                      </strong>

                    </div>

                  </div>

                )
              )}

            </div>

          </section>


          {/* =================================================
              DELIVERY ADDRESS
          ================================================= */}

          <section className="order-details-section">

            <div className="order-details-section-heading">

              <div>

                <p className="order-details-eyebrow">
                  DELIVERY
                </p>

                <h2>
                  Shipping address
                </h2>

              </div>

            </div>


            <div className="order-address">

              <div className="order-address-icon">
                <Truck size={21} />
              </div>

              <div>

                <strong>
                  {order.fullName}
                </strong>

                <p>
                  {order.addressLine1}
                  {order.addressLine2 &&
                    `, ${order.addressLine2}`}
                </p>

                {order.landmark && (
                  <p>
                    {order.landmark}
                  </p>
                )}

                <p>
                  {order.city},{" "}
                  {order.state}{" "}
                  {order.postalCode}
                </p>

                <p>
                  {order.country}
                </p>

                <strong className="order-address-phone">
                  +91 {order.phoneNumber}
                </strong>

              </div>

            </div>

          </section>


          {/* =================================================
              PAYMENT
          ================================================= */}

          <section className="order-details-section">

            <div className="order-details-section-heading">

              <div>

                <p className="order-details-eyebrow">
                  PAYMENT
                </p>

                <h2>
                  Payment details
                </h2>

              </div>

            </div>


            <div className="payment-detail-row">

              <span>
                Method
              </span>

              <strong>
                {order.paymentMethod}
              </strong>

            </div>


            <div className="payment-detail-row">

              <span>
                Payment status
              </span>

              <strong>
                {order.paymentStatus}
              </strong>

            </div>

          </section>


          {/* =================================================
              ORDER SUMMARY
          ================================================= */}

          <section className="order-details-section">

            <div className="order-details-section-heading">

              <div>

                <p className="order-details-eyebrow">
                  SUMMARY
                </p>

                <h2>
                  Order total
                </h2>

              </div>

            </div>


            <div className="order-summary-row">

              <span>
                Subtotal
              </span>

              <strong>
                {formatMoney(
                  order.subtotal,
                  order.currency
                )}
              </strong>

            </div>


            <div className="order-summary-row">

              <span>
                Discount
                {order.appliedCouponCode && (
                  <span
                    style={{
                      display: "inline-block",
                      marginLeft: "8px",
                      padding: "2px 6px",
                      background: "#dcfce7",
                      color: "#15803d",
                      border: "1px dashed #86efac",
                      borderRadius: "3px",
                      fontSize: "11px",
                      fontWeight: 700,
                      fontFamily: "monospace",
                      letterSpacing: "0.04em",
                    }}
                  >
                    {order.appliedCouponCode}
                  </span>
                )}
              </span>

              <strong
                style={{
                  color: order.discount > 0 ? "#15803d" : "inherit",
                }}
              >
                {order.discount > 0
                  ? `- ${formatMoney(
                      order.discount,
                      order.currency
                    )}`
                  : "₹0"}
              </strong>

            </div>


            <div className="order-summary-row">

              <span>
                Shipping
              </span>

              <strong>
                {order.shippingCharge === 0
                  ? "FREE"
                  : formatMoney(
                      order.shippingCharge,
                      order.currency
                    )}
              </strong>

            </div>


            <div className="order-summary-row">

              <span>
                Tax
              </span>

              <strong>
                {formatMoney(
                  order.tax,
                  order.currency
                )}
              </strong>

            </div>


            <div className="order-summary-divider" />


            <div className="order-summary-total">

              <span>
                Total
              </span>

              <strong>
                {formatMoney(
                  order.totalAmount,
                  order.currency
                )}
              </strong>

            </div>

          </section>

        </div>


        {/* =================================================
            ACTIONS
        ================================================= */}

        <div className="order-details-actions">

          <Link
            to="/orders"
            className="order-secondary-button"
          >
            <ArrowLeft size={16} />
            Back to orders
          </Link>


          {canCancel && (

            <button
              type="button"
              className="order-cancel-button"
              disabled={isCancelling}
              onClick={handleCancel}
            >

              <XCircle size={17} />

              {isCancelling
                ? "Cancelling..."
                : "Cancel order"}

            </button>

          )}

        </div>


      </div>

    </main>
  );
}