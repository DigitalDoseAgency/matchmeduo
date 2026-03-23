import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import {
  createRequest,
  getRequests,
  updateRequestStatus,
} from "../controllers/userRequest.controller.js";
const router = Router();

router.route("/").post(verifyJWT, createRequest);
router.route("/").get(verifyJWT, getRequests);
router.route("/:id").patch(verifyJWT, updateRequestStatus);

export default router;
