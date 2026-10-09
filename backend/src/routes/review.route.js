import { Router } from "express";
import {
  checkReviewEligibility,
  submitReview,
  getApprovedReviews,
  toggleHelpfulVote,
  adminGetReviews,
  adminUpdateReviewStatus,
  adminDeleteReview,
  getReviewsAnalytics
} from "../controllers/review.controller.js";
import { verifyJWT, verifyAdminJWT } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/multer.middleware.js";
import { authorizeRoles } from "../middlewares/rbac.middleware.js";

const router = Router();

// Public / Guest accessible reviews fetch
router.route("/listing/:listingId").get(getApprovedReviews);

// Protected traveler review actions
router.route("/eligibility/:listingId").get(verifyJWT, checkReviewEligibility);
router.route("/").post(verifyJWT, upload.array("images", 5), submitReview);
router.route("/:reviewId/helpful").post(verifyJWT, toggleHelpfulVote);

// Admin review moderation actions
router.route("/admin/queue").get(
  verifyAdminJWT,
  authorizeRoles("super_admin", "admin", "B2B_manager"),
  adminGetReviews
);
router.route("/admin/analytics").get(
  verifyAdminJWT,
  authorizeRoles("super_admin", "admin", "B2B_manager"),
  getReviewsAnalytics
);
router
  .route("/admin/:reviewId/status")
  .patch(
    verifyAdminJWT,
    authorizeRoles("super_admin", "admin", "B2B_manager"),
    adminUpdateReviewStatus
  );
router
  .route("/admin/:reviewId")
  .delete(
    verifyAdminJWT,
    authorizeRoles("super_admin", "admin", "B2B_manager"),
    adminDeleteReview
  );

export default router;
