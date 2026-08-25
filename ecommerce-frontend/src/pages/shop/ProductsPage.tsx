import {
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useEffect, useState } from "react";
import {
  useLocation,
} from "react-router-dom";

import { useProducts } from "../../hooks/useProducts";
import ProductFilters from "../../components/product/ProductFilters";
import ProductGrid from "../../components/product/ProductGrid";
import type {
  ProductFilters as ProductFilterParams,
} from "../../types/product";

const PAGE_SIZE = 12;

export default function ProductsPage() {
  const location = useLocation();

  /*
   * =====================================================
   * URL SEARCH
   * =====================================================
   *
   * Navbar sends users to:
   *
   * /products?keyword=nike
   *
   * Read that keyword and use it as the initial
   * product filter.
   */
  const urlKeyword =
    new URLSearchParams(location.search).get("keyword") ?? "";

  const [filters, setFilters] =
    useState<ProductFilterParams>(() => ({
      page: 0,
      size: PAGE_SIZE,
      sort: "id,desc",
      keyword: urlKeyword.trim(),
    }));

  const [filtersOpen, setFiltersOpen] =
    useState(false);

  /*
   * =====================================================
   * SYNC URL SEARCH WITH FILTER STATE
   * =====================================================
   *
   * This runs when the URL changes, for example:
   *
   * /products
   *        ↓
   * /products?keyword=nike
   */
  useEffect(() => {
    const keyword =
      new URLSearchParams(location.search)
        .get("keyword")
        ?.trim() ?? "";

    setFilters((current) => ({
      ...current,
      keyword,
      page: 0,
      size: PAGE_SIZE,
    }));
  }, [location.search]);

  /*
   * =====================================================
   * PRODUCTS QUERY
   * =====================================================
   */

  const {
    data: productData,
    isLoading,
    isFetching,
    isError,
  } = useProducts(filters);

  const products =
    productData?.content ?? [];

  const currentPage =
    productData?.number ?? 0;

  const totalPages =
    productData?.totalPages ?? 0;

  const totalProducts =
    productData?.totalElements ?? 0;

  /*
   * =====================================================
   * FILTER CHANGE
   * =====================================================
   */

  const handleFilterChange = (
    nextFilters: ProductFilterParams
  ) => {
    setFilters({
      ...nextFilters,
      keyword:
        nextFilters.keyword?.trim() ?? "",
      page: 0,
      size: PAGE_SIZE,
    });
  };

  /*
   * =====================================================
   * CLEAR FILTERS
   * =====================================================
   */

  const clearFilters = () => {
    setFilters({
      page: 0,
      size: PAGE_SIZE,
      sort: "id,desc",
      keyword: "",
    });
  };

  /*
   * =====================================================
   * PAGINATION
   * =====================================================
   */

  const changePage = (page: number) => {
    if (
      page < 0 ||
      page >= totalPages
    ) {
      return;
    }

    setFilters((current) => ({
      ...current,
      page,
    }));

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  /*
   * =====================================================
   * SORT
   * =====================================================
   */

  const changeSort = (sort: string) => {
    setFilters((current) => ({
      ...current,
      sort,
      page: 0,
    }));
  };

  /*
   * =====================================================
   * RENDER
   * =====================================================
   */

  return (
    <main className="products-page">

      {/* =================================================
          HEADER
      ================================================= */}

      <section className="products-header">
        <div>
          <p className="eyebrow">
            THE COLLECTION
          </p>

          <h1>
            Shop all products.
          </h1>

          <p className="products-header-description">
            Explore our collection and discover
            something made for you.
          </p>
        </div>

        <button
          type="button"
          className="mobile-filter-button"
          onClick={() =>
            setFiltersOpen(
              (current) => !current
            )
          }
        >
          Filters
        </button>
      </section>

      {/* =================================================
          CATALOGUE
      ================================================= */}

      <div className="products-layout">

        {/* =================================================
            FILTERS
        ================================================= */}

        <div
          className={`products-filter-panel ${
            filtersOpen
              ? "products-filter-panel-open"
              : ""
          }`}
        >
          <ProductFilters
            filters={{
              ...filters,
              keyword:
                filters.keyword ?? "",
            }}
            onChange={handleFilterChange}
            onClear={clearFilters}
          />
        </div>

        {/* =================================================
            PRODUCTS
        ================================================= */}

        <div className="products-results">

          {/* =================================================
              TOOLBAR
          ================================================= */}

          <div className="products-toolbar">

            <div className="products-count">
              <strong>
                {isLoading
                  ? "Loading..."
                  : totalProducts}
              </strong>

              {!isLoading && (
                <span>
                  {totalProducts === 1
                    ? " product"
                    : " products"}
                </span>
              )}

              {isFetching &&
                !isLoading && (
                  <span className="catalogue-refreshing">
                    Updating...
                  </span>
                )}
            </div>

            <select
              className="sort-select"
              value={
                filters.sort ?? "id,desc"
              }
              onChange={(event) =>
                changeSort(
                  event.target.value
                )
              }
              aria-label="Sort products"
            >
              <option value="id,desc">
                Newest
              </option>

              <option value="price,asc">
                Price: Low to High
              </option>

              <option value="price,desc">
                Price: High to Low
              </option>

              <option value="name,asc">
                Name: A to Z
              </option>

              <option value="name,desc">
                Name: Z to A
              </option>
            </select>
          </div>

          {/* =================================================
              LOADING
          ================================================= */}

          {isLoading && (
            <div className="products-state">
              <div className="loading-spinner" />

              <p>
                Loading our collection...
              </p>
            </div>
          )}

          {/* =================================================
              ERROR
          ================================================= */}

          {isError && (
            <div className="products-state">
              <h2>
                Something went wrong.
              </h2>

              <p>
                We couldn't load the products.
                Please try again.
              </p>
            </div>
          )}

          {/* =================================================
              EMPTY
          ================================================= */}

          {!isLoading &&
            !isError &&
            products.length === 0 && (
              <div className="products-state">
                <h2>
                  No products found.
                </h2>

                <p>
                  Try changing your filters
                  or search for something else.
                </p>

                <button
                  type="button"
                  className="clear-results-button"
                  onClick={clearFilters}
                >
                  Clear filters
                </button>
              </div>
            )}

          {/* =================================================
              PRODUCTS
          ================================================= */}

          {!isLoading &&
            !isError &&
            products.length > 0 && (
              <>
                <ProductGrid
                  products={products}
                />

                {/* =================================================
                    PAGINATION
                ================================================= */}

                {totalPages > 1 && (
                  <div className="pagination">

                    <button
                      type="button"
                      disabled={
                        currentPage === 0
                      }
                      onClick={() =>
                        changePage(
                          currentPage - 1
                        )
                      }
                      aria-label="Previous page"
                    >
                      <ChevronLeft
                        size={18}
                      />
                    </button>

                    <span>
                      Page{" "}
                      <strong>
                        {currentPage + 1}
                      </strong>{" "}
                      of{" "}
                      <strong>
                        {totalPages}
                      </strong>
                    </span>

                    <button
                      type="button"
                      disabled={
                        currentPage >=
                        totalPages - 1
                      }
                      onClick={() =>
                        changePage(
                          currentPage + 1
                        )
                      }
                      aria-label="Next page"
                    >
                      <ChevronRight
                        size={18}
                      />
                    </button>

                  </div>
                )}
              </>
            )}

        </div>
      </div>
    </main>
  );
}