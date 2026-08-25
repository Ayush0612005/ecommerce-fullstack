import {
  Heart,
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import { useState, type KeyboardEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../../hooks/useCart";

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [search, setSearch] = useState("");

  const navigate = useNavigate();

  const {
    cart,
    isLoading: cartLoading,
  } = useCart();

  const cartCount = cart?.totalItems ?? 0;

  const handleSearchSubmit = () => {
    const keyword = search.trim();

    if (!keyword) {
      navigate("/products");
      return;
    }

    navigate(
      `/products?keyword=${encodeURIComponent(keyword)}`
    );
  };

  const handleSearchKeyDown = (
    event: KeyboardEvent<HTMLInputElement>
  ) => {
    if (event.key === "Enter") {
      event.preventDefault();
      handleSearchSubmit();
    }
  };

  return (
    <header className="site-header">
      <div className="navbar">

        {/* =================================================
            LOGO
        ================================================= */}

        <Link
          to="/"
          className="navbar-logo"
          onClick={() => setMobileMenuOpen(false)}
        >
          ECOMMERCE
        </Link>

        {/* =================================================
            DESKTOP NAVIGATION
        ================================================= */}

        <nav className="navbar-links">
          <Link to="/products">
            Shop
          </Link>

          <Link to="/#categories">
            Categories
          </Link>

          <Link to="/orders">
            Orders
          </Link>
        </nav>

        {/* =================================================
            SEARCH
        ================================================= */}

        <div className="navbar-search">
          <Search size={19} />

          <input
            type="search"
            placeholder="Search products..."
            aria-label="Search products"
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
            onKeyDown={handleSearchKeyDown}
          />
        </div>

        {/* =================================================
            ACTIONS
        ================================================= */}

        <div className="navbar-actions">

          {/* Account */}

          <Link
            to="/account"
            className="navbar-icon-button"
            aria-label="Account"
          >
            <User size={21} />
          </Link>

          {/* Wishlist */}

          <Link
            to="/account"
            className="navbar-icon-button wishlist-button"
            aria-label="Wishlist"
          >
            <Heart size={21} />
          </Link>

          {/* Cart */}

          <Link
            to="/cart"
            className="navbar-icon-button cart-button"
            aria-label={`Shopping cart${
              cartCount > 0
                ? `, ${cartCount} items`
                : ""
            }`}
          >
            <ShoppingBag size={21} />

            {!cartLoading && cartCount > 0 && (
              <span className="cart-count">
                {cartCount > 99
                  ? "99+"
                  : cartCount}
              </span>
            )}
          </Link>

          {/* Avatar */}

          <Link
            to="/account"
            className="navbar-avatar"
            aria-label="Account"
          >
            A
          </Link>
        </div>

        {/* =================================================
            MOBILE MENU BUTTON
        ================================================= */}

        <button
          type="button"
          className="mobile-menu-button"
          aria-label={
            mobileMenuOpen
              ? "Close menu"
              : "Open menu"
          }
          onClick={() =>
            setMobileMenuOpen(
              (current) => !current
            )
          }
        >
          {mobileMenuOpen ? (
            <X size={22} />
          ) : (
            <Menu size={22} />
          )}
        </button>
      </div>

      {/* ===================================================
          MOBILE NAVIGATION
      =================================================== */}

      {mobileMenuOpen && (
        <div className="mobile-navigation">

          <Link
            to="/products"
            onClick={() =>
              setMobileMenuOpen(false)
            }
          >
            Shop
          </Link>

          <Link
            to="/#categories"
            onClick={() =>
              setMobileMenuOpen(false)
            }
          >
            Categories
          </Link>

          <Link
            to="/orders"
            onClick={() =>
              setMobileMenuOpen(false)
            }
          >
            Orders
          </Link>

          <Link
            to="/account"
            onClick={() =>
              setMobileMenuOpen(false)
            }
          >
            Account
          </Link>

          <Link
            to="/cart"
            onClick={() =>
              setMobileMenuOpen(false)
            }
          >
            Cart

            {cartCount > 0 && (
              <span className="mobile-cart-count">
                {cartCount}
              </span>
            )}
          </Link>
        </div>
      )}
    </header>
  );
}