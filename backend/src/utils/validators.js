const { body, validationResult } = require("express-validator");

// Validation pour l'inscription
exports.validateRegistration = [
  body("username")
    .trim()
    .isLength({ min: 3, max: 30 })
    .withMessage("Le nom d'utilisateur doit contenir entre 3 et 30 caractères")
    .matches(/^[a-zA-Z0-9._]+$/)
    .withMessage(
      "Le nom d'utilisateur ne peut contenir que des lettres, chiffres, points et underscores",
    ),

  body("email")
    .isEmail()
    .withMessage("Veuillez fournir un email valide")
    .normalizeEmail(),

  body("password")
    .isLength({ min: 6 })
    .withMessage("Le mot de passe doit contenir au moins 6 caractères")
    .matches(/\d/)
    .withMessage("Le mot de passe doit contenir au moins un chiffre"),

  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array(),
      });
    }
    next();
  },
];

// Validation pour la connexion
exports.validateLogin = [
  body("email")
    .isEmail()
    .withMessage("Veuillez fournir un email valide")
    .normalizeEmail(),

  body("password").notEmpty().withMessage("Le mot de passe est requis"),

  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array(),
      });
    }
    next();
  },
];

// Validation pour la création de post
exports.validatePost = [
  body("caption")
    .optional()
    .isLength({ max: 2200 })
    .withMessage("La légende ne peut pas dépasser 2200 caractères"),

  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array(),
      });
    }
    next();
  },
];

// Validation pour les commentaires
exports.validateComment = [
  body("text")
    .trim()
    .notEmpty()
    .withMessage("Le commentaire ne peut pas être vide")
    .isLength({ max: 2200 })
    .withMessage("Le commentaire ne peut pas dépasser 2200 caractères"),

  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array(),
      });
    }
    next();
  },
];

// Validation pour les messages
exports.validateMessage = [
  body("text")
    .optional()
    .trim()
    .isLength({ max: 5000 })
    .withMessage("Le message ne peut pas dépasser 5000 caractères"),

  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array(),
      });
    }
    next();
  },
];

// Validation pour la mise à jour du profil
exports.validateProfile = [
  body("fullName")
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage("Le nom complet ne peut pas dépasser 50 caractères"),

  body("bio")
    .optional()
    .trim()
    .isLength({ max: 150 })
    .withMessage("La bio ne peut pas dépasser 150 caractères"),

  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array(),
      });
    }
    next();
  },
];
