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

const router = Router();

router.route("/").post(verifyAdminJWT, upload.single("blogImg"), createBlog);
router.route("/").get(getAllBlogs);
router.route("/:id").get(getBlogById);
router.route("/:id").delete(verifyAdminJWT, deleteBlog);
router.route("/:id").patch(verifyAdminJWT, updateBlog);

export default router;
