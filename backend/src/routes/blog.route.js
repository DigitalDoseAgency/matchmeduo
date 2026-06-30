import { Router } from "express";
import {
  createBlog,
  deleteBlog,
  getAllBlogs,
  getBlogById,
  updateBlog,
} from "../controllers/blog.controller.js";
import {
  verifyAdminJWT,
  verifyJWT,
  verifyUserOrAdmin,
} from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/multer.middleware.js";
import { authorizeRoles } from "../middlewares/rbac.middleware.js";

const router = Router();

router.route("/").post(
  verifyAdminJWT,
  authorizeRoles("super_admin", "admin", "content_manager"),
  upload.single("blogImg"),
  createBlog
);
router.route("/").get(getAllBlogs);
router.route("/:id").get(getBlogById);
router.route("/:id").delete(
  verifyAdminJWT,
  authorizeRoles("super_admin", "admin", "content_manager"),
  deleteBlog
);
router.route("/:id").patch(
  verifyAdminJWT,
  authorizeRoles("super_admin", "admin", "content_manager"),
  updateBlog
);

export default router;
