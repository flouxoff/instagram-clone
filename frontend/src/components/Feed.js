import React from "react";
import StoryCircle from "./StoryCircle";
import Post from "./Post";

const Feed = ({ posts, loading, error, onRefresh }) => {
  // Données de démonstration pour les stories
  const stories = [
    { id: 1, username: "votre_story", avatar: null, isOwn: true },
    {
      id: 2,
      username: "alexandre_durand",
      avatar: "https://i.pravatar.cc/150?img=1",
    },
    {
      id: 3,
      username: "marie_curie",
      avatar: "https://i.pravatar.cc/150?img=5",
    },
    {
      id: 4,
      username: "pierre_dupont",
      avatar: "https://i.pravatar.cc/150?img=3",
    },
    {
      id: 5,
      username: "sophie_turner",
      avatar: "https://i.pravatar.cc/150?img=9",
    },
    { id: 6, username: "john_doe", avatar: "https://i.pravatar.cc/150?img=7" },
    {
      id: 7,
      username: "emma_watson",
      avatar: "https://i.pravatar.cc/150?img=11",
    },
    {
      id: 8,
      username: "mike_ross",
      avatar: "https://i.pravatar.cc/150?img=13",
    },
  ];

  // Posts de démonstration
  const demoPosts = [
    {
      id: 1,
      user: {
        username: "alexandre_durand",
        avatar: "https://i.pravatar.cc/150?img=1",
        verified: false,
      },
      image:
        "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800",
      caption: "Superbe lever de soleil 🌅 #nature #sunrise",
      likes: 245,
      comments: 32,
      time: "2h",
    },
    {
      id: 2,
      user: {
        username: "marie_curie",
        avatar: "https://i.pravatar.cc/150?img=5",
        verified: true,
      },
      image:
        "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800",
      caption: "Vacances bien méritées! 🏖️🌴",
      likes: 892,
      comments: 156,
      time: "5h",
    },
    {
      id: 3,
      user: {
        username: "pierre_dupont",
        avatar: "https://i.pravatar.cc/150?img=3",
        verified: false,
      },
      image:
        "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800",
      caption: "Le meilleur burger de la ville! 🍔",
      likes: 156,
      comments: 23,
      time: "8h",
    },
  ];

  const displayPosts = posts.length > 0 ? posts : demoPosts;

  if (loading) {
    return (
      <div className="feed-loading">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="feed">
      {/* Stories */}
      <div className="feed-stories">
        {stories.map((story) => (
          <StoryCircle key={story.id} story={story} />
        ))}
      </div>

      {/* Posts */}
      <div className="feed-posts">
        {displayPosts.map((post) => (
          <Post key={post.id} post={post} />
        ))}
      </div>

      {error && (
        <div className="feed-error">
          <p>{error}</p>
          <button onClick={onRefresh} className="btn btn-secondary">
            Réessayer
          </button>
        </div>
      )}
    </div>
  );
};

export default Feed;
