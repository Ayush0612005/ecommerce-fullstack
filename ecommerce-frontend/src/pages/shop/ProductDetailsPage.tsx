import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
} from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";

import productService from "../../api/productService";
import { useCart } from "../../hooks/useCart";

export default function ProductDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [cartMessage, setCartMessage] = useState("");

  const { addToCart, isAddingToCart } = useCart();

  const productId = Number(id);

  const {
    data: product,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["product", productId],
    queryFn: () => productService.getProduct(productId),
    enabled:
      Number.isInteger(productId) &&
      productId > 0,
  });

  /* =====================================================
     LOADING
  ===================================================== */

  if (isLoading) {
    return (
      <main className="product-details-page">
        <div className="product-details-loading">
          <div className="product-details-loading-box">
            Loading product...
          </div>
        </div>
      </main>
    );
  }

  /* =====================================================
     ERROR
  ===================================================== */

  if (
    isError ||
    !product ||
    !Number.isInteger(productId) ||
    productId <= 0
  ) {
    return (
      <main className="product-details-page">
        <div className="product-details-error">
          <p className="eyebrow">
            PRODUCT NOT FOUND
          </p>

          <h1>
            We couldn't find
            <br />
            that product.
          </h1>

          <p>
            The product may have been removed or is no
            longer available.
          </p>

          <Link
            to="/products"
            className="primary-button"
          >
            Back to shop
            <ArrowRight size={18} />
          </Link>
        </div>
      </main>
    );
  }

  /* =====================================================
     PRODUCT DATA
  ===================================================== */

  const images = product.images ?? [];

  const currentImage =
    images[selectedImage]?.imageUrl ??
    images.find(
      (image) => image.primaryImage
    )?.imageUrl;

  const hasDiscount =
    product.discountPrice !== null &&
    product.discountPrice !== undefined &&
    product.discountPrice < product.price;

  const isOutOfStock =
    product.status === "OUT_OF_STOCK" ||
    product.stockQuantity <= 0;

  const discountPercentage = hasDiscount
    ? Math.round(
        ((product.price -
          product.discountPrice!) /
          product.price) *
          100
      )
    : 0;

  const maxQuantity = Math.max(
    product.stockQuantity,
    1
  );

  /* =====================================================
     QUANTITY
  ===================================================== */

  const decreaseQuantity = () => {
    setQuantity((current) =>
      Math.max(1, current - 1)
    );

    setCartMessage("");
  };

  const increaseQuantity = () => {
    setQuantity((current) =>
      Math.min(maxQuantity, current + 1)
    );

    setCartMessage("");
  };

  /* =====================================================
     ADD TO CART
  ===================================================== */

  const handleAddToCart = async () => {
    setCartMessage("");

    try {
      await addToCart({
        productId: product.id,
        quantity,
      });

      setCartMessage(
        "Added to your cart."
      );
    } catch (error) {
      console.error(
        "Failed to add product to cart:",
        error
      );

      setCartMessage(
        "Unable to add this product to your cart."
      );
    }
  };

  /* =====================================================
     BUY NOW
  ===================================================== */

  const handleBuyNow = async () => {
    setCartMessage("");

    try {
      await addToCart({
        productId: product.id,
        quantity,
      });

      navigate("/checkout");
    } catch (error) {
      console.error(
        "Failed to add product to cart:",
        error
      );

      setCartMessage(
        "Unable to continue to checkout."
      );
    }
  };

  return (
    <main className="product-details-page">

      <div className="product-details-container">

        {/* =================================================
            BACK
        ================================================= */}

        <Link
          to="/products"
          className="product-back-link"
        >
          <ArrowLeft size={16} />
          Back to shop
        </Link>

        {/* =================================================
            PRODUCT
        ================================================= */}

        <section className="product-details">

          {/* =================================================
              IMAGES
          ================================================= */}

          <div className="product-gallery">

            <div className="product-main-image">

              {hasDiscount && (
                <span className="product-detail-badge">
                  -{discountPercentage}%
                </span>
              )}

              {currentImage ? (
                <img
                  src={currentImage}
                  alt={product.name}
                />
              ) : (
                <div className="product-detail-placeholder">
                  {product.name
                    .charAt(0)
                    .toUpperCase()}
                </div>
              )}

            </div>

            {images.length > 0 && (
              <div className="product-thumbnails">

                {images.map(
                  (image, index) => (
                    <button
                      key={image.id}
                      type="button"
                      className={`product-thumbnail ${
                        selectedImage ===
                        index
                          ? "active"
                          : ""
                      }`}
                      onClick={() =>
                        setSelectedImage(
                          index
                        )
                      }
                    >
                      <img
                        src={image.imageUrl}
                        alt={`${product.name} ${
                          index + 1
                        }`}
                      />
                    </button>
                  )
                )}

              </div>
            )}

          </div>

          {/* =================================================
              INFORMATION
          ================================================= */}

          <div className="product-details-info">

            {product.brand && (
              <p className="product-detail-brand">
                {product.brand}
              </p>
            )}

            <h1>
              {product.name}
            </h1>

            {product.categoryName && (
              <p className="product-detail-category">
                {product.categoryName}
              </p>
            )}

            {/* PRICE */}

            <div className="product-detail-price">

              {hasDiscount ? (
                <>
                  <strong>
                    ₹
                    {product.discountPrice!.toLocaleString(
                      "en-IN"
                    )}
                  </strong>

                  <span>
                    ₹
                    {product.price.toLocaleString(
                      "en-IN"
                    )}
                  </span>

                  <em>
                    {discountPercentage}% off
                  </em>
                </>
              ) : (
                <strong>
                  ₹
                  {product.price.toLocaleString(
                    "en-IN"
                  )}
                </strong>
              )}

            </div>

            {/* STOCK */}

            <div
              className={`product-stock ${
                isOutOfStock
                  ? "out-of-stock"
                  : "in-stock"
              }`}
            >
              <span className="stock-dot" />

              {isOutOfStock
                ? "Out of stock"
                : product.stockQuantity <= 5
                ? `Only ${product.stockQuantity} left`
                : "In stock"}
            </div>

            {/* DESCRIPTION */}

            {product.description && (
              <div className="product-description">

                <h2>
                  Description
                </h2>

                <p>
                  {product.description}
                </p>

              </div>
            )}

            {/* =================================================
                PURCHASE
            ================================================= */}

            {!isOutOfStock && (
              <div className="product-purchase">

                <div className="quantity-selector">

                  <button
                    type="button"
                    onClick={
                      decreaseQuantity
                    }
                    disabled={
                      quantity <= 1 ||
                      isAddingToCart
                    }
                    aria-label="Decrease quantity"
                  >
                    <Minus size={16} />
                  </button>

                  <span>
                    {quantity}
                  </span>

                  <button
                    type="button"
                    onClick={
                      increaseQuantity
                    }
                    disabled={
                      quantity >=
                        maxQuantity ||
                      isAddingToCart
                    }
                    aria-label="Increase quantity"
                  >
                    <Plus size={16} />
                  </button>

                </div>

                <button
                  type="button"
                  className="add-to-cart-button"
                  onClick={
                    handleAddToCart
                  }
                  disabled={
                    isAddingToCart
                  }
                >
                  <ShoppingBag
                    size={18}
                  />

                  {isAddingToCart
                    ? "Adding..."
                    : "Add to cart"}
                </button>

              </div>
            )}

            {/* =================================================
                CART MESSAGE
            ================================================= */}

            {cartMessage && (
              <div
                className={`cart-feedback ${
                  cartMessage.startsWith(
                    "Added"
                  )
                    ? "success"
                    : "error"
                }`}
              >
                {cartMessage}

                {cartMessage.startsWith(
                  "Added"
                ) && (
                  <Link to="/cart">
                    View cart
                  </Link>
                )}
              </div>
            )}

            {/* =================================================
                BUY NOW
            ================================================= */}

            {!isOutOfStock && (
              <button
                type="button"
                className="buy-now-button"
                onClick={
                  handleBuyNow
                }
                disabled={
                  isAddingToCart
                }
              >
                {isAddingToCart
                  ? "Processing..."
                  : "Buy now"}
              </button>
            )}

            {/* =================================================
                OUT OF STOCK
            ================================================= */}

            {isOutOfStock && (
              <button
                type="button"
                className="add-to-cart-button disabled"
                disabled
              >
                Out of stock
              </button>
            )}

            {/* =================================================
                META
            ================================================= */}

            <div className="product-meta">

              {product.sku && (
                <div>
                  <span>SKU</span>

                  <strong>
                    {product.sku}
                  </strong>
                </div>
              )}

              {product.categoryName && (
                <div>
                  <span>Category</span>

                  <strong>
                    {product.categoryName}
                  </strong>
                </div>
              )}

              {product.brand && (
                <div>
                  <span>Brand</span>

                  <strong>
                    {product.brand}
                  </strong>
                </div>
              )}

            </div>

          </div>

        </section>

      </div>

    </main>
  );
}