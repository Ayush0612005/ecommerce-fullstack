import type { ProductResponse } from "../../types/product";
import ProductCard from "./ProductCard";

interface ProductGridProps {
  products: ProductResponse[];
}

export default function ProductGrid({
  products,
}: ProductGridProps) {
  if (products.length === 0) {
    return (
      <div className="product-grid-empty">
        <div className="product-grid-empty-icon">
          —
        </div>

        <h3>No products found</h3>

        <p>
          We couldn't find anything matching your request.
        </p>
      </div>
    );
  }

  return (
    <div className="product-grid">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
        />
      ))}
    </div>
  );
}