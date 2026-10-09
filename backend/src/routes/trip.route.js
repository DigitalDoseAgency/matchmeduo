import { Router } from "express";
import {
  createTrip,
  getTripById,
  updateTrip,
  deleteTrip,
  getAllTrips,
  getTripsByUserId,
  getTripwithTripRequests,
  addTravelBuddy,
  getTravelledBuddy,
} from "../controllers/trip.controller.js";
import {
  verifyAdminJWT,
  verifyJWT,
  verifyUserOrAdmin,
  hasActiveSubscription,
} from "../middlewares/auth.middleware.js";
const router = Router();

router.route("/").post(verifyJWT, hasActiveSubscription, createTrip);
router.route("/all").get(getAllTrips);
router.route("/getTravelBuddy").get(verifyJWT, hasActiveSubscription, getTravelledBuddy);
router
  .route("/tripwithrequests/:id")
  .get(verifyUserOrAdmin, hasActiveSubscription, getTripwithTripRequests);
router.route("/user/:id").get(getTripsByUserId);
router.route("/:id").get(verifyJWT, getTripById);
router.route("/").patch(verifyJWT, hasActiveSubscription, addTravelBuddy);
router.route("/:id").patch(verifyJWT, hasActiveSubscription, updateTrip);
router.route("/:id").delete(verifyUserOrAdmin, hasActiveSubscription, deleteTrip);

export default router;
