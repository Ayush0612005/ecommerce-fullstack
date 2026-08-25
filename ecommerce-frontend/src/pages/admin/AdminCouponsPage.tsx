import { useMemo, useState } from "react";
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Edit2,
  Plus,
  RefreshCw,
  Search,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import { Link } from "react-router-dom";

import { useCoupons } from "../../hooks/useCoupons";
import type { CouponResponse } from "../../types/coupon";

import "../../styles/adminCoupons.css";

/* =====================================================
   TYPES & STATUS HELPERS
===================================================== */

type CouponDisplayStatus = "ACTIVE" | "SCHEDULED" | "EXPIRED" | "DISABLED";

const STATUS_TABS: { label: string; value: string }[] = [
  { label: "All", value: "ALL" },
  { label: "Active", value: "ACTIVE" },
  { label: "Scheduled", value: "SCHEDULED" },
  { label: "Expired", value: "EXPIRED" },
  { label: "Disabled", value: "DISABLED" },
];

function getCouponDisplayStatus(coupon: CouponResponse): CouponDisplayStatus {
  if (!coupon.enabled) {
    return "DISABLED";
  }

  const now = new Date().getTime();
  const start = new Date(coupon.startDate).getTime();
  const expiry = new Date(coupon.expiryDate).getTime();

  if (now < start) {
    return "SCHEDULED";
  }
  if (now > expiry || (coupon.usageLimit > 0 && coupon.usedCount >= coupon.usageLimit)) {
    return "EXPIRED";
  }
  return "ACTIVE";
}

function formatDate(dateString?: string): string {
  if (!dateString) return "—";
  try {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(date);
  } catch {
    return dateString;
  }
}

function formatMoney(amount?: number): string {
  const value = amount ?? 0;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}

/* =====================================================
   ADMIN COUPONS PAGE COMPONENT
===================================================== */

export default function AdminCouponsPage() {
  const {
    coupons,
    isLoading,
    isFetching,
    isError,
    refetch,
    deleteCoupon,
  } = useCoupons();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [sortBy, setSortBy] = useState("newest");
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [alertSuccess, setAlertSuccess] = useState<string | null>(null);
  const [alertError, setAlertError] = useState<string | null>(null);

  /* =====================================================
     CLIENT-SIDE FILTERING & SORTING
  ===================================================== */

  const filteredCoupons = useMemo(() => {
    let list = [...coupons];

    // 1. Search Query Filter
    const query = search.trim().toLowerCase();
    if (query) {
      list = list.filter(
        (c) =>
          c.code.toLowerCase().includes(query) ||
          (c.name && c.name.toLowerCase().includes(query)) ||
          (c.description && c.description.toLowerCase().includes(query))
      );
    }

    // 2. Status Filter
    if (statusFilter !== "ALL") {
      list = list.filter((c) => getCouponDisplayStatus(c) === statusFilter);
    }

    // 3. Sorting
    list.sort((a, b) => {
      switch (sortBy) {
        case "oldest":
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        case "code_asc":
          return a.code.localeCompare(b.code);
        case "code_desc":
          return b.code.localeCompare(a.code);
        case "discount_high":
          return b.discountValue - a.discountValue;
        case "newest":
        default:
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
    });

    return list;
  }, [coupons, search, statusFilter, sortBy]);

  /* =====================================================
     DELETE HANDLER
  ===================================================== */

  const handleDelete = async (coupon: CouponResponse) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete coupon "${coupon.code}"? This will deactivate the coupon.`
    );
    if (!confirmed) return;

    setDeletingId(coupon.id);
    setAlertSuccess(null);
    setAlertError(null);

    try {
      await deleteCoupon(coupon.id);
      setAlertSuccess(`Coupon "${coupon.code}" deleted successfully.`);
      setTimeout(() => setAlertSuccess(null), 4000);
    } catch (err: unknown) {
      const errorObj = err as { response?: { data?: { message?: string } }; message?: string };
      const msg =
        errorObj.response?.data?.message ||
        errorObj.message ||
        "Failed to delete coupon. Please try again.";
      setAlertError(msg);
    } finally {
      setDeletingId(null);
    }
  };

  const handleClearFilters = () => {
    setSearch("");
    setStatusFilter("ALL");
    setSortBy("newest");
  };

  /* =====================================================
     LOADING STATE (SKELETON)
  ===================================================== */

  if (isLoading) {
    return (
      <main className="admin-coupons-page">
        <div className="admin-coupons-container">
          <header className="admin-coupons-header">
            <div>
              <p className="admin-coupons-eyebrow">ADMIN / MARKETING</p>
              <h1>Coupons</h1>
              <p className="admin-coupons-description">
                Create, monitor and manage promotional offers.
              </p>
            </div>
          </header>

          <div className="admin-coupons-table-wrapper">
            <div className="admin-coupons-table-scroll">
              <table className="admin-coupons-table">
                <thead>
                  <tr>
                    <th>COUPON</th>
                    <th>DISCOUNT</th>
                    <th>MIN ORDER</th>
                    <th>VALIDITY</th>
                    <th>USAGE</th>
                    <th>STATUS</th>
                    <th style={{ textAlign: "right" }}>ACTIONS</th>
                  </tr>
                </thead>
                <tbody>
                  {[1, 2, 3, 4, 5].map((i) => (
                    <tr key={i}>
                      <td>
                        <div
                          className="admin-skeleton-box"
                          style={{ width: "120px", height: "24px", marginBottom: "6px" }}
                        />
                        <div
                          className="admin-skeleton-box"
                          style={{ width: "160px", height: "14px" }}
                        />
                      </td>
                      <td>
                        <div
                          className="admin-skeleton-box"
                          style={{ width: "80px", height: "20px" }}
                        />
                      </td>
                      <td>
                        <div
                          className="admin-skeleton-box"
                          style={{ width: "70px", height: "16px" }}
                        />
                      </td>
                      <td>
                        <div
                          className="admin-skeleton-box"
                          style={{ width: "130px", height: "16px" }}
                        />
                      </td>
                      <td>
                        <div
                          className="admin-skeleton-box"
                          style={{ width: "90px", height: "16px" }}
                        />
                      </td>
                      <td>
                        <div
                          className="admin-skeleton-box"
                          style={{ width: "65px", height: "20px" }}
                        />
                      </td>
                      <td style={{ textAlign: "right" }}>
                        <div
                          className="admin-skeleton-box"
                          style={{ width: "100px", height: "28px", marginLeft: "auto" }}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>
    );
  }

  /* =====================================================
     ERROR STATE
  ===================================================== */

  if (isError) {
    return (
      <main className="admin-coupons-page">
        <div className="admin-coupons-container">
          <header className="admin-coupons-header">
            <div>
              <p className="admin-coupons-eyebrow">ADMIN / MARKETING</p>
              <h1>Coupons</h1>
            </div>
          </header>

          <div className="admin-state-box">
            <AlertCircle
              size={36}
              style={{ color: "#c92a2a", margin: "0 auto 16px" }}
            />
            <h3>Unable to load coupons</h3>
            <p>
              An error occurred while fetching promotional coupons from the server.
              Please check your connection and retry.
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

  /* =====================================================
     MAIN RENDER
  ===================================================== */

  return (
    <main className="admin-coupons-page">
      <div className="admin-coupons-container">

        {/* =================================================
            HEADER
        ================================================= */}

        <header className="admin-coupons-header">
          <div>
            <p className="admin-coupons-eyebrow">ADMIN / MARKETING</p>
            <div className="admin-coupons-title-row">
              <h1>Coupons</h1>
              <span className="admin-coupons-count-badge">
                {coupons.length} {coupons.length === 1 ? "coupon" : "coupons"}
              </span>
            </div>
            <p className="admin-coupons-description">
              Create, monitor and manage promotional offers.
            </p>
          </div>

          <div className="admin-coupons-header-actions">
            <button
              type="button"
              className="admin-lookup-btn"
              onClick={() => refetch()}
              disabled={isFetching}
              title="Refresh coupons list"
            >
              <RefreshCw
                size={14}
                className={isFetching ? "admin-spin" : ""}
              />
              {isFetching ? "Refreshing..." : "Refresh"}
            </button>

            <Link to="/admin/coupons/new" className="admin-btn-primary">
              <Plus size={16} />
              Create coupon
            </Link>
          </div>
        </header>

        {/* =================================================
            ALERT BANNERS
        ================================================= */}

        {alertSuccess && (
          <div className="admin-coupon-alert success">
            <CheckCircle2 size={16} />
            <span>{alertSuccess}</span>
          </div>
        )}

        {alertError && (
          <div className="admin-coupon-alert error">
            <AlertCircle size={16} />
            <span>{alertError}</span>
          </div>
        )}

        {/* =================================================
            TOOLBAR (SEARCH, STATUS TABS, SORTING)
        ================================================= */}

        <div className="admin-coupons-toolbar">
          <div className="admin-coupons-search-row">
            <div className="admin-coupons-search-box">
              <Search size={16} className="admin-coupons-search-icon" />
              <input
                type="text"
                className="admin-coupons-search-input"
                placeholder="Search by code, name or description..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {search && (
                <button
                  type="button"
                  className="admin-coupons-clear-icon"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            <select
              className="admin-coupons-sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort coupons"
            >
              <option value="newest">Sort: Newest first</option>
              <option value="oldest">Sort: Oldest first</option>
              <option value="code_asc">Sort: Code A–Z</option>
              <option value="code_desc">Sort: Code Z–A</option>
              <option value="discount_high">Sort: Highest discount</option>
            </select>
          </div>

          <div className="admin-coupons-status-tabs">
            {STATUS_TABS.map((tab) => {
              const count =
                tab.value === "ALL"
                  ? coupons.length
                  : coupons.filter((c) => getCouponDisplayStatus(c) === tab.value).length;

              return (
                <button
                  key={tab.value}
                  type="button"
                  className={`admin-coupon-tab ${
                    statusFilter === tab.value ? "active" : ""
                  }`}
                  onClick={() => setStatusFilter(tab.value)}
                >
                  {tab.label} ({count})
                </button>
              );
            })}
          </div>
        </div>

        {/* =================================================
            COUPONS TABLE OR EMPTY STATES
        ================================================= */}

        {coupons.length === 0 ? (
          <div className="admin-state-box">
            <Tag size={40} style={{ color: "#888", margin: "0 auto 16px" }} />
            <h3>No coupons created yet</h3>
            <p>
              Offer discounts and promotions to attract customers. Click below to
              create your first coupon.
            </p>
            <Link to="/admin/coupons/new" className="admin-clear-search-btn">
              <Plus size={14} />
              Create your first coupon
            </Link>
          </div>
        ) : filteredCoupons.length === 0 ? (
          <div className="admin-state-box">
            <Search size={36} style={{ color: "#888", margin: "0 auto 16px" }} />
            <h3>No coupons match your criteria</h3>
            <p>
              No promotional coupons matched your search or status filter. Try
              adjusting your search terms.
            </p>
            <button
              type="button"
              className="admin-clear-search-btn"
              onClick={handleClearFilters}
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="admin-coupons-table-wrapper">
            <div className="admin-coupons-table-scroll">
              <table className="admin-coupons-table">
                <thead>
                  <tr>
                    <th>COUPON</th>
                    <th>DISCOUNT</th>
                    <th>MIN ORDER</th>
                    <th>VALIDITY</th>
                    <th>USAGE</th>
                    <th>STATUS</th>
                    <th style={{ textAlign: "right" }}>ACTIONS</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCoupons.map((coupon) => {
                    const status = getCouponDisplayStatus(coupon);
                    const statusClass = status.toLowerCase();
                    const isDeletingThis = deletingId === coupon.id;
                    const usagePercent =
                      coupon.usageLimit > 0
                        ? Math.min(
                            100,
                            Math.round((coupon.usedCount / coupon.usageLimit) * 100)
                          )
                        : 0;

                    return (
                      <tr key={coupon.id}>
                        {/* Coupon Code & Name */}
                        <td>
                          <div className="admin-coupon-code-cell">
                            <span className="admin-coupon-code-badge">
                              <Tag size={12} />
                              {coupon.code}
                            </span>
                            <span className="admin-coupon-name">{coupon.name}</span>
                            {coupon.description && (
                              <span className="admin-coupon-desc">
                                {coupon.description}
                              </span>
                            )}
                          </div>
                        </td>

                        {/* Discount */}
                        <td>
                          <div className="admin-coupon-discount-val">
                            {coupon.discountType === "PERCENTAGE"
                              ? `${coupon.discountValue}% OFF`
                              : `${formatMoney(coupon.discountValue)} FLAT`}
                          </div>
                          {coupon.discountType === "PERCENTAGE" &&
                            coupon.maximumDiscount > 0 && (
                              <div className="admin-coupon-max-discount">
                                Up to {formatMoney(coupon.maximumDiscount)}
                              </div>
                            )}
                        </td>

                        {/* Minimum Order */}
                        <td>
                          {coupon.minimumOrderAmount > 0 ? (
                            <span className="admin-coupon-min-order">
                              {formatMoney(coupon.minimumOrderAmount)}
                            </span>
                          ) : (
                            <span className="admin-coupon-min-order zero">
                              No minimum
                            </span>
                          )}
                        </td>

                        {/* Validity Dates */}
                        <td>
                          <div className="admin-coupon-validity-dates">
                            <span>
                              <Calendar size={12} style={{ color: "#888" }} />
                              {formatDate(coupon.startDate)} –
                            </span>
                            <span>
                              {formatDate(coupon.expiryDate)}
                            </span>
                          </div>
                        </td>

                        {/* Usage Progress */}
                        <td>
                          <div className="admin-coupon-usage-box">
                            <span className="admin-coupon-usage-text">
                              {coupon.usedCount} / {coupon.usageLimit}
                            </span>
                            <div className="admin-coupon-usage-bar">
                              <div
                                className="admin-coupon-usage-progress"
                                style={{ width: `${usagePercent}%` }}
                              />
                            </div>
                            <span className="admin-coupon-usage-limit">
                              {coupon.perUserLimit}/user limit
                            </span>
                          </div>
                        </td>

                        {/* Derived Display Status */}
                        <td>
                          <span
                            className={`admin-coupon-status-badge ${statusClass}`}
                          >
                            {status}
                          </span>
                        </td>

                        {/* Actions */}
                        <td>
                          <div className="admin-coupon-actions">
                            <Link
                              to={`/admin/coupons/${coupon.id}/edit`}
                              className="admin-btn-action"
                              aria-label={`Edit coupon ${coupon.code}`}
                            >
                              <Edit2 size={12} />
                              Edit
                            </Link>

                            <button
                              type="button"
                              className="admin-btn-action admin-btn-delete"
                              onClick={() => handleDelete(coupon)}
                              disabled={isDeletingThis}
                              aria-label={`Delete coupon ${coupon.code}`}
                            >
                              <Trash2 size={12} />
                              {isDeletingThis ? "Deleting..." : "Delete"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Table Footer */}
            <div className="admin-coupons-table-footer">
              <span>
                Showing {filteredCoupons.length} of {coupons.length}{" "}
                {coupons.length === 1 ? "coupon" : "coupons"}
              </span>
              <span>All active store promotions</span>
            </div>
          </div>
        )}

      </div>
    </main>
  );
}
