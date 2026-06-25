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

const router = Router();

// Stats
router.route("/stats").get(verifyAdminJWT, getPartnerStats);

// Collection routes
router.route("/").post(verifyAdminJWT, createPartner);
router.route("/").get(verifyAdminJWT, getAllPartners);

// Document routes
router.route("/:id").get(verifyAdminJWT, getPartnerById);
router.route("/:id").patch(verifyAdminJWT, updatePartner);
router.route("/:id").delete(verifyAdminJWT, deletePartner);

export default router;
