import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "../styles/rightSidebar.css";

const RightSidebar = () => {
  const { user } = useAuth();

  const suggestions = [
    {
      id: 1,
      username: "travel_diaries",
      avatar: "https://i.pravatar.cc/150?img=20",
      reason: "Suivi par marie_curie",
    },
    {
      id: 2,
      username: "food_lover",
      avatar: "https://i.pravatar.cc/150?img=25",
      reason: "Suggestions pour vous",
    },
    {
      id: 3,
      username: "tech_news",
      avatar: "https://i.pravatar.cc/150?img=30",
      reason: "Nouveau sur Instagram",
    },
    {
      id: 4,
      username: "fitness_guru",
      avatar: "https://i.pravatar.cc/150?img=35",
      reason: "Suivi par alexandre_durand",
    },
  ];

  return (
    <aside className="right-sidebar">
      {/* User Profile */}
      <div className="right-sidebar-user">
        <Link to={`/${user?.username}`} className="right-sidebar-avatar">
          <img
            src={user?.profilePicture || "https://via.placeholder.com/56"}
            alt={user?.username}
          />
        </Link>
        <div className="right-sidebar-info">
          <Link to={`/${user?.username}`} className="right-sidebar-username">
            {user?.username}
          </Link>
          <span className="right-sidebar-fullname">
            {user?.fullName || user?.username}
          </span>
        </div>
        <button className="right-sidebar-switch">Basculer</button>
      </div>

      {/* Suggestions */}
      <div className="right-sidebar-suggestions">
        <div className="suggestions-header">
          <span className="suggestions-title">Suggestions pour vous</span>
          <button className="suggestions-see-all">Voir tout</button>
        </div>

        {suggestions.map((suggestion) => (
          <div key={suggestion.id} className="suggestion-item">
            <Link to={`/${suggestion.username}`} className="suggestion-avatar">
              <img src={suggestion.avatar} alt={suggestion.username} />
            </Link>
            <div className="suggestion-info">
              <Link
                to={`/${suggestion.username}`}
                className="suggestion-username"
              >
                {suggestion.username}
              </Link>
              <span className="suggestion-reason">{suggestion.reason}</span>
            </div>
            <button className="suggestion-follow">Suivre</button>
          </div>
        ))}
      </div>

      {/* Footer Links */}
      <div className="right-sidebar-footer">
        <nav className="footer-links">
          <a href="#">À propos</a>
          <span>·</span>
          <a href="#">Aide</a>
          <span>·</span>
          <a href="#">Presse</a>
          <span>·</span>
          <a href="#">API</a>
          <span>·</span>
          <a href="#">Carrières</a>
          <span>·</span>
          <a href="#">Confidentialité</a>
          <span>·</span>
          <a href="#">Conditions</a>
          <span>·</span>
          <a href="#">Lieux</a>
          <span>·</span>
          <a href="#">Langues</a>
        </nav>
        <p>© 2024 Instagram Clone</p>
      </div>
    </aside>
  );
};

export default RightSidebar;
