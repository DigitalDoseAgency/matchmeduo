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
} from "../middlewares/auth.middleware.js";
const router = Router();

router.route("/").post(verifyJWT, createTrip);
router.route("/all").get(getAllTrips);
router.route("/getTravelBuddy").get(verifyJWT, getTravelledBuddy);
router
  .route("/tripwithrequests/:id")
  .get(verifyUserOrAdmin, getTripwithTripRequests);
router.route("/user/:id").get(getTripsByUserId);
router.route("/:id").get(verifyJWT, getTripById);
router.route("/").patch(verifyJWT, addTravelBuddy);
router.route("/:id").patch(verifyJWT, updateTrip);
router.route("/:id").delete(verifyUserOrAdmin, deleteTrip);

export default router;
