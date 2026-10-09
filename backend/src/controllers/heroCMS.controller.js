import { HeroCMS } from "../models/heroCMS.model.js";
import {
  deleteFromCloudinary,
  uploadOnCloudinary,
} from "../utils/cloudinary.js";
import { logAdminActivity } from "../utils/activityLogger.js";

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
    const file = req.file;
    let imageUrl = null;
    if (file) {
      const uploaded = await uploadOnCloudinary(file.path, "WebsiteCMS");
      if (!uploaded) {
        return res.status(500).json({ message: "Failed to upload image" });
      }
      imageUrl = uploaded.url;
    }
    const existing = await HeroCMS.findOne({ pageName });
    if (existing) {
      const previousValues = JSON.parse(JSON.stringify(existing));
      existing.title = title;
      existing.subtitle = subtitle;
      if (imageUrl) {
        if (existing.image) {
          await deleteFromCloudinary(existing.image);
        }
        existing.image = imageUrl;
      }
      await existing.save();

      await logAdminActivity({
        req,
        action: "update",
        module: "cms",
        entityType: "hero_cms",
        entityId: existing._id,
        previousValues,
        updatedValues: existing
      });

      return res.status(200).json({ message: "Updated", data: existing });
    }
    if (!imageUrl) {
      return res.status(400).json({ message: "Image is required" });
    }
    const hero = await HeroCMS.create({
      pageName,
      title,
      subtitle,
      image: imageUrl,
    });

    await logAdminActivity({
      req,
      action: "create",
      module: "cms",
      entityType: "hero_cms",
      entityId: hero._id,
      updatedValues: hero
    });

    res.status(201).json({ message: "Created Successfully", data: hero });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
