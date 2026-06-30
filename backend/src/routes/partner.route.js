import { Router } from "express";
import {
  createPartner,
  getAllPartners,
  getPartnerById,
  updatePartner,
  deletePartner,
  getPartnerStats,
} from "../controllers/partner.controller.js";
import { verifyAdminJWT } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/rbac.middleware.js";

const router = Router();

// Apply check to all B2B/Partner routes
router.use(verifyAdminJWT);
router.use(authorizeRoles("super_admin", "admin", "B2B_manager"));

// Stats
router.route("/stats").get(getPartnerStats);

// Collection routes
router.route("/").post(createPartner);
router.route("/").get(getAllPartners);

// Document routes
router.route("/:id").get(getPartnerById);
router.route("/:id").patch(updatePartner);
router.route("/:id").delete(deletePartner);

export default router;

