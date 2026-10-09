import { Router } from "express";
import {
  createListing,
  getAllListings,
  getListingById,
  deleteListing,
  updateListing,
  bulkListingsOperation,
  getSearchSuggestions,
  recordListingClick,
  saveListing,
  removeSavedListing,
  getSavedListings,
  logListingView,
  getFavoriteAnalytics
} from "../controllers/listing.controller.js";
import { verifyAdminJWT, verifyJWT, optionalVerifyJWT, hasActiveSubscription } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/multer.middleware.js";
import { authorizeRoles } from "../middlewares/rbac.middleware.js";

const router = Router();

const uploadFields = upload.fields([
  { name: "listingImage", maxCount: 1 },
  { name: "gallery", maxCount: 10 }
]);

// Collection routes
router
  .route("/")
  .post(
    verifyAdminJWT,
    authorizeRoles("super_admin", "admin", "B2B_manager"),
    uploadFields,
    createListing
  )
  .get(optionalVerifyJWT, getAllListings);

// Bulk operations (must be before :id to prevent collision)
router
  .route("/bulk")
  .post(
    verifyAdminJWT,
    authorizeRoles("super_admin", "admin", "B2B_manager"),
    bulkListingsOperation
  );

// Discovery routes (must be before :id to prevent collision)
router
  .route("/discover/suggestions")
  .get(getSearchSuggestions);

// Discovery click logging
router
  .route("/discover/click")
  .post(recordListingClick);

// Saved listings & Favorites analytics (must be before :id to prevent collision)
router
  .route("/saved/all")
  .get(verifyJWT, hasActiveSubscription, getSavedListings);

router
  .route("/analytics/favorites")
  .get(verifyJWT, hasActiveSubscription, getFavoriteAnalytics);

// View tracking and save/unsave actions
router
  .route("/:id/save")
  .post(verifyJWT, hasActiveSubscription, saveListing)
  .delete(verifyJWT, hasActiveSubscription, removeSavedListing);

router
  .route("/:id/view")
  .post(optionalVerifyJWT, logListingView);

// Document routes
router
  .route("/:id")
  .get(getListingById)
  .delete(
    verifyAdminJWT,
    authorizeRoles("super_admin", "admin", "B2B_manager"),
    deleteListing
  )
  .patch(
    verifyAdminJWT,
    authorizeRoles("super_admin", "admin", "B2B_manager"),
    uploadFields,
    updateListing
  );

export default router;
