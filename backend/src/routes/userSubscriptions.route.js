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
} from "../controllers/userSubscriptions.controller.js";

const router = Router();

router.route("/create-order").post(verifyJWT, createOrder);
router.route("/verify-payment").post(verifyJWT, verifyPayment);
router.route("/free-subscription").post(verifyJWT, freeSubscription);
router.route("/all").get(verifyAdminJWT, getAllUserSubscriptions);
router
  .route("/user/:userId")
  .get(verifyUserOrAdmin, getUserSubscriptionsByUserId);

export default router;
