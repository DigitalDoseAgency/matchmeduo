import { HeroCMS } from "../models/heroCMS.model.js";
import {
  deleteFromCloudinary,
  uploadOnCloudinary,
} from "../utils/cloudinary.js";

export const getHeroCMS = async (req, res) => {
  try {
    const hero = await HeroCMS.find();
    res.status(200).json({ data: hero });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
export const getHeroCMSByPage = async (req, res) => {
  try {
    const { pageName } = req.params;
    const hero = await HeroCMS.findOne({ pageName });
    if (!hero) {
      return res.status(404).json({ message: "Hero content not found" });
    }
    res.status(200).json({ data: hero });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const upsertHeroCMS = async (req, res) => {
  try {
    const { pageName, title, subtitle } = req.body;
    console.log(pageName, title, subtitle);
    const imageUrl = req.file.path;
    if (!imageUrl) {
      return res.status(400).json({ message: "Image is required" });
    }
    const upload = [uploadOnCloudinary(imageUrl, "WebsiteCMS")];
    const [uploadedImage] = await Promise.all(upload);
    if (!uploadedImage) {
      return res.status(500).json({ message: "Failed to upload image" });
    }
    const existing = await HeroCMS.findOne({ pageName });
    if (existing) {
      existing.title = title;
      existing.subtitle = subtitle;
      const oldDeleteImage = [deleteFromCloudinary(existing.image)];
      await Promise.all(oldDeleteImage);
      if (uploadedImage.url) existing.image = uploadedImage.url;
      await existing.save();
      return res.status(200).json({ message: "Updated", data: existing });
    }
    const hero = await HeroCMS.create({
      pageName,
      title,
      subtitle,
      image: uploadedImage.url,
    });
    res.status(201).json({ message: "Created Successfully", data: hero });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
