import Router from "express";
import {
  createCoupon,
  deleteCoupon,
  getAllCoupons,
  updateCoupon,
  validateCoupon,
} from "../controllers/coupon.controller.js";
import { verifyAdminJWT } from "../middlewares/auth.middleware.js";

const router = Router();
router.route("/").post(verifyAdminJWT, createCoupon);
router.route("/").get(verifyAdminJWT, getAllCoupons);
router.route("/validate").post(validateCoupon);
router.route("/:id").delete(verifyAdminJWT, deleteCoupon);
router.route("/:id").patch(verifyAdminJWT, updateCoupon);
export default router;
