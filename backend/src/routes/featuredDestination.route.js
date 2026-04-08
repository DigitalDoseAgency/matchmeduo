import { Router } from "express";
import { verifyAdminJWT } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/multer.middleware.js";
import {
  createFeaturedDestination,
  getFeaturedDestinations,
} from "../controllers/featuredDestination.controller.js";

const router = Router();

router.route("/").get(getFeaturedDestinations);
router
  .route("/")
  .post(verifyAdminJWT, upload.any(), createFeaturedDestination);

export default router;
