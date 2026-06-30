import Review from "../models/review.model.js";
import Listing from "../models/listing.model.js";
import Lead from "../models/lead.model.js";
import SavedListing from "../models/savedListing.model.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";
import mongoose from "mongoose";
import { awardPoints, triggerReferralActivation, checkAndUnlockAchievements, logUserActivity, calculateUserReputation } from "../utils/gamificationHelper.js";
import { Notification } from "../models/notification.model.js";
import { sendNotification } from "../utils/notify.js";
import { io, users } from "../socket.js";

/**
 * Re-calculates and updates the rating, reviewCount, and ratingDistribution
 * on the Listing document from all currently approved reviews.
 */
const updateListingRatingAggregation = async (listingId) => {
  try {
    const approvedReviews = await Review.find({ listingId, status: "approved" });
    const reviewCount = approvedReviews.length;
    let averageRating = 0;
    const ratingDistribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };

    if (reviewCount > 0) {
      let sum = 0;
      approvedReviews.forEach(r => {
        sum += r.rating;
        const ratingKey = Math.round(r.rating);
        if (ratingDistribution[ratingKey] !== undefined) {
          ratingDistribution[ratingKey]++;
        }
      });
      averageRating = Math.round((sum / reviewCount) * 10) / 10;
    }

    await Listing.findByIdAndUpdate(listingId, {
      rating: averageRating,
      reviewCount,
      ratingDistribution
    });
  } catch (error) {
    console.error("Error in updateListingRatingAggregation helper:", error);
  }
};

// ─── 1. CHECK ELIGIBILITY ────────────────────────────────────────────────────
export const checkReviewEligibility = async (req, res) => {
  try {
    const userId = req.user._id;
    const { listingId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(listingId)) {
      return res.status(400).json({ message: "Invalid Listing ID" });
    }

    // A. Check manual override
    const isManuallyAllowed = req.user.allowedReviewListings?.some(
      id => id.toString() === listingId
    );

    if (isManuallyAllowed) {
      return res.status(200).json({
        success: true,
        isEligible: true,
        isVerifiedLead: false,
        reason: "Admin manual override review permission"
      });
    }

    // B. Check lead submission
    const leadExists = await Lead.findOne({ userId, listingId });
    if (leadExists) {
      return res.status(200).json({
        success: true,
        isEligible: true,
        isVerifiedLead: true,
        reason: "User submitted a lead inquiry for this listing"
      });
    }

    return res.status(200).json({
      success: true,
      isEligible: false,
      isVerifiedLead: false,
      reason: "No matching lead inquiry found for this listing"
    });
  } catch (error) {
    console.error("Error checking review eligibility:", error);
    return res.status(500).json({ message: "Server error checking review eligibility" });
  }
};

// ─── 2. SUBMIT REVIEW ─────────────────────────────────────────────────────────
export const submitReview = async (req, res) => {
  try {
    const userId = req.user._id;
    const { listingId, rating, title, review } = req.body;

    if (!listingId || !rating || !title || !review) {
      return res.status(400).json({ message: "All review fields are required" });
    }

    const ratingNum = Number(rating);
    if (isNaN(ratingNum) || ratingNum < 1 || ratingNum > 5) {
      return res.status(400).json({ message: "Rating must be between 1 and 5" });
    }

    // Check Eligibility
    const isManuallyAllowed = req.user.allowedReviewListings?.some(
      id => id.toString() === listingId
    );
    const leadExists = await Lead.findOne({ userId, listingId });

    if (!isManuallyAllowed && !leadExists) {
      return res.status(403).json({
        message: "You are not eligible to review this listing. You must submit an inquiry lead first."
      });
    }

    // Check if user already reviewed this listing (one review per user per listing)
    const existingReview = await Review.findOne({ userId, listingId });
    if (existingReview) {
      return res.status(400).json({ message: "You have already reviewed this listing" });
    }

    // Upload images to Cloudinary if provided
    let imageUrls = [];
    if (req.files && req.files.length > 0) {
      const uploadPromises = req.files.map(file => uploadOnCloudinary(file.path, "Reviews"));
      const uploadResults = await Promise.all(uploadPromises);
      imageUrls = uploadResults.filter(res => res !== null).map(res => res.url);
    }

    const newReview = await Review.create({
      listingId,
      userId,
      rating: ratingNum,
      title,
      review,
      images: imageUrls,
      isVerifiedLead: !!leadExists,
      status: "pending"
    });

    return res.status(201).json({
      success: true,
      message: "Review submitted successfully and is pending admin moderation.",
      data: newReview
    });
  } catch (error) {
    console.error("Error submitting review:", error);
    return res.status(500).json({ message: "Server error submitting review" });
  }
};

// ─── 3. GET APPROVED REVIEWS ──────────────────────────────────────────────────
export const getApprovedReviews = async (req, res) => {
  try {
    const { listingId } = req.params;
    const { page = 1, limit = 10 } = req.query;

    const pageNum = Number(page);
    const limitNum = Number(limit);

    if (!mongoose.Types.ObjectId.isValid(listingId)) {
      return res.status(400).json({ message: "Invalid Listing ID" });
    }

    const query = { listingId, status: "approved" };

    const total = await Review.countDocuments(query);
    const reviews = await Review.find(query)
      .populate("userId", "firstname lastname profilephoto username reputationScore achievements")
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum);

    const formattedReviews = reviews.map(r => {
      let avatar = r.userId?.profilephoto || "https://i.pravatar.cc/150";
      return {
        id: r._id,
        userName: r.userId ? `${r.userId.firstname} ${r.userId.lastname}` : "Anonymous Traveler",
        username: r.userId?.username || "",
        userAvatar: avatar,
        userReputation: r.userId?.reputationScore || 0,
        userAchievements: r.userId?.achievements || [],
        rating: r.rating,
        title: r.title,
        review: r.review,
        images: r.images,
        isVerifiedLead: r.isVerifiedLead,
        helpfulCount: r.helpfulCount,
        helpfulVotes: r.helpfulVotes || [],
        createdAt: r.createdAt
      };
    });

    return res.status(200).json({
      success: true,
      data: formattedReviews,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum)
      }
    });
  } catch (error) {
    console.error("Error fetching reviews:", error);
    return res.status(500).json({ message: "Server error fetching reviews" });
  }
};

// ─── 4. HELPFUL VOTES ─────────────────────────────────────────────────────────
export const toggleHelpfulVote = async (req, res) => {
  try {
    const userId = req.user._id;
    const { reviewId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(reviewId)) {
      return res.status(400).json({ message: "Invalid Review ID" });
    }

    const review = await Review.findById(reviewId);
    if (!review) {
      return res.status(404).json({ message: "Review not found" });
    }

    const index = review.helpfulVotes.indexOf(userId);
    let userVoted = false;

    if (index > -1) {
      // User has already voted - remove vote
      review.helpfulVotes.splice(index, 1);
      review.helpfulCount = Math.max(0, review.helpfulCount - 1);
    } else {
      // Add vote
      review.helpfulVotes.push(userId);
      review.helpfulCount += 1;
      userVoted = true;
    }

    await review.save();
    await calculateUserReputation(review.userId);

    if (userVoted) {
      const milestones = [5, 10, 25, 50, 100];
      if (milestones.includes(review.helpfulCount)) {
        await Notification.create({
          userIds: [review.userId],
          type: "helpful_vote_milestone",
          message: `👍 Helpful Review: Your review "${review.title}" received ${review.helpfulCount} helpful votes!`,
          meta: { reviewId: review._id, helpfulCount: review.helpfulCount }
        });
      }
    }

    return res.status(200).json({
      success: true,
      helpfulCount: review.helpfulCount,
      userVoted
    });
  } catch (error) {
    console.error("Error toggling helpful vote:", error);
    return res.status(500).json({ message: "Server error toggling helpful vote" });
  }
};

// ─── 5. ADMIN REVIEW QUEUE ────────────────────────────────────────────────────
export const adminGetReviews = async (req, res) => {
  try {
    const { status, rating, category, search, page = 1, limit = 20 } = req.query;
    const pageNum = Number(page);
    const limitNum = Number(limit);

    const query = {};

    if (status) query.status = status;
    if (rating) query.rating = Number(rating);

    // If category filtering is required, look up listing ids matching category
    if (category) {
      const listings = await Listing.find({ category }).select("_id");
      const listingIds = listings.map(l => l._id);
      query.listingId = { $in: listingIds };
    }

    // Build populate options
    const populateUser = { path: "userId", select: "firstname lastname email" };
    const populateListing = { path: "listingId", select: "title overview category partnerId" };

    const allReviews = await Review.find(query)
      .populate(populateUser)
      .populate(populateListing)
      .sort({ createdAt: -1 });

    // Apply search client-side/in-memory if populated details match
    let filteredReviews = allReviews;
    if (search) {
      const searchLower = search.toLowerCase();
      filteredReviews = allReviews.filter(r => {
        const titleMatch = r.title?.toLowerCase().includes(searchLower);
        const reviewMatch = r.review?.toLowerCase().includes(searchLower);
        const userMatch = r.userId ? `${r.userId.firstname} ${r.userId.lastname} ${r.userId.email}`.toLowerCase().includes(searchLower) : false;
        const listingMatch = r.listingId ? `${r.listingId.title || r.listingId.overview}`.toLowerCase().includes(searchLower) : false;
        return titleMatch || reviewMatch || userMatch || listingMatch;
      });
    }

    const total = filteredReviews.length;
    const paginated = filteredReviews.slice((pageNum - 1) * limitNum, pageNum * limitNum);

    return res.status(200).json({
      success: true,
      data: paginated,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum)
      }
    });
  } catch (error) {
    console.error("Error retrieving admin reviews queue:", error);
    return res.status(500).json({ message: "Server error retrieving reviews" });
  }
};

// ─── 6. ADMIN MODERATE REVIEW ─────────────────────────────────────────────────
export const adminUpdateReviewStatus = async (req, res) => {
  try {
    const { reviewId } = req.params;
    const { status } = req.body;

    if (!status || !["approved", "rejected", "pending"].includes(status)) {
      return res.status(400).json({ message: "Invalid status value. Must be approved, rejected, or pending." });
    }

    const review = await Review.findById(reviewId);
    if (!review) {
      return res.status(404).json({ message: "Review not found" });
    }

    const wasApproved = review.status === "approved";
    review.status = status;
    await review.save();

    // Recalculate listing ratings aggregation
    await updateListingRatingAggregation(review.listingId);

    if (status === "approved" && !wasApproved) {
      await awardPoints(review.userId, "APPROVED_REVIEW");
      await triggerReferralActivation(review.userId);
      await checkAndUnlockAchievements(review.userId);

      const listing = await Listing.findById(review.listingId);
      await logUserActivity(review.userId, "review_published", `Published a review for "${listing?.title || listing?.overview || "Travel Deal"}"`, { reviewId: review._id, listingId: review.listingId });
      await calculateUserReputation(review.userId);

      // Trigger New Review Alert to savers
      try {
        const currentApprovedReviewCount = await Review.countDocuments({ listingId: review.listingId, status: "approved" });
        const savers = await SavedListing.find({ listingId: review.listingId });
        for (const saver of savers) {
          const notifiedCount = saver.notifiedReviewCount || 0;
          if (currentApprovedReviewCount - notifiedCount >= 3) {
            const listingName = listing?.overview || listing?.title || "Saved Deal";
            await sendNotification(
              io,
              users,
              saver.userId,
              "review_alert",
              `⭐ New Reviews: Your saved listing "${listingName}" has received ${currentApprovedReviewCount - notifiedCount} new approved reviews!`,
              { listingId: review.listingId },
              "reviews"
            );
            saver.notifiedReviewCount = currentApprovedReviewCount;
            await saver.save();
          }
        }
      } catch (err) {
        console.error("Error triggering new review alerts for savers:", err);
      }
    }

    return res.status(200).json({
      success: true,
      message: `Review status updated to ${status} successfully.`,
      data: review
    });
  } catch (error) {
    console.error("Error moderating review:", error);
    return res.status(500).json({ message: "Server error moderating review" });
  }
};

// ─── 7. ADMIN DELETE REVIEW ───────────────────────────────────────────────────
export const adminDeleteReview = async (req, res) => {
  try {
    const { reviewId } = req.params;

    const review = await Review.findById(reviewId);
    if (!review) {
      return res.status(404).json({ message: "Review not found" });
    }

    const listingId = review.listingId;
    await Review.findByIdAndDelete(reviewId);

    // Recalculate listing ratings aggregation
    await updateListingRatingAggregation(listingId);

    return res.status(200).json({
      success: true,
      message: "Review deleted successfully and listing metrics updated."
    });
  } catch (error) {
    console.error("Error deleting review:", error);
    return res.status(500).json({ message: "Server error deleting review" });
  }
};

// ─── 8. GET REVIEWS ANALYTICS ─────────────────────────────────────────────────
export const getReviewsAnalytics = async (req, res) => {
  try {
    // A. Review Volume
    const totalReviews = await Review.countDocuments();
    const pendingReviews = await Review.countDocuments({ status: "pending" });
    const approvedReviews = await Review.countDocuments({ status: "approved" });
    const rejectedReviews = await Review.countDocuments({ status: "rejected" });

    // B. Overall Average Rating
    const avgRatingRes = await Review.aggregate([
      { $match: { status: "approved" } },
      { $group: { _id: null, avgRating: { $avg: "$rating" } } }
    ]);
    const overallAvgRating = avgRatingRes[0]?.avgRating ? Math.round(avgRatingRes[0].avgRating * 10) / 10 : 0;

    // C. Stats by Category
    const categoryStats = await Review.aggregate([
      { $match: { status: "approved" } },
      {
        $lookup: {
          from: "listings",
          localField: "listingId",
          foreignField: "_id",
          as: "listing"
        }
      },
      { $unwind: "$listing" },
      {
        $group: {
          _id: "$listing.category",
          reviewCount: { $sum: 1 },
          avgRating: { $avg: "$rating" }
        }
      }
    ]);

    let mostReviewedCategory = "N/A";
    let highestRatedCategory = "N/A";
    let maxReviews = 0;
    let maxRating = 0;

    categoryStats.forEach(stat => {
      if (stat.reviewCount > maxReviews) {
        maxReviews = stat.reviewCount;
        mostReviewedCategory = stat._id;
      }
      if (stat.avgRating > maxRating) {
        maxRating = stat.avgRating;
        highestRatedCategory = stat._id;
      }
    });

    // D. Review Growth (Monthly trends)
    const monthlyTrends = await Review.aggregate([
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { "_id.year": -1, "_id.month": -1 } },
      { $limit: 12 }
    ]);

    const formattedTrends = monthlyTrends.map(t => ({
      month: `${t._id.year}-${String(t._id.month).padStart(2, "0")}`,
      count: t.count
    }));

    return res.status(200).json({
      success: true,
      data: {
        volume: {
          total: totalReviews,
          pending: pendingReviews,
          approved: approvedReviews,
          rejected: rejectedReviews
        },
        overallAvgRating,
        categories: {
          mostReviewed: mostReviewedCategory,
          highestRated: highestRatedCategory,
          details: categoryStats
        },
        monthlyTrends: formattedTrends
      }
    });
  } catch (error) {
    console.error("Error generating reviews analytics:", error);
    return res.status(500).json({ message: "Server error generating analytics" });
  }
};
