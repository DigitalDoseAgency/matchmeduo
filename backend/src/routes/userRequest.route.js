import { Router } from "express";
import {
  verifyJWT,
  verifyUserOrAdmin,
  hasActiveSubscription,
} from "../middlewares/auth.middleware.js";
import {
  createRequest,
  getSpecificUserRequests,
  updateRequestStatus,
} from "../controllers/userRequest.controller.js";
const router = Router();

router.route("/").post(verifyJWT, hasActiveSubscription, createRequest);
router.route("/:id").get(verifyUserOrAdmin, getSpecificUserRequests);
router.route("/:id").patch(verifyJWT, hasActiveSubscription, updateRequestStatus);

export default router;
