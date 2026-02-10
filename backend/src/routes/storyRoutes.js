const express = require("express");
const router = express.Router();
const {
  createStory,
  getStoriesFeed,
  getUserStories,
  viewStory,
  replyToStory,
  deleteStory,
  getStoryViewers,
  cleanupExpiredStories,
} = require("../controllers/storyController");
const { protect } = require("../middleware/auth");
const { upload } = require("../config/cloudinary");

router.post("/", protect, upload.single("media"), createStory);
router.get("/feed", protect, getStoriesFeed);
router.get("/user/:userId", protect, getUserStories);
router.post("/:id/view", protect, viewStory);
router.post("/:id/reply", protect, replyToStory);
router.delete("/:id", protect, deleteStory);
router.get("/:id/viewers", protect, getStoryViewers);
router.get("/cleanup/all", protect, cleanupExpiredStories);

module.exports = router;
