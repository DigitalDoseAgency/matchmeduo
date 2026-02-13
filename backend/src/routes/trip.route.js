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
} from "../controllers/trip.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";
const router = Router();

router.route("/").post(verifyJWT, createTrip);
router.route("/all").get(getAllTrips);
router.route("/tripwithrequests").get(verifyJWT, getTripwithTripRequests);
router.route("/user/:id").get(getTripsByUserId);
router.route("/:id").get(verifyJWT, getTripById);
router.route("/").put(verifyJWT, updateTrip);
router.route("/").patch(verifyJWT, addTravelBuddy);
router.route("/:id").delete(verifyJWT, deleteTrip);
export default router;
