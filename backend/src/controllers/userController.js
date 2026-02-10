const User = require("../models/User");
const Post = require("../models/Post");
const Notification = require("../models/Notification");

// @desc    Obtenir le profil d'un utilisateur
// @route   GET /api/users/:username
// @access  Private
exports.getUserProfile = async (req, res) => {
  try {
    const user = await User.findOne({ username: req.params.username })
      .populate("posts", "image likesCount commentsCount")
      .populate("followers", "username profilePicture fullName")
      .populate("following", "username profilePicture fullName");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Utilisateur non trouvé",
      });
    }

    // Vérifier les droits d'accès au profil privé
    if (user.privateAccount) {
      const isFollowing = req.user.following.includes(user._id);
      const isOwnProfile = req.user._id.toString() === user._id.toString();

      if (!isFollowing && !isOwnProfile) {
        return res.status(403).json({
          success: false,
          message: "Ce compte est privé",
          isPrivate: true,
        });
      }
    }

    res.status(200).json({
      success: true,
      user: {
        id: user._id,
        username: user.username,
        fullName: user.fullName,
        profilePicture: user.profilePicture,
        bio: user.bio,
        followersCount: user.followers.length,
        followingCount: user.following.length,
        postsCount: user.posts.length,
        posts: user.posts,
        privateAccount: user.privateAccount,
        verified: user.verified,
        isFollowing: req.user.following.includes(user._id),
        isFollowedBy: user.followers.includes(req.user._id),
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération du profil",
    });
  }
};

// @desc    Suivre un utilisateur
// @route   POST /api/users/:id/follow
// @access  Private
exports.followUser = async (req, res) => {
  try {
    const targetUserId = req.params.id;
    const currentUserId = req.user._id;

    if (targetUserId === currentUserId.toString()) {
      return res.status(400).json({
        success: false,
        message: "Vous ne pouvez pas vous suivre vous-même",
      });
    }

    const targetUser = await User.findById(targetUserId);
    const currentUser = await User.findById(currentUserId);

    if (!targetUser) {
      return res.status(404).json({
        success: false,
        message: "Utilisateur non trouvé",
      });
    }

    // Vérifier si déjà suivi
    if (currentUser.following.includes(targetUserId)) {
      return res.status(400).json({
        success: false,
        message: "Vous suivez déjà cet utilisateur",
      });
    }

    // Si le compte est privé, créer une demande au lieu de suivre directement
    if (targetUser.privateAccount) {
      // Ici, vous pourriez implémenter les demandes de follow
      // Pour l'instant, on autorise le follow
    }

    // Ajouter auxFollowing et auxFollowers
    await currentUser.updateOne({ $push: { following: targetUserId } });
    await targetUser.updateOne({ $push: { followers: currentUserId } });

    // Créer une notification
    await Notification.create({
      recipient: targetUserId,
      sender: currentUserId,
      type: targetUser.privateAccount ? "follow_request" : "follow",
    });

    res.status(200).json({
      success: true,
      message: targetUser.privateAccount
        ? "Demande de follow envoyée"
        : "Utilisateur suivi avec succès",
      isFollowing: true,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors du follow",
    });
  }
};

// @desc    Ne plus suivre un utilisateur
// @route   DELETE /api/users/:id/follow
// @access  Private
exports.unfollowUser = async (req, res) => {
  try {
    const targetUserId = req.params.id;
    const currentUserId = req.user._id;

    const targetUser = await User.findById(targetUserId);
    const currentUser = await User.findById(currentUserId);

    if (!targetUser) {
      return res.status(404).json({
        success: false,
        message: "Utilisateur non trouvé",
      });
    }

    // Vérifier si déjà non suivi
    if (!currentUser.following.includes(targetUserId)) {
      return res.status(400).json({
        success: false,
        message: "Vous ne suivez pas cet utilisateur",
      });
    }

    // Retirer des following et followers
    await currentUser.updateOne({ $pull: { following: targetUserId } });
    await targetUser.updateOne({ $pull: { followers: currentUserId } });

    res.status(200).json({
      success: true,
      message: "Vous ne suivez plus cet utilisateur",
      isFollowing: false,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors du unfollow",
    });
  }
};

// @desc    Obtenir les utilisateurs suggérés
// @route   GET /api/users/suggestions
// @access  Private
exports.getSuggestions = async (req, res) => {
  try {
    const currentUser = await User.findById(req.user._id);

    // Trouver des utilisateurs que l'utilisateur actuel ne suit pas encore
    const suggestions = await User.find({
      _id: {
        $ne: currentUser._id,
        $nin: currentUser.following,
      },
    })
      .select("username profilePicture fullName followersCount")
      .limit(10);

    res.status(200).json({
      success: true,
      suggestions,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération des suggestions",
    });
  }
};

// @desc    Rechercher des utilisateurs
// @route   GET /api/users/search?q=...
// @access  Private
exports.searchUsers = async (req, res) => {
  try {
    const { q } = req.query;

    if (!q) {
      return res.status(400).json({
        success: false,
        message: "Veuillez fournir un terme de recherche",
      });
    }

    const users = await User.find({
      $or: [
        { username: { $regex: q, $options: "i" } },
        { fullName: { $regex: q, $options: "i" } },
      ],
    })
      .select("username profilePicture fullName")
      .limit(20);

    res.status(200).json({
      success: true,
      users,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la recherche",
    });
  }
};

// @desc    Obtenir les followers d'un utilisateur
// @route   GET /api/users/:id/followers
// @access  Private
exports.getFollowers = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).populate(
      "followers",
      "username profilePicture fullName isOnline",
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Utilisateur non trouvé",
      });
    }

    res.status(200).json({
      success: true,
      followers: user.followers,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération des followers",
    });
  }
};

// @desc    Obtenir les following d'un utilisateur
// @route   GET /api/users/:id/following
// @access  Private
exports.getFollowing = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).populate(
      "following",
      "username profilePicture fullName isOnline",
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Utilisateur non trouvé",
      });
    }

    res.status(200).json({
      success: true,
      following: user.following,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération des following",
    });
  }
};

// @desc    Enregistrer/Sauvegarder un post
// @route   POST /api/users/save/:postId
// @access  Private
exports.savePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.postId);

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
      return res.status(200).json({
        success: true,
        message: "Post retiré des sauvegardés",
        isSaved: false,
      });
    } else {
      await user.updateOne({ $push: { savedPosts: post._id } });
      return res.status(200).json({
        success: true,
        message: "Post sauvegardé",
        isSaved: true,
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la sauvegarde du post",
    });
  }
};

// @desc    Obtenir les posts sauvegardés
// @route   GET /api/users/saved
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
      savedPosts: user.savedPosts,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération des posts sauvegardés",
    });
  }
};
