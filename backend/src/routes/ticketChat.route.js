import { Router } from "express";
import {
  verifyJWT,
  hasFeature,
} from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/multer.middleware.js";
import { uploadFile } from "../controllers/ticketChat.controller.js";

const router = Router();

router
  .route("/upload")
  .post(verifyJWT, hasFeature("Priority support"), upload.single("image"), uploadFile);

export default router;
