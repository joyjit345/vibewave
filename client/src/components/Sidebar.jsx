
import { useNavigate, useLocation } from "react-router-dom";

import {
  Home,
  Compass,
  Smile,
  Library,
  Heart,
  Users,
  BarChart3,
  Timer,
  Music2
} from "lucide-react";

function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    {
      name: "Home",
      icon: Home,
      path: "/"
    },
    {
      name: "Discover",
      icon: Compass,
      path: "/discover"
    },
    {
      name: "Mood Station",
      icon: Smile,
      path: "/mood-station"
    },
    {
      name: "Your Library",
      icon: Library,
      path: "/library"
    },
    {
      name: "Favorites",
      icon: Heart,
      path: "/favorites"
    },
    {
      name: "Social Feed",
      icon: Users,
      path: "/social-feed"
    },
    {
      name: "Statistics",
      icon: BarChart3,
      path: "/statistics"
    },
    {
      name: "Focus Mode",
      icon: Timer,
      path: "/focus-mode"
    }
  ];

  const isActive = (path) => {
    if (path === "/") {
      return location.pathname === "/";
    }

    return (
      location.pathname === path ||
      location.pathname.startsWith(`${path}/`)
    );
  };

  return (
    <aside className="sidebar">

      {/* BRAND */}
      <div
        className="brand"
        onClick={() => navigate("/")}
        role="button"
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            navigate("/");
          }
        }}
      >
        <div className="brand-icon">
          <Music2 size={27} />
        </div>

        <h2>VibeWave</h2>
      </div>

      {/* MENU LABEL */}
      <p className="menu-label">MENU</p>

      {/* NAVIGATION */}
      <nav className="sidebar-menu">

        {menuItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.path);

          return (
            <button
              key={item.name}
              type="button"
              className={`menu-item ${active ? "active" : ""}`}
              onClick={() => navigate(item.path)}
              aria-current={active ? "page" : undefined}
            >
              <Icon size={20} />

              <span>{item.name}</span>

              {item.name === "Social Feed" && (
                <span className="sidebar-new-badge">
                  NEW
                </span>
              )}
            </button>
          );
        })}

      </nav>

      {/* FOOTER */}
      <div className="sidebar-footer">
        <p>♫ Your music, your mood.</p>
        <span>Made for music lovers</span>
      </div>

    </aside>
  );
}

export default Sidebar;
