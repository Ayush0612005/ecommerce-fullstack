import {
    ArrowRight,
    Headphones,
    RotateCcw,
    ShieldCheck,
    Truck,
  } from "lucide-react";
  import { useQuery } from "@tanstack/react-query";
  import { Link } from "react-router-dom";
  
  import productService from "../../api/productService";
  import categoryService from "../../api/categoryService";
  
  import ProductGrid from "../../components/product/ProductGrid";
  
  export default function HomePage() {
    // ============================================================
    // PRODUCTS
    // ============================================================
  
    const {
      data: productData,
      isLoading: productsLoading,
      isError: productsError,
    } = useQuery({
      queryKey: ["products", "featured"],
      queryFn: () =>
        productService.getProducts({
          page: 0,
          size: 8,
          sort: "id,desc",
        }),
    });
  
    // ============================================================
    // CATEGORIES
    // ============================================================
  
    const {
      data: categories,
      isLoading: categoriesLoading,
      isError: categoriesError,
    } = useQuery({
      queryKey: ["categories"],
      queryFn: categoryService.getCategories,
    });
  
    const products = productData?.content ?? [];
  
    return (
      <div className="home-page">
        {/* ======================================================
            HERO
        ====================================================== */}
  
        <section className="hero-section">
          <div className="hero-content">
            <p className="eyebrow">CURATED FOR EVERYDAY LIFE</p>
  
            <h1>
              Find something
              <br />
              you'll love.
            </h1>
  
            <p className="hero-description">
              Discover thoughtfully selected products designed to make
              everyday living a little better.
            </p>
  
            <div className="hero-actions">
              <a href="#products" className="primary-button">
                Shop now
                <ArrowRight size={18} />
              </a>
  
              <a href="#categories" className="secondary-button">
                Explore categories
              </a>
            </div>
          </div>
  
          <div className="hero-visual">
            <div className="hero-card hero-card-main">
              <span>NEW COLLECTION</span>
            </div>
  
            <div className="hero-card hero-card-small">
              <span>EVERYDAY ESSENTIALS</span>
            </div>
          </div>
        </section>
  
        {/* ======================================================
            TRUST FEATURES
        ====================================================== */}
  
        <section className="trust-section">
          <div className="trust-item">
            <ShieldCheck size={22} />
  
            <div>
              <strong>Secure payments</strong>
              <span>Protected checkout</span>
            </div>
          </div>
  
          <div className="trust-item">
            <Truck size={22} />
  
            <div>
              <strong>Fast delivery</strong>
              <span>Delivered to your door</span>
            </div>
          </div>
  
          <div className="trust-item">
            <RotateCcw size={22} />
  
            <div>
              <strong>Easy returns</strong>
              <span>Simple return process</span>
            </div>
          </div>
  
          <div className="trust-item">
            <Headphones size={22} />
  
            <div>
              <strong>Dedicated support</strong>
              <span>We're here to help</span>
            </div>
          </div>
        </section>
  
        {/* ======================================================
            CATEGORIES
        ====================================================== */}
  
        <section className="section" id="categories">
          <div className="section-heading">
            <div>
              <p className="eyebrow">EXPLORE</p>
  
              <h2>Shop by category</h2>
            </div>
          </div>
  
          {categoriesLoading && (
            <div className="category-loading">
              Loading categories...
            </div>
          )}
  
          {categoriesError && (
            <div className="products-error">
              <h3>Unable to load categories</h3>
  
              <p>
                Please make sure the backend is running and try again.
              </p>
            </div>
          )}
  
          {!categoriesLoading &&
            !categoriesError &&
            categories &&
            categories.length === 0 && (
              <div className="products-error">
                <h3>No categories available</h3>
  
                <p>
                  Categories will appear here once they are added.
                </p>
              </div>
            )}
  
          {!categoriesLoading &&
            !categoriesError &&
            categories &&
            categories.length > 0 && (
              <div className="category-grid">
                {categories.map((category) => (
                  <Link
                    to={`/?categoryId=${category.id}`}
                    className="category-card"
                    key={category.id}
                  >
                    <div className="category-image">
                      <span>
                        {category.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
  
                    <div className="category-content">
                      <h3>{category.name}</h3>
  
                      {category.description && (
                        <p>{category.description}</p>
                      )}
  
                      <span className="category-link">
                        Explore
                        <ArrowRight size={15} />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
        </section>
  
        {/* ======================================================
            FEATURED PRODUCTS
        ====================================================== */}
  
        <section
          className="section products-section"
          id="products"
        >
          <div className="section-heading">
            <div>
              <p className="eyebrow">HANDPICKED</p>
  
              <h2>Featured products</h2>
            </div>
  
            <Link to="/products" className="text-link">
              View all
              <ArrowRight size={16} />
            </Link>
          </div>
  
          {productsLoading && (
            <div className="products-loading">
              Loading products...
            </div>
          )}
  
          {productsError && (
            <div className="products-error">
              <h3>Unable to load products</h3>
  
              <p>
                Please make sure the backend is running and try again.
              </p>
            </div>
          )}
  
          {!productsLoading &&
            !productsError &&
            products.length === 0 && (
              <div className="products-error">
                <h3>No products found</h3>
  
                <p>
                  We couldn't find any products right now.
                </p>
              </div>
            )}
  
          {!productsLoading &&
            !productsError &&
            products.length > 0 && (
              <ProductGrid products={products} />
            )}
        </section>
  
        {/* ======================================================
            CALL TO ACTION
        ====================================================== */}
  
        <section className="cta-section">
          <div>
            <p className="eyebrow">YOUR NEXT FAVORITE</p>
  
            <h2>
              Good products.
              <br />
              Simple experience.
            </h2>
  
            <p>
              Browse our collection and discover something made for you.
            </p>
  
            <a href="#products" className="primary-button">
              Start shopping
              <ArrowRight size={18} />
            </a>
          </div>
        </section>
      </div>
    );
  }