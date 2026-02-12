import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "../styles/auth.css";

const Register = () => {
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    fullName: "",
    password: "",
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
    if (error) {
      setError("");
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.username) {
      newErrors.username = "Le nom d'utilisateur est requis";
    } else if (formData.username.length < 3) {
      newErrors.username =
        "Le nom d'utilisateur doit contenir au moins 3 caractères";
    } else if (!/^[a-zA-Z0-9._]+$/.test(formData.username)) {
      newErrors.username =
        "Le nom d'utilisateur ne peut contenir que des lettres, chiffres, points et underscores";
    }

    if (!formData.email) {
      newErrors.email = "L'email est requis";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Email invalide";
    }

    if (!formData.password) {
      newErrors.password = "Le mot de passe est requis";
    } else if (formData.password.length < 6) {
      newErrors.password =
        "Le mot de passe doit contenir au moins 6 caractères";
    } else if (!/\d/.test(formData.password)) {
      newErrors.password = "Le mot de passe doit contenir au moins un chiffre";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setLoading(true);
    setError("");

    const result = await register(formData);

    if (result.success) {
      navigate("/");
    } else {
      setError(result.error);
    }

    setLoading(false);
  };

  return (
    <div className="auth-container">
      <div className="auth-wrapper">
        {/* Main Register Form */}
        <div className="auth-card auth-card-register">
          <div className="auth-header">
            <img
              src="https://www.instagram.com/static/images/web/mobile_nav_type_logo.png/735145cfe0a4.png"
              alt="Instagram"
              className="auth-logo"
            />
            <p className="auth-subtitle">
              Inscrivez-vous pour voir les photos et vidéos de vos amis.
            </p>
          </div>

          <button type="button" className="auth-btn-facebook auth-btn-full">
            <svg
              className="facebook-icon"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
            </svg>
            Se connecter avec Facebook
          </button>

          <div className="auth-divider">
            <span>OU</span>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            {error && <div className="auth-error">{error}</div>}

            <div className="input-group">
              <input
                type="text"
                name="email"
                placeholder=" "
                value={formData.email}
                onChange={handleChange}
                className={`auth-input ${errors.email ? "error" : ""}`}
              />
              <label className="auth-label">Email</label>
              {errors.email && (
                <span className="error-message">{errors.email}</span>
              )}
            </div>

            <div className="input-group">
              <input
                type="text"
                name="fullName"
                placeholder=" "
                value={formData.fullName}
                onChange={handleChange}
                className="auth-input"
              />
              <label className="auth-label">Nom complet</label>
            </div>

            <div className="input-group">
              <input
                type="text"
                name="username"
                placeholder=" "
                value={formData.username}
                onChange={handleChange}
                className={`auth-input ${errors.username ? "error" : ""}`}
              />
              <label className="auth-label">Nom d'utilisateur</label>
              {errors.username && (
                <span className="error-message">{errors.username}</span>
              )}
            </div>

            <div className="input-group">
              <input
                type="password"
                name="password"
                placeholder=" "
                value={formData.password}
                onChange={handleChange}
                className={`auth-input ${errors.password ? "error" : ""}`}
              />
              <label className="auth-label">Mot de passe</label>
              {errors.password && (
                <span className="error-message">{errors.password}</span>
              )}
            </div>

            <p className="auth-terms">
              En vous inscrivant, vous acceptez nos{" "}
              <a href="#">Conditions générales</a>, notre{" "}
              <a href="#">Politique de confidentialité</a> et notre{" "}
              <a href="#">Politique relative aux cookies</a>.
            </p>

            <button
              type="submit"
              className="auth-btn-primary"
              disabled={loading}
            >
              {loading ? "Inscription..." : "S'inscrire"}
            </button>
          </form>
        </div>

        {/* Sign In Card */}
        <div className="auth-card auth-card-small">
          <p>
            Vous avez un compte ?{" "}
            <Link to="/login" className="auth-link">
              Connectez-vous
            </Link>
          </p>
        </div>

        {/* App Download Section */}
        <div className="auth-app-download">
          <p>Télécharger l'application.</p>
          <div className="app-buttons">
            <a
              href="https://apps.apple.com/app/instagram/id389801252"
              target="_blank"
              rel="noopener noreferrer"
            >
              <img
                src="https://www.instagram.com/static/images/appstore-install-badges/badge_ios_french.png/1e2f5c745b2b.png"
                alt="Télécharger sur l'App Store"
                className="store-badge"
              />
            </a>
            <a
              href="https://play.google.com/store/apps/details?id=com.instagram.android"
              target="_blank"
              rel="noopener noreferrer"
            >
              <img
                src="https://www.instagram.com/static/images/appstore-install-badges/badge_android_french.png/6c7abc3ec2f9.png"
                alt="Disponible sur Google Play"
                className="store-badge"
              />
            </a>
          </div>
        </div>
      </div>

      <footer className="auth-footer">
        <nav>
          <a href="#">À propos</a>
          <a href="#">Aide</a>
          <a href="#">Presse</a>
          <a href="#">API</a>
          <a href="#">Carrières</a>
          <a href="#">Confidentialité</a>
          <a href="#">Conditions</a>
          <a href="#">Lieux</a>
          <a href="#">Langues</a>
        </nav>
        <p>© 2024 Instagram Clone</p>
      </footer>
    </div>
  );
};

export default Register;
