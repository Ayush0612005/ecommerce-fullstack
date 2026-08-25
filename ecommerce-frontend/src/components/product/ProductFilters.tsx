import type { ChangeEvent, KeyboardEvent } from "react";
import { Search } from "lucide-react";

import { useCategories } from "../../hooks/useCategories";


// =====================================================
// FILTER TYPES
// =====================================================

export interface ProductFilters {
  keyword: string;
  brand?: string;
  categoryId?: number;
  status?:
    | "ACTIVE"
    | "OUT_OF_STOCK"
    | "DISCONTINUED";
  minPrice?: number;
  maxPrice?: number;
  page?: number;
  size?: number;
  sort?: string;
}


// =====================================================
// PROPS
// =====================================================

interface ProductFiltersProps {
  filters: ProductFilters;

  onChange: (
    next: ProductFilters
  ) => void;

  onClear: () => void;

  onSearchSubmit?: (keyword: string) => void;
}


// =====================================================
// COMPONENT
// =====================================================

export default function ProductFilters({
  filters,
  onChange,
  onClear,
  onSearchSubmit,
}: ProductFiltersProps) {

  const {
    categories,
    isLoading,
    isError,
  } = useCategories();


  // =====================================================
  // SEARCH
  // =====================================================

  const handleSearchChange = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const value = event.target.value;

    onChange({
      ...filters,
      keyword: value,
      page: 0,
    });
  };

  const handleSearchKeyDown = (
    event: KeyboardEvent<HTMLInputElement>
  ) => {
    if (event.key === "Enter") {
      event.preventDefault();
      if (onSearchSubmit) {
        onSearchSubmit(filters.keyword);
      } else {
        onChange({
          ...filters,
          keyword: filters.keyword,
          page: 0,
        });
      }
    }
  };


  // =====================================================
  // CATEGORY
  // =====================================================

  const handleCategoryChange = (
    event: ChangeEvent<HTMLSelectElement>
  ) => {

    const value =
      event.target.value;

    onChange({
      ...filters,

      categoryId:
        value === ""
          ? undefined
          : Number(value),

      page: 0,
    });
  };


  // =====================================================
  // BRAND
  // =====================================================

  const handleBrandChange = (
    event: ChangeEvent<HTMLInputElement>
  ) => {

    const value =
      event.target.value;

    onChange({
      ...filters,

      brand:
        value.trim() === ""
          ? undefined
          : value,

      page: 0,
    });
  };


  // =====================================================
  // MIN PRICE
  // =====================================================

  const handleMinPriceChange = (
    event: ChangeEvent<HTMLInputElement>
  ) => {

    const value =
      event.target.value;

    onChange({
      ...filters,

      minPrice:
        value === ""
          ? undefined
          : Number(value),

      page: 0,
    });
  };


  // =====================================================
  // MAX PRICE
  // =====================================================

  const handleMaxPriceChange = (
    event: ChangeEvent<HTMLInputElement>
  ) => {

    const value =
      event.target.value;

    onChange({
      ...filters,

      maxPrice:
        value === ""
          ? undefined
          : Number(value),

      page: 0,
    });
  };


  // =====================================================
  // STATUS
  // =====================================================

  const handleStatusChange = (
    event: ChangeEvent<HTMLSelectElement>
  ) => {

    const value =
      event.target.value;

    onChange({
      ...filters,

      status:
        value === ""
          ? undefined
          : value as ProductFilters["status"],

      page: 0,
    });
  };


  // =====================================================
  // RENDER
  // =====================================================

  return (

    <aside className="product-filters">

      {/* =================================================
          HEADER
      ================================================= */}

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "20px",
        }}
      >

        <h3>
          Filters
        </h3>

        <button
          type="button"
          onClick={onClear}
        >
          Clear
        </button>

      </div>


      {/* =================================================
          SEARCH
      ================================================= */}

      <div className="filter-group">

        <label htmlFor="search">
          Search
        </label>

        <div className="filter-search">
          <Search size={16} />
          <input
            id="search"
            type="search"
            placeholder="Search products..."
            value={filters.keyword ?? ""}
            onChange={handleSearchChange}
            onKeyDown={handleSearchKeyDown}
          />
        </div>

      </div>


      {/* =================================================
          CATEGORY
      ================================================= */}

      <div className="filter-group">

        <label htmlFor="category">
          Category
        </label>

        {isLoading ? (

          <p>
            Loading categories...
          </p>

        ) : isError ? (

          <p>
            Unable to load categories.
          </p>

        ) : (

          <select
            id="category"
            value={
              filters.categoryId ?? ""
            }
            onChange={
              handleCategoryChange
            }
          >

            <option value="">
              All categories
            </option>

            {categories.map(
              (category) => (

                <option
                  key={category.id}
                  value={category.id}
                >
                  {category.name}
                </option>

              )
            )}

          </select>
        )}

      </div>


      {/* =================================================
          BRAND
      ================================================= */}

      <div className="filter-group">

        <label htmlFor="brand">
          Brand
        </label>

        <input
          id="brand"
          type="text"
          placeholder="Search brand"
          value={
            filters.brand ?? ""
          }
          onChange={
            handleBrandChange
          }
        />

      </div>


      {/* =================================================
          MINIMUM PRICE
      ================================================= */}

      <div className="filter-group">

        <label htmlFor="min-price">
          Minimum price
        </label>

        <input
          id="min-price"
          type="number"
          min="0"
          placeholder="₹0"
          value={
            filters.minPrice ?? ""
          }
          onChange={
            handleMinPriceChange
          }
        />

      </div>


      {/* =================================================
          MAXIMUM PRICE
      ================================================= */}

      <div className="filter-group">

        <label htmlFor="max-price">
          Maximum price
        </label>

        <input
          id="max-price"
          type="number"
          min="0"
          placeholder="₹100000"
          value={
            filters.maxPrice ?? ""
          }
          onChange={
            handleMaxPriceChange
          }
        />

      </div>


      {/* =================================================
          STATUS
      ================================================= */}

      <div className="filter-group">

        <label htmlFor="status">
          Availability
        </label>

        <select
          id="status"
          value={
            filters.status ?? ""
          }
          onChange={
            handleStatusChange
          }
        >

          <option value="">
            All products
          </option>

          <option value="ACTIVE">
            Active
          </option>

          <option value="OUT_OF_STOCK">
            Out of stock
          </option>

          <option value="DISCONTINUED">
            Discontinued
          </option>

        </select>

      </div>

    </aside>
  );
}