import { Router } from "express";
import {
  createTrip,
  getTripById,
  getTrips,
  updateTrip,
  deleteTrip,
} from "../controllers/trip.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

router.route("/").post(verifyJWT, createTrip);
router.route("/").get(verifyJWT, getTrips);
router.route("/:id").get(verifyJWT, getTripById);
router.route("/").put(verifyJWT, updateTrip);
router.route("/:id").delete(verifyJWT, deleteTrip);
export default router;
