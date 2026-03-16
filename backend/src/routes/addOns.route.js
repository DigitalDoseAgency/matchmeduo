import { Router } from "express";
import { verifyAdminJWT } from "../middlewares/auth.middleware.js";
import {
  createAddOn,
  deleteAddOn,
  getAllAddOns,
  updateAddOn,
} from "../controllers/addOns.controller.js";

const router = Router();

router.route("/").post(verifyAdminJWT, createAddOn);
router.route("/").get(getAllAddOns);
router.route("/:id").delete(verifyAdminJWT, deleteAddOn);
router.route("/:id").patch(verifyAdminJWT, updateAddOn);
export default router;
