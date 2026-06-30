import UserPreference from "../models/userPreference.model.js";
import RecentlyViewed from "../models/recentlyViewed.model.js";
import Listing from "../models/listing.model.js";
import mongoose from "mongoose";
import { updateUserEngagementScore } from "./engagementHelper.js";

/**
 * Tracks a listing view, logs it to RecentlyViewed, and derives user preference updates.
 */
export const trackListingView = async (userId, listingId) => {
  try {
    if (!userId || !listingId) return;

    const uId = new mongoose.Types.ObjectId(userId);
    const lId = new mongoose.Types.ObjectId(listingId);

    // 1. Log to RecentlyViewed (upsert to update timestamp if viewed again)
    await RecentlyViewed.findOneAndUpdate(
      { userId: uId, listingId: lId },
      { viewedAt: new Date() },
      { upsert: true, new: true }
    );

    // Maintain cap of 10 recently viewed listings per user
    const count = await RecentlyViewed.countDocuments({ userId: uId });
    if (count > 10) {
      const oldestViews = await RecentlyViewed.find({ userId: uId })
        .sort({ viewedAt: 1 })
        .limit(count - 10)
        .select("_id");
      const idsToDelete = oldestViews.map(o => o._id);
      await RecentlyViewed.deleteMany({ _id: { $in: idsToDelete } });
    }

    // 2. Dynamically derive categories and locations preferences
    const listing = await Listing.findById(lId).select("category city");
    if (listing) {
      const category = listing.category;
      const location = listing.city;

      const pref = await UserPreference.findOne({ userId: uId });
      if (pref) {
        // Push category to the front (cap at 5 categories)
        const cats = pref.preferredCategories.filter(c => c !== category);
        cats.unshift(category);
        pref.preferredCategories = cats.slice(0, 5);

        // Push location to the front (cap at 5 locations)
        if (location) {
          const locs = pref.preferredLocations.filter(l => l !== location);
          locs.unshift(location);
          pref.preferredLocations = locs.slice(0, 5);
        }
        await pref.save();
      } else {
        await UserPreference.create({
          userId: uId,
          preferredCategories: [category],
          preferredLocations: location ? [location] : []
        });
      }
    }
    await updateUserEngagementScore(userId);
  } catch (error) {
    console.error("Error in trackListingView personalization helper:", error);
  }
};

/**
 * Derives user preferences based on searches and search history terms.
 */
export const trackSearchInterest = async (userId, searchStr) => {
  try {
    if (!userId || !searchStr) return;
    const queryStr = searchStr.trim().toLowerCase();
    if (!queryStr) return;

    const uId = new mongoose.Types.ObjectId(userId);

    const pref = await UserPreference.findOne({ userId: uId });
    if (pref) {
      const interests = pref.searchInterests.filter(i => i !== queryStr);
      interests.unshift(queryStr);
      pref.searchInterests = interests.slice(0, 5);
      await pref.save();
    } else {
      await UserPreference.create({
        userId: uId,
        searchInterests: [queryStr]
      });
    }
  } catch (error) {
    console.error("Error in trackSearchInterest helper:", error);
  }
};

/**
 * Derives user preferences based on saves.
 */
export const trackSavedListingPreference = async (userId, listingId) => {
  try {
    if (!userId || !listingId) return;

    const uId = new mongoose.Types.ObjectId(userId);
    const lId = new mongoose.Types.ObjectId(listingId);

    const listing = await Listing.findById(lId).select("category city");
    if (!listing) return;

    const pref = await UserPreference.findOne({ userId: uId });
    if (pref) {
      if (!pref.preferredCategories.includes(listing.category)) {
        pref.preferredCategories.unshift(listing.category);
        pref.preferredCategories = pref.preferredCategories.slice(0, 5);
      }
      if (listing.city && !pref.preferredLocations.includes(listing.city)) {
        pref.preferredLocations.unshift(listing.city);
        pref.preferredLocations = pref.preferredLocations.slice(0, 5);
      }
      await pref.save();
    } else {
      await UserPreference.create({
        userId: uId,
        preferredCategories: [listing.category],
        preferredLocations: listing.city ? [listing.city] : []
      });
    }
  } catch (error) {
    console.error("Error in trackSavedListingPreference helper:", error);
  }
};

/**
 * Generates personalized recommendations for a user.
 * Gracefully falls back to featured/popular listings if the user is new.
 */
export const getRecommendedForYou = async (userId, limit = 6) => {
  try {
    let pref = null;
    if (userId) {
      pref = await UserPreference.findOne({ userId: new mongoose.Types.ObjectId(userId) });
    }

    // Default fallback query: published featured/popular listings
    const defaultQuery = { status: "published" };

    if (!pref || 
        (pref.preferredCategories.length === 0 && 
         pref.preferredLocations.length === 0 && 
         pref.searchInterests.length === 0)) {
      return await Listing.find(defaultQuery)
        .sort({ views: -1, rating: -1, createdAt: -1 })
        .limit(limit)
        .populate("partnerId", "name status");
    }

    // Build personalized query
    const matchConditions = [];

    if (pref.preferredCategories.length > 0) {
      matchConditions.push({ category: { $in: pref.preferredCategories } });
    }
    if (pref.preferredLocations.length > 0) {
      matchConditions.push({ city: { $in: pref.preferredLocations } });
    }
    if (pref.searchInterests.length > 0) {
      // Regex query matching search term keywords
      const regexPatterns = pref.searchInterests.map(interest => {
        const escaped = interest.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
        return { overview: { $regex: escaped, $options: "i" } };
      });
      matchConditions.push({ $or: regexPatterns });
    }

    const query = {
      status: "published",
      $or: matchConditions
    };

    let recommendations = await Listing.find(query)
      .sort({ views: -1, rating: -1, createdAt: -1 })
      .limit(limit)
      .populate("partnerId", "name status");

    // If matches are fewer than limit, supplement with default trending listings
    if (recommendations.length < limit) {
      const existingIds = recommendations.map(r => r._id.toString());
      const remainingCount = limit - recommendations.length;
      
      const additional = await Listing.find({
        status: "published",
        _id: { $nin: existingIds }
      })
        .sort({ views: -1, rating: -1, createdAt: -1 })
        .limit(remainingCount)
        .populate("partnerId", "name status");

      recommendations = recommendations.concat(additional);
    }

    return recommendations;
  } catch (error) {
    console.error("Error in getRecommendedForYou helper:", error);
    return [];
  }
};
/**
 * Finds listings similar to a specific target listing (category, location, price range).
 */
export const getSimilarListings = async (listingId, limit = 4) => {
  try {
    if (!listingId) return [];

    const target = await Listing.findById(listingId).select("category city price offerPrice");
    if (!target) return [];

    const targetPrice = target.offerPrice || target.price || 0;

    // Matches same category, similar location or category, and +- 30% price range
    const query = {
      status: "published",
      _id: { $ne: target._id },
      category: target.category
    };

    // If city matches, prefer same city
    if (target.city) {
      query.city = target.city;
    }

    // Apply +- 30% price range filtering if price is valid
    if (targetPrice > 0) {
      const minPrice = targetPrice * 0.7;
      const maxPrice = targetPrice * 1.3;
      query.$or = [
        { price: { $gte: minPrice, $lte: maxPrice } },
        { offerPrice: { $gte: minPrice, $lte: maxPrice } }
      ];
    }

    let results = await Listing.find(query)
      .sort({ views: -1, rating: -1, createdAt: -1 })
      .limit(limit)
      .populate("partnerId", "name status");

    // If not enough results, relax price and city constraint, search purely by category
    if (results.length < limit) {
      const existingIds = results.map(r => r._id.toString()).concat([target._id.toString()]);
      const remaining = limit - results.length;

      const supplementary = await Listing.find({
        status: "published",
        _id: { $nin: existingIds },
        category: target.category
      })
        .sort({ views: -1, rating: -1, createdAt: -1 })
        .limit(remaining)
        .populate("partnerId", "name status");

      results = results.concat(supplementary);
    }

    return results;
  } catch (error) {
    console.error("Error in getSimilarListings helper:", error);
    return [];
  }
};
