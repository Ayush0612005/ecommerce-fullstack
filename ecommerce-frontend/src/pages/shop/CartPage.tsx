import {
    ArrowLeft,
    ArrowRight,
    Minus,
    Plus,
    ShoppingBag,
    Trash2,
  } from "lucide-react";
  import { Link } from "react-router-dom";
  
  import { useCart } from "../../hooks/useCart";
  
  export default function CartPage() {
    const {
      cart,
      isLoading,
      isError,
  
      updateCartItem,
      isUpdatingCartItem,
  
      removeCartItem,
      isRemovingCartItem,
  
      clearCart,
      isClearingCart,
    } = useCart();
  
    /*
     * =========================================================
     * LOADING
     * =========================================================
     */
  
    if (isLoading) {
      return (
        <main className="cart-page">
          <div className="cart-container">
            <div className="cart-loading">
              Loading your cart...
            </div>
          </div>
        </main>
      );
    }
  
    /*
     * =========================================================
     * ERROR
     * =========================================================
     */
  
    if (isError) {
      return (
        <main className="cart-page">
          <div className="cart-container">
            <div className="cart-error">
              <h1>Unable to load your cart</h1>
  
              <p>
                Something went wrong while loading your
                shopping cart.
              </p>
  
              <Link
                to="/products"
                className="primary-button"
              >
                Continue shopping
                <ArrowRight size={18} />
              </Link>
            </div>
          </div>
        </main>
      );
    }
  
    const items = cart?.items ?? [];
  
    /*
     * =========================================================
     * EMPTY CART
     * =========================================================
     */
  
    if (items.length === 0) {
      return (
        <main className="cart-page">
          <div className="cart-container">
  
            <div className="cart-header">
              <p className="eyebrow">
                YOUR CART
              </p>
  
              <h1>
                Your cart is empty.
              </h1>
  
              <p>
                Looks like you haven't added anything
                to your cart yet.
              </p>
            </div>
  
            <div className="empty-cart">
  
              <div className="empty-cart-icon">
                <ShoppingBag size={32} />
              </div>
  
              <h2>
                Nothing here yet
              </h2>
  
              <p>
                Explore our collection and find
                something you'll love.
              </p>
  
              <Link
                to="/products"
                className="primary-button"
              >
                Start shopping
                <ArrowRight size={18} />
              </Link>
  
            </div>
  
          </div>
        </main>
      );
    }
  
    /*
     * =========================================================
     * CART
     * =========================================================
     */
  
    const handleDecrease = async (
      cartItemId: number,
      quantity: number
    ) => {
      if (quantity <= 1) {
        return;
      }
  
      await updateCartItem({
        cartItemId,
        data: {
          quantity: quantity - 1,
        },
      });
    };
  
    const handleIncrease = async (
      cartItemId: number,
      quantity: number
    ) => {
      await updateCartItem({
        cartItemId,
        data: {
          quantity: quantity + 1,
        },
      });
    };
  
    return (
      <main className="cart-page">
  
        <div className="cart-container">
  
          {/* =================================================
              HEADER
          ================================================= */}
  
          <div className="cart-header">
  
            <div>
              <p className="eyebrow">
                YOUR CART
              </p>
  
              <h1>
                Shopping cart.
              </h1>
  
              <p>
                Review your items before checkout.
              </p>
            </div>
  
            <Link
              to="/products"
              className="cart-continue-link"
            >
              <ArrowLeft size={16} />
              Continue shopping
            </Link>
  
          </div>
  
          {/* =================================================
              CART CONTENT
          ================================================= */}
  
          <div className="cart-layout">
  
            {/* =================================================
                ITEMS
            ================================================= */}
  
            <section className="cart-items-section">
  
              <div className="cart-items-header">
  
                <span>
                  {cart?.totalItems ?? 0}{" "}
                  {cart?.totalItems === 1
                    ? "item"
                    : "items"}
                </span>
  
                <button
                  type="button"
                  className="cart-clear-button"
                  onClick={() => clearCart()}
                  disabled={isClearingCart}
                >
                  <Trash2 size={15} />
  
                  {isClearingCart
                    ? "Clearing..."
                    : "Clear cart"}
                </button>
  
              </div>
  
              <div className="cart-items">
  
                {items.map((item) => (
  
                  <article
                    className="cart-item"
                    key={item.cartItemId}
                  >
  
                    {/* Product image */}
  
                    <Link
                      to={`/products/${item.productId}`}
                      className="cart-item-image"
                    >
                      {item.primaryImage ? (
                        <img
                          src={item.primaryImage}
                          alt={item.productName}
                        />
                      ) : (
                        <div className="cart-item-placeholder">
                          {item.productName
                            .charAt(0)
                            .toUpperCase()}
                        </div>
                      )}
                    </Link>
  
                    {/* Product information */}
  
                    <div className="cart-item-content">
  
                      <Link
                        to={`/products/${item.productId}`}
                        className="cart-item-name"
                      >
                        {item.productName}
                      </Link>
  
                      <p className="cart-item-price">
                        ₹
                        {item.price.toLocaleString(
                          "en-IN"
                        )}
                      </p>
  
                      {/* Quantity */}
  
                      <div className="cart-item-controls">
  
                        <div className="quantity-control">
  
                          <button
                            type="button"
                            onClick={() =>
                              handleDecrease(
                                item.cartItemId,
                                item.quantity
                              )
                            }
                            disabled={
                              item.quantity <= 1 ||
                              isUpdatingCartItem
                            }
                            aria-label="Decrease quantity"
                          >
                            <Minus size={15} />
                          </button>
  
                          <span>
                            {item.quantity}
                          </span>
  
                          <button
                            type="button"
                            onClick={() =>
                              handleIncrease(
                                item.cartItemId,
                                item.quantity
                              )
                            }
                            disabled={
                              isUpdatingCartItem
                            }
                            aria-label="Increase quantity"
                          >
                            <Plus size={15} />
                          </button>
  
                        </div>
  
                        <button
                          type="button"
                          className="cart-remove-button"
                          onClick={() =>
                            removeCartItem(
                              item.cartItemId
                            )
                          }
                          disabled={
                            isRemovingCartItem
                          }
                        >
                          <Trash2 size={15} />
  
                          {isRemovingCartItem
                            ? "Removing..."
                            : "Remove"}
                        </button>
  
                      </div>
  
                    </div>
  
                    {/* Subtotal */}
  
                    <strong className="cart-item-subtotal">
                      ₹
                      {item.subtotal.toLocaleString(
                        "en-IN"
                      )}
                    </strong>
  
                  </article>
  
                ))}
  
              </div>
  
            </section>
  
            {/* =================================================
                SUMMARY
            ================================================= */}
  
            <aside className="cart-summary">
  
              <p className="eyebrow">
                ORDER SUMMARY
              </p>
  
              <h2>
                Your order
              </h2>
  
              <div className="cart-summary-row">
  
                <span>
                  Items
                </span>
  
                <span>
                  {cart?.totalItems ?? 0}
                </span>
  
              </div>
  
              <div className="cart-summary-row">
  
                <span>
                  Subtotal
                </span>
  
                <strong>
                  ₹
                  {(
                    cart?.totalAmount ?? 0
                  ).toLocaleString("en-IN")}
                </strong>
  
              </div>
  
              <div className="cart-summary-divider" />
  
              <div className="cart-summary-total">
  
                <span>
                  Total
                </span>
  
                <strong>
                  ₹
                  {(
                    cart?.totalAmount ?? 0
                  ).toLocaleString("en-IN")}
                </strong>
  
              </div>
  
              <Link
                to="/checkout"
                className="cart-checkout-button"
              >
                Proceed to checkout
                <ArrowRight size={18} />
              </Link>
  
              <p className="cart-summary-note">
                Taxes and shipping will be calculated
                at checkout.
              </p>
  
            </aside>
  
          </div>
  
        </div>
  
      </main>
    );
  }