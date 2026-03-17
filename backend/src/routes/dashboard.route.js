import { Router } from "express";
import {
  dashboardData,
  getAdminDashboardStats,
} from "../controllers/dashboard.controller.js";
import { verifyAdminJWT } from "../middlewares/auth.middleware.js";

const router = Router();

router.route("/").get(dashboardData);
router.route("/admin").get(verifyAdminJWT, getAdminDashboardStats);

export default router;
