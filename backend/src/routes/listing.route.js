import { Router } from "express";
import {
  createListing,
  getAllListings,
  getListingById,
  deleteListing,
  updateListing
} from "../controllers/listing.controller.js";
import { verifyAdminJWT } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/multer.middleware.js";

const router = Router();

const uploadFields = upload.fields([
  { name: "listingImage", maxCount: 1 },
  { name: "gallery", maxCount: 10 }
]);

// Collection routes
router
  .route("/")
  .post(verifyAdminJWT, uploadFields, createListing)
  .get(getAllListings);

// Document routes
router
  .route("/:id")
  .get(getListingById)
  .delete(verifyAdminJWT, deleteListing)
  .patch(verifyAdminJWT, uploadFields, updateListing);

export default router;
