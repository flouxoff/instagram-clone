import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import Sidebar from "../components/Sidebar";
import Feed from "../components/Feed";
import RightSidebar from "../components/RightSidebar";
import "../styles/home.css";

const Home = () => {
  const { user, loading } = useAuth();
  const [posts, setPosts] = useState([]);
  const [stories, setStories] = useState([]);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    // Charger les posts et stories
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoadingPosts(true);
      // Simuler le chargement des données
      // Dans une vraie app, on utiliserait l'API
      setTimeout(() => {
        setLoadingPosts(false);
      }, 1000);
    } catch (err) {
      setError("Erreur lors du chargement du feed");
      setLoadingPosts(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="home-container">
      <Sidebar />
      <div className="home-main">
        <Feed
          posts={posts}
          loading={loadingPosts}
          error={error}
          onRefresh={fetchData}
        />
      </div>
      <RightSidebar className="hide-mobile" />
    </div>
  );
};

export default Home;
