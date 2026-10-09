import { Router } from "express";
import {
  dashboardData,
  getAdminDashboardStats,
  getB2BAnalytics,
  getOperationsAnalytics,
  getB2BActivityAuditLogs
} from "../controllers/dashboard.controller.js";
import { verifyAdminJWT, verifySuperAdmin } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/rbac.middleware.js";

const router = Router();

router.route("/").get(dashboardData);
router.route("/admin").get(
  verifyAdminJWT,
  authorizeRoles("super_admin", "admin", "KYC_manager", "B2B_manager", "content_manager"),
  getAdminDashboardStats
);
router.route("/b2b-analytics").get(
  verifyAdminJWT,
  authorizeRoles("super_admin", "admin", "B2B_manager"),
  getB2BAnalytics
);
router.route("/operations").get(
  verifyAdminJWT,
  authorizeRoles("super_admin", "admin"),
  getOperationsAnalytics
);

router.route("/b2b-activity-logs").get(
  verifyAdminJWT,
  authorizeRoles("super_admin"),
  getB2BActivityAuditLogs
);

export default router;

