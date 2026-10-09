import { Router } from "express";
import {
  loginUser,
  logoutUser,
  registerUser,
  loginVerification,
  getUserById,
  getAllUser,
  updateVerificationStatus,
  getFollowingFollowers,
  updateIdDocverificationStatus,
  updatePassportVerificationStatus,
  updateUserProfile,
  updatePassword,
  updateProfileImage,
  updateCoverImage,
  updateTravelPreferences,
  deleteAccount,
  deactivateAccount,
  getFavouriteBuddy,
  updateFavouriteBuddy,
  verifiedUser,
  toggleActiveStatus,
  editRegistration,
  getUserRewardsDashboard,
  getPublicLeaderboards,
  getUserPublicProfile,
  updateProfileCustomization,
  toggleFollowUser,
  getUserFollowersAndFollowing,
  getUserActivityFeed,
  getCommunityWidgets
} from "../controllers/user.controller.js";
import { upload } from "../middlewares/multer.middleware.js";
import {
  verifyJWT,
  verifyAdminJWT,
  verifyUserOrAdmin,
  hasActiveSubscription,
} from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/rbac.middleware.js";

const router = Router();

router.route("/register").post(
  upload.fields([
    { name: "profilePhoto", maxCount: 1 },
    { name: "idDoc", maxCount: 1 },
    { name: "passport", maxCount: 1 },
  ]),

  registerUser,
);
router.route("/login").post(loginUser);
router.route("/login-verification").post(loginVerification);
router.route("/logout").post(verifyJWT, logoutUser);
router.route("/allUsers").get(
  verifyAdminJWT,
  authorizeRoles("super_admin", "admin", "KYC_manager"),
  getAllUser
);
router.route("/verifiedUser").get(verifiedUser);
router.route("/followerfollowing").get(verifyJWT, hasActiveSubscription, getFollowingFollowers);
router.route("/favouritesBuddy").get(verifyJWT, hasActiveSubscription, getFavouriteBuddy);
router
  .route("/updateIDDocVerification")
  .put(
    verifyAdminJWT,
    authorizeRoles("super_admin", "admin", "KYC_manager"),
    updateIdDocverificationStatus
  );
router
  .route("/updatePassportVerification")
  .put(
    verifyAdminJWT,
    authorizeRoles("super_admin", "admin", "KYC_manager"),
    updatePassportVerificationStatus
  );
router
  .route("/updateUserVerified")
  .put(
    verifyAdminJWT,
    authorizeRoles("super_admin", "admin", "KYC_manager"),
    updateVerificationStatus
  );
router.route("/update-profile").patch(verifyJWT, updateUserProfile);
router.route("/update-password").patch(verifyJWT, updatePassword);
router.route("/deactivate-account").patch(verifyJWT, deactivateAccount);
router
  .route("/update-profile-image")
  .patch(verifyJWT, upload.single("profilephoto"), updateProfileImage);
router
  .route("/update-cover-image")
  .patch(verifyJWT, upload.single("coverImage"), updateCoverImage);
router
  .route("/update-travel-preferences")
  .patch(verifyJWT, updateTravelPreferences);
router.route("/:id").delete(
  verifyUserOrAdmin,
  (req, res, next) => {
    if (req.admin && !["super_admin", "admin", "KYC_manager"].includes(req.admin.role)) {
      return res.status(403).json({
        success: false,
        message: "Forbidden: Role not authorized to delete accounts",
      });
    }
    next();
  },
  deleteAccount
);
router.route("/:id/toggle-active").patch(
  verifyAdminJWT,
  authorizeRoles("super_admin", "admin", "KYC_manager"),
  toggleActiveStatus
);


router.route("/user/:id").get(getUserById);
router.route("/updateFavourites").patch(verifyJWT, hasActiveSubscription, updateFavouriteBuddy);
router.route("/edit-registration/:id").patch(
  upload.fields([
    { name: "profilePhoto", maxCount: 1 },
    { name: "passport", maxCount: 1 },
    { name: "idDoc", maxCount: 1 },
  ]),
  editRegistration,
);

// Gamification & Rewards Routes
router.route("/rewards/dashboard").get(verifyJWT, getUserRewardsDashboard);
router.route("/rewards/leaderboards").get(getPublicLeaderboards);

// Community & Public Profiles Routes
router.route("/profile/:username").get(getUserPublicProfile);
router.route("/profile/settings/customization").patch(verifyJWT, hasActiveSubscription, updateProfileCustomization);
router.route("/profile/relations/follow/:followingId").post(verifyJWT, hasActiveSubscription, toggleFollowUser);
router.route("/profile/relations/list").get(verifyJWT, hasActiveSubscription, getUserFollowersAndFollowing);
router.route("/profile/activity/feed").get(verifyJWT, hasActiveSubscription, getUserActivityFeed);
router.route("/profile/widgets/community").get(getCommunityWidgets);

export default router;
