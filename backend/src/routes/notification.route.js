import { Router } from "express";
import { verifyAdminJWT, verifyJWT } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/rbac.middleware.js";
import {
  broadcastNotification,
  deleteNotification,
  getAdminNotifications,
  getUserNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  archiveNotification,
  deleteUserNotification,
  getPreferences,
  updatePreferences
} from "../controllers/notification.controller.js";

const router = Router();

// Admin routes
router.route("/broadcast").post(
  verifyAdminJWT,
  authorizeRoles("super_admin", "admin", "content_manager"),
  broadcastNotification
);
router.route("/admin").get(
  verifyAdminJWT,
  authorizeRoles("super_admin", "admin", "content_manager"),
  getAdminNotifications
);
router.route("/:id").delete(
  verifyAdminJWT,
  authorizeRoles("super_admin", "admin", "content_manager"),
  deleteNotification
);

// Client routes
router.route("/preferences").get(verifyJWT, getPreferences).put(verifyJWT, updatePreferences);
router.route("/").get(verifyJWT, getUserNotifications);
router.route("/read-all").post(verifyJWT, markAllNotificationsRead);
router.route("/:id/read").patch(verifyJWT, markNotificationRead);
router.route("/:id/archive").patch(verifyJWT, archiveNotification);
router.route("/:id/user").delete(verifyJWT, deleteUserNotification);

export default router;
