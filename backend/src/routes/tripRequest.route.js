import { Router } from "express";
import { verifyJWT, hasActiveSubscription } from "../middlewares/auth.middleware.js";

import {
  createTripRequest,
  getTripRequestsbyTripId,
  updateTripRequestStatus,
} from "../controllers/tripRequest.controller.js";

// Allows the route to be accessed by either a logged-in user OR an admin

const router = Router();
router.route("/").post(verifyJWT, hasActiveSubscription, createTripRequest);
router.route("/:tripId").get(getTripRequestsbyTripId);
router.route("/:id").patch(verifyJWT, hasActiveSubscription, updateTripRequestStatus);

export default router;
