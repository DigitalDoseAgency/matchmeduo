import Listing from "../models/listing.model.js";
import Partner from "../models/partner.model.js";
import { uploadOnCloudinary, deleteFromCloudinary, uploadBase64ToCloudinary } from "../utils/cloudinary.js";
import fs from "fs";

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

    // 5. File Ingestion - Gallery Images
    const galleryUrls = [];
    if (req.files.gallery && req.files.gallery.length > 0) {
      for (const file of req.files.gallery) {
        const uploadedFile = await uploadOnCloudinary(file.path, "Listings/Gallery");
        if (uploadedFile) {
          galleryUrls.push(uploadedFile.secure_url);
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
            imageUrl = uploadedUrl || "";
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
    const listing = await Listing.create({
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
    });

    // 8. Update Partner Listings Count
    partner.listings = (partner.listings || 0) + 1;
    await partner.save();

    return res.status(201).json({
      success: true,
      message: "Listing created successfully",
      data: listing
    });
  } catch (error) {
    cleanLocalFiles(req);
    return res.status(500).json({ message: "Server error during listing creation", error: error.message });
  }
};

// ─── GET ALL LISTINGS ────────────────────────────────────────────────────────
export const getAllListings = async (req, res) => {
  try {
    const { category, country, city, search, partnerId, status, limit = 10, page = 1 } = req.query;

    const query = {};

    if (category) query.category = category;
    if (country) query.country = { $regex: country, $options: "i" };
    if (city) query.city = { $regex: city, $options: "i" };
    if (partnerId) query.partnerId = partnerId;
    if (status) query.status = status;

    if (search) {
      query.$or = [
        { country: { $regex: search, $options: "i" } },
        { city: { $regex: search, $options: "i" } },
        { overview: { $regex: search, $options: "i" } }
      ];
    }

    const skipIndex = (Number(page) - 1) * Number(limit);

    const total = await Listing.countDocuments(query);
    const listings = await Listing.find(query)
      .populate("partnerId", "name email phone partnerId status")
      .sort({ createdAt: -1 })
      .limit(Number(limit))
      .skip(skipIndex);

    return res.status(200).json({
      success: true,
      data: listings,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        totalPages: Math.ceil(total / Number(limit))
      }
    });
  } catch (error) {
    return res.status(500).json({ message: "Server error retrieving listings", error: error.message });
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

    return res.status(200).json({
      success: true,
      data: listing
    });
  } catch (error) {
    return res.status(500).json({ message: "Server error retrieving listing details", error: error.message });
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

    // 4. Delete listing from DB
    await Listing.findByIdAndDelete(id);

    // 5. Decrement Partner Listings count
    const partner = await Partner.findById(listing.partnerId);
    if (partner) {
      partner.listings = Math.max(0, (partner.listings || 0) - 1);
      await partner.save();
    }

    return res.status(200).json({
      success: true,
      message: "Listing deleted successfully"
    });
  } catch (error) {
    return res.status(500).json({ message: "Server error deleting listing", error: error.message });
  }
};

// ─── UPDATE LISTING ──────────────────────────────────────────────────────────
export const updateListing = async (req, res) => {
  try {
    const { id } = req.params;
    const listing = await Listing.findById(id);

    if (!listing) {
      cleanLocalFiles(req);
      return res.status(404).json({ message: "Listing not found" });
    }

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
      // Store previous primary image to delete after successful DB save
      if (listing.listingImage) {
        oldImageToDelete = listing.listingImage;
      }
      listingImage = uploadedPrimary.secure_url;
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
                cleanLocalFiles(req);
                return res.status(500).json({ message: "Failed to upload room image." });
              }
              imageUrl = uploadedUrl;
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

    const updatedListing = await Listing.findByIdAndUpdate(
      id,
      {
        country: country !== undefined ? country : listing.country,
        city: city !== undefined ? city : listing.city,
        rating: rating !== undefined ? Number(rating) : listing.rating,
        price: finalPrice,
        offerPrice: finalOfferPrice,
        duration: duration !== undefined ? duration : listing.duration,
        overview: overview !== undefined ? overview : listing.overview,
        status: status !== undefined ? status : listing.status,
        listingImage,
        gallery,
        travelDetails,
        hotelDetails,
        restaurantDetails,
        activityDetails
      },
      { new: true, runValidators: true }
    );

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

    return res.status(200).json({
      success: true,
      message: "Listing updated successfully",
      data: updatedListing
    });
  } catch (error) {
    cleanLocalFiles(req);
    return res.status(500).json({ message: "Server error updating listing", error: error.message });
  }
};
