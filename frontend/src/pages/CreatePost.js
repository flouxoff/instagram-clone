import React, { useState, useRef } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Sidebar from "../components/Sidebar";
import "../styles/create.css";

const CreatePost = () => {
  const { user } = useAuth();
  const [selectedImage, setSelectedImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [caption, setCaption] = useState("");
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);

  const handleImageSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedImage(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      setStep(2);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith("image/")) {
      setSelectedImage(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      setStep(2);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    // Simuler l'envoi
    setTimeout(() => {
      setLoading(false);
      alert("Post créé avec succès! (Simulation)");
      setStep(1);
      setSelectedImage(null);
      setPreviewUrl(null);
      setCaption("");
    }, 1500);
  };

  const handleCancel = () => {
    setStep(1);
    setSelectedImage(null);
    setPreviewUrl(null);
    setCaption("");
  };

  return (
    <div className="create-container">
      <Sidebar />

      <div className="create-main">
        {step === 1 && (
          <div className="create-upload">
            <div className="create-header">
              <h1>Créer une publication</h1>
            </div>

            <div
              className="upload-area"
              onDrop={handleDrop}
              onDragOver={handleDragOver}
            >
              <div className="upload-icon">📷</div>
              <h2>Glissez des photos et des vidéos ici</h2>
              <button
                className="btn btn-primary"
                onClick={() => fileInputRef.current.click()}
              >
                Sélectionner depuis l'ordinateur
              </button>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleImageSelect}
                accept="image/*"
                style={{ display: "none" }}
              />
            </div>
          </div>
        )}

        {step === 2 && (
          <form className="create-form" onSubmit={handleSubmit}>
            <div className="create-header">
              <button type="button" className="back-btn" onClick={handleCancel}>
                ←
              </button>
              <h1>Créer une publication</h1>
              <button type="submit" className="share-btn" disabled={loading}>
                {loading ? "Publication..." : "Partager"}
              </button>
            </div>

            <div className="create-content">
              <div className="preview-container">
                {previewUrl && (
                  <img
                    src={previewUrl}
                    alt="Preview"
                    className="preview-image"
                  />
                )}
              </div>

              <div className="caption-section">
                <div className="caption-user">
                  <Link to={`/${user?.username}`} className="user-info">
                    <div className="user-avatar">
                      <img
                        src={
                          user?.profilePicture ||
                          "https://via.placeholder.com/32"
                        }
                        alt={user?.username}
                      />
                    </div>
                    <span className="user-name">{user?.username}</span>
                  </Link>
                </div>

                <textarea
                  placeholder="Ecrivez une légende..."
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  className="caption-input"
                  rows={5}
                />

                <div className="caption-options">
                  <button type="button" className="option-btn">
                    😊
                  </button>
                  <button type="button" className="option-btn">
                    📍
                  </button>
                </div>

                <div className="caption-char-count">{caption.length}/2,200</div>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default CreatePost;
