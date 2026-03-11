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
  verifyUserOrAdmin,
} from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/multer.middleware.js";

const router = Router();

router.route("/").post(verifyJWT, upload.array("images", 2), createTicket);
router.route("/").get(verifyUserOrAdmin, getAllTickets);
router.route("/myTickets").get(verifyJWT, getTickets);
router
  .route("/reopen")
  .patch(verifyJWT, upload.array("images", 2), reopenTicket);
router.route("/status/:ticketId").patch(verifyUserOrAdmin, updateTicketStatus);

export default router;
