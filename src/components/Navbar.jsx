import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  CartIcon,
  CloseIcon,
  LeafIcon,
  LogoutIcon,
  MenuIcon,
  PackageIcon,
  PinIcon,
  TrashIcon,
  UserIcon,
} from "./Icons";

const NAV_LINKS = [
  { to: "/", label: "Home", end: true },
  { to: "/products", label: "Products" },
  { to: "/#benefits", label: "Benefits", hash: true },
  { to: "/about", label: "About Us" },
  { to: "/faq", label: "FAQ" },
  { to: "/contact", label: "Contact Us" },
];

function Navbar({ cartCount, loggedInCustomer, onLogout }) {
  const navigate = useNavigate();
  const [profileOpen, setProfileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenus = () => {
    setProfileOpen(false);
    setMenuOpen(false);
  };

  const goTo = (path) => {
    closeMenus();
    navigate(path);
  };

  return (
    <>
      <div className="announcement-bar">
        <span>
          <LeafIcon className="announcement-icon" /> Naturally Inspired
        </span>
        <span>Premium Moringa</span>
        <span>Pure Goodness</span>
      </div>

      <nav className="navbar" aria-label="Main navigation">
        <Link className="navbar-logo" to="/" onClick={closeMenus}>
          <img src="/images/logo.jpg" alt="Vana Sattvik" />
        </Link>

        <div
          id="primary-navigation"
          className={`nav-links${menuOpen ? " open" : ""}`}
        >
          {NAV_LINKS.map((link) =>
            link.hash ? (
              <Link key={link.to} to={link.to} onClick={closeMenus}>
                {link.label}
              </Link>
            ) : (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                onClick={closeMenus}
              >
                {link.label}
              </NavLink>
            )
          )}
        </div>

        <div className="navbar-actions">
          <Link
            className="cart-button"
            to="/cart"
            onClick={closeMenus}
            aria-label={`Shopping cart${cartCount > 0 ? `, ${cartCount} items` : ""}`}
          >
            <CartIcon />
            {cartCount > 0 && (
              <span className="cart-count">{cartCount}</span>
            )}
          </Link>

          {loggedInCustomer ? (
            <div className="profile-menu">
              <button
                type="button"
                className="profile-button"
                onClick={() => {
                  setMenuOpen(false);
                  setProfileOpen((open) => !open);
                }}
                aria-label="Open customer profile menu"
                aria-expanded={profileOpen}
              >
                <UserIcon />
              </button>

              {profileOpen && (
                <div className="profile-dropdown">
                  <div className="profile-dropdown-header">
                    <strong>{loggedInCustomer.fullName}</strong>
                    <span>{loggedInCustomer.email}</span>
                  </div>

                  <button type="button" onClick={() => goTo("/profile")}>
                    <UserIcon width={16} height={16} /> My Profile
                  </button>
                  <button type="button" onClick={() => goTo("/orders")}>
                    <PackageIcon /> My Orders
                  </button>
                  <button type="button" onClick={() => goTo("/addresses")}>
                    <PinIcon /> My Addresses
                  </button>

                  <div className="profile-dropdown-divider" />

                  <button
                    type="button"
                    className="profile-logout"
                    onClick={() => {
                      closeMenus();
                      onLogout();
                    }}
                  >
                    <LogoutIcon /> Logout
                  </button>

                  <button
                    type="button"
                    className="profile-delete"
                    onClick={() => goTo("/delete-account")}
                  >
                    <TrashIcon /> Delete My Account
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link className="nav-login-button" to="/welcome" onClick={closeMenus}>
              <UserIcon width={16} height={16} /> Login
            </Link>
          )}

          <button
            type="button"
            className="nav-menu-toggle"
            onClick={() => {
              setProfileOpen(false);
              setMenuOpen((open) => !open);
            }}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="primary-navigation"
          >
            {menuOpen ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </nav>
    </>
  );
}

export default Navbar;
