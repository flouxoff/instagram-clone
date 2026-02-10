const Story = require("../models/Story");
const User = require("../models/User");
const Notification = require("../models/Notification");

// @desc    Créer une story
// @route   POST /api/stories
// @access  Private
exports.createStory = async (req, res) => {
  try {
    const { caption, mentions, hashtags, location } = req.body;

    let media = "";
    let mediaType = "image";

    if (req.files) {
      if (req.files.media) {
        media = req.files.media[0].path;
        mediaType = req.files.media[0].mimetype.startsWith("video")
          ? "video"
          : "image";
      }
    }

    if (!media) {
      return res.status(400).json({
        success: false,
        message: "Veuillez ajouter un média pour la story",
      });
    }

    // Parser les mentions et hashtags
    const parsedMentions =
      typeof mentions === "string" ? JSON.parse(mentions) : mentions || [];
    const parsedHashtags =
      typeof hashtags === "string" ? JSON.parse(hashtags) : hashtags || [];

    const story = await Story.create({
      user: req.user._id,
      media,
      mediaType,
      caption,
      mentions: parsedMentions,
      hashtags: parsedHashtags,
      location: location ? JSON.parse(location) : undefined,
    });

    // Ajouter la story à l'utilisateur
    await User.findByIdAndUpdate(req.user._id, {
      $push: { stories: story._id },
    });

    // Notifications pour les mentions
    for (const mentionId of parsedMentions) {
      if (mentionId.toString() !== req.user._id.toString()) {
        await Notification.create({
          recipient: mentionId,
          sender: req.user._id,
          type: "story_mention",
          story: story._id,
        });
      }
    }

    await story.populate("user", "username profilePicture");

    res.status(201).json({
      success: true,
      story,
    });
  } catch (error) {
    console.error("Erreur lors de la création de la story:", error);
    res.status(500).json({
      success: false,
      message: "Erreur lors de la création de la story",
    });
  }
};

// @desc    Obtenir les stories des utilisateurs suivis
// @route   GET /api/stories/feed
// @access  Private
exports.getStoriesFeed = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const followingIds = [...user.following, req.user._id];

    // Récupérer les stories des utilisateurs suivis
    const stories = await Story.find({
      user: { $in: followingIds },
      expiresAt: { $gt: new Date() },
    })
      .populate("user", "username profilePicture isOnline")
      .sort({ createdAt: -1 });

    // Grouper les stories par utilisateur
    const storiesByUser = {};
    stories.forEach((story) => {
      if (!storiesByUser[story.user._id]) {
        storiesByUser[story.user._id] = {
          user: story.user,
          stories: [],
          hasUnseen: false,
        };
      }
      const hasSeen = story.viewers.some(
        (viewer) => viewer.user.toString() === req.user._id.toString(),
      );
      if (!hasSeen) {
        storiesByUser[story.user._id].hasUnseen = true;
      }
      storiesByUser[story.user._id].stories.push({
        id: story._id,
        media: story.media,
        mediaType: story.mediaType,
        caption: story.caption,
        hasSeen,
        createdAt: story.createdAt,
        expiresAt: story.expiresAt,
      });
    });

    res.status(200).json({
      success: true,
      stories: Object.values(storiesByUser),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération des stories",
    });
  }
};

// @desc    Obtenir les stories d'un utilisateur
// @route   GET /api/stories/user/:userId
// @access  Private
exports.getUserStories = async (req, res) => {
  try {
    const stories = await Story.find({
      user: req.params.userId,
      expiresAt: { $gt: new Date() },
    })
      .sort({ createdAt: -1 })
      .populate("user", "username profilePicture");

    if (!stories.length) {
      return res.status(404).json({
        success: false,
        message: "Aucune story trouvée",
      });
    }

    res.status(200).json({
      success: true,
      stories,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération des stories",
    });
  }
};

// @desc    Voir une story (marquer comme vue)
// @route   POST /api/stories/:id/view
// @access  Private
exports.viewStory = async (req, res) => {
  try {
    const story = await Story.findById(req.params.id);

    if (!story) {
      return res.status(404).json({
        success: false,
        message: "Story non trouvée",
      });
    }

    // Vérifier si déjà vue
    const alreadyViewed = story.viewers.some(
      (viewer) => viewer.user.toString() === req.user._id.toString(),
    );

    if (!alreadyViewed) {
      await story.updateOne({
        $push: {
          viewers: {
            user: req.user._id,
            viewedAt: new Date(),
          },
        },
      });
    }

    res.status(200).json({
      success: true,
      message: "Story vue",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la vue de la story",
    });
  }
};

// @desc    Répondre à une story
// @route   POST /api/stories/:id/reply
// @access  Private
exports.replyToStory = async (req, res) => {
  try {
    const { text } = req.body;
    const story = await Story.findById(req.params.id);

    if (!story) {
      return res.status(404).json({
        success: false,
        message: "Story non trouvée",
      });
    }

    // Ajouter la réponse
    await story.updateOne({
      $push: {
        replies: {
          user: req.user._id,
          text,
        },
      },
    });

    // Créer une notification
    if (story.user.toString() !== req.user._id.toString()) {
      await Notification.create({
        recipient: story.user,
        sender: req.user._id,
        type: "story_reply",
        story: story._id,
        text: `${req.user.username} a répondu à votre story: "${text}"`,
      });
    }

    res.status(200).json({
      success: true,
      message: "Réponse envoyée",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la réponse",
    });
  }
};

// @desc    Supprimer une story
// @route   DELETE /api/stories/:id
// @access  Private
exports.deleteStory = async (req, res) => {
  try {
    const story = await Story.findById(req.params.id);

    if (!story) {
      return res.status(404).json({
        success: false,
        message: "Story non trouvée",
      });
    }

    // Vérifier si l'utilisateur est le propriétaire
    if (story.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Non autorisé à supprimer cette story",
      });
    }

    // Supprimer la story
    await story.deleteOne();

    // Retirer de l'utilisateur
    await User.findByIdAndUpdate(req.user._id, {
      $pull: { stories: story._id },
    });

    res.status(200).json({
      success: true,
      message: "Story supprimée",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la suppression",
    });
  }
};

// @desc    Obtenir les viewers d'une story
// @route   GET /api/stories/:id/viewers
// @access  Private
exports.getStoryViewers = async (req, res) => {
  try {
    const story = await Story.findById(req.params.id)
      .populate("viewers.user", "username profilePicture")
      .sort({ "viewers.viewedAt": -1 });

    if (!story) {
      return res.status(404).json({
        success: false,
        message: "Story non trouvée",
      });
    }

    // Vérifier si l'utilisateur est le propriétaire
    if (story.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Non autorisé à voir les viewers",
      });
    }

    res.status(200).json({
      success: true,
      viewers: story.viewers,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération des viewers",
    });
  }
};

// @desc    Nettoyer les stories expirées (cron job)
// @route   GET /api/stories/cleanup
// @access  Private (admin)
exports.cleanupExpiredStories = async (req, res) => {
  try {
    await Story.deleteExpiredStories();

    res.status(200).json({
      success: true,
      message: "Stories expirées supprimées",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors du nettoyage",
    });
  }
};
