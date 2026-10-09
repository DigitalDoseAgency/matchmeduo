import { Router } from "express";
import { handleRazorpayWebhook, handlePaypalWebhook } from "../controllers/webhook.controller.js";

const router = Router();

router.route("/razorpay/webhook").post(handleRazorpayWebhook);
router.route("/paypal/webhook").post(handlePaypalWebhook);

export default router;
