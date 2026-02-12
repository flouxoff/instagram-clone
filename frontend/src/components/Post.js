import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "../styles/post.css";

const Post = ({ post }) => {
  const { user } = useAuth();
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(post.likes);
  const [saved, setSaved] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [comments, setComments] = useState([
    {
      id: 1,
      user: "fan_de_poutine",
      text: "Magnifique shot! 📸",
      time: "1h",
    },
  ]);

  const handleLike = () => {
    if (liked) {
      setLikeCount((prev) => prev - 1);
    } else {
      setLikeCount((prev) => prev + 1);
    }
    setLiked(!liked);
  };

  const handleSave = () => {
    setSaved(!saved);
  };

  const handleComment = (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    const newComment = {
      id: Date.now(),
      user: user?.username || "user",
      text: commentText,
      time: "Maintenant",
    };

    setComments([...comments, newComment]);
    setCommentText("");
  };

  return (
    <article className="post">
      {/* Header */}
      <div className="post-header">
        <Link to={`/${post.user.username}`} className="post-user">
          <div className="post-avatar">
            <img src={post.user.avatar} alt={post.user.username} />
          </div>
          <div className="post-user-info">
            <span className="post-username">{post.user.username}</span>
            {post.user.verified && <span className="verified-badge">✓</span>}
          </div>
        </Link>
        <button className="post-options">
          <span>⋯</span>
        </button>
      </div>

      {/* Image */}
      <div className="post-image" onDoubleClick={handleLike}>
        <img src={post.image} alt="Post" />
        {liked && <div className="like-animation">❤️</div>}
      </div>

      {/* Actions */}
      <div className="post-actions">
        <div className="post-actions-left">
          <button
            className={`post-action ${liked ? "liked" : ""}`}
            onClick={handleLike}
          >
            {liked ? "❤️" : "🤍"}
          </button>
          <button
            className="post-action"
            onClick={() => setShowComments(!showComments)}
          >
            💬
          </button>
          <button className="post-action">➢</button>
        </div>
        <button
          className={`post-action ${saved ? "saved" : ""}`}
          onClick={handleSave}
        >
          {saved ? "🔖" : "🏷️"}
        </button>
      </div>

      {/* Likes */}
      <div className="post-likes">
        <span className="like-count">
          {likeCount.toLocaleString()} mentions J'aime
        </span>
      </div>

      {/* Caption */}
      <div className="post-caption">
        <Link to={`/${post.user.username}`} className="post-caption-username">
          {post.user.username}
        </Link>
        <span className="post-caption-text">{post.caption}</span>
      </div>

      {/* View Comments */}
      {post.comments > 0 && (
        <button
          className="post-view-comments"
          onClick={() => setShowComments(!showComments)}
        >
          Voir les {post.comments} commentaires
        </button>
      )}

      {/* Time */}
      <span className="post-time">{post.time}</span>

      {/* Comments Section */}
      {showComments && (
        <div className="post-comments-section">
          {comments.map((comment) => (
            <div key={comment.id} className="post-comment">
              <Link to={`/${comment.user}`} className="comment-username">
                {comment.user}
              </Link>
              <span className="comment-text">{comment.text}</span>
              <div className="comment-actions">
                <button className="comment-action">❤️</button>
                <button className="comment-action">Répondre</button>
              </div>
              <span className="comment-time">{comment.time}</span>
            </div>
          ))}

          {/* Add Comment */}
          <form className="post-add-comment" onSubmit={handleComment}>
            <span className="emoji-button">😊</span>
            <input
              type="text"
              placeholder="Ajouter un commentaire..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
            />
            <button
              type="submit"
              className={`comment-submit ${!commentText.trim() ? "disabled" : ""}`}
              disabled={!commentText.trim()}
            >
              Poster
            </button>
          </form>
        </div>
      )}
    </article>
  );
};

export default Post;
