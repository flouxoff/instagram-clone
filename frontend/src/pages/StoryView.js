import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import "../styles/stories.css";

const StoryView = () => {
  const { username } = useParams();
  const [stories, setStories] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Stories de démonstration
  const demoStories = [
    {
      id: 1,
      user: {
        username: "marie_curie",
        avatar: "https://i.pravatar.cc/150?img=5",
        isOnline: true,
      },
      media:
        "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1080",
      mediaType: "image",
      caption: "Lever de soleil magique! 🌅",
      createdAt: "2h",
      viewers: 150,
    },
    {
      id: 2,
      user: {
        username: "marie_curie",
        avatar: "https://i.pravatar.cc/150?img=5",
        isOnline: true,
      },
      media:
        "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1080",
      mediaType: "image",
      caption: "Vacances plage 🏖️",
      createdAt: "2h",
      viewers: 145,
    },
    {
      id: 3,
      user: {
        username: "marie_curie",
        avatar: "https://i.pravatar.cc/150?img=5",
        isOnline: true,
      },
      media:
        "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1080",
      mediaType: "image",
      caption: "Délicieux burger 🍔",
      createdAt: "2h",
      viewers: 140,
    },
  ];

  useEffect(() => {
    setStories(demoStories);
  }, [username]);

  // Progress bar animation
  useEffect(() => {
    if (isPaused) return;

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          handleNext();
          return 0;
        }
        return prev + 1;
      });
    }, 50); // 5 seconds total per story

    return () => clearInterval(interval);
  }, [currentIndex, isPaused]);

  const handleNext = () => {
    if (currentIndex < stories.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setProgress(0);
    } else {
      // Fermer et revenir en arrière
      window.history.back();
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
      setProgress(0);
    }
  };

  const handleClose = () => {
    window.history.back();
  };

  const currentStory = stories[currentIndex];

  return (
    <div className="story-view-container">
      <Sidebar />

      <div className="story-view-main">
        <div className="story-viewer">
          {/* Progress Bars */}
          <div className="story-progress-bars">
            {stories.map((story, index) => (
              <div key={story.id} className="progress-bar-container">
                <div
                  className={`progress-bar ${index < currentIndex ? "completed" : ""} ${index === currentIndex ? "active" : ""}`}
                  style={{
                    width:
                      index === currentIndex
                        ? `${progress}%`
                        : index < currentIndex
                          ? "100%"
                          : "0%",
                  }}
                ></div>
              </div>
            ))}
          </div>

          {/* Story Header */}
          <div className="story-header">
            <div className="story-user-info">
              <img
                src={currentStory?.user.avatar}
                alt=""
                className="story-user-avatar"
              />
              <div className="story-user-details">
                <Link
                  to={`/${currentStory?.user.username}`}
                  className="story-username"
                >
                  {currentStory?.user.username}
                </Link>
                <span className="story-time">{currentStory?.createdAt}</span>
              </div>
            </div>
            <button className="story-close-btn" onClick={handleClose}>
              ✕
            </button>
          </div>

          {/* Story Media */}
          <div
            className="story-media"
            onClick={handleNext}
            onMouseDown={() => setIsPaused(true)}
            onMouseUp={() => setIsPaused(false)}
            onMouseLeave={() => setIsPaused(false)}
          >
            {currentStory?.mediaType === "video" ? (
              <video
                src={currentStory.media}
                autoPlay
                muted
                className="story-media-content"
              />
            ) : (
              <img
                src={currentStory.media}
                alt="Story"
                className="story-media-content"
              />
            )}

            {/* Navigation Areas */}
            <div
              className="story-nav-left"
              onClick={(e) => {
                e.stopPropagation();
                handlePrev();
              }}
            ></div>
            <div
              className="story-nav-right"
              onClick={(e) => {
                e.stopPropagation();
                handleNext();
              }}
            ></div>
          </div>

          {/* Story Caption */}
          {currentStory?.caption && (
            <div className="story-caption">
              <p>{currentStory.caption}</p>
            </div>
          )}

          {/* Story Actions */}
          <div className="story-actions">
            <input
              type="text"
              placeholder="Envoyer un message"
              className="story-reply-input"
            />
            <button className="story-action-btn">❤️</button>
            <button className="story-action-btn">➢</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StoryView;
