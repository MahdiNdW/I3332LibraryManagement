import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand">
          <span className="brand-icon">📚</span>
          <span className="brand-text">CityLib</span>
        </Link>

        <div className={`navbar-links ${menuOpen ? "open" : ""}`}>
          <Link
            to="/books"
            className={`nav-link ${isActive("/books") ? "active" : ""}`}
            onClick={() => setMenuOpen(false)}
          >
            Browse Books
          </Link>

          {user && (
            <>
              <Link
                to="/my-borrows"
                className={`nav-link ${
                  isActive("/my-borrows") ? "active" : ""
                }`}
                onClick={() => setMenuOpen(false)}
              >
                My Loans
              </Link>

              <Link
                to="/wishlist"
                className={`nav-link ${
                  isActive("/wishlist") ? "active" : ""
                }`}
                onClick={() => setMenuOpen(false)}
              >
                ❤️ Wishlist
              </Link>

              <Link
                to="/stats"
                className={`nav-link ${isActive("/stats") ? "active" : ""}`}
                onClick={() => setMenuOpen(false)}
              >
                📊 Stats
              </Link>
            </>
          )}

          {isAdmin && (
            <Link
              to="/admin"
              className={`nav-link ${isActive("/admin") ? "active" : ""}`}
              onClick={() => setMenuOpen(false)}
            >
              Admin
            </Link>
          )}
        </div>

        <div className="navbar-actions">
          {user ? (
            <div className="user-menu">
              <div className="user-avatar">
                {user.name?.charAt(0).toUpperCase()}
              </div>
              <span className="user-name">{user.name}</span>
              <button className="btn-logout" onClick={handleLogout}>
                Sign out
              </button>
            </div>
          ) : (
            <div className="auth-links">
              <Link to="/login" className="btn-outline">
                Sign in
              </Link>
              <Link to="/register" className="btn-primary">
                Register
              </Link>
            </div>
          )}
        </div>

        <button
          className="hamburger"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          <span />
          <span />
          <span />
        </button>
      </div>
    </nav>
  );
}