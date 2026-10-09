import { Router } from "express";
import {
  registerAdmin,
  loginAdmin,
  logoutAdmin,
  getAllAdmins,
  getAdminById,
  updateAdmin,
  deleteAdmin,
} from "../controllers/admin.controller.js";
import { verifyAdminJWT } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/rbac.middleware.js";

const router = Router();

router.route("/login").post(loginAdmin);
router.route("/logout").post(verifyAdminJWT, logoutAdmin);

// Restricted admin management routes
router.route("/register").post(
  verifyAdminJWT,
  authorizeRoles("super_admin", "admin"),
  registerAdmin
);
router.route("/all").get(
  verifyAdminJWT,
  authorizeRoles("super_admin", "admin"),
  getAllAdmins
);
router.route("/:id").get(
  verifyAdminJWT,
  authorizeRoles("super_admin", "admin"),
  getAdminById
);
router.route("/:id").patch(
  verifyAdminJWT,
  authorizeRoles("super_admin", "admin"),
  updateAdmin
);
router.route("/:id").delete(
  verifyAdminJWT,
  authorizeRoles("super_admin", "admin"),
  deleteAdmin
);

export default router;
