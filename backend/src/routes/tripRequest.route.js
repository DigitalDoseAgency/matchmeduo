import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import {
  createTripRequest,
  getTripRequestsbyTripId,
  updateTripRequestStatus,
} from "../controllers/tripRequest.controller.js";

const router = Router();
router.route("/").post(verifyJWT, createTripRequest);
router.route("/:tripId").get(verifyJWT, getTripRequestsbyTripId);
router.route("/").patch(verifyJWT, updateTripRequestStatus);

export default router;
