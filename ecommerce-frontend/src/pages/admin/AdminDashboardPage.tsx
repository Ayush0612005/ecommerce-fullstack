import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Edit2,
  FolderTree,
  Layers,
  Package,
  Plus,
  RefreshCw,
} from "lucide-react";
import { Link } from "react-router-dom";

import { useAdminDashboard } from "../../hooks/useAdminDashboard";

import "../../styles/adminDashboard.css";
import "../../styles/adminProducts.css";

export default function AdminDashboardPage() {
  const {
    products,
    categories,
    isLoading,
    isFetching,
    isError,
    refetchAll,
  } = useAdminDashboard();

  // =====================================================
  // LOADING SKELETON STATE
  // =====================================================

  if (isLoading) {
    return (
      <main className="admin-dashboard-page">
        <div className="admin-dashboard-container">
          <header className="admin-dashboard-header">
            <div>
              <p className="admin-dashboard-eyebrow">ADMIN / OVERVIEW</p>
              <h1>Dashboard</h1>
              <p className="admin-dashboard-description">
                Overview of your store and catalogue.
              </p>
            </div>
          </header>

          {/* Skeleton Stats Grid */}
          <div className="admin-stats-grid">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="admin-stat-card admin-skeleton-box"
                style={{ height: "130px" }}
              />
            ))}
          </div>

          {/* Skeleton Panels */}
          <div className="admin-insights-grid">
            <div
              className="admin-insight-panel admin-skeleton-box"
              style={{ height: "220px" }}
            />
            <div
              className="admin-insight-panel admin-skeleton-box"
              style={{ height: "220px" }}
            />
          </div>

          {/* Skeleton Table */}
          <div
            className="admin-recent-section admin-skeleton-box"
            style={{ height: "300px" }}
          />
        </div>
      </main>
    );
  }

  // =====================================================
  // ERROR STATE
  // =====================================================

  if (isError) {
    return (
      <main className="admin-dashboard-page">
        <div className="admin-dashboard-container">
          <header className="admin-dashboard-header">
            <div>
              <p className="admin-dashboard-eyebrow">ADMIN / OVERVIEW</p>
              <h1>Dashboard</h1>
            </div>
          </header>

          <div className="admin-state-box">
            <AlertCircle
              size={36}
              style={{ color: "#c92a2a", margin: "0 auto 16px" }}
            />
            <h3>Unable to load dashboard</h3>
            <p>
              An error occurred while retrieving catalogue metrics from the
              backend service.
            </p>
            <button
              type="button"
              className="admin-clear-search-btn"
              onClick={() => refetchAll()}
              disabled={isFetching}
            >
              {isFetching ? "Retrying..." : "Retry connection"}
            </button>
          </div>
        </div>
      </main>
    );
  }

  // =====================================================
  // CALCULATIONS (DISTRIBUTION)
  // =====================================================

  const totalProds = products.total || 0;
  const activePercent =
    totalProds > 0 ? Math.round((products.active / totalProds) * 100) : 0;
  const outOfStockPercent =
    totalProds > 0 ? Math.round((products.outOfStock / totalProds) * 100) : 0;
  const discontinuedPercent =
    totalProds > 0
      ? Math.round((products.discontinued / totalProds) * 100)
      : 0;

  const getStatusClass = (status: string) => {
    switch (status) {
      case "ACTIVE":
        return "active";
      case "OUT_OF_STOCK":
        return "out-of-stock";
      case "DISCONTINUED":
        return "discontinued";
      default:
        return "discontinued";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "ACTIVE":
        return "Active";
      case "OUT_OF_STOCK":
        return "Out of Stock";
      case "DISCONTINUED":
        return "Discontinued";
      default:
        return status;
    }
  };

  return (
    <main className="admin-dashboard-page">
      <div className="admin-dashboard-container">

        {/* =================================================
            HEADER
        ================================================= */}

        <header className="admin-dashboard-header">
          <div>
            <p className="admin-dashboard-eyebrow">ADMIN / OVERVIEW</p>
            <div className="admin-dashboard-title-row">
              <h1>Dashboard</h1>
            </div>
            <p className="admin-dashboard-description">
              Overview of your store and catalogue.
            </p>
          </div>

          <div className="admin-dashboard-actions">
            <button
              type="button"
              className="admin-btn-refresh"
              onClick={() => refetchAll()}
              disabled={isFetching}
              title="Refresh dashboard metrics"
            >
              <RefreshCw
                size={14}
                className={isFetching ? "admin-spin" : ""}
                style={{
                  animation: isFetching
                    ? "admin-spin 0.8s linear infinite"
                    : "none",
                }}
              />
              {isFetching ? "Updating..." : "Refresh"}
            </button>

            <Link
              to="/admin/products/new"
              className="admin-btn-primary-action"
            >
              <Plus size={16} />
              Add product
            </Link>
          </div>
        </header>

        {/* =================================================
            1. PRIMARY STATS CARDS
        ================================================= */}

        <section className="admin-stats-grid">

          {/* Total Products */}
          <div className="admin-stat-card">
            <div className="admin-stat-card-top">
              <span className="admin-stat-card-label">Total Products</span>
              <div className="admin-stat-card-icon">
                <Package size={18} />
              </div>
            </div>
            <div className="admin-stat-card-value">{products.total}</div>
            <div className="admin-stat-card-hint">
              Total items in store catalogue
            </div>
          </div>

          {/* Active Products */}
          <div className="admin-stat-card">
            <div className="admin-stat-card-top">
              <span className="admin-stat-card-label">Active Products</span>
              <div className="admin-stat-card-icon" style={{ color: "#166534" }}>
                <CheckCircle2 size={18} />
              </div>
            </div>
            <div className="admin-stat-card-value">{products.active}</div>
            <div className="admin-stat-card-hint">
              Available for customer purchase
            </div>
          </div>

          {/* Out of Stock */}
          <div className="admin-stat-card">
            <div className="admin-stat-card-top">
              <span className="admin-stat-card-label">Out of Stock</span>
              <div className="admin-stat-card-icon" style={{ color: "#b45309" }}>
                <AlertTriangle size={18} />
              </div>
            </div>
            <div className="admin-stat-card-value">{products.outOfStock}</div>
            <div className="admin-stat-card-hint">
              Inventory depleted (0 units)
            </div>
          </div>

          {/* Categories */}
          <div className="admin-stat-card">
            <div className="admin-stat-card-top">
              <span className="admin-stat-card-label">Categories</span>
              <div className="admin-stat-card-icon">
                <Layers size={18} />
              </div>
            </div>
            <div className="admin-stat-card-value">{categories.total}</div>
            <div className="admin-stat-card-hint">
              Active merchandise groups
            </div>
          </div>

        </section>

        {/* =================================================
            2. INSIGHTS PANELS (PRODUCT OVERVIEW & CATEGORIES)
        ================================================= */}

        <section className="admin-insights-grid">

          {/* Left Panel: Product Catalogue Breakdown */}
          <div className="admin-insight-panel">
            <div className="admin-insight-panel-header">
              <h2>Product overview</h2>
              <Link to="/admin/products" className="admin-insight-link">
                Manage <ArrowRight size={13} />
              </Link>
            </div>

            {/* Distribution Bar */}
            <div className="admin-breakdown-bar">
              <div
                className="admin-breakdown-segment active"
                style={{ width: `${activePercent}%` }}
                title={`Active: ${activePercent}%`}
              />
              <div
                className="admin-breakdown-segment out-of-stock"
                style={{ width: `${outOfStockPercent}%` }}
                title={`Out of Stock: ${outOfStockPercent}%`}
              />
              <div
                className="admin-breakdown-segment discontinued"
                style={{ width: `${discontinuedPercent}%` }}
                title={`Discontinued: ${discontinuedPercent}%`}
              />
            </div>

            {/* Breakdown List */}
            <div className="admin-breakdown-list">
              <div className="admin-breakdown-item">
                <div className="admin-breakdown-item-left">
                  <span className="admin-breakdown-dot active" />
                  <span className="admin-breakdown-item-name">Active</span>
                </div>
                <div>
                  <span className="admin-breakdown-item-count">
                    {products.active}
                  </span>
                  <span className="admin-breakdown-item-percent">
                    ({activePercent}%)
                  </span>
                </div>
              </div>

              <div className="admin-breakdown-item">
                <div className="admin-breakdown-item-left">
                  <span className="admin-breakdown-dot out-of-stock" />
                  <span className="admin-breakdown-item-name">Out of stock</span>
                </div>
                <div>
                  <span className="admin-breakdown-item-count">
                    {products.outOfStock}
                  </span>
                  <span className="admin-breakdown-item-percent">
                    ({outOfStockPercent}%)
                  </span>
                </div>
              </div>

              <div className="admin-breakdown-item">
                <div className="admin-breakdown-item-left">
                  <span className="admin-breakdown-dot discontinued" />
                  <span className="admin-breakdown-item-name">
                    Discontinued
                  </span>
                </div>
                <div>
                  <span className="admin-breakdown-item-count">
                    {products.discontinued}
                  </span>
                  <span className="admin-breakdown-item-percent">
                    ({discontinuedPercent}%)
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Panel: Categories Overview */}
          <div className="admin-insight-panel">
            <div className="admin-insight-panel-header">
              <h2>Categories</h2>
              <Link to="/admin/categories" className="admin-insight-link">
                View all ({categories.total}) <ArrowRight size={13} />
              </Link>
            </div>

            {categories.categories.length === 0 ? (
              <p style={{ color: "#777", fontSize: "14px", margin: "16px 0" }}>
                No categories configured yet.
              </p>
            ) : (
              <div className="admin-category-chips">
                {categories.categories.map((cat) => (
                  <Link
                    key={cat.id}
                    to="/admin/categories"
                    className="admin-category-chip"
                  >
                    <FolderTree size={14} style={{ color: "#777" }} />
                    <span>{cat.name}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>

        </section>

        {/* =================================================
            3. RECENT PRODUCTS SECTION
        ================================================= */}

        <section className="admin-recent-section">
          <div className="admin-recent-header">
            <h2>Recently added products</h2>
            <Link to="/admin/products" className="admin-insight-link">
              View all products <ArrowRight size={14} />
            </Link>
          </div>

          {products.recentProducts.length === 0 ? (
            <div className="admin-recent-empty">
              No products found in catalogue.
            </div>
          ) : (
            <div className="admin-recent-table-scroll">
              <table className="admin-recent-table">
                <thead>
                  <tr>
                    <th style={{ width: "35%" }}>Product</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Status</th>
                    <th style={{ textAlign: "right" }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {products.recentProducts.map((product) => {
                    const primaryImage =
                      product.images?.find((img) => img.primaryImage)?.imageUrl ??
                      product.images?.[0]?.imageUrl;

                    const hasDiscount =
                      product.discountPrice !== null &&
                      product.discountPrice !== undefined &&
                      product.discountPrice < product.price;

                    return (
                      <tr key={product.id}>
                        {/* Product Info */}
                        <td>
                          <div className="admin-recent-product-cell">
                            {primaryImage ? (
                              <img
                                src={primaryImage}
                                alt={product.name}
                                className="admin-recent-product-thumb"
                              />
                            ) : (
                              <div className="admin-recent-product-placeholder">
                                {product.name.charAt(0).toUpperCase()}
                              </div>
                            )}

                            <div>
                              <div
                                style={{
                                  fontWeight: 600,
                                  color: "#111",
                                  marginBottom: "2px",
                                }}
                              >
                                {product.name}
                              </div>
                              <div
                                style={{
                                  fontSize: "12px",
                                  color: "#888",
                                }}
                              >
                                SKU: {product.sku || "—"}
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Category */}
                        <td>{product.categoryName || "Uncategorized"}</td>

                        {/* Price */}
                        <td>
                          <div style={{ fontWeight: 600, color: "#111" }}>
                            ₹
                            {(hasDiscount
                              ? product.discountPrice!
                              : product.price
                            ).toLocaleString("en-IN")}
                          </div>
                          {hasDiscount && (
                            <div
                              style={{
                                fontSize: "12px",
                                color: "#888",
                                textDecoration: "line-through",
                              }}
                            >
                              ₹{product.price.toLocaleString("en-IN")}
                            </div>
                          )}
                        </td>

                        {/* Stock */}
                        <td>
                          <span style={{ fontWeight: 500 }}>
                            {product.stockQuantity ?? 0}
                          </span>
                        </td>

                        {/* Status */}
                        <td>
                          <span
                            className={`admin-status-badge ${getStatusClass(
                              product.status
                            )}`}
                          >
                            {getStatusLabel(product.status)}
                          </span>
                        </td>

                        {/* Edit Action */}
                        <td>
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "flex-end",
                            }}
                          >
                            <Link
                              to={`/admin/products/${product.id}/edit`}
                              className="admin-btn-action"
                              aria-label={`Edit ${product.name}`}
                            >
                              <Edit2 size={13} />
                              Edit
                            </Link>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

      </div>
    </main>
  );
}
