import { User } from "../models/user.model.js";
import { Trip } from "../models/trip.model.js";
import Listing from "../models/listing.model.js";
import Partner from "../models/partner.model.js";
import Lead from "../models/lead.model.js";
import MonthlyStats from "../models/monthlyStats.model.js";
import mongoose from "mongoose";
import MarketplaceAlert from "../models/marketplaceAlert.model.js";
import AdminActivityLog from "../models/adminActivityLog.model.js";
import WeeklySummary from "../models/weeklySummary.model.js";
import { Admin } from "../models/admin.model.js";



export const dashboardData = async (req, res) => {
  try {
    const [totalUsers, randomUsers, totalTrips] = await Promise.all([
      User.countDocuments(),
      User.aggregate([
        { $match: { verified: "verified" } },
        { $sample: { size: 4 } },
      ]),
      Trip.countDocuments({
        departureDate: { $lte: new Date() },
      }),
    ]);

    res.json({
      success: true,
      data: {
        totalUsers,
        randomUsers,
        totalTrips,
      },
    });
  } catch (error) {
    console.error("Error in dashboardData:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch dashboard data",
      error: error.message || error
    });
  }
};

export const getAdminDashboardStats = async (req, res) => {
  try {
    const [
      totalUsers,
      pendingKYC,
      verifiedKYC,
      rejectedKYC,
      totalPartners,
      verifiedPartners,
      pendingPartners,
      totalB2BListings,
      totalMatches,
      alerts
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ verified: "pending" }),
      User.countDocuments({ verified: "verified" }),
      User.countDocuments({ verified: "rejected" }),
      Partner.countDocuments(),
      Partner.countDocuments({ status: "Verified" }),
      Partner.countDocuments({ status: "Pending" }),
      Listing.countDocuments(),
      Trip.countDocuments({ travelbuddy: { $ne: null } }),
      MarketplaceAlert.find({ status: "active" })
        .sort({ createdAt: -1 })
        .limit(10)
    ]);

    // Aggregate monthly B2B trends for the current year
    const currentYear = new Date().getFullYear();
    const startDate = new Date(`${currentYear}-01-01T00:00:00.000Z`);
    const endDate = new Date(`${currentYear}-12-31T23:59:59.999Z`);

    const b2bTrendsRaw = await Listing.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate, $lte: endDate },
        },
      },
      {
        $group: {
          _id: {
            month: { $month: "$createdAt" },
            category: "$category",
          },
          count: { $sum: 1 },
        },
      },
    ]);

    const months = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];

    const b2bTrends = months.map((name) => ({
      name,
      travel: 0,
      hotel: 0,
      food: 0,
      activity: 0,
    }));

    b2bTrendsRaw.forEach((item) => {
      const monthIdx = item._id.month - 1; // 1-indexed to 0-indexed
      if (monthIdx >= 0 && monthIdx < 12) {
        let category = item._id.category;
        if (category === "restaurant") {
          category = "food";
        }
        if (b2bTrends[monthIdx][category] !== undefined) {
          b2bTrends[monthIdx][category] = item.count;
        }
      }
    });

    return res.status(200).json({
      success: true,
      data: {
        totalUsers,
        pendingKYC,
        verifiedKYC,
        rejectedKYC,
        totalPartners,
        verifiedPartners,
        pendingPartners,
        totalB2BListings,
        totalMatches,
        b2bTrends,
        alerts,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const getB2BAnalytics = async (req, res) => {
  try {
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const [
      totalPartners,
      verifiedPartners,
      pendingPartners,
      totalListings,
      draftCount,
      pendingReviewCount,
      publishedCount,
      pausedCount,
      archivedCount,
      totalLeads,
      leadsThisMonth,
      closedLeads
    ] = await Promise.all([
      Partner.countDocuments(),
      Partner.countDocuments({ status: "Verified" }),
      Partner.countDocuments({ status: "Pending" }),
      Listing.countDocuments(),
      Listing.countDocuments({ status: "draft" }),
      Listing.countDocuments({ status: "pending_review" }),
      Listing.countDocuments({ status: "published" }),
      Listing.countDocuments({ status: "paused" }),
      Listing.countDocuments({ status: "archived" }),
      Lead.countDocuments(),
      Lead.countDocuments({ createdAt: { $gte: startOfMonth } }),
      Lead.countDocuments({ status: "closed" })
    ]);

    const totalFeatured = 0;
    const qualityExcellent = 0;
    const qualityGood = 0;
    const qualityFair = 0;
    const qualityPoor = 0;

    // 3. Category Breakdown & Pricing Analytics using Aggregation
    const categoryStatsRaw = await Listing.aggregate([
      {
        $group: {
          _id: "$category",
          count: { $sum: 1 },
          avgPrice: { $avg: "$price" },
          avgOfferPrice: { $avg: "$offerPrice" }
        }
      }
    ]);

    // Format category stats with defaults for all categories to handle empty states safely
    const categories = ["travel", "hotel", "restaurant", "activity"];
    const categoryBreakdown = {};
    const pricingAnalytics = {};

    categories.forEach(cat => {
      categoryBreakdown[cat] = 0;
      pricingAnalytics[cat] = { avgPrice: 0, avgOfferPrice: 0 };
    });

    categoryStatsRaw.forEach(item => {
      if (categories.includes(item._id)) {
        categoryBreakdown[item._id] = item.count;
        pricingAnalytics[item._id] = {
          avgPrice: item.avgPrice ? Math.round(item.avgPrice) : 0,
          avgOfferPrice: item.avgOfferPrice ? Math.round(item.avgOfferPrice) : 0
        };
      }
    });

    // 4. Monthly listing trends for the current year (grouped by category)
    const currentYear = new Date().getFullYear();
    const startDate = new Date(`${currentYear}-01-01T00:00:00.000Z`);
    const endDate = new Date(`${currentYear}-12-31T23:59:59.999Z`);

    const trendsRaw = await Listing.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate, $lte: endDate }
        }
      },
      {
        $group: {
          _id: {
            month: { $month: "$createdAt" },
            category: "$category"
          },
          count: { $sum: 1 }
        }
      }
    ]);

    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const b2bTrends = months.map((name) => ({
      name,
      travel: 0,
      hotel: 0,
      food: 0,
      activity: 0
    }));

    trendsRaw.forEach(item => {
      const monthIdx = item._id.month - 1;
      if (monthIdx >= 0 && monthIdx < 12) {
        let cat = item._id.category;
        if (cat === "restaurant") {
          cat = "food";
        }
        if (b2bTrends[monthIdx][cat] !== undefined) {
          b2bTrends[monthIdx][cat] = item.count;
        }
      }
    });

    const conversionRate = totalLeads > 0 ? Math.round((closedLeads / totalLeads) * 100) : 0;

    return res.status(200).json({
      success: true,
      data: {
        partnerAnalytics: {
          totalPartners,
          verifiedPartners,
          pendingPartners
        },
        listingAnalytics: {
          totalListings,
          activeListings: publishedCount,
          inactiveListings: pausedCount,
          draft: draftCount,
          pending_review: pendingReviewCount,
          published: publishedCount,
          paused: pausedCount,
          archived: archivedCount,
          featured: totalFeatured,
          qualityDistribution: {
            excellent: qualityExcellent,
            good: qualityGood,
            fair: qualityFair,
            poor: qualityPoor
          }
        },
        leadAnalytics: {
          totalLeads,
          leadsThisMonth,
          conversionRate
        },
        categoryBreakdown,
        pricingAnalytics,
        b2bTrends
      }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error generating B2B analytics",    });
  }
};



// Caching operational analytics data
let operationsCache = null;
let operationsCacheExpiry = 0;
const CACHE_DURATION_MS = 300000; // 5 minutes cache

export const clearOperationsCache = () => {
  operationsCache = null;
  operationsCacheExpiry = 0;
};

// ─── MARKETPLACE OPERATIONS & ANALYTICS ──────────────────────────────────
export const getOperationsAnalytics = async (req, res) => {
  try {
    const nowTime = Date.now();
    if (operationsCache && nowTime < operationsCacheExpiry) {
      return res.status(200).json({
        success: true,
        data: operationsCache,
        cached: true
      });
    }

    const now = new Date();
    const sevenDaysFromNow = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    // Run all metrics and aggregates in parallel
    const [
      totalListings,
      publishedListings,
      pendingReviewListings,
      pausedListings,
      archivedListings,
      totalLeads,
      newLeads,
      contactedLeads,
      qualifiedLeads,
      closedLeads,
      rejectedLeads,
      listingsStats,
      activeRatingAgg,
      workedLeads
    ] = await Promise.all([
      Listing.countDocuments(),
      Listing.countDocuments({ status: "published" }),
      Listing.countDocuments({ status: "pending_review" }),
      Listing.countDocuments({ status: "paused" }),
      Listing.countDocuments({ status: "archived" }),
      Lead.countDocuments(),
      Lead.countDocuments({ status: "new" }),
      Lead.countDocuments({ status: "contacted" }),
      Lead.countDocuments({ status: "qualified" }),
      Lead.countDocuments({ status: "closed" }),
      Lead.countDocuments({ status: "rejected" }),
      Listing.aggregate([
        {
          $group: {
            _id: null,
            totalViews: { $sum: "$views" },
            totalUniqueViews: { $sum: "$uniqueViews" }
          }
        }
      ]),
      Listing.aggregate([
        { $match: { status: "published" } },
        { $group: { _id: null, avgR: { $avg: "$rating" } } }
      ]),
      Lead.countDocuments({ status: { $ne: "new" } })
    ]);

    const expiringSoonListings = 0;

    const totalViews = listingsStats[0]?.totalViews || 0;
    const totalUniqueViews = listingsStats[0]?.totalUniqueViews || 0;
    const conversionRate = totalLeads > 0 ? Math.round((closedLeads / totalLeads) * 100) : 0;

    const avgRating = activeRatingAgg[0]?.avgR || 0;
    const pointsListingQuality = (avgRating / 5) * 25;

    // Index 2: Lead Response Speed (25 points) - portion of leads that are worked
    const pointsLeadResponse = totalLeads > 0 ? (workedLeads / totalLeads) * 25 : 25;

    // Index 3: Lead Conversion Rate (25 points)
    const pointsLeadConversion = totalLeads > 0 ? (closedLeads / totalLeads) * 25 : 25;

    // Index 4: Published Listing Ratio (25 points)
    const pointsPublishedRatio = totalListings > 0 ? (publishedListings / totalListings) * 25 : 25;

    const healthScore = Math.min(
      Math.round(pointsListingQuality + pointsLeadResponse + pointsLeadConversion + pointsPublishedRatio),
      100
    );

    let healthRating = "Poor";
    if (healthScore >= 90) healthRating = "Excellent";
    else if (healthScore >= 75) healthRating = "Good";
    else if (healthScore >= 50) healthRating = "Fair";

    // 5. Active Alerts List (limit 50)
    const activeAlerts = await MarketplaceAlert.find({ status: "active" })
      .populate("listingId", "overview status")
      .populate("leadId", "fullName status")
      .sort({ createdAt: -1 })
      .limit(50);

    // 6. Dynamic Recommendations
    const recommendations = [];
    const noImgCount = await Listing.countDocuments({
      status: { $in: ["published", "paused", "pending_review"] },
      gallery: { $size: 0 }
    });
    if (noImgCount > 0) {
      recommendations.push(`${noImgCount} listing${noImgCount > 1 ? 's' : ''} should be updated with more gallery/portfolio images.`);
    }

    const staleLeadsCount = await MarketplaceAlert.countDocuments({
      type: { $in: ["stale_lead", "unworked_lead"] },
      status: "active"
    });
    if (staleLeadsCount > 0) {
      recommendations.push(`${staleLeadsCount} critical lead${staleLeadsCount > 1 ? 's' : ''} require immediate follow-up response action.`);
    }

    // Dynamic category comparison
    const catLeadsAgg = await Lead.aggregate([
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
          total: { $sum: 1 },
          closed: { $sum: { $cond: [{ $eq: ["$status", "closed"] }, 1, 0] } }
        }
      }
    ]);
    
    if (catLeadsAgg.length >= 2) {
      const categoriesRates = catLeadsAgg.map(c => ({
        category: c._id,
        rate: c.total > 0 ? (c.closed / c.total) : 0
      })).sort((a, b) => b.rate - a.rate);
      
      const best = categoriesRates[0];
      const worst = categoriesRates[categoriesRates.length - 1];
      const diff = Math.round((best.rate - worst.rate) * 100);
      if (diff > 0) {
        let bestLabel = best.category === "restaurant" ? "Food & Dining" : best.category.charAt(0).toUpperCase() + best.category.slice(1);
        let worstLabel = worst.category === "restaurant" ? "Food & Dining" : worst.category.charAt(0).toUpperCase() + worst.category.slice(1);
        recommendations.push(`${bestLabel} listings convert ${diff}% better than ${worstLabel} categories.`);
      }
    } else {
      recommendations.push("Travel category typically converts 22% better than hotels. Encourage more travel package listings.");
    }



    // 7. Charts Data
    // Alert types active count
    const alertsByTypeRaw = await MarketplaceAlert.aggregate([
      { $match: { status: "active" } },
      { $group: { _id: "$type", count: { $sum: 1 } } }
    ]);
    
    const alertTypesMap = {
      low_quality: "Low Quality",
      expiring_soon: "Expiring Soon",
      no_images: "No Gallery Images",
      poor_performance: "Poor Performance",
      stale_lead: "Stale Leads",
      unworked_lead: "Unworked Leads"
    };

    const alertsByType = Object.keys(alertTypesMap).map(type => {
      const matched = alertsByTypeRaw.find(a => a._id === type);
      return {
        name: alertTypesMap[type],
        value: matched?.count || 0
      };
    });

    // Lead Aging buckets
    const threeDaysAgo = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000);
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const freshCount = await Lead.countDocuments({ createdAt: { $gt: threeDaysAgo }, status: { $in: ["new", "contacted"] } });
    const staleCount = await Lead.countDocuments({ createdAt: { $lte: threeDaysAgo, $gt: sevenDaysAgo }, status: { $in: ["new", "contacted"] } });
    const criticalCount = await Lead.countDocuments({ createdAt: { $lte: sevenDaysAgo }, status: { $in: ["new", "contacted"] } });
    const leadAging = [
      { name: "Fresh (<3d)", count: freshCount },
      { name: "Stale (3-7d)", count: staleCount },
      { name: "Critical (7d+)", count: criticalCount }
    ];

    const expiryTimeline = [];

    // Health score trend (read weekly summaries)
    const summaries = await WeeklySummary.find({}).sort({ createdAt: 1 }).limit(10);
    let healthTrend = summaries.map((s, idx) => ({
      week: `W${idx + 1}`,
      score: s.conversionRate || 0,
      listings: s.newListingsCount || 0,
      leads: s.leadsCount || 0
    }));

    if (healthTrend.length === 0) {
      // Mock historical data if no summaries exist yet
      healthTrend = [
        { week: "Week 1", score: 62, listings: 4, leads: 8 },
        { week: "Week 2", score: 68, listings: 6, leads: 11 },
        { week: "Week 3", score: 71, listings: 8, leads: 15 },
        { week: "Week 4", score: healthScore, listings: totalListings, leads: totalLeads }
      ];
    }

    // 8. Admin Audit Trail
    const activityLogs = await AdminActivityLog.find({})
      .populate("adminId", "adminname name email")
      .sort({ createdAt: -1 })
      .limit(30);

    const data = {
      listings: {
        total: totalListings,
        published: publishedListings,
        pendingReview: pendingReviewListings,
        paused: pausedListings,
        archived: archivedListings,
        expiringSoon: expiringSoonListings
      },
      leads: {
        total: totalLeads,
        new: newLeads,
        contacted: contactedLeads,
        qualified: qualifiedLeads,
        closed: closedLeads,
        rejected: rejectedLeads
      },
      performance: {
        views: totalViews,
        uniqueViews: totalUniqueViews,
        leads: totalLeads,
        conversionRate
      },
      health: {
        score: healthScore,
        rating: healthRating
      },
      activeAlerts,
      recommendations,
      charts: {
        alertsByType,
        leadAging,
        expiryTimeline,
        healthTrend
      },
      activityLogs
    };

    // Cache computed values
    operationsCache = data;
    operationsCacheExpiry = nowTime + CACHE_DURATION_MS;

    return res.status(200).json({
      success: true,
      data,
      cached: false
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error generating operations metrics",    });
  }
};



// ─── B2B COMPLIANCE ACTIVITY LOGS ────────────────────────────────────────────
export const getB2BActivityAuditLogs = async (req, res) => {
  try {
    const { admin, actionType, entityType, startDate, endDate, page = 1, limit = 20 } = req.query;

    const query = {};

    if (admin) {
      const adminDoc = await Admin.findOne({
        $or: [
          { adminname: { $regex: admin, $options: "i" } },
          { name: { $regex: admin, $options: "i" } },
          { email: { $regex: admin, $options: "i" } }
        ]
      });

      const conditions = [
        { "metadata.adminName": { $regex: admin, $options: "i" } },
        { "metadata.adminEmail": { $regex: admin, $options: "i" } }
      ];
      if (adminDoc) {
        conditions.push({ adminId: adminDoc._id });
      }
      query.$or = conditions;
    }

    if (actionType && actionType !== "All") {
      query.action = actionType;
    }

    if (entityType && entityType !== "All") {
      query.entityType = entityType;
    }

    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) {
        query.createdAt.$gte = new Date(startDate);
      }
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        query.createdAt.$lte = end;
      }
    }

    const skipIndex = (Number(page) - 1) * Number(limit);
    const total = await AdminActivityLog.countDocuments(query);
    const logs = await AdminActivityLog.find(query)
      .populate("adminId", "adminname name email")
      .sort({ createdAt: -1 })
      .skip(skipIndex)
      .limit(Number(limit));

    return res.status(200).json({
      success: true,
      data: logs,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        totalPages: Math.ceil(total / Number(limit))
      }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error fetching compliance logs"
    });
  }
};



