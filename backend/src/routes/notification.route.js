import { Router } from "express";
import { verifyAdminJWT } from "../middlewares/auth.middleware.js";
import {
  broadcastNotification,
  deleteNotification,
  getAdminNotifications,
} from "../controllers/notification.controller.js";

const router = Router();
router.route("/broadcast").post(verifyAdminJWT, broadcastNotification);
router.route("/admin").get(verifyAdminJWT, getAdminNotifications);
router.route("/:id").delete(verifyAdminJWT, deleteNotification);

export default router;
