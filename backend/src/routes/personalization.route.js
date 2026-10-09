import { Router } from "express";
import { getPersonalizationData } from "../controllers/listing.controller.js";
import { verifyJWT, hasActiveSubscription } from "../middlewares/auth.middleware.js";

const router = Router();

router.route("/").get(verifyJWT, hasActiveSubscription, getPersonalizationData);

export default router;
