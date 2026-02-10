const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Message = require("../models/Message");
const Conversation = require("../models/Conversation");

let onlineUsers = new Map(); // userId -> socketId

const setupSocket = (io) => {
  // Middleware pour authentifier les connexions socket
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;

      if (!token) {
        return next(new Error("Authentication error"));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id);

      if (!user) {
        return next(new Error("User not found"));
      }

      socket.user = user;
      next();
    } catch (error) {
      next(new Error("Authentication error"));
    }
  });

  io.on("connection", (socket) => {
    console.log(`✅ User connected: ${socket.user.username}`);

    // Ajouter l'utilisateur à la liste des utilisateurs en ligne
    onlineUsers.set(socket.user._id.toString(), socket.id);

    // Mettre à jour le statut en ligne
    User.findByIdAndUpdate(socket.user._id, {
      isOnline: true,
      lastActive: Date.now(),
    });

    // Rejoindre une conversation
    socket.on("join:conversation", (conversationId) => {
      socket.join(`conversation:${conversationId}`);
      console.log(
        `${socket.user.username} joined conversation ${conversationId}`,
      );
    });

    // Quitter une conversation
    socket.on("leave:conversation", (conversationId) => {
      socket.leave(`conversation:${conversationId}`);
      console.log(
        `${socket.user.username} left conversation ${conversationId}`,
      );
    });

    // Envoyer un message
    socket.on("send:message", async (data) => {
      const { conversationId, text, type, replyTo, mentions } = data;

      try {
        // Créer le message
        const message = await Message.create({
          conversation: conversationId,
          sender: socket.user._id,
          text,
          type: type || "text",
          replyTo,
          mentions: mentions || [],
        });

        await message.populate("sender", "username profilePicture");

        // Mettre à jour la conversation
        await Conversation.findByIdAndUpdate(conversationId, {
          lastMessage: message._id,
          lastMessageText:
            text ||
            (type === "image"
              ? "📷 Photo"
              : type === "video"
                ? "🎥 Vidéo"
                : ""),
          lastMessageSender: socket.user._id,
          lastMessageAt: new Date(),
        });

        // Envoyer le message à tous les participants de la conversation
        io.to(`conversation:${conversationId}`).emit("new:message", {
          message,
          conversationId,
        });

        // Notifier les utilisateurs hors ligne (via push notification dans une vraie app)
        const conversation = await Conversation.findById(conversationId);
        conversation.participants.forEach((participantId) => {
          if (participantId.toString() !== socket.user._id.toString()) {
            const participantSocketId = onlineUsers.get(
              participantId.toString(),
            );
            if (!participantSocketId) {
              // Utilisateur hors ligne -通知を作成する
              console.log(
                `User ${participantId} is offline, message will be delivered later`,
              );
            }
          }
        });
      } catch (error) {
        console.error("Error sending message:", error);
        socket.emit("error", { message: "Erreur lors de l'envoi du message" });
      }
    });

    // Typing indicator
    socket.on("typing:start", (conversationId) => {
      socket.to(`conversation:${conversationId}`).emit("user:typing", {
        conversationId,
        username: socket.user.username,
        userId: socket.user._id,
      });
    });

    socket.on("typing:stop", (conversationId) => {
      socket.to(`conversation:${conversationId}`).emit("user:stopped-typing", {
        conversationId,
        userId: socket.user._id,
      });
    });

    // Marquer les messages comme lus
    socket.on("mark:read", async (data) => {
      const { conversationId } = data;

      try {
        await Message.updateMany(
          {
            conversation: conversationId,
            readBy: { $ne: socket.user._id },
          },
          {
            $addToSet: { readBy: socket.user._id },
          },
        );

        await Conversation.findByIdAndUpdate(
          conversationId,
          {
            $set: { "unreadCount.$[user].count": 0 },
          },
          {
            arrayFilters: [{ "user.user": socket.user._id }],
          },
        );

        io.to(`conversation:${conversationId}`).emit("messages:read", {
          conversationId,
          userId: socket.user._id,
        });
      } catch (error) {
        console.error("Error marking messages as read:", error);
      }
    });

    // Réaction à un message
    socket.on("add:reaction", async (data) => {
      const { messageId, emoji } = data;

      try {
        const message = await Message.findById(messageId);
        if (!message) return;

        // Vérifier si l'utilisateur a déjà reacté avec le même emoji
        const existingReaction = message.reactions.find(
          (r) =>
            r.user.toString() === socket.user._id.toString() &&
            r.emoji === emoji,
        );

        if (existingReaction) {
          await message.updateOne({
            $pull: { reactions: { user: socket.user._id } },
          });
        } else {
          await message.updateOne({
            $push: { reactions: { user: socket.user._id, emoji } },
          });
        }

        const updatedMessage = await Message.findById(messageId).populate(
          "reactions.user",
          "username profilePicture",
        );

        const conversation = await Message.findById(messageId);
        io.to(`conversation:${conversation.conversation}`).emit(
          "message:updated",
          {
            message: updatedMessage,
            conversationId: conversation.conversation,
          },
        );
      } catch (error) {
        console.error("Error adding reaction:", error);
      }
    });

    // Déconnexion
    socket.on("disconnect", async () => {
      console.log(`❌ User disconnected: ${socket.user.username}`);

      // Retirer de la liste des utilisateurs en ligne
      onlineUsers.delete(socket.user._id.toString());

      // Mettre à jour le statut hors ligne
      User.findByIdAndUpdate(socket.user._id, { isOnline: false });

      // Notifier les amis que l'utilisateur est hors ligne
      socket.broadcast.emit("user:offline", {
        userId: socket.user._id,
      });
    });

    // Appel vocal/vidéo (signalisation WebRTC)
    socket.on("call:user", (data) => {
      const { targetUserId, type, offer } = data;
      const targetSocketId = onlineUsers.get(targetUserId);

      if (targetSocketId) {
        io.to(targetSocketId).emit("incoming:call", {
          callerId: socket.user._id,
          callerName: socket.user.username,
          type, // 'audio' ou 'video'
          offer,
        });
      }
    });

    socket.on("call:accept", (data) => {
      const { callerId, answer } = data;
      const callerSocketId = onlineUsers.get(callerId);

      if (callerSocketId) {
        io.to(callerSocketId).emit("call:accepted", {
          calleeId: socket.user._id,
          answer,
        });
      }
    });

    socket.on("call:reject", (data) => {
      const { callerId } = data;
      const callerSocketId = onlineUsers.get(callerId);

      if (callerSocketId) {
        io.to(callerSocketId).emit("call:rejected", {
          calleeId: socket.user._id,
        });
      }
    });

    socket.on("ice:candidate", (data) => {
      const { targetUserId, candidate } = data;
      const targetSocketId = onlineUsers.get(targetUserId);

      if (targetSocketId) {
        io.to(targetSocketId).emit("ice:candidate", {
          fromUserId: socket.user._id,
          candidate,
        });
      }
    });

    // Fin d'appel
    socket.on("call:end", (data) => {
      const { targetUserId } = data;
      const targetSocketId = onlineUsers.get(targetUserId);

      if (targetSocketId) {
        io.to(targetSocketId).emit("call:ended", {
          fromUserId: socket.user._id,
        });
      }
    });
  });

  return io;
};

// Fonction pour vérifier si un utilisateur est en ligne
const isUserOnline = (userId) => {
  return onlineUsers.has(userId.toString());
};

// Fonction pour obtenir le socket d'un utilisateur
const getUserSocket = (userId) => {
  return onlineUsers.get(userId.toString());
};

module.exports = { setupSocket, isUserOnline, getUserSocket };
