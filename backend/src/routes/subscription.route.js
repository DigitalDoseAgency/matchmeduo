import { Router } from "express";
import { verifyAdminJWT } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/rbac.middleware.js";
import {
  createPlan,
  deletePlan,
  getActivePlan,
  getAllPlans,
  updatePlan,
  updateStatus,
  getSubscriptionStats,
} from "../controllers/subscription.controller.js";

const router = Router();

router.route("/active").get(getActivePlan);

// Admin only routes
router.use(verifyAdminJWT);
router.use(authorizeRoles("super_admin", "admin"));

router.route("/").post(createPlan);
router.route("/").get(getAllPlans);
router.route("/:id").patch(updatePlan);
router.route("/:id").delete(deletePlan);
router.route("/status/:id").patch(updateStatus);
router.route("/stats").get(getSubscriptionStats);

export default router;
