import { Router } from "express";
import { getPersonalizationData } from "../controllers/listing.controller.js";
import { optionalVerifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

router.route("/").get(optionalVerifyJWT, getPersonalizationData);

export default router;
