import { Router } from "express";
import { verifyAdminJWT } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/multer.middleware.js";
import { authorizeRoles } from "../middlewares/rbac.middleware.js";
import {
  createFeaturedDestination,
  getFeaturedDestinations,
} from "../controllers/featuredDestination.controller.js";

const router = Router();

router.route("/").get(getFeaturedDestinations);
router
  .route("/")
  .post(
    verifyAdminJWT,
    authorizeRoles("super_admin", "admin", "content_manager"),
    upload.any(),
    createFeaturedDestination
  );

export default router;
