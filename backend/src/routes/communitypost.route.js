import { Router } from "express";
import {
  createCommunityPost,
  getAllCommunityPosts,
  getCommunityPostsByUser,
  likeCommunityPost,
  guestLikeCommunityPost,
  getCommunityStats,
  getCommunityPostById,
  deleteCommunityPost,
  updateCommunityPost,
  getLeaderboard,
} from "../controllers/commuintypost.controller.js";
import {
  verifyJWT,
  verifyUserOrAdmin,
} from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/multer.middleware.js";

const router = Router();

router
  .route("/")
  .post(verifyJWT, upload.single("postImg"), createCommunityPost);
router.route("/").get(getAllCommunityPosts);
router.route("/stats").get(getCommunityStats);
router.route("/leaderboard").get(verifyJWT, getLeaderboard);
router.route("/:id").delete(verifyUserOrAdmin, deleteCommunityPost);
router.route("/:id").patch(verifyUserOrAdmin, updateCommunityPost);
router.route("/:id").get(getCommunityPostById);
router.route("/:id/like").post(verifyJWT, likeCommunityPost);
router.route("/:id/guest-like").post(guestLikeCommunityPost);
router.route("/user/:id").get(getCommunityPostsByUser);

export default router;
