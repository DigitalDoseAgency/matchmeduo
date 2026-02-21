import { Router } from "express";
import {
  registerAdmin,
  loginAdmin,
  logoutAdmin,
  refreshAccessToken,
  getAllAdmins,
  getAdminById,
  updateAdmin,
  deleteAdmin,
} from "../controllers/admin.controller.js";
import { verifyAdminJWT } from "../middlewares/adminAuth.middleware.js";

const router = Router();

router.route("/register").post(registerAdmin);
router.route("/login").post(loginAdmin);
router.route("/logout").post(verifyAdminJWT, logoutAdmin);
router.route("/refresh-token").post(refreshAccessToken);
router.route("/all").get(verifyAdminJWT, getAllAdmins);
router.route("/:id").get(verifyAdminJWT, getAdminById);
router.route("/:id").put(verifyAdminJWT, updateAdmin);
router.route("/:id").delete(verifyAdminJWT, deleteAdmin);

export default router;
