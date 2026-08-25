import { useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  Image as ImageIcon,
  Plus,
  Trash2,
} from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";

import productService from "../../api/productService";
import { useAdminProducts } from "../../hooks/useAdminProducts";
import { useCategories } from "../../hooks/useCategories";
import type {
  ProductImageRequest,
  ProductRequest,
} from "../../types/product";

import "../../styles/adminProductForm.css";

export default function AdminProductFormPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const isEditMode = Boolean(id);
  const productId = id ? Number(id) : null;

  // =====================================================
  // CATEGORIES HOOK
  // =====================================================

  const {
    categories,
    isLoading: categoriesLoading,
    isError: categoriesError,
  } = useCategories();

  // =====================================================
  // ADMIN MUTATIONS HOOK
  // =====================================================

  const { createProduct, updateProduct, isCreating, isUpdating } =
    useAdminProducts();

  const isSubmitting = isCreating || isUpdating;

  // =====================================================
  // FETCH PRODUCT IN EDIT MODE
  // =====================================================

  const {
    data: existingProduct,
    isLoading: isProductLoading,
    isError: isProductError,
  } = useQuery({
    queryKey: ["product", productId],
    queryFn: () => productService.getProduct(productId!),
    enabled:
      isEditMode &&
      Number.isInteger(productId) &&
      (productId ?? 0) > 0,
  });

  // =====================================================
  // FORM STATE
  // =====================================================

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [sku, setSku] = useState("");
  const [brand, setBrand] = useState("");
  const [price, setPrice] = useState("");
  const [discountPrice, setDiscountPrice] = useState("");
  const [stockQuantity, setStockQuantity] = useState("0");
  const [categoryId, setCategoryId] = useState("");

  const [images, setImages] = useState<ProductImageRequest[]>([
    {
      imageUrl: "",
      primaryImage: true,
      displayOrder: 1,
    },
  ]);

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [globalError, setGlobalError] = useState("");

  // =====================================================
  // PRE-FILL FORM ON EDIT
  // =====================================================

  useEffect(() => {
    if (isEditMode && existingProduct) {
      setName(existingProduct.name || "");
      setDescription(existingProduct.description || "");
      setSku(existingProduct.sku || "");
      setBrand(existingProduct.brand || "");
      setPrice(
        existingProduct.price !== null && existingProduct.price !== undefined
          ? String(existingProduct.price)
          : ""
      );
      setDiscountPrice(
        existingProduct.discountPrice !== null &&
          existingProduct.discountPrice !== undefined
          ? String(existingProduct.discountPrice)
          : ""
      );
      setStockQuantity(
        existingProduct.stockQuantity !== null &&
          existingProduct.stockQuantity !== undefined
          ? String(existingProduct.stockQuantity)
          : "0"
      );

      // Find matching category ID from categoryName
      if (existingProduct.categoryName && categories.length > 0) {
        const matched = categories.find(
          (c) =>
            c.name.trim().toLowerCase() ===
            existingProduct.categoryName.trim().toLowerCase()
        );
        if (matched) {
          setCategoryId(String(matched.id));
        }
      }

      // Convert images to form structure
      if (existingProduct.images && existingProduct.images.length > 0) {
        setImages(
          existingProduct.images.map((img, index) => ({
            imageUrl: img.imageUrl || "",
            primaryImage: Boolean(img.primaryImage),
            displayOrder: img.displayOrder ?? index + 1,
          }))
        );
      }
    }
  }, [isEditMode, existingProduct, categories]);

  // =====================================================
  // IMAGE MANAGEMENT HANDLERS
  // =====================================================

  const handleAddImage = () => {
    setImages((current) => {
      const nextDisplayOrder =
        current.length > 0
          ? Math.max(...current.map((img) => img.displayOrder || 0)) + 1
          : 1;

      return [
        ...current,
        {
          imageUrl: "",
          primaryImage: current.length === 0,
          displayOrder: nextDisplayOrder,
        },
      ];
    });
  };

  const handleRemoveImage = (indexToRemove: number) => {
    setImages((current) => {
      if (current.length <= 1) {
        return current;
      }

      const wasPrimary = current[indexToRemove]?.primaryImage;
      const filtered = current.filter((_, idx) => idx !== indexToRemove);

      // If we removed the primary image, mark the first remaining image as primary
      if (wasPrimary && filtered.length > 0) {
        filtered[0] = { ...filtered[0], primaryImage: true };
      }

      return filtered;
    });
  };

  const handleSetPrimary = (selectedIndex: number) => {
    setImages((current) =>
      current.map((image, idx) => ({
        ...image,
        primaryImage: idx === selectedIndex,
      }))
    );
  };

  const handleImageChange = (
    index: number,
    field: keyof ProductImageRequest,
    value: string | number | boolean
  ) => {
    setImages((current) =>
      current.map((image, idx) => {
        if (idx !== index) return image;
        return {
          ...image,
          [field]: value,
        };
      })
    );
  };

  // =====================================================
  // VALIDATION
  // =====================================================

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    // Basic Information
    if (!name.trim()) {
      errors.name = "Product name is required.";
    }

    if (!sku.trim()) {
      errors.sku = "SKU is required.";
    }

    if (!brand.trim()) {
      errors.brand = "Brand is required.";
    }

    // Pricing & Inventory
    const numPrice = Number(price);
    if (!price || isNaN(numPrice) || numPrice <= 0) {
      errors.price = "Price must be a valid number greater than 0.";
    }

    if (discountPrice.trim() !== "") {
      const numDiscount = Number(discountPrice);
      if (isNaN(numDiscount) || numDiscount < 0) {
        errors.discountPrice = "Discount price cannot be negative.";
      } else if (!isNaN(numPrice) && numDiscount >= numPrice) {
        errors.discountPrice = "Discount price must be less than regular price.";
      }
    }

    const numStock = Number(stockQuantity);
    if (
      stockQuantity.trim() === "" ||
      isNaN(numStock) ||
      numStock < 0 ||
      !Number.isInteger(numStock)
    ) {
      errors.stockQuantity = "Stock quantity must be a non-negative integer.";
    }

    // Category
    if (!categoryId) {
      errors.categoryId = "Please select a category.";
    }

    // Images validation
    if (images.length === 0) {
      errors.images = "At least one product image is required.";
    } else {
      const emptyUrls = images.some((img) => !img.imageUrl.trim());
      if (emptyUrls) {
        errors.images = "All image entries must contain a valid URL.";
      }

      const urls = images.map((img) => img.imageUrl.trim()).filter(Boolean);
      const uniqueUrls = new Set(urls);
      if (uniqueUrls.size !== urls.length) {
        errors.images = "Each image URL must be unique.";
      }

      const primaryCount = images.filter((img) => img.primaryImage).length;
      if (primaryCount !== 1) {
        errors.images = "Exactly one image must be marked as primary.";
      }

      const orders = images.map((img) => Number(img.displayOrder));
      const invalidOrders = orders.some((ord) => isNaN(ord) || ord < 1);
      if (invalidOrders) {
        errors.images = "Display orders must be numbers 1 or higher.";
      }

      const uniqueOrders = new Set(orders);
      if (uniqueOrders.size !== orders.length) {
        errors.images = "Each image must have a unique display order.";
      }
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // =====================================================
  // SUBMIT HANDLER
  // =====================================================

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setGlobalError("");

    if (!validateForm()) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    const payload: ProductRequest = {
      name: name.trim(),
      description: description.trim(),
      sku: sku.trim().toUpperCase(),
      brand: brand.trim(),
      price: Number(price),
      discountPrice:
        discountPrice.trim() !== "" ? Number(discountPrice) : null,
      stockQuantity: Number(stockQuantity),
      categoryId: Number(categoryId),
      images: images.map((image) => ({
        imageUrl: image.imageUrl.trim(),
        primaryImage: Boolean(image.primaryImage),
        displayOrder: Number(image.displayOrder),
      })),
    };

    try {
      if (isEditMode && productId) {
        await updateProduct({ id: productId, data: payload });
      } else {
        await createProduct(payload);
      }
      navigate("/admin/products");
    } catch (err: any) {
      console.error(`Failed to ${isEditMode ? "update" : "create"} product:`, err);
      const backendMessage =
        err?.response?.data?.message ||
        err?.response?.data?.errors ||
        `Unable to ${isEditMode ? "update" : "create"} product. Please verify the entered information.`;
      setGlobalError(backendMessage);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  // =====================================================
  // EDIT MODE: LOADING STATE
  // =====================================================

  if (isEditMode && isProductLoading) {
    return (
      <main className="admin-form-page">
        <div className="admin-form-container">
          <Link to="/admin/products" className="admin-form-back-link">
            <ArrowLeft size={16} />
            Back to products
          </Link>
          <div className="admin-state-box">
            <div className="admin-state-spinner" />
            <h3>Loading product details...</h3>
            <p>Fetching product information for editing.</p>
          </div>
        </div>
      </main>
    );
  }

  // =====================================================
  // EDIT MODE: ERROR STATE
  // =====================================================

  if (
    isEditMode &&
    (isProductError ||
      !existingProduct ||
      !Number.isInteger(productId) ||
      (productId ?? 0) <= 0)
  ) {
    return (
      <main className="admin-form-page">
        <div className="admin-form-container">
          <Link to="/admin/products" className="admin-form-back-link">
            <ArrowLeft size={16} />
            Back to products
          </Link>
          <div className="admin-state-box">
            <AlertCircle
              size={32}
              style={{ color: "#c92a2a", margin: "0 auto 16px" }}
            />
            <h3>Product could not be loaded</h3>
            <p>
              The requested product could not be found or failed to load from
              the backend.
            </p>
            <Link to="/admin/products" className="admin-btn-cancel">
              Back to products
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="admin-form-page">
      <div className="admin-form-container">

        {/* Back Link */}
        <Link to="/admin/products" className="admin-form-back-link">
          <ArrowLeft size={16} />
          Back to products
        </Link>

        {/* Header */}
        <header className="admin-form-header">
          <p className="admin-form-eyebrow">
            {isEditMode ? "ADMIN / PRODUCTS / EDIT" : "ADMIN / PRODUCTS"}
          </p>
          <h1>{isEditMode ? "Edit product" : "Add new product"}</h1>
          <p className="admin-form-description">
            {isEditMode
              ? `Update product information, inventory, pricing, and images for ${
                  existingProduct?.name || "this item"
                }.`
              : "Create a new item in your store catalogue with details, pricing, inventory, and images."}
          </p>
        </header>

        {/* Global Error Banner */}
        {globalError && (
          <div className="admin-form-alert error" role="alert">
            <AlertCircle size={18} />
            <div>
              <strong>
                Failed to {isEditMode ? "update" : "create"} product
              </strong>
              <div>{globalError}</div>
            </div>
          </div>
        )}

        <form className="admin-form" onSubmit={handleSubmit} noValidate>

          {/* =================================================
              1. BASIC INFORMATION
          ================================================= */}

          <section className="admin-form-section">
            <div className="admin-form-section-header">
              <h2>Basic Information</h2>
              <p>General product identity and catalog details.</p>
            </div>

            <div className="admin-form-grid-2">

              {/* Product Name */}
              <div className="admin-form-group admin-form-field-full">
                <label htmlFor="product-name">
                  Product Name <span className="required">*</span>
                </label>
                <input
                  id="product-name"
                  type="text"
                  className={`admin-form-input ${
                    fieldErrors.name ? "has-error" : ""
                  }`}
                  placeholder="e.g. Minimalist Ceramic Coffee Mug"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (fieldErrors.name) {
                      setFieldErrors((prev) => ({ ...prev, name: "" }));
                    }
                  }}
                  disabled={isSubmitting}
                  maxLength={150}
                  required
                />
                {fieldErrors.name && (
                  <span className="admin-field-error">
                    {fieldErrors.name}
                  </span>
                )}
              </div>

              {/* SKU */}
              <div className="admin-form-group">
                <label htmlFor="product-sku">
                  SKU (Stock Keeping Unit) <span className="required">*</span>
                </label>
                <input
                  id="product-sku"
                  type="text"
                  className={`admin-form-input ${
                    fieldErrors.sku ? "has-error" : ""
                  }`}
                  placeholder="e.g. MUG-CER-001"
                  value={sku}
                  onChange={(e) => {
                    setSku(e.target.value.toUpperCase());
                    if (fieldErrors.sku) {
                      setFieldErrors((prev) => ({ ...prev, sku: "" }));
                    }
                  }}
                  disabled={isSubmitting}
                  required
                />
                {fieldErrors.sku && (
                  <span className="admin-field-error">{fieldErrors.sku}</span>
                )}
              </div>

              {/* Brand */}
              <div className="admin-form-group">
                <label htmlFor="product-brand">
                  Brand <span className="required">*</span>
                </label>
                <input
                  id="product-brand"
                  type="text"
                  className={`admin-form-input ${
                    fieldErrors.brand ? "has-error" : ""
                  }`}
                  placeholder="e.g. Nordika"
                  value={brand}
                  onChange={(e) => {
                    setBrand(e.target.value);
                    if (fieldErrors.brand) {
                      setFieldErrors((prev) => ({ ...prev, brand: "" }));
                    }
                  }}
                  disabled={isSubmitting}
                  required
                />
                {fieldErrors.brand && (
                  <span className="admin-field-error">
                    {fieldErrors.brand}
                  </span>
                )}
              </div>

              {/* Description */}
              <div className="admin-form-group admin-form-field-full">
                <label htmlFor="product-description">
                  Description
                </label>
                <textarea
                  id="product-description"
                  className="admin-form-textarea"
                  placeholder="Provide a detailed description of the product, materials, and care instructions..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  disabled={isSubmitting}
                  rows={4}
                  maxLength={1000}
                />
                <span className="admin-field-hint">
                  {description.length}/1000 characters
                </span>
              </div>

            </div>
          </section>

          {/* =================================================
              2. PRICING & INVENTORY
          ================================================= */}

          <section className="admin-form-section">
            <div className="admin-form-section-header">
              <h2>Pricing & Inventory</h2>
              <p>Set price values in INR and stock count.</p>
            </div>

            <div className="admin-form-grid-3">

              {/* Regular Price */}
              <div className="admin-form-group">
                <label htmlFor="product-price">
                  Regular Price (₹) <span className="required">*</span>
                </label>
                <input
                  id="product-price"
                  type="number"
                  step="0.01"
                  min="0.01"
                  className={`admin-form-input ${
                    fieldErrors.price ? "has-error" : ""
                  }`}
                  placeholder="e.g. 1499"
                  value={price}
                  onChange={(e) => {
                    setPrice(e.target.value);
                    if (fieldErrors.price) {
                      setFieldErrors((prev) => ({ ...prev, price: "" }));
                    }
                  }}
                  disabled={isSubmitting}
                  required
                />
                {fieldErrors.price && (
                  <span className="admin-field-error">
                    {fieldErrors.price}
                  </span>
                )}
              </div>

              {/* Discount Price */}
              <div className="admin-form-group">
                <label htmlFor="product-discount-price">
                  Discount Price (₹)
                </label>
                <input
                  id="product-discount-price"
                  type="number"
                  step="0.01"
                  min="0"
                  className={`admin-form-input ${
                    fieldErrors.discountPrice ? "has-error" : ""
                  }`}
                  placeholder="e.g. 1199 (optional)"
                  value={discountPrice}
                  onChange={(e) => {
                    setDiscountPrice(e.target.value);
                    if (fieldErrors.discountPrice) {
                      setFieldErrors((prev) => ({
                        ...prev,
                        discountPrice: "",
                      }));
                    }
                  }}
                  disabled={isSubmitting}
                />
                {fieldErrors.discountPrice && (
                  <span className="admin-field-error">
                    {fieldErrors.discountPrice}
                  </span>
                )}
              </div>

              {/* Stock Quantity */}
              <div className="admin-form-group">
                <label htmlFor="product-stock">
                  Stock Quantity <span className="required">*</span>
                </label>
                <input
                  id="product-stock"
                  type="number"
                  min="0"
                  step="1"
                  className={`admin-form-input ${
                    fieldErrors.stockQuantity ? "has-error" : ""
                  }`}
                  placeholder="e.g. 50"
                  value={stockQuantity}
                  onChange={(e) => {
                    setStockQuantity(e.target.value);
                    if (fieldErrors.stockQuantity) {
                      setFieldErrors((prev) => ({
                        ...prev,
                        stockQuantity: "",
                      }));
                    }
                  }}
                  disabled={isSubmitting}
                  required
                />
                {fieldErrors.stockQuantity && (
                  <span className="admin-field-error">
                    {fieldErrors.stockQuantity}
                  </span>
                )}
              </div>

            </div>
          </section>

          {/* =================================================
              3. CATEGORY
          ================================================= */}

          <section className="admin-form-section">
            <div className="admin-form-section-header">
              <h2>Category</h2>
              <p>Assign this product to an active category.</p>
            </div>

            <div className="admin-form-group">
              <label htmlFor="product-category">
                Select Category <span className="required">*</span>
              </label>

              {categoriesLoading ? (
                <p className="admin-field-hint">Loading categories...</p>
              ) : categoriesError ? (
                <p className="admin-field-error">
                  Unable to load categories. Please ensure the backend is running.
                </p>
              ) : categories.length === 0 ? (
                <div>
                  <p className="admin-field-hint">
                    No categories found. Please create a category first.
                  </p>
                  <Link
                    to="/admin/categories"
                    style={{ fontSize: "13px", fontWeight: 600, color: "#111" }}
                  >
                    Go to Categories &rarr;
                  </Link>
                </div>
              ) : (
                <select
                  id="product-category"
                  className={`admin-form-select ${
                    fieldErrors.categoryId ? "has-error" : ""
                  }`}
                  value={categoryId}
                  onChange={(e) => {
                    setCategoryId(e.target.value);
                    if (fieldErrors.categoryId) {
                      setFieldErrors((prev) => ({ ...prev, categoryId: "" }));
                    }
                  }}
                  disabled={isSubmitting}
                  required
                >
                  <option value="">-- Choose a category --</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              )}

              {fieldErrors.categoryId && (
                <span className="admin-field-error">
                  {fieldErrors.categoryId}
                </span>
              )}
            </div>
          </section>

          {/* =================================================
              4. PRODUCT IMAGES
          ================================================= */}

          <section className="admin-form-section">
            <div className="admin-form-section-header">
              <h2>Product Images</h2>
              <p>
                Add image URLs for this product. Specify exactly one primary
                image and distinct display orders.
              </p>
            </div>

            {fieldErrors.images && (
              <div
                className="admin-form-alert error"
                style={{ marginBottom: "18px" }}
              >
                <AlertCircle size={16} />
                <span>{fieldErrors.images}</span>
              </div>
            )}

            <div className="admin-image-list">
              {images.map((image, index) => {
                const hasValidUrl =
                  image.imageUrl.trim().startsWith("http://") ||
                  image.imageUrl.trim().startsWith("https://") ||
                  image.imageUrl.trim().startsWith("/");

                return (
                  <div
                    key={index}
                    className={`admin-image-item ${
                      image.primaryImage ? "is-primary" : ""
                    }`}
                  >
                    {/* Preview Thumbnail */}
                    {hasValidUrl ? (
                      <img
                        src={image.imageUrl}
                        alt={`Preview ${index + 1}`}
                        className="admin-image-preview"
                        onError={(e) => {
                          (e.target as HTMLElement).style.display = "none";
                        }}
                      />
                    ) : (
                      <div className="admin-image-preview-placeholder">
                        <ImageIcon size={20} />
                      </div>
                    )}

                    {/* Image URL Input */}
                    <div className="admin-form-group" style={{ margin: 0 }}>
                      <input
                        type="url"
                        className="admin-form-input"
                        placeholder="https://example.com/images/product.jpg"
                        value={image.imageUrl}
                        onChange={(e) =>
                          handleImageChange(
                            index,
                            "imageUrl",
                            e.target.value
                          )
                        }
                        disabled={isSubmitting}
                        required
                      />
                    </div>

                    {/* Primary Radio */}
                    <label className="admin-primary-radio-label">
                      <input
                        type="radio"
                        name="primary-image-group"
                        checked={image.primaryImage}
                        onChange={() => handleSetPrimary(index)}
                        disabled={isSubmitting}
                      />
                      <span>Primary</span>
                    </label>

                    {/* Display Order */}
                    <div className="admin-form-group" style={{ margin: 0 }}>
                      <input
                        type="number"
                        min="1"
                        step="1"
                        className="admin-form-input"
                        title="Display Order"
                        placeholder="Order"
                        value={image.displayOrder}
                        onChange={(e) =>
                          handleImageChange(
                            index,
                            "displayOrder",
                            Number(e.target.value)
                          )
                        }
                        disabled={isSubmitting}
                      />
                    </div>

                    {/* Remove Action */}
                    <button
                      type="button"
                      className="admin-btn-remove-image"
                      onClick={() => handleRemoveImage(index)}
                      disabled={images.length <= 1 || isSubmitting}
                      aria-label={`Remove image ${index + 1}`}
                      title={
                        images.length <= 1
                          ? "At least one image is required"
                          : "Remove image"
                      }
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              className="admin-btn-add-image"
              onClick={handleAddImage}
              disabled={isSubmitting}
            >
              <Plus size={16} />
              Add another image URL
            </button>
          </section>

          {/* =================================================
              5. ACTION FOOTER
          ================================================= */}

          <footer className="admin-form-actions">
            <Link
              to="/admin/products"
              className="admin-btn-cancel"
              tabIndex={isSubmitting ? -1 : 0}
            >
              Cancel
            </Link>

            <button
              type="submit"
              className="admin-btn-submit"
              disabled={isSubmitting}
            >
              {isSubmitting
                ? isEditMode
                  ? "Updating product..."
                  : "Creating product..."
                : isEditMode
                ? "Save changes"
                : "Create product"}
            </button>
          </footer>

        </form>
      </div>
    </main>
  );
}
