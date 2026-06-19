import {
  deleteFromCloudinary,
  uploadOnCloudinary,
} from "../utils/cloudinary.js";
import { Gallery } from "../models/gallery.model.js";

export const createGallery = async (req, res) => {
  try {
    const userId = req.user._id;

    const imgpath1 = req.files?.[0]?.path;
    const imgpath2 = req.files?.[1]?.path;
    const imgpath3 = req.files?.[2]?.path;
    const imgpath4 = req.files?.[3]?.path;
    const imgpath5 = req.files?.[4]?.path;
    const imgpath6 = req.files?.[5]?.path;
    const [img1, img2, img3, img4, img5, img6] = await Promise.all([
      uploadOnCloudinary(imgpath1, "UserGallery"),
      uploadOnCloudinary(imgpath2, "UserGallery"),
      uploadOnCloudinary(imgpath3, "UserGallery"),
      uploadOnCloudinary(imgpath4, "UserGallery"),
      uploadOnCloudinary(imgpath5, "UserGallery"),
      uploadOnCloudinary(imgpath6, "UserGallery"),
    ]);
    const newImages = [
      img1?.url,
      img2?.url,
      img3?.url,
      img4?.url,
      img5?.url,
      img6?.url,
    ].filter(Boolean);

    let gallery = await Gallery.findOne({ userId });
    if (gallery) {
      const remaining = 6 - gallery.images.length;
      if (remaining <= 0)
        return res
          .status(400)
          .json({ message: "Gallery is full (max 6 images)" });
      gallery.images.push(...newImages.slice(0, remaining));
      await gallery.save();
      return res
        .status(200)
        .json({ message: "Images added to gallery", data: gallery });
    }

    gallery = await Gallery.create({ userId, images: newImages });
    return res
      .status(201)
      .json({ message: "Gallery created successfully", data: gallery });
  } catch (error) {
    res.status(500).json({
      message: "Error creating gallery",
      error: error.message,
    });
  }
};
export const deleteGalleryImage = async (req, res) => {
  try {
    const userId = req.user._id;
    const { imageUrl } = req.body;
    console.log(imageUrl);
    const deleteurl = [deleteFromCloudinary(imageUrl)];
    await Promise.all(deleteurl);
    const gallery = await Gallery.findOne({ userId });
    if (!gallery) return res.status(404).json({ message: "Gallery not found" });
    gallery.images = gallery.images.filter((img) => img !== imageUrl);
    await gallery.save();
    return res.status(200).json({ message: "Image deleted", data: gallery });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error deleting image", error: error.message });
  }
};

export const getGallery = async (req, res) => {
  try {
    const { userId } = req.params;
    const gallery = await Gallery.findOne({ userId });
    if (!gallery) {
      return res.status(200).json({
        message: "No Gallery available",
      });
    }
    res.status(200).json({
      gallery,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error fetching gallery",
      error: error.message,
    });
  }
};
