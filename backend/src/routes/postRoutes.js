const express = require("express");
const router = express.Router();
const {
  createPost,
  getFeed,
  getPost,
  likeUnlikePost,
  commentPost,
  deleteComment,
  sharePost,
  deletePost,
  savePost,
  getSavedPosts,
} = require("../controllers/postController");
const { protect } = require("../middleware/auth");
const { upload } = require("../config/cloudinary");

// Upload middleware configuration
const uploadMiddleware = upload.fields([
  { name: "image", maxCount: 1 },
  { name: "video", maxCount: 1 },
  { name: "carouselImages", maxCount: 10 },
]);

router.post("/", protect, uploadMiddleware, createPost);
router.get("/feed", protect, getFeed);
router.get("/saved", protect, getSavedPosts);
router.get("/:id", protect, getPost);
router.post("/:id/like", protect, likeUnlikePost);
router.post("/:id/comment", protect, commentPost);
router.delete("/:postId/comments/:commentId", protect, deleteComment);
router.post("/:id/share", protect, sharePost);
router.post("/:id/save", protect, savePost);
router.delete("/:id", protect, deletePost);

module.exports = router;
