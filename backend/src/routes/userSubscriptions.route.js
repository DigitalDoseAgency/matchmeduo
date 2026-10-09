import { Router } from "express";
import {
  verifyJWT,
  verifyAdminJWT,
  verifyUserOrAdmin,
} from "../middlewares/auth.middleware.js";
import {
  createOrder,
  verifyPayment,
  freeSubscription,
  getAllUserSubscriptions,
  getUserSubscriptionsByUserId,
  cancelSubscription,
  calculateUpgrade,
  downgradeSubscription,
  downloadInvoice,
  adminCancelSubscription,
  adminExtendSubscription,
  adminActivateSubscription,
} from "../controllers/userSubscriptions.controller.js";

const router = Router();

router.route("/create-order").post(verifyJWT, createOrder);
router.route("/verify-payment").post(verifyJWT, verifyPayment);
router.route("/free-subscription").post(verifyJWT, freeSubscription);
router.route("/cancel").post(verifyJWT, cancelSubscription);
router.route("/calculate-upgrade").post(verifyJWT, calculateUpgrade);
router.route("/downgrade").post(verifyJWT, downgradeSubscription);
router.route("/invoice/:subscriptionId").get(verifyJWT, downloadInvoice);

// Admin Routes
router.route("/all").get(verifyAdminJWT, getAllUserSubscriptions);
router.route("/admin/cancel/:subscriptionId").post(verifyAdminJWT, adminCancelSubscription);
router.route("/admin/extend/:subscriptionId").post(verifyAdminJWT, adminExtendSubscription);
router.route("/admin/activate").post(verifyAdminJWT, adminActivateSubscription);

router
  .route("/user/:userId")
  .get(verifyUserOrAdmin, getUserSubscriptionsByUserId);

export default router;
