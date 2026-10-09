import { Router } from "express";
import {
  getConsumerHealthData,
  runConsumerLaunchValidator,
} from "../controllers/consumerHealth.controller.js";
import { verifyAdminJWT } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/rbac.middleware.js";

const router = Router();

// Apply check to all consumer health routes
router.use(verifyAdminJWT);
router.use(authorizeRoles("super_admin", "admin"));

router.route("/").get(getConsumerHealthData);
router.route("/validate").get(runConsumerLaunchValidator);

export default router;
