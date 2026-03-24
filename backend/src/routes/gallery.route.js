import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import {
  createGallery,
  getGallery,
  deleteGalleryImage,
} from "../controllers/gallery.controller.js";
import { upload } from "../middlewares/multer.middleware.js";
const router = Router();

router.route("/").post(verifyJWT, upload.array("images", 6), createGallery);
router.route("/:userId").get(getGallery);
router.route("/delete-image").delete(verifyJWT, deleteGalleryImage);

export default router;
