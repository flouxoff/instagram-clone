const mongoose = require("mongoose");

const storySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    media: {
      type: String,
      required: true,
    },
    mediaType: {
      type: String,
      enum: ["image", "video"],
      default: "image",
    },
    caption: {
      type: String,
      maxlength: [150, "La légende ne peut pas dépasser 150 caractères"],
      default: "",
    },
    viewers: [
      {
        user: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
        },
        viewedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    replies: [
      {
        user: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
        },
        text: {
          type: String,
          maxlength: [150, "La réponse ne peut pas dépasser 150 caractères"],
        },
        createdAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    mentions: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    hashtags: [
      {
        type: String,
      },
    ],
    location: {
      name: String,
      latitude: Number,
      longitude: Number,
    },
    isHighlight: {
      type: Boolean,
      default: false,
    },
    highlightCover: {
      type: String,
      default: "",
    },
    expiresAt: {
      type: Date,
      default: () => Date.now() + 24 * 60 * 60 * 1000, // 24 heures
    },
  },
  {
    timestamps: true,
  },
);

// Supprimer automatiquement les stories expirées
storySchema.statics.deleteExpiredStories = async function () {
  const now = new Date();
  await this.deleteMany({ expiresAt: { $lt: now } });
};

// Index pour la recherche
storySchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model("Story", storySchema);
