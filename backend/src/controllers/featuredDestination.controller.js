import { FeaturedDestination } from "../models/featuredDestination.model.js";
import {
  deleteFromCloudinary,
  uploadOnCloudinary,
} from "../utils/cloudinary.js";
import { logAdminActivity } from "../utils/activityLogger.js";

export const createFeaturedDestination = async (req, res) => {
  try {
    let destinations = [];
    if (Array.isArray(req.body.destinations)) {
      destinations = req.body.destinations;
    } else if (req.body.destinations && typeof req.body.destinations === "object") {
      destinations = Object.values(req.body.destinations);
    } else {
      const keys = Object.keys(req.body);
      const destMap = {};
      keys.forEach((key) => {
        const match = key.match(/^destinations\[(\d+)\]\[(\w+)\]$/);
        if (match) {
          const index = parseInt(match[1]);
          const field = match[2];
          if (!destMap[index]) {
            destMap[index] = {};
          }
          destMap[index][field] = req.body[key];
        }
      });
      destinations = Object.keys(destMap)
        .sort((a, b) => a - b)
        .map((index) => destMap[index]);
    }
    const filesMap = {};
    const rawFiles = req.files || (req.file ? [req.file] : []);
    rawFiles.forEach((f) => { filesMap[f.fieldname] = f; });

    const results = [];
    for (let i = 0; i < destinations.length; i++) {
      const { _id, title, existingImage } = destinations[i];
      const file = filesMap[`image_${i}`];

      let imageUrl = existingImage || "";

      if (file) {
        const uploaded = await uploadOnCloudinary(file.path, "FeaturedDestinations");
        if (!uploaded) return res.status(500).json({ message: `Failed to upload image for destination ${i + 1}` });
        imageUrl = uploaded.url;
      }

      if (_id) {
        const existing = await FeaturedDestination.findById(_id);
        if (existing) {
          if (file && existing.image) await deleteFromCloudinary(existing.image);
          existing.title = title;
          existing.image = imageUrl;
          await existing.save();
          results.push(existing);
        }
      } else {
        if (!imageUrl) return res.status(400).json({ message: `Image is required for destination ${i + 1}` });
        const created = await FeaturedDestination.create({ title, image: imageUrl });
        results.push(created);
      }
    }

    await logAdminActivity({
      req,
      action: "update_featured_destinations",
      module: "cms",
      entityType: "featured_destination",
      updatedValues: results
    });

    res.status(200).json({ message: "Saved successfully", data: results });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getFeaturedDestinations = async (req, res) => {
  try {
    const destinations = await FeaturedDestination.find().sort({
      createdAt: 1,
    });
    res.status(200).json({ data: destinations });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
