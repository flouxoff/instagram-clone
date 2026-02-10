const Message = require("../models/Message");
const Conversation = require("../models/Conversation");
const User = require("../models/User");
const Notification = require("../models/Notification");

// @desc    Obtenir les conversations de l'utilisateur
// @route   GET /api/messages/conversations
// @access  Private
exports.getConversations = async (req, res) => {
  try {
    const conversations = await Conversation.find({
      participants: req.user._id,
    })
      .populate("participants", "username profilePicture fullName isOnline")
      .populate({
        path: "lastMessage",
        select: "text image video createdAt type sender",
      })
      .populate("lastMessageSender", "username")
      .sort({ lastMessageAt: -1 });

    // Filtrer les conversations
    const filteredConversations = conversations.map((conv) => {
      const otherParticipants = conv.participants.filter(
        (p) => p._id.toString() !== req.user._id.toString(),
      );

      // Récupérer le nombre de messages non lus
      const unreadData = conv.unreadCount.find(
        (u) => u.user.toString() === req.user._id.toString(),
      );

      return {
        id: conv._id,
        participants: otherParticipants,
        isGroup: conv.isGroup,
        groupName: conv.groupName,
        groupPicture: conv.groupPicture,
        lastMessage: conv.lastMessage,
        lastMessageText: conv.lastMessageText,
        lastMessageSender: conv.lastMessageSender,
        lastMessageAt: conv.lastMessageAt,
        unreadCount: unreadData ? unreadData.count : 0,
        isPinned: conv.pinnedBy.some(
          (p) => p.toString() === req.user._id.toString(),
        ),
        isMuted: conv.mutedBy.some(
          (p) => p.toString() === req.user._id.toString(),
        ),
        isArchived: conv.archivedBy.some(
          (p) => p.toString() === req.user._id.toString(),
        ),
      };
    });

    res.status(200).json({
      success: true,
      conversations: filteredConversations,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération des conversations",
    });
  }
};

// @desc    Obtenir les messages d'une conversation
// @route   GET /api/messages/:conversationId
// @access  Private
exports.getMessages = async (req, res) => {
  try {
    const conversation = await Conversation.findById(req.params.conversationId);

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation non trouvée",
      });
    }

    // Vérifier si l'utilisateur est participant
    if (!conversation.isParticipant(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: "Non autorisé à voir ces messages",
      });
    }

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;

    const messages = await Message.find({
      conversation: req.params.conversationId,
      deletedFor: { $ne: req.user._id },
    })
      .populate("sender", "username profilePicture")
      .populate("sharedPost", "image caption")
      .populate("replyTo", "text image sender")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    // Marquer les messages comme lus
    await Message.updateMany(
      {
        conversation: req.params.conversationId,
        readBy: { $ne: req.user._id },
      },
      {
        $addToSet: { readBy: req.user._id },
      },
    );

    // Réinitialiser le compteur de messages non lus
    await Conversation.findByIdAndUpdate(
      req.params.conversationId,
      {
        $set: {
          "uncount.$[user].count": 0,
        },
      },
      {
        arrayFilters: [{ "user.userId": req.user._id }],
      },
    );

    res.status(200).json({
      success: true,
      messages: messages.reverse(),
      currentPage: page,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération des messages",
    });
  }
};

// @desc    Envoyer un message
// @route   POST /api/messages/:conversationId
// @access  Private
exports.sendMessage = async (req, res) => {
  try {
    const { text, type, replyTo, mentions } = req.body;
    const conversationId = req.params.conversationId;

    const conversation = await Conversation.findById(conversationId);

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation non trouvée",
      });
    }

    // Vérifier si l'utilisateur est participant
    if (!conversation.isParticipant(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: "Non autorisé à envoyer des messages",
      });
    }

    // Gestion de l'upload
    let image = "";
    let video = "";
    let audio = "";
    let sharedPost = null;
    let sharedStory = null;

    if (req.files) {
      if (req.files.image) {
        image = req.files.image[0].path;
        type = "image";
      }
      if (req.files.video) {
        video = req.files.video[0].path;
        type = "video";
      }
      if (req.files.audio) {
        audio = req.files.audio[0].path;
        type = "audio";
      }
    }

    // Parser les mentions
    const parsedMentions =
      typeof mentions === "string" ? JSON.parse(mentions) : mentions || [];

    // Créer le message
    const message = await Message.create({
      conversation: conversationId,
      sender: req.user._id,
      text,
      image,
      video,
      audio,
      type: type || "text",
      replyTo,
      mentions: parsedMentions,
    });

    // Mettre à jour la conversation
    await Conversation.findByIdAndUpdate(
      conversationId,
      {
        lastMessage: message._id,
        lastMessageText: text || (image ? "📷 Photo" : video ? "🎥 Vidéo" : ""),
        lastMessageSender: req.user._id,
        lastMessageAt: new Date(),
        $inc: {
          "unreadCount.$[user].count": 1,
        },
      },
      {
        arrayFilters: [
          {
            "user.userId": { $ne: req.user._id },
          },
        ],
      },
    );

    // Incrémenter le compteur pour chaque participant
    for (const participantId of conversation.participants) {
      if (participantId.toString() !== req.user._id.toString()) {
        await Conversation.findByIdAndUpdate(
          conversationId,
          {
            $inc: { "unreadCount.$[user].count": 1 },
          },
          {
            arrayFilters: [{ "user.user": participantId }],
          },
        );
      }
    }

    // Notifications pour les mentions
    for (const mentionId of parsedMentions) {
      await Notification.create({
        recipient: mentionId,
        sender: req.user._id,
        type: "dm",
        message: message._id,
        text: `${req.user.username} vous a mentionné dans un message`,
      });
    }

    await message.populate("sender", "username profilePicture");

    res.status(201).json({
      success: true,
      message,
    });
  } catch (error) {
    console.error("Erreur lors de l'envoi du message:", error);
    res.status(500).json({
      success: false,
      message: "Erreur lors de l'envoi du message",
    });
  }
};

// @desc    Créer une nouvelle conversation
// @route   POST /api/messages/new
// @access  Private
exports.createConversation = async (req, res) => {
  try {
    const { recipientId, initialMessage } = req.body;

    // Vérifier si une conversation existe déjà
    let conversation = await Conversation.findOne({
      participants: { $all: [req.user._id, recipientId], $size: 2 },
      isGroup: false,
    });

    if (conversation) {
      return res.status(200).json({
        success: true,
        conversation,
        isExisting: true,
      });
    }

    // Créer une nouvelle conversation
    conversation = await Conversation.create({
      participants: [req.user._id, recipientId],
      unreadCount: [
        { user: req.user._id, count: 0 },
        { user: recipientId, count: 0 },
      ],
    });

    await conversation.populate(
      "participants",
      "username profilePicture fullName",
    );

    res.status(201).json({
      success: true,
      conversation,
      isExisting: false,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la création de la conversation",
    });
  }
};

// @desc    Supprimer un message
// @route   DELETE /api/messages/:messageId
// @access  Private
exports.deleteMessage = async (req, res) => {
  try {
    const { forEveryone } = req.body;
    const message = await Message.findById(req.params.messageId);

    if (!message) {
      return res.status(404).json({
        success: false,
        message: "Message non trouvé",
      });
    }

    // Vérifier si l'utilisateur est l'expéditeur
    if (message.sender.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Non autorisé à supprimer ce message",
      });
    }

    if (forEveryone) {
      // Supprimer pour tout le monde (dans une vraie app, on marquerait comme supprimé)
      await message.deleteOne();
    } else {
      // Supprimer seulement pour soi
      await message.updateOne({
        $addToSet: { deletedFor: req.user._id },
      });
    }

    res.status(200).json({
      success: true,
      message: "Message supprimé",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la suppression du message",
    });
  }
};

// @desc    Marquer une conversation comme lue
// @route   PUT /api/messages/:conversationId/read
// @access  Private
exports.markAsRead = async (req, res) => {
  try {
    await Message.updateMany(
      {
        conversation: req.params.conversationId,
        readBy: { $ne: req.user._id },
      },
      {
        $addToSet: { readBy: req.user._id },
      },
    );

    await Conversation.findByIdAndUpdate(
      req.params.conversationId,
      {
        $set: {
          "unreadCount.$[user].count": 0,
        },
      },
      {
        arrayFilters: [{ "user.user": req.user._id }],
      },
    );

    res.status(200).json({
      success: true,
      message: "Conversation marquée comme lue",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors du marquage comme lu",
    });
  }
};

// @desc    Archiver une conversation
// @route   PUT /api/messages/:conversationId/archive
// @access  Private
exports.archiveConversation = async (req, res) => {
  try {
    const conversation = await Conversation.findById(req.params.conversationId);

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation non trouvée",
      });
    }

    const isArchived = conversation.archivedBy.includes(req.user._id);

    if (isArchived) {
      await conversation.updateOne({
        $pull: { archivedBy: req.user._id },
      });
      res.status(200).json({
        success: true,
        message: "Conversation désarchivée",
        isArchived: false,
      });
    } else {
      await conversation.updateOne({
        $push: { archivedBy: req.user._id },
      });
      res.status(200).json({
        success: true,
        message: "Conversation archivée",
        isArchived: true,
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de l'archivage",
    });
  }
};

// @desc    Réagir à un message
// @route   POST /api/messages/:messageId/react
// @access  Private
exports.reactToMessage = async (req, res) => {
  try {
    const { emoji } = req.body;
    const message = await Message.findById(req.params.messageId);

    if (!message) {
      return res.status(404).json({
        success: false,
        message: "Message non trouvé",
      });
    }

    // Vérifier si déjà reacté par cet utilisateur
    const existingReaction = message.reactions.find(
      (r) => r.user.toString() === req.user._id.toString(),
    );

    if (existingReaction) {
      if (existingReaction.emoji === emoji) {
        // Retirer la réaction
        await message.updateOne({
          $pull: { reactions: { user: req.user._id } },
        });
      } else {
        // Modifier la réaction
        await message.updateOne(
          {
            $set: { "reactions.$[elem].emoji": emoji },
          },
          {
            arrayFilters: [{ "elem.user": req.user._id }],
          },
        );
      }
    } else {
      // Ajouter une réaction
      await message.updateOne({
        $push: { reactions: { user: req.user._id, emoji } },
      });
    }

    res.status(200).json({
      success: true,
      message: "Réaction mise à jour",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la réaction",
    });
  }
};
