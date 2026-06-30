import Listing from "../models/listing.model.js";
import Partner from "../models/partner.model.js";
import Lead from "../models/lead.model.js";
import { awardPoints, triggerReferralActivation, checkAndUnlockAchievements, logUserActivity } from "../utils/gamificationHelper.js";
import ListingView from "../models/listingView.model.js";
import MonthlyStats from "../models/monthlyStats.model.js";
import SearchAnalytics from "../models/searchAnalytics.model.js";
import SavedListing from "../models/savedListing.model.js";
import RecentlyViewed from "../models/recentlyViewed.model.js";
import UserPreference from "../models/userPreference.model.js";
import {
  trackListingView,
  trackSearchInterest,
  trackSavedListingPreference,
  getRecommendedForYou,
  getSimilarListings
} from "../utils/personalizationHelper.js";
import { uploadOnCloudinary, deleteFromCloudinary, uploadBase64ToCloudinary } from "../utils/cloudinary.js";
import fs from "fs";
import jwt from "jsonwebtoken";
import { Admin } from "../models/admin.model.js";
import { ACCESS_TOKEN_SECRET } from "../utils/constant.js";
import mongoose from "mongoose";
import { logAdminActivity } from "../utils/activityLogger.js";
import { updateUserEngagementScore } from "../utils/engagementHelper.js";
import { notifyAdmins, sendNotification } from "../utils/notify.js";
import { io, users } from "../socket.js";
import MarketplaceAlert from "../models/marketplaceAlert.model.js";
import { clearOperationsCache } from "./dashboard.controller.js";



// Helper to determine if a request is authenticated as an Admin
const isAdminRequest = async (req) => {
  try {
    const token = req.cookies?.accessToken || req.header("Authorization")?.replace("Bearer ", "");
    if (!token) return false;
    const decodedToken = jwt.verify(token, ACCESS_TOKEN_SECRET);
    const admin = await Admin.findById(decodedToken._id);
    return !!admin;
  } catch (error) {
    return false;
  }
};

// Helper for cleaning up uploaded Cloudinary images if the save fails
const cleanupCloudinary = async (urls) => {
  for (const url of urls) {
    await deleteFromCloudinary(url);
  }
};




export const getPopularBadge = async (listingId, uniqueViews, createdAt) => {
  try {
    const leadCount = await Lead.countDocuments({ listingId });
    const closedLeadCount = await Lead.countDocuments({ listingId, status: "closed" });
    const conversionRate = leadCount > 0 ? (closedLeadCount / leadCount) : 0;

    if (uniqueViews >= 100) {
      return "Most Viewed";
    }
    if (conversionRate >= 0.20 && closedLeadCount >= 2) {
      return "High Conversion";
    }
    if (uniqueViews >= 50 && leadCount >= 5) {
      return "Popular Choice";
    }
    const ageInMs = new Date() - new Date(createdAt);
    if (uniqueViews >= 20 && ageInMs <= 7 * 24 * 60 * 60 * 1000) {
      return "Trending";
    }
    return null;
  } catch (error) {
    return null;
  }
};


/**
 * Clean up local files stored by Multer if validation or upload fails
 */
const cleanLocalFiles = (req) => {
  if (req.files) {
    if (req.files.listingImage) {
      req.files.listingImage.forEach((file) => {
        if (fs.existsSync(file.path)) fs.unlinkSync(file.path);
      });
    }
    if (req.files.gallery) {
      req.files.gallery.forEach((file) => {
        if (fs.existsSync(file.path)) fs.unlinkSync(file.path);
      });
    }
  }
};

// ─── CREATE LISTING ──────────────────────────────────────────────────────────
export const createListing = async (req, res) => {
  const newlyUploadedUrls = [];
  try {
    const {
      partnerId,
      category,
      country,
      city,
      rating,
      price,
      offerPrice,
      duration,
      overview,
      travelDetails: rawTravel,
      hotelDetails: rawHotel,
      restaurantDetails: rawRestaurant,
      activityDetails: rawActivity
    } = req.body;

    // 1. Basic Fields validation
    if (!partnerId || !category || !country || !city || !price || !duration || !overview) {
      cleanLocalFiles(req);
      return res.status(400).json({ message: "All required fields are missing" });
    }

    // 2. Validate Partner and Verification Status
    const partner = await Partner.findById(partnerId);
    if (!partner) {
      cleanLocalFiles(req);
      return res.status(404).json({ message: "Partner not found" });
    }

    if (partner.status !== "Verified") {
      cleanLocalFiles(req);
      return res.status(400).json({ message: "Only Verified partners can have listings." });
    }

    // 3. Price Validation
    const parsedPrice = Number(price);
    const parsedOfferPrice = offerPrice ? Number(offerPrice) : undefined;
    if (parsedOfferPrice !== undefined && parsedOfferPrice > parsedPrice) {
      cleanLocalFiles(req);
      return res.status(400).json({ message: "Offer price must be less than or equal to the normal price" });
    }

    // 4. File Ingestion - Main Listing Image
    if (!req.files?.listingImage?.[0]) {
      cleanLocalFiles(req);
      return res.status(400).json({ message: "Listing primary image is required." });
    }

    const primaryImagePath = req.files.listingImage[0].path;
    const uploadedPrimary = await uploadOnCloudinary(primaryImagePath, "Listings/Primary");
    if (!uploadedPrimary) {
      cleanLocalFiles(req);
      return res.status(500).json({ message: "Failed to upload listing primary image." });
    }
    newlyUploadedUrls.push(uploadedPrimary.secure_url);

    // 5. File Ingestion - Gallery Images
    const galleryUrls = [];
    if (req.files.gallery && req.files.gallery.length > 0) {
      for (const file of req.files.gallery) {
        const uploadedFile = await uploadOnCloudinary(file.path, "Listings/Gallery");
        if (uploadedFile) {
          galleryUrls.push(uploadedFile.secure_url);
          newlyUploadedUrls.push(uploadedFile.secure_url);
        }
      }
    }

    // 6. Parse and Build Category Specific Details
    let travelDetails;
    let hotelDetails;
    let restaurantDetails;
    let activityDetails;

    if (category === "travel" && rawTravel) {
      const parsed = typeof rawTravel === "string" ? JSON.parse(rawTravel) : rawTravel;
      travelDetails = {
        itinerary: parsed.itinerary || [],
        inclusions: parsed.inclusions || [],
        exclusions: parsed.exclusions || []
      };
    } else if (category === "hotel" && rawHotel) {
      const parsed = typeof rawHotel === "string" ? JSON.parse(rawHotel) : rawHotel;
      
      // Upload Base64 Room Images if present
      const processedRooms = [];
      if (parsed.rooms && parsed.rooms.length > 0) {
        for (const room of parsed.rooms) {
          let imageUrl = "";
          if (room.image && room.image.startsWith("data:image")) {
            const uploadedUrl = await uploadBase64ToCloudinary(room.image, "Listings/Rooms");
            if (!uploadedUrl) {
              await cleanupCloudinary(newlyUploadedUrls);
              cleanLocalFiles(req);
              return res.status(500).json({ message: "Failed to upload room image." });
            }
            imageUrl = uploadedUrl;
            newlyUploadedUrls.push(imageUrl);
          } else {
            imageUrl = room.image || "";
          }
          processedRooms.push({
            type: room.type,
            price: Number(room.price),
            capacity: Number(room.capacity),
            description: room.description || "",
            image: imageUrl
          });
        }
      }
      
      hotelDetails = {
        amenities: parsed.amenities || [],
        rooms: processedRooms
      };
    } else if (category === "restaurant" && rawRestaurant) {
      const parsed = typeof rawRestaurant === "string" ? JSON.parse(rawRestaurant) : rawRestaurant;
      restaurantDetails = {
        openingHours: parsed.openingHours || [],
        menuHighlights: parsed.menuHighlights || []
      };
    } else if (category === "activity" && rawActivity) {
      const parsed = typeof rawActivity === "string" ? JSON.parse(rawActivity) : rawActivity;
      activityDetails = {
        itinerary: parsed.itinerary || []
      };
    }

    // 7. Create Listing Document
    const listingData = {
      partnerId,
      category,
      listingImage: uploadedPrimary.secure_url,
      country,
      city,
      rating: rating ? Number(rating) : 0,
      price: parsedPrice,
      offerPrice: parsedOfferPrice,
      duration,
      overview,
      gallery: galleryUrls,
      travelDetails,
      hotelDetails,
      restaurantDetails,
      activityDetails
    };
    const listing = await Listing.create(listingData);

    // 8. Update Partner Listings Count
    partner.listings = (partner.listings || 0) + 1;
    await partner.save();

    // Log admin activity
    await logAdminActivity({
      req,
      action: "create",
      module: "listing",
      entityType: "listing",
      entityId: listing._id,
      updatedValues: listing
    });

    clearOperationsCache();

    return res.status(201).json({
      success: true,
      message: "Listing created successfully",
      data: listing
    });
  } catch (error) {
    await cleanupCloudinary(newlyUploadedUrls);
    cleanLocalFiles(req);
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: error.message });
    }
    return res.status(500).json({ message: "Server error during listing creation" });
  }
};

// ─── GET ALL LISTINGS ────────────────────────────────────────────────────────
export const getAllListings = async (req, res) => {
  try {
    const {
      category,
      country,
      city,
      search,
      partnerId,
      status,
      limit = 10,
      page = 1,
      minPrice,
      maxPrice,
      rating,
      popular,
      verified,
      sortBy
    } = req.query;

    const andConditions = [];

    // Basic filters
    if (category) {
      andConditions.push({ category });
    }
    if (country) {
      andConditions.push({ country: { $regex: country, $options: "i" } });
    }
    if (city) {
      andConditions.push({ city: { $regex: city, $options: "i" } });
    }
    if (partnerId) {
      andConditions.push({ partnerId: new mongoose.Types.ObjectId(partnerId) });
    }

    // Role-based visibility
    const isAdmin = await isAdminRequest(req);
    if (!isAdmin) {
      // Public users can only view published listings
      andConditions.push({ status: "published" });
    } else {
      // Admin: if status filter is specified in query parameters, apply it (with backward compatibility)
      if (status) {
        let normalizedStatus = status;
        if (status === "Published" || status === "active") {
          normalizedStatus = "published";
        } else if (status === "Draft" || status === "inactive") {
          normalizedStatus = "paused";
        }
        andConditions.push({ status: normalizedStatus });
      }
    }

    // Search query: Title (overview), Description (overview), Partner Name, Location (city, country), Category
    if (search) {
      const searchEscaped = search.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
      
      // Find matching partner IDs
      const matchingPartners = await Partner.find({ name: { $regex: searchEscaped, $options: "i" } }).select("_id");
      const matchingPartnerIds = matchingPartners.map(p => p._id);

      andConditions.push({
        $or: [
          { country: { $regex: searchEscaped, $options: "i" } },
          { city: { $regex: searchEscaped, $options: "i" } },
          { overview: { $regex: searchEscaped, $options: "i" } },
          { category: { $regex: searchEscaped, $options: "i" } },
          { partnerId: { $in: matchingPartnerIds } }
        ]
      });

      // Track Search Analytics asynchronously
      const normalizedQuery = search.toLowerCase().trim();
      if (normalizedQuery) {
        SearchAnalytics.findOneAndUpdate(
          { query: normalizedQuery },
          { $inc: { count: 1 } },
          { upsert: true }
        ).catch(err => console.error("Error logging search analytics:", err));

        if (req.user?._id) {
          trackSearchInterest(req.user._id, search).catch(err => console.error("Error logging user search preference:", err));
        }
      }
    }

    // Price filters: Min Price / Max Price (matching effective price = offerPrice || price)
    if ((minPrice !== undefined && minPrice !== "") || (maxPrice !== undefined && maxPrice !== "")) {
      const min = minPrice ? Number(minPrice) : 0;
      const max = maxPrice ? Number(maxPrice) : Infinity;
      const priceQueryConds = [];

      // Case A: offerPrice is set and within range
      const offerPriceCond = {
        offerPrice: { $gt: 0, $ne: null }
      };
      if (min > 0) offerPriceCond.offerPrice = { ...offerPriceCond.offerPrice, $gte: min };
      if (max !== Infinity) offerPriceCond.offerPrice = { ...offerPriceCond.offerPrice, $lte: max };
      priceQueryConds.push(offerPriceCond);

      // Case B: offerPrice is not set, and normal price is within range
      const priceCond = {
        $or: [
          { offerPrice: { $exists: false } },
          { offerPrice: null },
          { offerPrice: 0 }
        ],
        price: {}
      };
      if (min > 0) priceCond.price = { ...priceCond.price, $gte: min };
      if (max !== Infinity) priceCond.price = { ...priceCond.price, $lte: max };
      priceQueryConds.push(priceCond);

      andConditions.push({ $or: priceQueryConds });
    }

    // Rating filter (checks rating >= Number(rating))
    if (rating) {
      andConditions.push({ rating: { $gte: Number(rating) } });
    }

    // Popular Filter (High unique views: uniqueViews >= 50)
    if (popular === "true") {
      andConditions.push({ uniqueViews: { $gte: 50 } });
    }

    // Partner Verification Filter: Verified Partners Only
    if (verified === "true") {
      const verifiedPartners = await Partner.find({ status: "Verified" }).select("_id");
      const verifiedPartnerIds = verifiedPartners.map(p => p._id);
      andConditions.push({ partnerId: { $in: verifiedPartnerIds } });
    }

    // Combine conditions into query
    const query = andConditions.length > 0 ? { $and: andConditions } : {};

    const skipIndex = (Number(page) - 1) * Number(limit);
    const total = await Listing.countDocuments(query);

    // Build aggregation pipeline for listings to sort by effective price or other options
    const pipeline = [];
    if (andConditions.length > 0) {
      pipeline.push({ $match: { $and: andConditions } });
    }

    // Add computed field effectivePrice: if offerPrice > 0 and != null then offerPrice, else price
    pipeline.push({
      $addFields: {
        effectivePrice: {
          $cond: {
            if: {
              $and: [
                { $gt: ["$offerPrice", 0] },
                { $ne: ["$offerPrice", null] }
              ]
            },
            then: "$offerPrice",
            else: "$price"
          }
        }
      }
    });

    if (sortBy === "popular") {
      pipeline.push({ $sort: { uniqueViews: -1, rating: -1, createdAt: -1 } });
    } else if (sortBy === "views") {
      pipeline.push({ $sort: { views: -1, createdAt: -1 } });
    } else if (sortBy === "rating") {
      pipeline.push({ $sort: { rating: -1, createdAt: -1 } });
    } else if (sortBy === "price_low_high") {
      pipeline.push({ $sort: { effectivePrice: 1, createdAt: -1 } });
    } else if (sortBy === "price_high_low") {
      pipeline.push({ $sort: { effectivePrice: -1, createdAt: -1 } });
    } else { // default to newest / recent
      pipeline.push({ $sort: { createdAt: -1 } });
    }

    // Apply pagination
    pipeline.push({ $skip: skipIndex });
    pipeline.push({ $limit: Number(limit) });

    let listings = await Listing.aggregate(pipeline);

    // Populate partnerId using Mongoose populate helper
    listings = await Listing.populate(listings, {
      path: "partnerId",
      select: "name email phone partnerId status"
    });

    // Batch-fetch lead counts for all returned listings (prevents N+1)
    const listingIds = listings.map(l => l._id);
    const [leadCounts, closedLeadCounts] = await Promise.all([
      Lead.aggregate([
        { $match: { listingId: { $in: listingIds } } },
        { $group: { _id: "$listingId", count: { $sum: 1 } } }
      ]),
      Lead.aggregate([
        { $match: { listingId: { $in: listingIds }, status: "closed" } },
        { $group: { _id: "$listingId", count: { $sum: 1 } } }
      ])
    ]);

    const leadCountMap = {};
    leadCounts.forEach(item => { leadCountMap[item._id.toString()] = item.count; });

    const closedLeadCountMap = {};
    closedLeadCounts.forEach(item => {
      if (item._id) {
        closedLeadCountMap[item._id.toString()] = item.count;
      }
    });

    // Build popularBadge without extra DB queries per listing
    const listingsWithLeadCount = listings.map(listing => {
      const listingObj = { ...listing };
      const lId = listing._id.toString();
      const totalLeads = leadCountMap[lId] || 0;
      const closed = closedLeadCountMap[lId] || 0;
      const uniqueViews = listing.uniqueViews || 0;
      const conversionRate = totalLeads > 0 ? (closed / totalLeads) : 0;
      const ageInMs = new Date() - new Date(listing.createdAt);

      let popularBadge = null;
      if (uniqueViews >= 100) popularBadge = "Most Viewed";
      else if (conversionRate >= 0.20 && closed >= 2) popularBadge = "High Conversion";
      else if (uniqueViews >= 50 && totalLeads >= 5) popularBadge = "Popular Choice";
      else if (uniqueViews >= 20 && ageInMs <= 7 * 24 * 60 * 60 * 1000) popularBadge = "Trending";

      listingObj.leadCount = totalLeads;
      listingObj.popularBadge = popularBadge;
      return listingObj;
    });

    return res.status(200).json({
      success: true,
      data: listingsWithLeadCount,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        totalPages: Math.ceil(total / Number(limit))
      }
    });
  } catch (error) {
    console.error("Error retrieving listings:", error);
    return res.status(500).json({ message: "Server error retrieving listings" });
  }
};

// ─── GET LISTING BY ID ───────────────────────────────────────────────────────
export const getListingById = async (req, res) => {
  try {
    const { id } = req.params;
    const listing = await Listing.findById(id).populate("partnerId", "name email phone partnerId status");

    if (!listing) {
      return res.status(404).json({ message: "Listing not found" });
    }

    // Check if requester is Admin
    const isAdmin = await isAdminRequest(req);
    if (!isAdmin && listing.status !== "published") {
      return res.status(404).json({ message: "Listing not found" });
    }

    // ─── View Tracking logic ───
    let viewerId = req.query.visitorId || "";
    const token = req.cookies?.accessToken || req.header("Authorization")?.replace("Bearer ", "");
    if (token) {
      try {
        const decodedToken = jwt.verify(token, ACCESS_TOKEN_SECRET);
        if (decodedToken?._id) {
          viewerId = decodedToken._id.toString();
        }
      } catch (e) {
        // ignore invalid/expired tokens — treat as guest
      }
    }
    if (!viewerId) {
      const ip = (req.ip || req.connection?.remoteAddress || "unknown").replace(/[^a-zA-Z0-9.]/g, "_");
      const ua = (req.headers["user-agent"] || "unknown").substring(0, 50);
      viewerId = `guest_${ip}_${Buffer.from(ua).toString("base64").substring(0, 20)}`;
    }

    // Attempt to record unique view (TTL-indexed, unique compound key)
    let isUniqueView = false;
    try {
      await ListingView.create({ listingId: id, viewerId });
      isUniqueView = true;
    } catch (e) {
      // Duplicate key = same viewer within 24h; not an error
    }

    // Use atomic update to increment views — avoids triggering the pre-save quality score hook
    const viewUpdate = isUniqueView
      ? { $inc: { views: 1, uniqueViews: 1 } }
      : { $inc: { views: 1 } };
    const updatedForViews = await Listing.findByIdAndUpdate(id, viewUpdate, { new: true });

    // Trigger high-performing listing alert at the 1000 unique views milestone
    if (isUniqueView && updatedForViews?.uniqueViews === 1000) {
      await notifyAdmins(
        `🔥 High Performing Listing: "${listing.overview || "Deal"}" has reached 1,000 unique views!`,
        "admin_add",
        { listingId: id }
      );
    }


    // Increment MonthlyStats asynchronously (fire-and-forget, non-blocking)
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1;
    MonthlyStats.findOneAndUpdate(
      { listingId: id, year, month },
      { $inc: { views: 1 } },
      { upsert: true }
    ).catch(() => {});



    // Fetch lead count and popular badge in parallel
    const [leadCount, popularBadge] = await Promise.all([
      Lead.countDocuments({ listingId: id }),
      getPopularBadge(id, (updatedForViews || listing).uniqueViews, listing.createdAt)
    ]);

    // Return the listing with updated view counts merged in
    const listingObj = (updatedForViews || listing).toObject();
    listingObj.popularBadge = popularBadge;
    listingObj.leadCount = leadCount;

    return res.status(200).json({
      success: true,
      data: listingObj
    });
  } catch (error) {
    return res.status(500).json({ message: "Server error retrieving listing details" });
  }
};

// ─── DELETE LISTING ──────────────────────────────────────────────────────────
export const deleteListing = async (req, res) => {
  try {
    const { id } = req.params;
    const listing = await Listing.findById(id);

    if (!listing) {
      return res.status(404).json({ message: "Listing not found" });
    }

    // 1. Delete Primary image from Cloudinary
    if (listing.listingImage) {
      await deleteFromCloudinary(listing.listingImage);
    }

    // 2. Delete Gallery images from Cloudinary
    if (listing.gallery && listing.gallery.length > 0) {
      for (const imageUrl of listing.gallery) {
        await deleteFromCloudinary(imageUrl);
      }
    }

    // 3. Delete Room images from Cloudinary (if category === hotel)
    if (listing.category === "hotel" && listing.hotelDetails?.rooms) {
      for (const room of listing.hotelDetails.rooms) {
        if (room.image) {
          await deleteFromCloudinary(room.image);
        }
      }
    }

    // 4. Delete all leads associated with this listing (prevents orphan leads)
    await Lead.deleteMany({ listingId: id });

    // 5. Delete listing from DB
    await Listing.findByIdAndDelete(id);

    // 6. Decrement Partner Listings count
    const partner = await Partner.findById(listing.partnerId);
    if (partner) {
      partner.listings = Math.max(0, (partner.listings || 0) - 1);
      await partner.save();
    }

    // Log admin activity
    await logAdminActivity({
      req,
      action: "delete",
      module: "listing",
      entityType: "listing",
      entityId: id,
      previousValues: listing
    });

    // Resolve any active alerts for this listing
    await MarketplaceAlert.updateMany(
      { listingId: id, status: "active" },
      { $set: { status: "resolved", resolvedAt: new Date() } }
    );

    clearOperationsCache();

    return res.status(200).json({
      success: true,
      message: "Listing deleted successfully"
    });
  } catch (error) {
    return res.status(500).json({ message: "Server error deleting listing" });
  }
};

// ─── UPDATE LISTING ──────────────────────────────────────────────────────────
export const updateListing = async (req, res) => {
  const newlyUploadedUrls = [];
  try {
    const { id } = req.params;
    const listing = await Listing.findById(id);

    if (!listing) {
      cleanLocalFiles(req);
      return res.status(404).json({ message: "Listing not found" });
    }

    const previousListing = JSON.parse(JSON.stringify(listing));

    const prevStatus = listing.status;
    const prevGalleryLength = listing.gallery?.length || 0;
    const prevActivePrice = listing.offerPrice || listing.price || 0;

    const {
      country,
      city,
      rating,
      price,
      offerPrice,
      duration,
      overview,
      status,
      travelDetails: rawTravel,
      hotelDetails: rawHotel,
      restaurantDetails: rawRestaurant,
      activityDetails: rawActivity
    } = req.body;

    // Validate that listing cannot be activated if partner is not Verified
    if (status === "active" || status === "published") {
      const partner = await Partner.findById(listing.partnerId);
      if (!partner || partner.status !== "Verified") {
        cleanLocalFiles(req);
        return res.status(400).json({ message: "Cannot publish listing. Partner is not Verified." });
      }
    }

    // Validate prices if updated
    const finalPrice = price !== undefined ? Number(price) : listing.price;
    const finalOfferPrice = offerPrice !== undefined ? (offerPrice === "" ? undefined : Number(offerPrice)) : listing.offerPrice;
    
    if (finalOfferPrice !== undefined && finalOfferPrice > finalPrice) {
      cleanLocalFiles(req);
      return res.status(400).json({ message: "Offer price must be less than or equal to the normal price" });
    }

    // Handle single listing primary image replacement
    let listingImage = listing.listingImage;
    let oldImageToDelete = null;
    if (req.files?.listingImage?.[0]) {
      const primaryImagePath = req.files.listingImage[0].path;
      const uploadedPrimary = await uploadOnCloudinary(primaryImagePath, "Listings/Primary");
      if (!uploadedPrimary) {
        cleanLocalFiles(req);
        return res.status(500).json({ message: "Failed to upload new listing primary image." });
      }
      listingImage = uploadedPrimary.secure_url;
      newlyUploadedUrls.push(listingImage);
      // Store previous primary image to delete after successful DB save
      if (listing.listingImage) {
        oldImageToDelete = listing.listingImage;
      }
    }

    // Handle gallery update (supports deletion of gallery images and appending new gallery images)
    let gallery = listing.gallery || [];
    const galleryImagesToDelete = [];
    if (req.body.gallery !== undefined) {
      let parsedGallery = [];
      if (typeof req.body.gallery === "string") {
        try {
          parsedGallery = JSON.parse(req.body.gallery);
        } catch (e) {
          parsedGallery = [];
        }
      } else if (Array.isArray(req.body.gallery)) {
        parsedGallery = req.body.gallery;
      }
      // Find removed gallery images to delete from Cloudinary
      for (const url of (listing.gallery || [])) {
        if (!parsedGallery.includes(url)) {
          galleryImagesToDelete.push(url);
        }
      }
      gallery = parsedGallery;
    }

    if (req.files?.gallery && req.files.gallery.length > 0) {
      for (const file of req.files.gallery) {
        const uploadedFile = await uploadOnCloudinary(file.path, "Listings/Gallery");
        if (uploadedFile) {
          gallery.push(uploadedFile.secure_url);
          newlyUploadedUrls.push(uploadedFile.secure_url);
        }
      }
    }

    // Category specifics
    let travelDetails = listing.travelDetails;
    let hotelDetails = listing.hotelDetails;
    let restaurantDetails = listing.restaurantDetails;
    let activityDetails = listing.activityDetails;

    const currentCategory = listing.category;
    const oldRoomImagesToDelete = [];

    if (currentCategory === "travel" && rawTravel) {
      const parsed = typeof rawTravel === "string" ? JSON.parse(rawTravel) : rawTravel;
      travelDetails = {
        itinerary: parsed.itinerary || [],
        inclusions: parsed.inclusions || [],
        exclusions: parsed.exclusions || []
      };
    } else if (currentCategory === "hotel" && rawHotel) {
      const parsed = typeof rawHotel === "string" ? JSON.parse(rawHotel) : rawHotel;
      
      let processedRooms = [];
      if (parsed.rooms) {
        if (parsed.rooms.length > 0) {
          for (const room of parsed.rooms) {
            let imageUrl = "";
            if (room.image && room.image.startsWith("data:image")) {
              const uploadedUrl = await uploadBase64ToCloudinary(room.image, "Listings/Rooms");
              if (!uploadedUrl) {
                await cleanupCloudinary(newlyUploadedUrls);
                cleanLocalFiles(req);
                return res.status(500).json({ message: "Failed to upload room image." });
              }
              imageUrl = uploadedUrl;
              newlyUploadedUrls.push(imageUrl);
              // Find if there was an old room image to delete, and queue it
              const oldRoom = listing.hotelDetails?.rooms?.find(r => r.type === room.type);
              if (oldRoom?.image) {
                oldRoomImagesToDelete.push(oldRoom.image);
              }
            } else {
              imageUrl = room.image || "";
            }
            processedRooms.push({
              type: room.type,
              price: Number(room.price),
              capacity: Number(room.capacity),
              description: room.description || "",
              image: imageUrl
            });
          }
        }
      } else {
        processedRooms = listing.hotelDetails?.rooms || [];
      }
      
      hotelDetails = {
        amenities: parsed.amenities || [],
        rooms: processedRooms
      };
    } else if (currentCategory === "restaurant" && rawRestaurant) {
      const parsed = typeof rawRestaurant === "string" ? JSON.parse(rawRestaurant) : rawRestaurant;
      restaurantDetails = {
        openingHours: parsed.openingHours || [],
        menuHighlights: parsed.menuHighlights || []
      };
    } else if (currentCategory === "activity" && rawActivity) {
      const parsed = typeof rawActivity === "string" ? JSON.parse(rawActivity) : rawActivity;
      activityDetails = {
        itinerary: parsed.itinerary || []
      };
    }

    if (country !== undefined) listing.country = country;
    if (city !== undefined) listing.city = city;
    if (rating !== undefined) listing.rating = Number(rating);
    listing.price = finalPrice;
    listing.offerPrice = finalOfferPrice;
    if (duration !== undefined) listing.duration = duration;
    if (overview !== undefined) listing.overview = overview;
    
    if (status !== undefined) {
      if (status === "active") {
        listing.status = "published";
      } else if (status === "inactive") {
        listing.status = "paused";
      } else {
        listing.status = status;
      }
    }



    listing.listingImage = listingImage;
    listing.gallery = gallery;
    listing.travelDetails = travelDetails;
    listing.hotelDetails = hotelDetails;
    listing.restaurantDetails = restaurantDetails;
    listing.activityDetails = activityDetails;

    const updatedListing = await listing.save();

    // Trigger notifications for saved listings and personalization matches
    try {
      const newActivePrice = updatedListing.offerPrice || updatedListing.price || 0;
      const discountDropped = prevActivePrice > 0 && newActivePrice < prevActivePrice;

      if (discountDropped) {
        const savers = await SavedListing.find({ listingId: updatedListing._id });
        const title = updatedListing.overview || "Saved Deal";
        
        // 1. Notify Savers
        if (savers.length > 0) {
          for (const saver of savers) {
            let message = "";
            const prevPriceStr = prevActivePrice.toLocaleString();
            const newPriceStr = newActivePrice.toLocaleString();
            const pctOff = Math.round(((prevActivePrice - newActivePrice) / prevActivePrice) * 100);
            message = `🔥 Price Drop! Your saved listing "${title}" dropped from $${prevPriceStr} to $${newPriceStr} (${pctOff}% off)!`;

            if (message) {
              await sendNotification(io, users, saver.userId, "listing_update", message, { listingId: updatedListing._id }, "listings");
            }
          }
        }

        // 2. Expand Coverage: Notify users with matching preferences of significant price drops (>= 10%)
        if (newActivePrice <= 0.9 * prevActivePrice) {
          const saverUserIds = savers.map(s => s.userId.toString());
          const matchingPrefs = await UserPreference.find({
            $or: [
              { preferredCategories: updatedListing.category },
              { preferredLocations: updatedListing.city }
            ],
            userId: { $nin: saverUserIds }
          });
          
          for (const pref of matchingPrefs) {
            await sendNotification(
              io,
              users,
              pref.userId,
              "listing_update",
              `💡 Price Drop Match: A hot deal in your preferred category "${updatedListing.category}" dropped by 10%+!`,
              { listingId: updatedListing._id },
              "listings"
            );
          }
        }
      }
    } catch (notificationError) {
      console.error("Error triggering user notifications on listing update:", notificationError);
    }

    if (updatedListing.status !== prevStatus) {
      await logAdminActivity({
        req,
        action: "status_change",
        module: "listing",
        entityType: "listing",
        entityId: updatedListing._id,
        previousValues: previousListing,
        updatedValues: updatedListing,
        customData: { previousStatus: prevStatus, newStatus: updatedListing.status }
      });
    } else {
      // Log generic update if no status was changed
      await logAdminActivity({
        req,
        action: "update",
        module: "listing",
        entityType: "listing",
        entityId: updatedListing._id,
        previousValues: previousListing,
        updatedValues: updatedListing
      });
    }


    if (updatedListing.gallery?.length > 0 && prevGalleryLength === 0) {
      await MarketplaceAlert.updateMany(
        { listingId: updatedListing._id, type: "no_images", status: "active" },
        { $set: { status: "resolved", resolvedAt: new Date() } }
      );
    }

    // Delete old listing primary image if it was replaced and new listing successfully stored
    if (oldImageToDelete) {
      await deleteFromCloudinary(oldImageToDelete);
    }

    // Delete old room images if they were replaced and new listing successfully stored
    if (oldRoomImagesToDelete.length > 0) {
      for (const oldImg of oldRoomImagesToDelete) {
        await deleteFromCloudinary(oldImg);
      }
    }

    // Delete removed gallery images if new listing successfully stored
    if (galleryImagesToDelete.length > 0) {
      for (const oldUrl of galleryImagesToDelete) {
        await deleteFromCloudinary(oldUrl);
      }
    }

    clearOperationsCache();

    return res.status(200).json({
      success: true,
      message: "Listing updated successfully",
      data: updatedListing
    });
  } catch (error) {
    await cleanupCloudinary(newlyUploadedUrls);
    cleanLocalFiles(req);
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: error.message });
    }
    return res.status(500).json({ message: "Server error updating listing" });
  }
};

// ─── BULK OPERATIONS ──────────────────────────────────────────────────────────
export const bulkListingsOperation = async (req, res) => {
  try {
    const { ids, action } = req.body;
    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ success: false, message: "No listing IDs provided" });
    }
    if (ids.length > 100) {
      return res.status(400).json({ success: false, message: "Bulk operation limit exceeded. Max 100 listings per request." });
    }
    if (!action || !["publish", "pause", "archive", "delete"].includes(action)) {
      return res.status(400).json({ success: false, message: "Invalid action. Supported: publish, pause, archive, delete." });
    }
    // Authorization is handled by verifyAdminJWT middleware on the route.

    if (action === "publish") {
      // Verify all partners are Verified
      const listings = await Listing.find({ _id: { $in: ids } }).populate("partnerId");
      for (const listing of listings) {
        if (!listing.partnerId || listing.partnerId.status !== "Verified") {
          return res.status(400).json({
            message: `Cannot publish: listing "${listing._id}" belongs to an unverified partner.`
          });
        }
      }
      
      await Listing.updateMany({ _id: { $in: ids } }, { $set: { status: "published" } });
      const updatedListings = await Listing.find({ _id: { $in: ids } });
      for (const listing of updatedListings) {
        await logAdminActivity({
          req,
          action: "status_change",
          module: "listing",
          entityType: "listing",
          entityId: listing._id,
          updatedValues: { status: "published" },
          customData: { action: "bulk_publish", overview: listing.overview }
        });
      }
    } else if (action === "pause") {
      await Listing.updateMany({ _id: { $in: ids } }, { $set: { status: "paused" } });
      const updatedListings = await Listing.find({ _id: { $in: ids } });
      for (const listing of updatedListings) {
        await logAdminActivity({
          req,
          action: "status_change",
          module: "listing",
          entityType: "listing",
          entityId: listing._id,
          updatedValues: { status: "paused" },
          customData: { action: "bulk_pause", overview: listing.overview }
        });
      }
    } else if (action === "archive") {
      await Listing.updateMany({ _id: { $in: ids } }, { $set: { status: "archived" } });
      const updatedListings = await Listing.find({ _id: { $in: ids } });
      for (const listing of updatedListings) {
        await logAdminActivity({
          req,
          action: "status_change",
          module: "listing",
          entityType: "listing",
          entityId: listing._id,
          updatedValues: { status: "archived" },
          customData: { action: "bulk_archive", overview: listing.overview }
        });
        // Resolve any active alerts for archived listings
        await MarketplaceAlert.updateMany(
          { listingId: listing._id, status: "active" },
          { $set: { status: "resolved", resolvedAt: new Date() } }
        );
      }
    } else if (action === "delete") {
      const listings = await Listing.find({ _id: { $in: ids } });
      for (const listing of listings) {
        // 1. Delete Primary image from Cloudinary
        if (listing.listingImage) {
          await deleteFromCloudinary(listing.listingImage);
        }
        // 2. Delete Gallery images from Cloudinary
        if (listing.gallery && listing.gallery.length > 0) {
          for (const imageUrl of listing.gallery) {
            await deleteFromCloudinary(imageUrl);
          }
        }
        // 3. Delete Room images from Cloudinary (if category === hotel)
        if (listing.category === "hotel" && listing.hotelDetails?.rooms) {
          for (const room of listing.hotelDetails.rooms) {
            if (room.image) {
              await deleteFromCloudinary(room.image);
            }
          }
        }
        // 4. Decrement Partner Listings count
        const partner = await Partner.findById(listing.partnerId);
        if (partner) {
          partner.listings = Math.max(0, (partner.listings || 0) - 1);
          await partner.save();
        }
        
        await logAdminActivity({
          req,
          action: "delete",
          module: "listing",
          entityType: "listing",
          entityId: listing._id,
          previousValues: listing,
          customData: { action: "bulk_delete" }
        });

        // Resolve any active alerts for deleted listings
        await MarketplaceAlert.updateMany(
          { listingId: listing._id, status: "active" },
          { $set: { status: "resolved", resolvedAt: new Date() } }
        );
      }
      // Delete all leads for deleted listings (prevents orphan leads)
      await Lead.deleteMany({ listingId: { $in: ids } });
      // Delete all listings from DB
      await Listing.deleteMany({ _id: { $in: ids } });
    }

    clearOperationsCache();

    return res.status(200).json({
      success: true,
      message: `Successfully executed bulk action: ${action} for ${ids.length} listings.`
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error executing bulk operation" });
  }
};

// ─── GET SEARCH SUGGESTIONS ──────────────────────────────────────────────────
export const getSearchSuggestions = async (req, res) => {
  try {
    const { q } = req.query;
    if (!q || typeof q !== "string") {
      return res.status(200).json({
        success: true,
        data: { categories: [], listings: [], locations: [] }
      });
    }

    const queryStr = q.toLowerCase().trim();
    if (!queryStr) {
      return res.status(200).json({
        success: true,
        data: { categories: [], listings: [], locations: [] }
      });
    }

    // 1. Matching Categories
    const categoriesList = [
      { id: "travel", name: "Travel Packages" },
      { id: "hotel", name: "Hotel Deals" },
      { id: "restaurant", name: "Food & Dining" },
      { id: "activity", name: "Activities" }
    ];
    const matchingCategories = categoriesList
      .filter(cat => cat.name.toLowerCase().includes(queryStr) || cat.id.toLowerCase().includes(queryStr))
      .slice(0, 5);

    // 2. Matching Listings (published only)
    const matchingListings = await Listing.find({
      status: "published",
      overview: { $regex: queryStr, $options: "i" }
    })
      .select("_id overview category")
      .limit(5);

    // 3. Matching Locations (city/country, published only)
    const matchingLocations = await Listing.aggregate([
      { $match: { status: "published" } },
      {
        $project: {
          locationStr: { $concat: ["$city", ", ", "$country"] },
          city: "$city",
          country: "$country"
        }
      },
      {
        $match: {
          locationStr: { $regex: queryStr, $options: "i" }
        }
      },
      {
        $group: {
          _id: { city: "$city", country: "$country" },
          location: { $first: "$locationStr" }
        }
      },
      { $limit: 5 }
    ]);

    return res.status(200).json({
      success: true,
      data: {
        categories: matchingCategories,
        listings: matchingListings.map(l => ({ id: l._id, title: l.overview, category: l.category })),
        locations: matchingLocations.map(loc => loc.location)
      }
    });
  } catch (error) {
    console.error("Error getting search suggestions:", error);
    return res.status(500).json({ message: "Server error getting suggestions" });
  }
};

// ─── RECORD LISTING CLICK ────────────────────────────────────────────────────
export const recordListingClick = async (req, res) => {
  try {
    const { listingId, query } = req.body;
    if (!listingId) {
      return res.status(400).json({ message: "Listing ID is required" });
    }

    if (query) {
      const normalizedQuery = query.toLowerCase().trim();
      if (normalizedQuery) {
        const analytics = await SearchAnalytics.findOne({ query: normalizedQuery });
        if (analytics) {
          const clickIndex = analytics.clicks.findIndex(
            c => c.listingId.toString() === listingId.toString()
          );
          if (clickIndex > -1) {
            analytics.clicks[clickIndex].count += 1;
          } else {
            analytics.clicks.push({ listingId, count: 1 });
          }
          await analytics.save();
        } else {
          await SearchAnalytics.create({
            query: normalizedQuery,
            count: 1,
            clicks: [{ listingId, count: 1 }]
          });
        }
      }
    }

    return res.status(200).json({ success: true, message: "Click recorded" });
  } catch (error) {
    console.error("Error recording listing click:", error);
    return res.status(500).json({ message: "Server error recording click" });
  }
};

// ─── SAVE LISTING ────────────────────────────────────────────────────────────
export const saveListing = async (req, res) => {
  try {
    const userId = req.user._id;
    const listingId = req.params.id;

    const listing = await Listing.findById(listingId);
    if (!listing) {
      return res.status(404).json({ message: "Listing not found" });
    }

    const existing = await SavedListing.findOne({ userId, listingId });
    if (existing) {
      return res.status(200).json({ success: true, message: "Listing already saved", saved: true });
    }

    await SavedListing.create({ userId, listingId });
    
    // Increment saveCount in Listing document
    await Listing.findByIdAndUpdate(listingId, { $inc: { saveCount: 1 } });
    
    // Log save interest dynamically into preference profile
    await trackSavedListingPreference(userId, listingId);

    // Gamification hooks
    await awardPoints(userId, "SAVE_LISTING");
    await triggerReferralActivation(userId);
    await checkAndUnlockAchievements(userId);
    await logUserActivity(userId, "listing_saved", `Saved listing "${listing.title || listing.overview || "Travel Deal"}" to favorites.`, { listingId });

    return res.status(200).json({ success: true, message: "Listing saved successfully", saved: true });
  } catch (error) {
    console.error("Error saving listing:", error);
    return res.status(500).json({ message: "Server error saving listing" });
  }
};

// ─── REMOVE SAVED LISTING ────────────────────────────────────────────────────
export const removeSavedListing = async (req, res) => {
  try {
    const userId = req.user._id;
    const listingId = req.params.id;

    const deleted = await SavedListing.findOneAndDelete({ userId, listingId });
    if (deleted) {
      // Decrement saveCount (minimum 0)
      const listing = await Listing.findById(listingId);
      if (listing) {
        listing.saveCount = Math.max(0, (listing.saveCount || 1) - 1);
        await listing.save();
      }
      await updateUserEngagementScore(userId);
    }

    return res.status(200).json({ success: true, message: "Listing removed from saved", saved: false });
  } catch (error) {
    console.error("Error removing saved listing:", error);
    return res.status(500).json({ message: "Server error removing saved listing" });
  }
};

// ─── GET SAVED LISTINGS ──────────────────────────────────────────────────────
export const getSavedListings = async (req, res) => {
  try {
    const userId = req.user._id;
    const saved = await SavedListing.find({ userId })
      .populate({
        path: "listingId",
        populate: { path: "partnerId", select: "name status" }
      })
      .sort({ createdAt: -1 });

    const listingsMapped = saved
      .filter(s => s.listingId !== null && s.listingId !== undefined)
      .map(s => {
        const item = s.listingId;
        const discountPercent =
          item.offerPrice && item.price
            ? Math.round(((item.price - item.offerPrice) / item.price) * 100)
            : 0;

        let defaultBadge = "Save $100+";
        if (item.category === "hotel") defaultBadge = "Upto 40% off";
        else if (item.category === "restaurant") defaultBadge = "Upto 15% off";
        else if (item.category === "activity") defaultBadge = "Upto 10% off";

        let imageUrl = item.listingImage;
        if (imageUrl && !imageUrl.startsWith("http")) {
          imageUrl = imageUrl.startsWith("/") ? `${BASE_URL}${imageUrl}` : `${BASE_URL}/${imageUrl}`;
        }

        return {
          id: item._id,
          badge: discountPercent > 0 ? `Save ${discountPercent}%` : defaultBadge,
          image: imageUrl || "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=400&h=220&fit=crop",
          rating: item.rating || 4.9,
          name: item.partnerId?.name || "Special Deal",
          location: `${item.city || "Various"}, ${item.country || ""}`,
          desc: `${item.duration} | ${item.overview}`,
          category: item.category,
          rawPrice: item.offerPrice || item.price || 0,
          rawRating: item.rating || 4.9,
          createdAt: item.createdAt || new Date(),
          savedAt: s.createdAt,
          status: item.status,
          price: item.price,
          offerPrice: item.offerPrice
        };
      });

    return res.status(200).json({ success: true, data: listingsMapped });
  } catch (error) {
    console.error("Error retrieving saved listings:", error);
    return res.status(500).json({ message: "Server error retrieving saved listings" });
  }
};

// ─── LOG LISTING VIEW ────────────────────────────────────────────────────────
export const logListingView = async (req, res) => {
  try {
    const userId = req.user?._id;
    const listingId = req.params.id;

    if (!listingId) {
      return res.status(400).json({ message: "Listing ID is required" });
    }

    if (userId) {
      await trackListingView(userId, listingId);
      await checkAndUnlockAchievements(userId);
    }

    return res.status(200).json({ success: true, message: "Listing view logged successfully" });
  } catch (error) {
    console.error("Error logging listing view:", error);
    return res.status(500).json({ message: "Server error logging listing view" });
  }
};

// ─── GET PERSONALIZATION DATA ───────────────────────────────────────────────
export const getPersonalizationData = async (req, res) => {
  try {
    const userId = req.user?._id;
    const { listingId, limit = 6 } = req.query;
    const limitNum = Number(limit);

    // 2. Because You Viewed (Disabled/Bypassed)
    const becauseYouViewed = [];

    // 3. Similar Listings (If listingId is passed)
    const similarListings = listingId ? await getSimilarListings(listingId, limitNum) : [];

    // 4. Recently Viewed (Only if logged in)
    let recentlyViewed = [];
    if (userId) {
      const recent = await RecentlyViewed.find({ userId })
        .populate({
          path: "listingId",
          populate: { path: "partnerId", select: "name status" }
        })
        .sort({ viewedAt: -1 })
        .limit(10);
      
      recentlyViewed = recent
        .filter(r => r.listingId !== null && r.listingId !== undefined)
        .map(r => {
          const item = r.listingId;
          const discountPercent =
            item.offerPrice && item.price
              ? Math.round(((item.price - item.offerPrice) / item.price) * 100)
              : 0;

          let defaultBadge = "Save $100+";
          if (item.category === "hotel") defaultBadge = "Upto 40% off";
          else if (item.category === "restaurant") defaultBadge = "Upto 15% off";
          else if (item.category === "activity") defaultBadge = "Upto 10% off";

          let imageUrl = item.listingImage;
          if (imageUrl && !imageUrl.startsWith("http")) {
            imageUrl = imageUrl.startsWith("/") ? `${BASE_URL}${imageUrl}` : `${BASE_URL}/${imageUrl}`;
          }

          return {
            id: item._id,
            badge: discountPercent > 0 ? `Save ${discountPercent}%` : defaultBadge,
            image: imageUrl || "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=400&h=220&fit=crop",
            rating: item.rating || 4.9,
            name: item.partnerId?.name || "Special Deal",
            location: `${item.city || "Various"}, ${item.country || ""}`,
            desc: `${item.duration} | ${item.overview}`,
            category: item.category,
            rawPrice: item.offerPrice || item.price || 0,
            rawRating: item.rating || 4.9,
            createdAt: item.createdAt || new Date(),
            viewedAt: r.viewedAt,
            price: item.price,
            offerPrice: item.offerPrice
          };
        });
    }

    const mapListingResponse = (item) => {
      const discountPercent =
        item.offerPrice && item.price
          ? Math.round(((item.price - item.offerPrice) / item.price) * 100)
          : 0;

      let defaultBadge = "Save $100+";
      if (item.category === "hotel") defaultBadge = "Upto 40% off";
      else if (item.category === "restaurant") defaultBadge = "Upto 15% off";
      else if (item.category === "activity") defaultBadge = "Upto 10% off";

      let imageUrl = item.listingImage;
      if (imageUrl && !imageUrl.startsWith("http")) {
        imageUrl = imageUrl.startsWith("/") ? `${BASE_URL}${imageUrl}` : `${BASE_URL}/${imageUrl}`;
      }

      return {
        id: item._id,
        badge: discountPercent > 0 ? `Save ${discountPercent}%` : defaultBadge,
        image: imageUrl || "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=400&h=220&fit=crop",
        rating: item.rating || 4.9,
        name: item.partnerId?.name || "Special Deal",
        location: `${item.city || "Various"}, ${item.country || ""}`,
        desc: `${item.duration} | ${item.overview}`,
        category: item.category,
        rawPrice: item.offerPrice || item.price || 0,
        rawRating: item.rating || 4.9,
        createdAt: item.createdAt || new Date(),
        reviewCount: item.reviewCount || 0,
        price: item.price,
        offerPrice: item.offerPrice
      };
    };

    return res.status(200).json({
      success: true,
      data: {
        recommendedListings: [],
        becauseYouViewed: becauseYouViewed.map(mapListingResponse),
        similarListings: similarListings.map(mapListingResponse),
        recentlyViewed,
        trendingListings: [],
        mostReviewedListings: [],
        highestRatedListings: [],
        recentlyReviewedListings: []
      }
    });
  } catch (error) {
    console.error("Error retrieving personalization data:", error);
    return res.status(500).json({ message: "Server error retrieving personalization data" });
  }
};

// ─── GET FAVORITE ANALYTICS ──────────────────────────────────────────────────
export const getFavoriteAnalytics = async (req, res) => {
  try {
    // 1. Most Saved Listings
    const mostSavedListings = await Listing.find({ status: "published" })
      .sort({ saveCount: -1 })
      .limit(10)
      .populate("partnerId", "name");

    // 2. Most Saved Categories (Aggregate saveCount by category)
    const mostSavedCategories = await Listing.aggregate([
      { $match: { status: "published" } },
      { $group: { _id: "$category", totalSaves: { $sum: "$saveCount" } } },
      { $sort: { totalSaves: -1 } }
    ]);

    return res.status(200).json({
      success: true,
      data: {
        mostSavedListings,
        mostSavedCategories
      }
    });
  } catch (error) {
    console.error("Error getting favorite analytics:", error);
    return res.status(500).json({ message: "Server error retrieving favorite analytics" });
  }
};
