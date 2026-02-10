const express = require("express");
const router = express.Router();
const {
  getConversations,
  getMessages,
  sendMessage,
  createConversation,
  deleteMessage,
  markAsRead,
  archiveConversation,
  reactToMessage,
} = require("../controllers/messageController");
const { protect } = require("../middleware/auth");
const { upload } = require("../config/cloudinary");

router.get("/conversations", protect, getConversations);
router.get("/:conversationId", protect, getMessages);
router.post(
  "/:conversationId",
  protect,
  upload.fields([
    { name: "image", maxCount: 1 },
    { name: "video", maxCount: 1 },
    { name: "audio", maxCount: 1 },
  ]),
  sendMessage,
);
router.post("/new", protect, createConversation);
router.delete("/:messageId", protect, deleteMessage);
router.put("/:conversationId/read", protect, markAsRead);
router.put("/:conversationId/archive", protect, archiveConversation);
router.post("/:messageId/react", protect, reactToMessage);

module.exports = router;
