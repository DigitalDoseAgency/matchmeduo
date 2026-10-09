import Partner from "../models/partner.model.js";
import Listing from "../models/listing.model.js";
import Lead from "../models/lead.model.js";
import MarketplaceAlert from "../models/marketplaceAlert.model.js";
import { deleteFromCloudinary } from "../utils/cloudinary.js";
import { logAdminActivity } from "../utils/activityLogger.js";


// ─── CREATE ──────────────────────────────────────────────────────────────────
export const createPartner = async (req, res) => {
  try {
    const { name, email, phone, website, status } = req.body;

    // Basic field validation
    if (!name || !email || !phone) {
      return res
        .status(400)
        .json({ success: false, message: "Name, email, and phone are required" });
    }

    // Prevent duplicate email
    const existing = await Partner.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res
        .status(409)
        .json({ success: false, message: "A partner with this email already exists" });
    }

    const partner = await Partner.create({ name, email, phone, website, status });

    await logAdminActivity({
      req,
      action: "create",
      module: "partner",
      entityType: "partner",
      entityId: partner._id,
      updatedValues: partner
    });

    return res
      .status(201)
      .json({ success: true, message: "Partner created successfully", data: partner });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ success: false, message: error.message });
    }
    return res.status(500).json({ success: false, message: "Failed to create partner" });
  }
};

// ─── GET ALL ──────────────────────────────────────────────────────────────────
export const getAllPartners = async (req, res) => {
  try {
    const { search, status } = req.query;

    const filter = {};

    if (status && status !== "All") {
      filter.status = status;
    }

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { partnerId: { $regex: search, $options: "i" } },
      ];
    }

    const partners = await Partner.find(filter).sort({ createdAt: -1 });

    return res.status(200).json({ success: true, data: partners });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to retrieve partners" });
  }
};

// ─── GET BY ID ────────────────────────────────────────────────────────────────
export const getPartnerById = async (req, res) => {
  try {
    const { id } = req.params;
    const partner = await Partner.findById(id);

    if (!partner) {
      return res.status(404).json({ success: false, message: "Partner not found" });
    }

    return res.status(200).json({ success: true, data: partner });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to retrieve partner" });
  }
};

// ─── UPDATE ───────────────────────────────────────────────────────────────────
export const updatePartner = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, phone, website, status } = req.body;

    const existingPartner = await Partner.findById(id);
    if (!existingPartner) {
      return res.status(404).json({ success: false, message: "Partner not found" });
    }

    // If email is being changed, check for conflicts
    if (email) {
      const conflict = await Partner.findOne({
        email: email.toLowerCase().trim(),
        _id: { $ne: id },
      });
      if (conflict) {
        return res
          .status(409)
          .json({ success: false, message: "Another partner with this email already exists" });
      }
    }

    const partner = await Partner.findByIdAndUpdate(
        id,
        { name, email, phone, website, status },
        { new: true, runValidators: true },
      );
  
      if (!partner) {
        return res.status(404).json({ success: false, message: "Partner not found" });
      }
  
      await logAdminActivity({
        req,
        action: "update",
        module: "partner",
        entityType: "partner",
        entityId: id,
        previousValues: existingPartner,
        updatedValues: partner
      });
  
      // If status is demoted to Pending, mark all associated listings as paused
      if (status === "Pending" && existingPartner.status === "Verified") {
        await Listing.updateMany({ partnerId: id }, { status: "paused" });
      }

    return res
      .status(200)
      .json({ success: true, message: "Partner updated successfully", data: partner });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ success: false, message: error.message });
    }
    return res.status(500).json({ success: false, message: "Failed to update partner" });
  }
};

// ─── DELETE ───────────────────────────────────────────────────────────────────
export const deletePartner = async (req, res) => {
  try {
    const { id } = req.params;

    const partner = await Partner.findById(id);
    if (!partner) {
      return res.status(404).json({ success: false, message: "Partner not found" });
    }

    // 1. Find all listings belonging to this partner
    const listings = await Listing.find({ partnerId: id });
    const listingIds = listings.map(l => l._id);

    // 2. For each listing, delete Cloudinary assets
    for (const listing of listings) {
      // Delete primary image
      if (listing.listingImage) {
        await deleteFromCloudinary(listing.listingImage);
      }
      // Delete gallery images
      if (listing.gallery && listing.gallery.length > 0) {
        for (const url of listing.gallery) {
          await deleteFromCloudinary(url);
        }
      }
      // Delete hotel room images
      if (listing.category === "hotel" && listing.hotelDetails?.rooms) {
        for (const room of listing.hotelDetails.rooms) {
          if (room.image) {
            await deleteFromCloudinary(room.image);
          }
        }
      }
    }

    // 3. Delete all leads associated with these listings (prevents orphan leads)
    if (listingIds.length > 0) {
      await Lead.deleteMany({ listingId: { $in: listingIds } });
    }

    // 4. Resolve all marketplace alerts for these listings (prevents orphan alerts)
    if (listingIds.length > 0) {
      await MarketplaceAlert.deleteMany({ listingId: { $in: listingIds } });
    }

    // 5. Delete all listings belonging to this partner from DB
    await Listing.deleteMany({ partnerId: id });

    // 6. Delete partner from DB
    await Partner.findByIdAndDelete(id);

    await logAdminActivity({
      req,
      action: "delete",
      module: "partner",
      entityType: "partner",
      entityId: id,
      previousValues: partner
    });

    return res.status(200).json({
      success: true,
      message: "Partner and all associated data deleted successfully"
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to delete partner" });
  }
};

// ─── STATS ────────────────────────────────────────────────────────────────────
export const getPartnerStats = async (req, res) => {
  try {
    const totalPartners = await Partner.countDocuments();
    const verifiedPartners = await Partner.countDocuments({ status: "Verified" });
    const pendingKYC = await Partner.countDocuments({ status: "Pending" });
    const totalListings = await Partner.aggregate([
      { $group: { _id: null, total: { $sum: "$listings" } } },
    ]);

    return res.status(200).json({
      success: true,
      data: {
        totalPartners,
        verifiedPartners,
        pendingKYC,
        totalListings: totalListings[0]?.total ?? 0,
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to retrieve partner stats" });
  }
};
