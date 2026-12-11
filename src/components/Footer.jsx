import { Link } from "react-router-dom";

function Footer({ loggedInCustomer, onLogout }) {
  return (
    <footer className="footer">
      <div className="footer-logo">
        <img src="/images/logo.jpg" alt="Vana Sattvik" />
      </div>
      <nav className="footer-links" aria-label="Footer navigation">
        <Link to="/">Home</Link>
        <Link to="/products">Products</Link>
        <Link to="/#benefits">Benefits</Link>
        <Link to="/about">About Us</Link>
        <Link to="/faq">FAQ</Link>
        <Link to="/contact">Contact Us</Link>
        {loggedInCustomer ? (
          <button type="button" onClick={onLogout}>
            Logout
          </button>
        ) : (
          <Link to="/welcome">Login</Link>
        )}
      </nav>
      <p>© 2026 Vana Sattvik. All rights reserved.</p>
    </footer>
  );
}

export default Footer;
