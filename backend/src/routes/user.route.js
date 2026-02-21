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
} from "../controllers/user.controller.js";
import { upload } from "../middlewares/multer.middleware.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { verifyAdminJWT } from "../middlewares/adminAuth.middleware.js";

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
router.route("/followerfollowing").get(verifyJWT, getFollowingFollowers);
router
  .route("/updateIDDocVerification")
  .put(verifyAdminJWT, updateIdDocverificationStatus);
router
  .route("/updatePassportVerification")
  .put(verifyAdminJWT, updatePassportVerificationStatus);
router
  .route("/updateUserVerified")
  .put(verifyAdminJWT, updateVerificationStatus);
router.route("/user/:id").get(getUserById);

export default router;
