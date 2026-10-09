import Lead from "../models/lead.model.js";
import Listing from "../models/listing.model.js";
import { Admin } from "../models/admin.model.js";
import { Notification } from "../models/notification.model.js";
import { io, users } from "../socket.js";
import jwt from "jsonwebtoken";
import { ACCESS_TOKEN_SECRET } from "../utils/constant.js";
import MonthlyStats from "../models/monthlyStats.model.js";

import { logAdminActivity } from "../utils/activityLogger.js";
import { notifyAdmins } from "../utils/notify.js";
import MarketplaceAlert from "../models/marketplaceAlert.model.js";
import { clearOperationsCache } from "./dashboard.controller.js";
import InquiryAnalytics from "../models/inquiryAnalytics.model.js";
import SavedListing from "../models/savedListing.model.js";
import Review from "../models/review.model.js";
import RecentlyViewed from "../models/recentlyViewed.model.js";
import { awardPoints, triggerReferralActivation, checkAndUnlockAchievements } from "../utils/gamificationHelper.js";



// ─── PUBLIC: CREATE LEAD ─────────────────────────────────────────────────────
export const createLead = async (req, res) => {
  try {
    const { listingId, fullName, email, phone, message, travelDates, travelersCount, budgetRange, visitorId } = req.body;

    if (!listingId || !fullName || !email || !phone || !message) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const listing = await Listing.findById(listingId);
    if (!listing) {
      return res.status(404).json({ message: "Listing not found" });
    }

    // Try to extract userId optionally if user is authenticated
    let userId = null;
    const token =
      req.cookies?.accessToken ||
      req.header("Authorization")?.replace("Bearer ", "");
    if (token) {
      try {
        const decodedToken = jwt.verify(token, ACCESS_TOKEN_SECRET);
        userId = decodedToken._id;
      } catch (err) {
        // Continue as guest if token is invalid or expired
      }
    }

    // Calculate intent score
    let intentScore = 0;
    if (userId) {
      intentScore += 20; // Logged In User
      const isSaved = await SavedListing.findOne({ userId, listingId });
      if (isSaved) intentScore += 15; // Saved Listing
      
      const otherListingsInSameCat = await Listing.find({ category: listing.category, _id: { $ne: listingId } }).select("_id");
      const hasReviewedSimilar = await Review.findOne({
        userId,
        status: "approved",
        listingId: { $in: otherListingsInSameCat.map(l => l._id) }
      });
      if (hasReviewedSimilar) intentScore += 10; // Reviewed Similar Listings
    }

    if (budgetRange && budgetRange.trim().length > 0) {
      intentScore += 10; // Budget Provided
    }
    if (travelDates && travelDates.trim().length > 0) {
      intentScore += 10; // Travel Date Provided
    }
    if (message && message.trim().length > 50) {
      intentScore += 10; // Detailed Message (> 50 chars)
    }

    let isReturning = false;
    if (userId) {
      const previousLeads = await Lead.countDocuments({ userId, listingId });
      if (previousLeads > 0) isReturning = true;

      if (!isReturning) {
        const viewExists = await RecentlyViewed.findOne({ userId, listingId });
        if (viewExists) isReturning = true;
      }
    }
    if (!isReturning && visitorId) {
      const views = await InquiryAnalytics.countDocuments({ visitorId, listingId, event: "form_view" });
      if (views > 1) isReturning = true;
    }
    if (isReturning) {
      intentScore += 10; // Returning Visitor
    }

    intentScore = Math.min(100, intentScore);

    const lead = await Lead.create({
      listingId,
      userId,
      fullName,
      email,
      phone,
      message,
      travelDates,
      travelersCount: travelersCount ? Number(travelersCount) : undefined,
      budgetRange,
      intentScore
    });

    if (userId) {
      await awardPoints(userId, "SUBMIT_LEAD");
      await triggerReferralActivation(userId);
      await checkAndUnlockAchievements(userId);
    }

    // Record submission event in InquiryAnalytics
    if (visitorId) {
      await InquiryAnalytics.create({
        listingId,
        visitorId,
        event: "submit",
        userId
      });
    }

    // Increment leads count in MonthlyStats
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1;
    await MonthlyStats.findOneAndUpdate(
      { listingId, year, month },
      { $inc: { leads: 1 } },
      { upsert: true, new: true }
    );



    // Generate admin notification
    const admins = await Admin.find({}, "_id");
    const adminIds = admins.map((a) => a._id);

    const notification = await Notification.create({
      userIds: adminIds,
      type: "admin_add",
      message: `🆕 New Lead from ${fullName} on "${listing.overview || "Deal"}"`,
      meta: { leadId: lead._id, listingId },
    });

    // Broadcast to online admins via socket
    const payload = {
      _id: notification._id,
      type: "admin_add",
      message: notification.message,
      meta: notification.meta,
      isRead: false,
      createdAt: notification.createdAt,
    };

    adminIds.forEach((adminId) => {
      const socketId = users.get(adminId.toString());
      if (socketId) {
        io.to(socketId).emit("notification:new", payload);
      }
    });

    // Check if leads count milestone is reached (High Performing Listing trigger)
    const leadCount = await Lead.countDocuments({ listingId });
    if (leadCount === 50) {
      await notifyAdmins(
        `🔥 High Performing Listing: "${listing.overview || "Deal"}" has received 50 leads/inquiries!`,
        "admin_add",
        { listingId }
      );
    }

    // Resolve poor performance alert (lead count is now > 0)
    await MarketplaceAlert.updateMany(
      { listingId, type: "poor_performance", status: "active" },
      { $set: { status: "resolved", resolvedAt: new Date() } }
    );

    clearOperationsCache();

    return res.status(201).json({
      success: true,
      message: "Inquiry submitted successfully",
      data: {
        _id: lead._id,
        listingId: lead.listingId,
        fullName: lead.fullName,
        email: lead.email,
        status: lead.status,
        createdAt: lead.createdAt
      },
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to submit inquiry" });
  }
};

// ─── USER: GET PERSONAL LEADS ────────────────────────────────────────────────
export const getUserLeads = async (req, res) => {
  try {
    const leads = await Lead.find({ userId: req.user._id })
      .populate("listingId")
      .sort({ createdAt: -1 });

    return res.status(200).json({ success: true, data: leads });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// ─── ADMIN: GET ALL LEADS ────────────────────────────────────────────────────
export const adminGetAllLeads = async (req, res) => {
  try {
    const { status, category, search } = req.query;
    const filter = {};

    if (status && status !== "All") {
      filter.status = status;
    }

    if (category && category !== "All") {
      let dbCategory = category.toLowerCase();
      if (dbCategory === "food") {
        dbCategory = "restaurant";
      }
      const listings = await Listing.find({ category: dbCategory }, "_id");
      const listingIds = listings.map((l) => l._id);
      filter.listingId = { $in: listingIds };
    }

    if (search) {
      const orConditions = [
        { fullName: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { phone: { $regex: search, $options: "i" } },
      ];

      // Find matching listings to search by listing title/overview
      const listings = await Listing.find(
        { overview: { $regex: search, $options: "i" } },
        "_id"
      );
      if (listings.length > 0) {
        const listingIds = listings.map((l) => l._id);
        orConditions.push({ listingId: { $in: listingIds } });
      }

      filter.$or = orConditions;
    }

    const leads = await Lead.find(filter)
      .populate("userId", "firstname lastname email number")
      .populate({
        path: "listingId",
        populate: {
          path: "partnerId",
          select: "name status",
        },
      })
      .sort({ createdAt: -1 });

    return res.status(200).json({ success: true, data: leads });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// ─── ADMIN: GET LEAD BY ID ───────────────────────────────────────────────────
export const adminGetLeadById = async (req, res) => {
  try {
    const lead = await Lead.findById(req.params.id)
      .populate("userId", "firstname lastname email number")
      .populate({
        path: "listingId",
        populate: {
          path: "partnerId",
          select: "name status",
        },
      });

    if (!lead) {
      return res.status(404).json({ message: "Lead not found" });
    }

    return res.status(200).json({ success: true, data: lead });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// ─── ADMIN: UPDATE LEAD ──────────────────────────────────────────────────────
export const adminUpdateLead = async (req, res) => {
  try {
    const { status, adminNotes } = req.body;

    const existingLead = await Lead.findById(req.params.id);
    if (!existingLead) {
      return res.status(404).json({ message: "Lead not found" });
    }

    const lead = await Lead.findByIdAndUpdate(
      req.params.id,
      { status, adminNotes },
      { new: true, runValidators: true }
    )
      .populate("userId", "firstname lastname email number")
      .populate({
        path: "listingId",
        populate: {
          path: "partnerId",
          select: "name status",
        },
      });

    if (!lead) {
      return res.status(404).json({ message: "Lead not found" });
    }

    // Track conversions if status changed to/from 'closed'
    const populatedListingId = lead.listingId?._id || lead.listingId;
    if (populatedListingId) {
      if (status === "closed" && existingLead.status !== "closed") {
        const now = new Date();
        const year = now.getFullYear();
        const month = now.getMonth() + 1;
        await MonthlyStats.findOneAndUpdate(
          { listingId: populatedListingId, year, month },
          { $inc: { conversions: 1 } },
          { upsert: true, new: true }
        );
      } else if (status !== "closed" && existingLead.status === "closed") {
        const now = new Date();
        const year = now.getFullYear();
        const month = now.getMonth() + 1;
        await MonthlyStats.findOneAndUpdate(
          { listingId: populatedListingId, year, month },
          { $inc: { conversions: -1 } },
          { upsert: true, new: true }
        );
      }
    }



    // Log admin activity
    if (status !== existingLead.status) {
      await logAdminActivity({
        req,
        action: "status_change",
        module: "lead",
        entityType: "lead",
        entityId: lead._id,
        previousValues: existingLead,
        updatedValues: lead,
        customData: {
          fullName: lead.fullName,
          previousStatus: existingLead.status,
          newStatus: lead.status,
        },
      });
    } else if (adminNotes !== existingLead.adminNotes) {
      await logAdminActivity({
        req,
        action: "notes_update",
        module: "lead",
        entityType: "lead",
        entityId: lead._id,
        previousValues: existingLead,
        updatedValues: lead,
        customData: {
          fullName: lead.fullName,
        },
      });
    }

    // Resolve stale lead alert if status changes out of 'new'
    if (existingLead.status === "new" && status !== "new") {
      await MarketplaceAlert.updateMany(
        { leadId: lead._id, type: "stale_lead", status: "active" },
        { $set: { status: "resolved", resolvedAt: new Date() } }
      );
    }
    // Resolve unworked lead alert if status changes out of 'contacted'
    if (existingLead.status === "contacted" && status !== "contacted") {
      await MarketplaceAlert.updateMany(
        { leadId: lead._id, type: "unworked_lead", status: "active" },
        { $set: { status: "resolved", resolvedAt: new Date() } }
      );
    }
    // If status becomes resolved or rejected, resolve any active lead alerts
    if (["closed", "rejected"].includes(status)) {
      await MarketplaceAlert.updateMany(
        { leadId: lead._id, status: "active" },
        { $set: { status: "resolved", resolvedAt: new Date() } }
      );
    }

    clearOperationsCache();

    return res.status(200).json({
      success: true,
      message: "Lead updated successfully",
      data: lead,
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to update lead" });
  }
};

// ─── ADMIN: DELETE LEAD ──────────────────────────────────────────────────────
export const adminDeleteLead = async (req, res) => {
  try {
    const lead = await Lead.findByIdAndDelete(req.params.id);

    if (!lead) {
      return res.status(404).json({ message: "Lead not found" });
    }

    // Log admin activity
    await logAdminActivity({
      req,
      action: "delete",
      module: "lead",
      entityType: "lead",
      entityId: req.params.id,
      previousValues: lead,
      customData: {
        fullName: lead.fullName,
      },
    });

    // Resolve any active alerts for this lead
    await MarketplaceAlert.updateMany(
      { leadId: req.params.id, status: "active" },
      { $set: { status: "resolved", resolvedAt: new Date() } }
    );

    clearOperationsCache();

    return res
      .status(200)
      .json({ success: true, message: "Lead deleted successfully" });
  } catch (error) {
    return res.status(500).json({ message: "Failed to delete lead" });
  }
};

// ─── PUBLIC: TRACK INQUIRY EVENT ──────────────────────────────────────────────
export const trackInquiryEvent = async (req, res) => {
  try {
    const { listingId, visitorId, event } = req.body;
    if (!listingId || !visitorId || !event) {
      return res.status(400).json({ message: "listingId, visitorId, and event are required" });
    }

    const userId = req.user?._id || null;

    // Avoid duplicate events of the same type for the same visitor on the same listing within a short timeframe (e.g. 5 minutes)
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
    const existing = await InquiryAnalytics.findOne({
      listingId,
      visitorId,
      event,
      timestamp: { $gte: fiveMinutesAgo }
    });

    if (!existing) {
      await InquiryAnalytics.create({
        listingId,
        visitorId,
        event,
        userId
      });
    }

    return res.status(200).json({ success: true });
  } catch (error) {
    console.error("Error tracking inquiry event:", error);
    return res.status(500).json({ message: "Failed to track inquiry event" });
  }
};

// ─── ADMIN: GET INQUIRY FUNNEL & CONVERSION ANALYTICS ───────────────────────────
export const getInquiryAnalyticsStats = async (req, res) => {
  try {
    // 1. Funnel stats
    const views = await InquiryAnalytics.countDocuments({ event: "form_view" });
    const step1 = await InquiryAnalytics.countDocuments({ event: "step1_complete" });
    const step2 = await InquiryAnalytics.countDocuments({ event: "step2_complete" });
    const submits = await InquiryAnalytics.countDocuments({ event: "submit" });

    const funnelPerformance = {
      views,
      step1Completed: step1,
      step2Completed: step2,
      submissions: submits,
      step1CompletionRate: views > 0 ? Math.round((step1 / views) * 100) : 0,
      step2CompletionRate: views > 0 ? Math.round((step2 / views) * 100) : 0,
      submissionRate: views > 0 ? Math.round((submits / views) * 100) : 0,
      dropOffRate: views > 0 ? Math.round(((views - submits) / views) * 100) : 0
    };

    // 2. Most Inquired Listings
    const mostInquiredLeads = await Lead.aggregate([
      {
        $group: {
          _id: "$listingId",
          leadCount: { $sum: 1 }
        }
      },
      { $sort: { leadCount: -1 } },
      { $limit: 10 }
    ]);

    const mostInquiredListings = await Promise.all(
      mostInquiredLeads.map(async (item) => {
        const listing = await Listing.findById(item._id).populate("partnerId", "name");
        return {
          id: item._id,
          title: listing?.title || listing?.overview || "Deleted Listing",
          partnerName: listing?.partnerId?.name || "N/A",
          category: listing?.category || "N/A",
          leadCount: item.leadCount
        };
      })
    );

    // 3. Highest Conversion Listings (Using MonthlyStats ratio leads/views)
    // Filter to listings that have at least 5 views to ensure meaningful ratios
    const stats = await MonthlyStats.aggregate([
      {
        $group: {
          _id: "$listingId",
          totalViews: { $sum: "$views" },
          totalLeads: { $sum: "$leads" },
          totalConversions: { $sum: "$conversions" }
        }
      },
      { $match: { totalViews: { $gte: 5 } } }
    ]);

    const listingsConversion = stats.map(item => {
      const conversionRate = item.totalViews > 0 ? Math.round((item.totalLeads / item.totalViews) * 100) : 0;
      const salesRate = item.totalLeads > 0 ? Math.round((item.totalConversions / item.totalLeads) * 100) : 0;
      return {
        listingId: item._id,
        views: item.totalViews,
        leads: item.totalLeads,
        conversions: item.totalConversions,
        conversionRate, // inquiry conversion rate
        salesRate // sales conversion rate
      };
    });

    // Sort by inquiry conversionRate descending
    listingsConversion.sort((a, b) => b.conversionRate - a.conversionRate);
    const topConversionStats = listingsConversion.slice(0, 10);

    const highestConversionListings = await Promise.all(
      topConversionStats.map(async (item) => {
        const listing = await Listing.findById(item.listingId).populate("partnerId", "name");
        return {
          id: item.listingId,
          title: listing?.title || listing?.overview || "Deleted Listing",
          partnerName: listing?.partnerId?.name || "N/A",
          category: listing?.category || "N/A",
          views: item.views,
          leads: item.leads,
          conversionRate: item.conversionRate
        };
      })
    );

    return res.status(200).json({
      success: true,
      data: {
        funnelPerformance,
        mostInquiredListings,
        highestConversionListings
      }
    });
  } catch (error) {
    console.error("Error fetching funnel analytics:", error);
    return res.status(500).json({ message: "Failed to load funnel analytics" });
  }
};
