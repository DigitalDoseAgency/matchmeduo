import { Router } from "express";
import { verifyAdminJWT } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/rbac.middleware.js";
import {
  createAddOn,
  deleteAddOn,
  getAllAddOns,
  updateAddOn,
} from "../controllers/addOns.controller.js";

const router = Router();

router.route("/").get(getAllAddOns);

// Admin only routes
router.route("/").post(
  verifyAdminJWT,
  authorizeRoles("super_admin", "admin"),
  createAddOn
);
router.route("/:id").delete(
  verifyAdminJWT,
  authorizeRoles("super_admin", "admin"),
  deleteAddOn
);
router.route("/:id").patch(
  verifyAdminJWT,
  authorizeRoles("super_admin", "admin"),
  updateAddOn
);
export default router;
