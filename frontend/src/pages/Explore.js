import React, { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import "../styles/explore.css";

const Explore = () => {
  const [posts, setPosts] = useState([]);
  const [activeTab, setActiveTab] = useState("grid");

  // Posts de démonstration pour Explore
  const demoPosts = [
    {
      id: 1,
      image:
        "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400",
      likes: 245,
      type: "image",
    },
    {
      id: 2,
      image:
        "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400",
      likes: 892,
      type: "image",
    },
    {
      id: 3,
      image:
        "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400",
      likes: 156,
      type: "image",
    },
    {
      id: 4,
      image:
        "https://images.unsplash.com/photo-1517849845537-4d257902454a?w=400",
      likes: 445,
      type: "image",
    },
    {
      id: 5,
      image:
        "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400",
      likes: 789,
      type: "image",
    },
    {
      id: 6,
      image:
        "https://images.unsplash.com/photo-1515378791036-0648a3ef77b2?w=400",
      likes: 234,
      type: "image",
    },
    {
      id: 7,
      image:
        "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=400",
      likes: 567,
      type: "image",
    },
    {
      id: 8,
      image:
        "https://images.unsplash.com/photo-1518611012118-696072aa579a?w=400",
      likes: 123,
      type: "image",
    },
    {
      id: 9,
      image:
        "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=400",
      likes: 890,
      type: "image",
    },
    {
      id: 10,
      image:
        "https://images.unsplash.com/photo-1493238792000-8113da705763?w=400",
      likes: 345,
      type: "image",
    },
    {
      id: 11,
      image:
        "https://images.unsplash.com/photo-1507608616759-54f48f0af0ee?w=400",
      likes: 678,
      type: "image",
    },
    {
      id: 12,
      image:
        "https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=400",
      likes: 234,
      type: "image",
    },
  ];

  useEffect(() => {
    setPosts(demoPosts);
  }, []);

  return (
    <div className="explore-container">
      <Sidebar />

      <div className="explore-main">
        {/* Explore Header */}
        <div className="explore-header">
          <div className="search-bar">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              placeholder="Rechercher"
              className="search-input"
            />
          </div>
        </div>

        {/* Tabs */}
        <div className="explore-tabs">
          <button
            className={`explore-tab ${activeTab === "grid" ? "active" : ""}`}
            onClick={() => setActiveTab("grid")}
          >
            <span className="tab-icon">▦</span>
            PUBLICATIONS
          </button>
          <button
            className={`explore-tab ${activeTab === "reels" ? "active" : ""}`}
            onClick={() => setActiveTab("reels")}
          >
            <span className="tab-icon">▶</span>
            REELS
          </button>
          <button
            className={`explore-tab ${activeTab === "tags" ? "active" : ""}`}
            onClick={() => setActiveTab("tags")}
          >
            <span className="tab-icon">☻</span>
            Marques
          </button>
        </div>

        {/* Grid */}
        <div className="explore-grid">
          {posts.map((post) => (
            <div key={post.id} className="explore-post-item">
              <img src={post.image} alt={`Explore ${post.id}`} />
              <div className="explore-post-overlay">
                <div className="overlay-stats">
                  <span>❤️ {post.likes.toLocaleString()}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Suggested Accounts */}
        <div className="suggested-accounts">
          <h3>Suggestions pour vous</h3>
          <div className="accounts-list">
            {[
              {
                username: "travel_diaries",
                avatar: "https://i.pravatar.cc/150?img=20",
                reason: "Populaire",
              },
              {
                username: "food_lover",
                avatar: "https://i.pravatar.cc/150?img=25",
                reason: "Nouveau",
              },
              {
                username: "tech_news",
                avatar: "https://i.pravatar.cc/150?img=30",
                reason: "Suggéré pour vous",
              },
            ].map((account) => (
              <div key={account.username} className="account-item">
                <img
                  src={account.avatar}
                  alt={account.username}
                  className="account-avatar"
                />
                <div className="account-info">
                  <span className="account-username">{account.username}</span>
                  <span className="account-reason">{account.reason}</span>
                </div>
                <button className="follow-btn">Suivre</button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Explore;
