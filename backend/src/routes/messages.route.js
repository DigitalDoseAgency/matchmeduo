import { Router } from "express";
import { sendMessage } from "../controllers/message.controller.js";
import { verifyJWT, hasActiveSubscription } from "../middlewares/auth.middleware.js";

const router = Router();

router.route("/").post(verifyJWT, hasActiveSubscription, sendMessage);

export default router;
