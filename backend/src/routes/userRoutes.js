const express = require("express");
const router = express.Router();
const {
  getUserProfile,
  followUser,
  unfollowUser,
  getSuggestions,
  searchUsers,
  getFollowers,
  getFollowing,
  savePost,
  getSavedPosts,
} = require("../controllers/userController");
const { protect } = require("../middleware/auth");
const { upload } = require("../config/cloudinary");

router.get("/:username", protect, getUserProfile);
router.post("/:id/follow", protect, followUser);
router.delete("/:id/follow", protect, unfollowUser);
router.get("/:id/followers", protect, getFollowers);
router.get("/:id/following", protect, getFollowing);
router.get("/", protect, getSuggestions);
router.get("/search/:query", protect, searchUsers);
router.post("/save/:postId", protect, savePost);
router.get("/saved/all", protect, getSavedPosts);
router.put(
  "/profile",
  protect,
  upload.single("profilePicture"),
  require("../controllers/authController").updateProfile,
);

module.exports = router;
