import { ArrowRight, Heart } from "lucide-react";
import { Link } from "react-router-dom";
import type { ProductResponse } from "../../types/product";

interface ProductCardProps {
  product: ProductResponse;
}

export default function ProductCard({
  product,
}: ProductCardProps) {
  const isOutOfStock =
    product.status === "OUT_OF_STOCK" ||
    (product.stockQuantity ?? 0) <= 0;

  const primaryImage =
    product.images?.find((image) => image.primaryImage)?.imageUrl ??
    product.images?.[0]?.imageUrl;

  const hasDiscount =
    product.discountPrice !== undefined &&
    product.discountPrice !== null &&
    product.discountPrice < product.price;

  const discountPercentage = hasDiscount
    ? Math.round(
        ((product.price - product.discountPrice!) / product.price) * 100
      )
    : 0;

  return (
    <article className="product-card">

      {/* =====================================================
          PRODUCT IMAGE
      ===================================================== */}

      <div className="product-image-wrapper">

        <Link
          to={`/products/${product.id}`}
          className="product-image"
        >

          {primaryImage ? (
            <img
              src={primaryImage}
              alt={product.name}
              className="product-image-real"
              loading="lazy"
            />
          ) : (
            <div className="product-placeholder">
              {product.name.charAt(0).toUpperCase()}
            </div>
          )}

        </Link>

        {/* Discount badge */}
        {hasDiscount && !isOutOfStock && (
          <span className="product-discount">
            -{discountPercentage}%
          </span>
        )}

        {/* Stock badge */}
        {isOutOfStock && (
          <span className="product-badge">
            Out of stock
          </span>
        )}

        {/* Wishlist */}
        <button
          type="button"
          className="product-wishlist"
          aria-label={`Add ${product.name} to wishlist`}
          onClick={(event) => {
            event.preventDefault();
            event.stopPropagation();
          }}
        >
          <Heart size={18} />
        </button>

      </div>

      {/* =====================================================
          PRODUCT INFORMATION
      ===================================================== */}

      <div className="product-info">

        {/* Brand */}
        {product.brand && (
          <p className="product-category">
            {product.brand}
          </p>
        )}

        {/* Product name */}
        <Link
          to={`/products/${product.id}`}
          className="product-name-link"
        >
          <h3 className="product-name">
            {product.name}
          </h3>
        </Link>

        {/* Category */}
        {product.categoryName && (
          <p className="product-category-name">
            {product.categoryName}
          </p>
        )}

        {/* Price */}
        <div className="product-price">

          {hasDiscount ? (
            <>
              <strong>
                ₹
                {product.discountPrice!.toLocaleString(
                  "en-IN"
                )}
              </strong>

              <span className="product-original-price">
                ₹
                {product.price.toLocaleString(
                  "en-IN"
                )}
              </span>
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

        {/* Action */}
        {!isOutOfStock && (
          <Link
            to={`/products/${product.id}`}
            className="product-view-link"
          >
            View product
            <ArrowRight size={14} />
          </Link>
        )}

      </div>

    </article>
  );
}