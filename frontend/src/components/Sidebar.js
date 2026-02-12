import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "../styles/sidebar.css";

const Sidebar = () => {
  const { user, logout } = useAuth();
  const [showDropdown, setShowDropdown] = useState(false);

  const navItems = [
    { icon: "🏠", label: "Accueil", path: "/" },
    { icon: "🔍", label: "Recherche", path: "/explore" },
    { icon: "❤️", label: "Notifications", path: "/notifications" },
    { icon: "➕", label: "Créer", path: "/create" },
    { icon: "💬", label: "Messages", path: "/messages" },
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <Link to="/" className="sidebar-logo">
          <img
            src="https://www.instagram.com/static/images/web/mobile_nav_type_logo.png/735145cfe0a4.png"
            alt="Instagram"
          />
        </Link>
      </div>

      <nav className="sidebar-nav">
        {navItems.map((item) => (
          <Link key={item.path} to={item.path} className="sidebar-item">
            <span className="sidebar-icon">{item.icon}</span>
            <span className="sidebar-label hide-mobile">{item.label}</span>
          </Link>
        ))}

        <button
          className="sidebar-item"
          onClick={() => setShowDropdown(!showDropdown)}
        >
          <div className="sidebar-avatar">
            <img
              src={user?.profilePicture || "https://via.placeholder.com/32"}
              alt={user?.username}
            />
          </div>
          <span className="sidebar-label hide-mobile">
            {user?.username}
            <span className="dropdown-arrow">▼</span>
          </span>
        </button>

        {showDropdown && (
          <div className="sidebar-dropdown">
            <Link to={`/${user?.username}`} className="dropdown-item">
              <span>👤</span> Voir le profil
            </Link>
            <Link to="/saved" className="dropdown-item">
              <span>🔖</span> Enregistrements
            </Link>
            <Link to="/settings" className="dropdown-item">
              <span>⚙️</span> Paramètres
            </Link>
            <button onClick={logout} className="dropdown-item danger">
              <span>🚪</span> Déconnexion
            </button>
          </div>
        )}
      </nav>

      <div className="sidebar-footer hide-mobile">
        <button className="sidebar-item">
          <span className="sidebar-icon">☰</span>
          <span className="sidebar-label">Plus</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
