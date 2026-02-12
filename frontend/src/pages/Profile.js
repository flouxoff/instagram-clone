import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Sidebar from "../components/Sidebar";
import "../styles/profile.css";

const Profile = () => {
  const { username } = useParams();
  const { user: currentUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [activeTab, setActiveTab] = useState("posts");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfile();
  }, [username]);

  const fetchProfile = async () => {
    setLoading(true);
    // Simuler le chargement
    setTimeout(() => {
      setProfile({
        username: username || currentUser?.username,
        fullName: "Nom Complet",
        bio: "Bienvenue sur mon profil Instagram Clone! 📸",
        postsCount: 12,
        followersCount: 1500,
        followingCount: 250,
        profilePicture: "https://i.pravatar.cc/150?img=12",
        privateAccount: false,
        verified: false,
        website: "https://example.com",
      });

      // Posts de démonstration
      setPosts([
        {
          id: 1,
          image:
            "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400",
        },
        {
          id: 2,
          image:
            "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400",
        },
        {
          id: 3,
          image:
            "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400",
        },
        {
          id: 4,
          image:
            "https://images.unsplash.com/photo-1517849845537-4d257902454a?w=400",
        },
        {
          id: 5,
          image:
            "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400",
        },
        {
          id: 6,
          image:
            "https://images.unsplash.com/photo-1515378791036-0648a3ef77b2?w=400",
        },
      ]);

      setLoading(false);
    }, 500);
  };

  const isOwnProfile = username === currentUser?.username || !username;

  if (loading) {
    return (
      <div className="profile-loading">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="profile-container">
      <Sidebar />

      <div className="profile-main">
        {/* Profile Header */}
        <div className="profile-header">
          <div className="profile-picture-section">
            <div className="profile-picture">
              <img src={profile.profilePicture} alt={profile.username} />
            </div>
          </div>

          <div className="profile-info">
            <div className="profile-header-top">
              <h1 className="profile-username">{profile.username}</h1>
              <div className="profile-actions">
                {isOwnProfile ? (
                  <button className="btn btn-secondary">
                    Modifier le profil
                  </button>
                ) : (
                  <>
                    <button className="btn btn-primary">Suivre</button>
                    <button className="btn btn-secondary">Message</button>
                  </>
                )}
                <button className="btn btn-secondary">▼</button>
              </div>
            </div>

            <div className="profile-stats">
              <div className="stat-item">
                <span className="stat-count">{profile.postsCount}</span>
                <span className="stat-label">publications</span>
              </div>
              <div className="stat-item">
                <span className="stat-count">
                  {profile.followersCount.toLocaleString()}
                </span>
                <span className="stat-label">abonnés</span>
              </div>
              <div className="stat-item">
                <span className="stat-count">{profile.followingCount}</span>
                <span className="stat-label">abonnements</span>
              </div>
            </div>

            <div className="profile-details">
              <h2 className="profile-fullname">{profile.fullName}</h2>
              <p className="profile-bio">{profile.bio}</p>
              {profile.website && (
                <a
                  href={profile.website}
                  className="profile-website"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {profile.website}
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Stories Highlight */}
        {isOwnProfile && (
          <div className="profile-highlights">
            <div className="highlight-item">
              <div className="highlight-circle">
                <span>+</span>
              </div>
              <span className="highlight-label">Nouveau</span>
            </div>
            {["Vacances", "Food", "Sport"].map((label, index) => (
              <div key={index} className="highlight-item">
                <div className="highlight-circle">
                  <img
                    src={`https://i.pravatar.cc/150?img=${index + 20}`}
                    alt={label}
                  />
                </div>
                <span className="highlight-label">{label}</span>
              </div>
            ))}
          </div>
        )}

        {/* Profile Tabs */}
        <div className="profile-tabs">
          <button
            className={`profile-tab ${activeTab === "posts" ? "active" : ""}`}
            onClick={() => setActiveTab("posts")}
          >
            <span className="tab-icon">▦</span>
            <span className="tab-label hide-mobile">PUBLICATIONS</span>
          </button>
          <button
            className={`profile-tab ${activeTab === "saved" ? "active" : ""}`}
            onClick={() => setActiveTab("saved")}
          >
            <span className="tab-icon">🔖</span>
            <span className="tab-label hide-mobile">ENREGISTRÉS</span>
          </button>
          <button
            className={`profile-tab ${activeTab === "tagged" ? "active" : ""}`}
            onClick={() => setActiveTab("tagged")}
          >
            <span className="tab-icon">☺</span>
            <span className="tab-label hide-mobile">IDENTIFIÉS</span>
          </button>
        </div>

        {/* Posts Grid */}
        <div className="profile-posts">
          {posts.map((post) => (
            <div key={post.id} className="profile-post-item">
              <img src={post.image} alt={`Post ${post.id}`} />
              <div className="profile-post-overlay">
                <div className="overlay-stats">
                  <span>❤️ {Math.floor(Math.random() * 1000)}</span>
                  <span>💬 {Math.floor(Math.random() * 50)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Profile;
