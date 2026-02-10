const Post = require("../models/Post");
const User = require("../models/User");
const Notification = require("../models/Notification");

// @desc    Créer un nouveau post
// @route   POST /api/posts
// @access  Private
exports.createPost = async (req, res) => {
  try {
    const { caption, location, mentions, hashtags, mediaType } = req.body;

    // Gestion de l'upload de fichier
    let image = "";
    let video = "";
    let carouselImages = [];

    if (req.files) {
      if (req.files.image) {
        image = req.files.image[0].path;
      }
      if (req.files.video) {
        video = req.files.video[0].path;
      }
      if (req.files.carouselImages) {
        carouselImages = req.files.carouselImages.map((file) => file.path);
      }
    }

    // Si pas de média, retourner une erreur
    if (!image && !video && carouselImages.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Veuillez ajouter une image ou une vidéo",
      });
    }

    // Parser les mentions et hashtags si ils sont des strings JSON
    const parsedMentions =
      typeof mentions === "string" ? JSON.parse(mentions) : mentions || [];
    const parsedHashtags =
      typeof hashtags === "string" ? JSON.parse(hashtags) : hashtags || [];

    // Créer le post
    const post = await Post.create({
      user: req.user._id,
      caption,
      image: image || "",
      video: video || "",
      mediaType:
        mediaType ||
        (carouselImages.length > 0 ? "carousel" : video ? "video" : "image"),
      carouselImages,
      mentions: parsedMentions,
      hashtags: parsedHashtags,
      location: location ? JSON.parse(location) : undefined,
    });

    // Ajouter le post à l'utilisateur
    await User.findByIdAndUpdate(req.user._id, {
      $push: { posts: post._id },
    });

    // Créer des notifications pour les mentions
    if (parsedMentions.length > 0) {
      for (const mentionId of parsedMentions) {
        if (mentionId.toString() !== req.user._id.toString()) {
          await Notification.create({
            recipient: mentionId,
            sender: req.user._id,
            type: "mention",
            post: post._id,
            text: `${req.user.username} vous a mentionné dans une publication`,
          });
        }
      }
    }

    // Populer le post avec les infos de l'utilisateur
    await post.populate("user", "username profilePicture fullName");

    res.status(201).json({
      success: true,
      post,
    });
  } catch (error) {
    console.error("Erreur lors de la création du post:", error);
    res.status(500).json({
      success: false,
      message: "Erreur lors de la création du post",
    });
  }
};

// @desc    Obtenir tous les posts (Feed)
// @route   GET /api/posts/feed
// @access  Private
exports.getFeed = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    const user = await User.findById(req.user._id);

    // Posts des utilisateurs suivis + ses propres posts
    const followingIds = [...user.following, req.user._id];

    const posts = await Post.find({ user: { $in: followingIds } })
      .populate("user", "username profilePicture fullName verified")
      .populate("comments.user", "username profilePicture")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    const totalPosts = await Post.countDocuments({
      user: { $in: followingIds },
    });

    res.status(200).json({
      success: true,
      posts,
      currentPage: page,
      totalPages: Math.ceil(totalPosts / limit),
      hasMore: page * limit < totalPosts,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération du feed",
    });
  }
};

// @desc    Obtenir un post par ID
// @route   GET /api/posts/:id
// @access  Private
exports.getPost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)
      .populate("user", "username profilePicture fullName verified")
      .populate("comments.user", "username profilePicture")
      .populate("likes", "username profilePicture");

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post non trouvé",
      });
    }

    // Incrémenter les vues
    post.views += 1;
    await post.save();

    res.status(200).json({
      success: true,
      post,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération du post",
    });
  }
};

// @desc    Like/Unlike un post
// @route   POST /api/posts/:id/like
// @access  Private
exports.likeUnlikePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post non trouvé",
      });
    }

    const isLiked = post.likes.includes(req.user._id);

    if (isLiked) {
      // Unlike
      await post.updateOne({ $pull: { likes: req.user._id } });
      await User.findByIdAndUpdate(post.user, {
        $pull: { notifications: req.user._id },
      });

      res.status(200).json({
        success: true,
        message: "Post unliked",
        isLiked: false,
        likesCount: post.likes.length - 1,
      });
    } else {
      // Like
      await post.updateOne({ $push: { likes: req.user._id } });

      // Créer une notification
      if (post.user.toString() !== req.user._id.toString()) {
        await Notification.create({
          recipient: post.user,
          sender: req.user._id,
          type: "like",
          post: post._id,
        });
      }

      res.status(200).json({
        success: true,
        message: "Post liked",
        isLiked: true,
        likesCount: post.likes.length + 1,
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors du like",
    });
  }
};

// @desc    Commenter un post
// @route   POST /api/posts/:id/comment
// @access  Private
exports.commentPost = async (req, res) => {
  try {
    const { text, parentComment } = req.body;
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post non trouvé",
      });
    }

    // Extraire les mentions du commentaire
    const mentionRegex = /@(\w+)/g;
    const mentions = [];
    let match;
    while ((match = mentionRegex.exec(text)) !== null) {
      const user = await User.findOne({ username: match[1] });
      if (user && user._id.toString() !== req.user._id.toString()) {
        mentions.push(user._id);
      }
    }

    // Créer le commentaire
    const comment = await require("../models/Comment").create({
      user: req.user._id,
      text,
      post: post._id,
      parentComment: parentComment || null,
    });

    // Ajouter le commentaire au post
    await post.updateOne({ $push: { comments: comment._id } });

    // Créer des notifications
    if (post.user.toString() !== req.user._id.toString()) {
      await Notification.create({
        recipient: post.user,
        sender: req.user._id,
        type: "comment",
        post: post._id,
        comment: comment._id,
        text: `${req.user.username} a commenté votre publication`,
      });
    }

    // Notifications pour les mentions
    for (const mentionId of mentions) {
      await Notification.create({
        recipient: mentionId,
        sender: req.user._id,
        type: "mention",
        post: post._id,
        comment: comment._id,
      });
    }

    await comment.populate("user", "username profilePicture");

    res.status(201).json({
      success: true,
      comment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors du commentaire",
    });
  }
};

// @desc    Supprimer un commentaire
// @route   DELETE /api/posts/:postId/comments/:commentId
// @access  Private
exports.deleteComment = async (req, res) => {
  try {
    const Comment = require("../models/Comment");
    const comment = await Comment.findById(req.params.commentId);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: "Commentaire non trouvé",
      });
    }

    // Vérifier si l'utilisateur est le propriétaire du commentaire ou du post
    if (comment.user.toString() !== req.user._id.toString()) {
      const post = await Post.findById(req.params.postId);
      if (post.user.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          success: false,
          message: "Non autorisé à supprimer ce commentaire",
        });
      }
    }

    // Supprimer le commentaire
    await comment.deleteOne();
    await Post.findByIdAndUpdate(req.params.postId, {
      $pull: { comments: req.params.commentId },
    });

    res.status(200).json({
      success: true,
      message: "Commentaire supprimé",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la suppression du commentaire",
    });
  }
};

// @desc    Partager un post
// @route   POST /api/posts/:id/share
// @access  Private
exports.sharePost = async (req, res) => {
  try {
    const originalPost = await Post.findById(req.params.id);

    if (!originalPost) {
      return res.status(404).json({
        success: false,
        message: "Post non trouvé",
      });
    }

    // Créer un nouveau post qui est un partage
    const newPost = await Post.create({
      user: req.user._id,
      caption: req.body.caption || "",
      image: originalPost.image,
      video: originalPost.video,
      mediaType: originalPost.mediaType,
      originalPost: originalPost._id,
    });

    // Ajouter aux partages de l'original
    await originalPost.updateOne({ $push: { shares: req.user._id } });

    await User.findByIdAndUpdate(req.user._id, {
      $push: { posts: newPost._id },
    });

    // Créer une notification
    if (originalPost.user.toString() !== req.user._id.toString()) {
      await Notification.create({
        recipient: originalPost.user,
        sender: req.user._id,
        type: "shared_post",
        post: newPost._id,
        text: `${req.user.username} a partagé votre publication`,
      });
    }

    res.status(201).json({
      success: true,
      post: newPost,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors du partage",
    });
  }
};

// @desc    Supprimer un post
// @route   DELETE /api/posts/:id
// @access  Private
exports.deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post non trouvé",
      });
    }

    // Vérifier si l'utilisateur est le propriétaire
    if (post.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Non autorisé à supprimer ce post",
      });
    }

    // Supprimer le post
    await post.deleteOne();

    // Retirer le post de l'utilisateur
    await User.findByIdAndUpdate(req.user._id, {
      $pull: { posts: req.params.id },
    });

    res.status(200).json({
      success: true,
      message: "Post supprimé",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la suppression du post",
    });
  }
};

// @desc    Enregistrer/Sauvegarder un post
// @route   POST /api/posts/:id/save
// @access  Private
exports.savePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post non trouvé",
      });
    }

    const user = await User.findById(req.user._id);
    const isSaved = user.savedPosts.includes(post._id);

    if (isSaved) {
      await user.updateOne({ $pull: { savedPosts: post._id } });
      res.status(200).json({
        success: true,
        message: "Post retiré des sauvegardés",
        isSaved: false,
      });
    } else {
      await user.updateOne({ $push: { savedPosts: post._id } });
      res.status(200).json({
        success: true,
        message: "Post sauvegardé",
        isSaved: true,
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la sauvegarde",
    });
  }
};

// @desc    Obtenir les posts sauvegardés
// @route   GET /api/posts/saved
// @access  Private
exports.getSavedPosts = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate({
      path: "savedPosts",
      populate: {
        path: "user",
        select: "username profilePicture",
      },
    });

    res.status(200).json({
      success: true,
      posts: user.savedPosts,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération des posts sauvegardés",
    });
  }
};
