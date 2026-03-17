import { Router } from "express";
import { verifyAdminJWT } from "../middlewares/auth.middleware.js";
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

router.route("/").post(verifyAdminJWT, createPlan);
router.route("/").get(verifyAdminJWT, getAllPlans);
router.route("/active").get(getActivePlan);
router.route("/:id").patch(verifyAdminJWT, updatePlan);
router.route("/:id").delete(verifyAdminJWT, deletePlan);
router.route("/status/:id").patch(verifyAdminJWT, updateStatus);
router.route("/stats").get(verifyAdminJWT, getSubscriptionStats);

export default router;
