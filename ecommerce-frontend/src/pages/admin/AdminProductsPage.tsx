import { useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Edit2,
  Package,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { Link } from "react-router-dom";

import { useProducts } from "../../hooks/useProducts";
import { useAdminProducts } from "../../hooks/useAdminProducts";
import type { ProductFilters, ProductResponse } from "../../types/product";

import "../../styles/adminProducts.css";

const PAGE_SIZE = 10;

export default function AdminProductsPage() {
  const [filters, setFilters] = useState<ProductFilters>({
    page: 0,
    size: PAGE_SIZE,
    sort: "id,desc",
  });

  const [search, setSearch] = useState(filters.keyword ?? "");
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const {
    data: productData,
    isLoading,
    isFetching,
    isError,
  } = useProducts(filters);

  const { deleteProduct } = useAdminProducts();

  /* =====================================================
     DEBOUNCED SEARCH
  ===================================================== */

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const trimmedSearch = search.trim();
      if (trimmedSearch !== (filters.keyword ?? "")) {
        setFilters((current) => ({
          ...current,
          keyword: trimmedSearch || undefined,
          page: 0,
        }));
      }
    }, 400);

    return () => {
      window.clearTimeout(timer);
    };
  }, [search, filters.keyword]);

  /* =====================================================
     DATA & PAGINATION HELPERS
  ===================================================== */

  const products: ProductResponse[] = productData?.content ?? [];
  const currentPage = productData?.number ?? 0;
  const totalPages = productData?.totalPages ?? 0;
  const totalProducts = productData?.totalElements ?? 0;

  const changePage = (page: number) => {
    if (page < 0 || page >= totalPages) return;
    setFilters((current) => ({
      ...current,
      page,
    }));
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleClearSearch = () => {
    setSearch("");
    setFilters((current) => ({
      ...current,
      keyword: undefined,
      page: 0,
    }));
  };

  /* =====================================================
     DELETE HANDLER
  ===================================================== */

  const handleDelete = async (productId: number, productName: string) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${productName}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setDeletingId(productId);
      await deleteProduct(productId);
    } catch (error: any) {
      console.error("Failed to delete product:", error);
      const message =
        error?.response?.data?.message ||
        "Unable to delete product. Please try again.";
      alert(message);
    } finally {
      setDeletingId(null);
    }
  };

  /* =====================================================
     HELPER: FORMAT STATUS
  ===================================================== */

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
    <main className="admin-products-page">
      <div className="admin-products-container">

        {/* =================================================
            HEADER
        ================================================= */}

        <header className="admin-products-header">
          <div>
            <p className="admin-products-eyebrow">ADMIN</p>

            <div className="admin-products-title-row">
              <h1>Products</h1>
              {!isLoading && (
                <span className="admin-products-count-badge">
                  {totalProducts} {totalProducts === 1 ? "item" : "items"}
                </span>
              )}
            </div>

            <p className="admin-products-description">
              Manage inventory, pricing, catalog entries, and product availability.
            </p>
          </div>

          <Link to="/admin/products/new" className="admin-add-button">
            <Plus size={18} />
            Add product
          </Link>
        </header>

        {/* =================================================
            TOOLBAR (SEARCH)
        ================================================= */}

        <section className="admin-products-toolbar">
          <div className="admin-search-wrapper">
            <Search size={18} className="admin-search-icon" />
            <input
              type="text"
              className="admin-search-input"
              placeholder="Search by name, SKU, or keyword..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button
                type="button"
                className="admin-search-clear"
                onClick={handleClearSearch}
                aria-label="Clear search"
              >
                <X size={16} />
              </button>
            )}
          </div>
        </section>

        {/* =================================================
            LOADING STATE
        ================================================= */}

        {isLoading && (
          <div className="admin-state-box">
            <div className="admin-state-spinner" />
            <h3>Loading products...</h3>
            <p>Fetching the latest catalog data from the server.</p>
          </div>
        )}

        {/* =================================================
            ERROR STATE
        ================================================= */}

        {isError && !isLoading && (
          <div className="admin-state-box">
            <div className="admin-state-icon">
              <Package size={28} />
            </div>
            <h3>Unable to load products</h3>
            <p>
              An error occurred while connecting to the backend service.
              Please verify the server status and try again.
            </p>
          </div>
        )}

        {/* =================================================
            EMPTY STATE
        ================================================= */}

        {!isLoading && !isError && products.length === 0 && (
          <div className="admin-state-box">
            <div className="admin-state-icon">
              <Package size={28} />
            </div>
            {search ? (
              <>
                <h3>No matching products</h3>
                <p>No products were found matching "{search}".</p>
                <button
                  type="button"
                  className="admin-clear-search-btn"
                  onClick={handleClearSearch}
                >
                  Clear search filter
                </button>
              </>
            ) : (
              <>
                <h3>No products available</h3>
                <p>Your product catalog is currently empty. Get started by adding your first product.</p>
                <Link to="/admin/products/new" className="admin-add-button">
                  <Plus size={18} />
                  Add product
                </Link>
              </>
            )}
          </div>
        )}

        {/* =================================================
            PRODUCT TABLE LIST
        ================================================= */}

        {!isLoading && !isError && products.length > 0 && (
          <div className="admin-table-container">
            <div className="admin-table-scroll">
              <table className="admin-products-table">
                <thead>
                  <tr>
                    <th style={{ width: "32%" }}>Product</th>
                    <th>Category</th>
                    <th>Brand</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Status</th>
                    <th style={{ textAlign: "right" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product) => {
                    const primaryImage =
                      product.images?.find((img) => img.primaryImage)?.imageUrl ??
                      product.images?.[0]?.imageUrl;

                    const hasDiscount =
                      product.discountPrice !== null &&
                      product.discountPrice !== undefined &&
                      product.discountPrice < product.price;

                    const isDeletingThis = deletingId === product.id;

                    return (
                      <tr key={product.id}>
                        {/* Product info */}
                        <td>
                          <div className="admin-product-cell">
                            {primaryImage ? (
                              <img
                                src={primaryImage}
                                alt={product.name}
                                className="admin-product-img"
                              />
                            ) : (
                              <div className="admin-product-img-placeholder">
                                {product.name.charAt(0).toUpperCase()}
                              </div>
                            )}

                            <div>
                              <span className="admin-product-info-name">
                                {product.name}
                              </span>
                              <span className="admin-product-info-sku">
                                SKU: {product.sku || "—"}
                              </span>
                            </div>
                          </div>
                        </td>

                        {/* Category */}
                        <td>{product.categoryName || "Uncategorized"}</td>

                        {/* Brand */}
                        <td>{product.brand || "—"}</td>

                        {/* Price */}
                        <td>
                          <div className="admin-price-cell">
                            ₹{(hasDiscount ? product.discountPrice! : product.price).toLocaleString("en-IN")}
                            {hasDiscount && (
                              <span className="admin-price-discount">
                                ₹{product.price.toLocaleString("en-IN")}
                              </span>
                            )}
                          </div>
                        </td>

                        {/* Stock */}
                        <td>
                          <span className="admin-stock-count">
                            {product.stockQuantity ?? 0}
                          </span>
                          {product.stockQuantity <= 5 && product.stockQuantity > 0 && (
                            <span className="admin-stock-low">Low stock</span>
                          )}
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

                        {/* Actions */}
                        <td>
                          <div className="admin-actions">
                            <Link
                              to={`/admin/products/${product.id}/edit`}
                              className="admin-btn-action"
                              aria-label={`Edit ${product.name}`}
                            >
                              <Edit2 size={14} />
                              Edit
                            </Link>

                            <button
                              type="button"
                              className="admin-btn-action admin-btn-delete"
                              disabled={isDeletingThis}
                              onClick={() =>
                                handleDelete(product.id, product.name)
                              }
                              aria-label={`Delete ${product.name}`}
                            >
                              <Trash2 size={14} />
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

            {/* =================================================
                PAGINATION
            ================================================= */}

            {totalPages > 1 && (
              <footer className="admin-pagination">
                <div className="admin-pagination-info">
                  Showing Page <strong>{currentPage + 1}</strong> of{" "}
                  <strong>{totalPages}</strong> (<strong>{totalProducts}</strong> total items)
                  {isFetching && !isLoading && (
                    <span style={{ marginLeft: "10px", color: "#888" }}>
                      Updating...
                    </span>
                  )}
                </div>

                <div className="admin-pagination-controls">
                  <button
                    type="button"
                    className="admin-pagination-btn"
                    disabled={currentPage === 0}
                    onClick={() => changePage(currentPage - 1)}
                    aria-label="Previous page"
                  >
                    <ChevronLeft size={16} />
                  </button>

                  <span style={{ padding: "0 6px" }}>
                    {currentPage + 1} / {totalPages}
                  </span>

                  <button
                    type="button"
                    className="admin-pagination-btn"
                    disabled={currentPage >= totalPages - 1}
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
