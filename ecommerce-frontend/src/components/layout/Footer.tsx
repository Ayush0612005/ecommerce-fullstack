import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="site-footer">

      <div className="container footer-content">

        <div className="footer-brand">

          <Link
            to="/"
            className="footer-logo"
          >
            ECOMMERCE
          </Link>

          <p>
            A simple, reliable shopping experience
            designed around you.
          </p>

        </div>

        <div className="footer-column">

          <h3>Shop</h3>

          <Link to="/">
            All products
          </Link>

          <Link to="/">
            Categories
          </Link>

        </div>

        <div className="footer-column">

          <h3>Account</h3>

          <Link to="/account">
            My account
          </Link>

          <Link to="/orders">
            My orders
          </Link>

          <Link to="/addresses">
            Addresses
          </Link>

        </div>

        <div className="footer-column">

          <h3>Help</h3>

          <Link to="/">
            Contact
          </Link>

          <Link to="/">
            Shipping
          </Link>

          <Link to="/">
            Returns
          </Link>

        </div>

      </div>

      <div className="footer-bottom">

        <div className="container">

          © {new Date().getFullYear()} ECOMMERCE.
          All rights reserved.

        </div>

      </div>

    </footer>
  );
}