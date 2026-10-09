import { Router } from "express";
import {
  createLead,
  getUserLeads,
  adminGetAllLeads,
  adminGetLeadById,
  adminUpdateLead,
  adminDeleteLead,
  trackInquiryEvent,
  getInquiryAnalyticsStats
} from "../controllers/lead.controller.js";
import { verifyJWT, verifyAdminJWT, optionalVerifyJWT } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/rbac.middleware.js";

const router = Router();

// User / Public routes
router.route("/").post(createLead);
router.route("/my").get(verifyJWT, getUserLeads);
router.route("/analytics/track").post(optionalVerifyJWT, trackInquiryEvent);

// Admin routes
router.use(verifyAdminJWT);
router.use(authorizeRoles("super_admin", "admin", "B2B_manager"));

router.route("/analytics/funnel").get(getInquiryAnalyticsStats);
router.route("/").get(adminGetAllLeads);
router
  .route("/:id")
  .get(adminGetLeadById)
  .patch(adminUpdateLead)
  .delete(adminDeleteLead);

export default router;
