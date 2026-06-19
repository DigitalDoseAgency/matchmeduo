import { v2 as cloudinary } from "cloudinary";
import fs from "fs";
import {
  CLOUDINARY_API_KEY,
  CLOUDINARY_API_SECRET,
  CLOUDINARY_CLOUD_NAME,
} from "./constant.js";

cloudinary.config({
  cloud_name: CLOUDINARY_CLOUD_NAME,
  api_key: CLOUDINARY_API_KEY,
  api_secret: CLOUDINARY_API_SECRET,
  sign_url: true,
  secure: true,
});

const uploadOnCloudinary = async (localFilePath, folderName) => {
  try {
    if (!localFilePath) return null;

    const response = await cloudinary.uploader.upload(localFilePath, {
      folder: folderName,
      resource_type: "auto",
    });

    fs.unlinkSync(localFilePath);
    return response;
  } catch (error) {
    console.error("Upload error:", error);
    if (fs.existsSync(localFilePath)) {
      fs.unlinkSync(localFilePath);
    }
    return null;
  }
};

const deleteFromCloudinary = async (url) => {
  try {
    if (!url || typeof url !== "string") return null;
    const uploadParts = url.split("/upload/");
    if (uploadParts.length < 2) return null;
    const parts = uploadParts[1].split("/").slice(1);
    const publicId = parts.join("/").replace(/\.[^.]+$/, "");

    const response = await cloudinary.uploader.destroy(publicId, {
      invalidate: true,
    });
    return response;
  } catch (error) {
    console.error("Delete error:", error);
    return null;
  }
};

export { uploadOnCloudinary, deleteFromCloudinary };
