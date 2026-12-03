
import { useState } from "react";
import {
  Bell,
  UserCircle,
  Menu,
  X,
  Music2,
  Home,
  Compass,
  Headphones,
  LogOut,
  LogIn
} from "lucide-react";

import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import "./Navbar.css";

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);

  const navLinks = [
    {
      name: "Home",
      path: "/",
      icon: <Home size={16} />
    },
    {
      name: "Discover",
      path: "/discover",
      icon: <Compass size={16} />
    },
    {
      name: "Mood Station",
      path: "/mood-station",
      icon: <Music2 size={16} />
    },
    {
      name: "Focus Mode",
      path: "/focus-mode",
      icon: <Headphones size={16} />
    }
  ];

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate("/login");
  };

  const closeMenu = () => {
    setMenuOpen(false);
  };

  return (
    <header className="navbar-container">
      <nav className="navbar">

        {/* LOGO */}

        <Link
          to="/"
          className="navbar-logo"
          onClick={closeMenu}
        >
          <Music2 size={28} />
          <span>VibeWave</span>
        </Link>

        {/* DESKTOP NAVIGATION */}

        <div className="navbar-links">

          {navLinks.map((link) => (
            <Link
              key={link.name}
              to={link.path}
              className="navbar-link"
            >
              <span className="navbar-link-text">
                {link.name}
              </span>

              <span className="navbar-link-hover">
                {link.name}
              </span>
            </Link>
          ))}

        </div>

        {/* RIGHT SIDE ACTIONS */}

        <div className="navbar-actions">

          {/* NOTIFICATIONS */}

          <button
            className="navbar-icon-button"
            aria-label="Notifications"
            type="button"
          >
            <Bell size={20} />
            <span className="notification-dot"></span>
          </button>

          {/* USER PROFILE */}

          <div className="navbar-user">

            <UserCircle size={27} />

            {user ? (
              <>
                <span className="navbar-username">
                  {user.username}
                </span>

                <button
                  className="navbar-auth-button"
                  onClick={handleLogout}
                  type="button"
                >
                  <LogOut size={15} />
                  <span>Log Out</span>
                </button>
              </>
            ) : (
              <Link
                to="/login"
                className="navbar-auth-button"
              >
                <LogIn size={15} />
                <span>Log In</span>
              </Link>
            )}

          </div>

        </div>

        {/* MOBILE MENU BUTTON */}

        <button
          className="navbar-mobile-toggle"
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={25} /> : <Menu size={25} />}
        </button>

        {/* MOBILE MENU */}

        <div
          className={`navbar-mobile-menu ${
            menuOpen ? "show" : ""
          }`}
        >

          {navLinks.map((link) => (
            <Link
              key={link.name}
              to={link.path}
              onClick={closeMenu}
              className="navbar-mobile-link"
            >
              {link.icon}
              {link.name}
            </Link>
          ))}

          <div className="navbar-mobile-divider"></div>

          {user ? (
            <>
              <div className="navbar-mobile-user">
                <UserCircle size={22} />
                <span>{user.username}</span>
              </div>

              <button
                className="navbar-mobile-logout"
                onClick={handleLogout}
                type="button"
              >
                <LogOut size={17} />
                Log Out
              </button>
            </>
          ) : (
            <Link
              to="/login"
              onClick={closeMenu}
              className="navbar-mobile-link"
            >
              <LogIn size={17} />
              Log In
            </Link>
          )}

        </div>

      </nav>
    </header>
  );
}

export default Navbar;
