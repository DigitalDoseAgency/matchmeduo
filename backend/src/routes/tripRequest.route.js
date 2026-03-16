import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";

import {
  createTripRequest,
  getTripRequestsbyTripId,
  updateTripRequestStatus,
} from "../controllers/tripRequest.controller.js";

// Allows the route to be accessed by either a logged-in user OR an admin

const router = Router();
router.route("/").post(verifyJWT, createTripRequest);
router.route("/:tripId").get(getTripRequestsbyTripId);
router.route("/:id").patch(verifyJWT, updateTripRequestStatus);

export default router;
