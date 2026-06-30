import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import {
  createListingRequest,
  updateListingRequestStatus,
  getMyListingRequests
} from "../controllers/listingRequest.controller.js";

const router = Router();

// Secure all routes with JWT verification
router.use(verifyJWT);

router.route("/")
  .post(createListingRequest)
  .get(getMyListingRequests);

router.route("/:id")
  .patch(updateListingRequestStatus);

export default router;
