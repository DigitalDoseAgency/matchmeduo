import { Router } from "express";
import { verifyAdminJWT } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/multer.middleware.js";
import { authorizeRoles } from "../middlewares/rbac.middleware.js";
import {
  getHeroCMS,
  getHeroCMSByPage,
  upsertHeroCMS,
} from "../controllers/heroCMS.controller.js";
const router = Router();
router.route("/").post(
  verifyAdminJWT,
  authorizeRoles("super_admin", "admin", "content_manager"),
  upload.single("image"),
  upsertHeroCMS
);
router.route("/").get(getHeroCMS);
router.route("/:pageName").get(getHeroCMSByPage);
export default router;
