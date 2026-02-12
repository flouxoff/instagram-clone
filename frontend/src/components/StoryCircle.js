import React from "react";
import { Link } from "react-router-dom";

const StoryCircle = ({ story }) => {
  const hasStory = !story.isOwn;

  return (
    <Link to={`/stories/${story.username}`} className="story-circle-link">
      <div className={`story-circle ${hasStory ? "has-story" : ""}`}>
        <div className="story-avatar">
          <img
            src={story.avatar || "https://via.placeholder.com/64"}
            alt={story.username}
          />
        </div>
        {hasStory && <div className="story-ring"></div>}
      </div>
      <span className="story-username">
        {story.username.length > 10
          ? story.username.substring(0, 10) + "..."
          : story.username}
      </span>
      {story.isOwn && <span className="story-new-badge">+</span>}
    </Link>
  );
};

export default StoryCircle;
