import { Router } from "express";
import {
  createTicket,
  getAllTickets,
  getTickets,
  reopenTicket,
  updateTicketStatus,
} from "../controllers/ticket.controller.js";
import {
  verifyJWT,
  verifyAdminJWT,
  verifyUserOrAdmin,
  hasFeature,
} from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/rbac.middleware.js";
import { upload } from "../middlewares/multer.middleware.js";

const router = Router();

router.route("/").post(verifyJWT, hasFeature("Priority support"), upload.array("images", 2), createTicket);
router.route("/myTickets").get(verifyJWT, getTickets);
router
  .route("/reopen")
  .patch(verifyJWT, hasFeature("Priority support"), upload.array("images", 2), reopenTicket);

// Admin support moderation routes
router.route("/").get(
  verifyAdminJWT,
  authorizeRoles("super_admin", "admin"),
  getAllTickets
);
router.route("/status/:ticketId").patch(
  verifyAdminJWT,
  authorizeRoles("super_admin", "admin"),
  updateTicketStatus
);

export default router;
