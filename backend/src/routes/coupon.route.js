import Router from "express";
import {
  createCoupon,
  deleteCoupon,
  getAllCoupons,
  updateCoupon,
  validateCoupon,
  getCouponStats,
} from "../controllers/coupon.controller.js";
import { verifyAdminJWT } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/rbac.middleware.js";

const router = Router();

router.route("/validate").post(validateCoupon);

// Admin only routes
router.use(verifyAdminJWT);
router.use(authorizeRoles("super_admin", "admin"));

router.route("/").post(createCoupon);
router.route("/").get(getAllCoupons);
router.route("/stats").get(getCouponStats);
router.route("/:id").delete(deleteCoupon);
router.route("/:id").patch(updateCoupon);
export default router;
