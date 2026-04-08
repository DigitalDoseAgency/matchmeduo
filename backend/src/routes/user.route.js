import { Router } from "express";
import {
  loginUser,
  logoutUser,
  refreshAccessToken,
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
  getFavouriteBuddy,
  updateFavouriteBuddy,
  verifiedUser,
  toggleActiveStatus,
  editRegistration,
} from "../controllers/user.controller.js";
import { upload } from "../middlewares/multer.middleware.js";
import {
  verifyJWT,
  verifyAdminJWT,
  verifyUserOrAdmin,
} from "../middlewares/auth.middleware.js";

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
router.route("/refresh-token").post(refreshAccessToken);
router.route("/allUsers").get(getAllUser);
router.route("/verifiedUser").get(verifiedUser);
router.route("/followerfollowing").get(verifyJWT, getFollowingFollowers);
router.route("/favouritesBuddy").get(verifyJWT, getFavouriteBuddy);
router
  .route("/updateIDDocVerification")
  .put(verifyAdminJWT, updateIdDocverificationStatus);
router
  .route("/updatePassportVerification")
  .put(verifyAdminJWT, updatePassportVerificationStatus);
router
  .route("/updateUserVerified")
  .put(verifyAdminJWT, updateVerificationStatus);
router.route("/update-profile").patch(verifyJWT, updateUserProfile);
router.route("/update-password").patch(verifyJWT, updatePassword);
router
  .route("/update-profile-image")
  .patch(verifyJWT, upload.single("profilephoto"), updateProfileImage);
router
  .route("/update-cover-image")
  .patch(verifyJWT, upload.single("coverImage"), updateCoverImage);
router
  .route("/update-travel-preferences")
  .patch(verifyJWT, updateTravelPreferences);
router.route("/:id").delete(verifyUserOrAdmin, deleteAccount);
router.route("/:id/toggle-active").patch(verifyAdminJWT, toggleActiveStatus);

router.route("/user/:id").get(getUserById);
router.route("/updateFavourites").patch(verifyJWT, updateFavouriteBuddy);
router.route("/edit-registration/:id").patch(
  upload.fields([
    { name: "profilePhoto", maxCount: 1 },
    { name: "passport", maxCount: 1 },
    { name: "idDoc", maxCount: 1 },
  ]),
  editRegistration,
);

export default router;
