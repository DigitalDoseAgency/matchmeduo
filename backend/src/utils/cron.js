import cron from "node-cron";
import Listing from "../models/listing.model.js";
import Lead from "../models/lead.model.js";
import { Admin } from "../models/admin.model.js";
import MarketplaceAlert from "../models/marketplaceAlert.model.js";
import WeeklySummary from "../models/weeklySummary.model.js";
import AdminActivityLog from "../models/adminActivityLog.model.js";
import CronLog from "../models/cronLog.model.js";
import SavedListing from "../models/savedListing.model.js";
import RecentlyViewed from "../models/recentlyViewed.model.js";
import { User } from "../models/user.model.js";
import { UserSubscriptions } from "../models/userSubscriptions.model.js";
import { Notification } from "../models/notification.model.js";
import { getRecommendedForYou } from "./personalizationHelper.js";
import { logAdminActivity } from "./activityLogger.js";
import { notifyAdmins, sendNotification } from "./notify.js";
import { io, users } from "../socket.js";
import { dispatchAdminAlert } from "../services/notification.service.js";

export const initCronJobs = () => {
  
  // Run daily at midnight: 0 0 * * *
  cron.schedule("0 0 * * *", async () => {
    const jobName = "daily_audit";
    try {
      const now = new Date();
      
      // 1. Audit active users for expired subscriptions
      const activeUsers = await User.find({ subscription: { $ne: null } }).populate("subscription");
      let expiredCount = 0;
      for (const user of activeUsers) {
        const sub = user.subscription;
        if (!sub || (sub.endDate && sub.endDate <= now)) {
          if (sub) {
            await UserSubscriptions.findByIdAndUpdate(sub._id, { status: "expired" });
            // Notify the user
            await sendNotification(
              io,
              users,
              user._id,
              "subscription_expired",
              "❌ Your premium travel buddy subscription has expired. Upgrade or renew to regain full access.",
              { subscriptionId: sub._id },
              "system"
            );
          }
          user.subscription = null;
          await user.save();
          expiredCount++;
          console.log(`[Cron] Subscription Expired: Unlinked expired subscription ID ${sub?._id} from user ${user._id}`);
        }
      }
      if (expiredCount > 0) {
        console.log(`[Cron] Expiry Check: Deactivated ${expiredCount} expired user subscriptions.`);
      }

      // 2. Expiry reminder notifications (warn users whose subscription expires in exactly 3 days)
      const threeDaysFromNowStart = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);
      threeDaysFromNowStart.setHours(0, 0, 0, 0);
      const threeDaysFromNowEnd = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);
      threeDaysFromNowEnd.setHours(23, 59, 59, 999);

      const expiringSubscriptions = await UserSubscriptions.find({
        endDate: { $gte: threeDaysFromNowStart, $lte: threeDaysFromNowEnd },
        status: { $in: ["success", "cancelled"] }
      });
      for (const sub of expiringSubscriptions) {
        await sendNotification(
          io,
          users,
          sub.user,
          "subscription_expiry_warning",
          "⚠️ Your premium subscription is expiring in 3 days. Renew now to avoid interruption!",
          { subscriptionId: sub._id },
          "system"
        );
      }
      // 4. Missing gallery images alerts (gallery count === 0)
      const noImagesListings = await Listing.find({
        status: { $in: ["published", "paused", "pending_review"] },
        gallery: { $size: 0 }
      });
      for (const listing of noImagesListings) {
        const exists = await MarketplaceAlert.findOne({
          listingId: listing._id,
          type: "no_images",
          status: "active"
        });
        if (!exists) {
          await MarketplaceAlert.create({
            listingId: listing._id,
            type: "no_images",
            message: `Listing "${listing.overview}" has no gallery portfolio images.`
          });
        }
      }

      // 5. Poor performance alert (views > 100 and leadCount === 0)
      const highViewsListings = await Listing.find({
        status: "published",
        views: { $gt: 100 }
      });
      for (const listing of highViewsListings) {
        const leadCount = await Lead.countDocuments({ listingId: listing._id });
        if (leadCount === 0) {
          const exists = await MarketplaceAlert.findOne({
            listingId: listing._id,
            type: "poor_performance",
            status: "active"
          });
          if (!exists) {
            await MarketplaceAlert.create({
              listingId: listing._id,
              type: "poor_performance",
              message: `Listing "${listing.overview}" has generated ${listing.views} views but 0 inquiries.`
            });
          }
        }
      }

      // 6. Stale Leads Warning (status "new" and older than 3 days)
      const threeDaysAgo = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000);
      const staleLeads = await Lead.find({
        status: "new",
        createdAt: { $lte: threeDaysAgo }
      });
      for (const lead of staleLeads) {
        const exists = await MarketplaceAlert.findOne({
          leadId: lead._id,
          type: "stale_lead",
          status: "active"
        });
        if (!exists) {
          await MarketplaceAlert.create({
            leadId: lead._id,
            type: "stale_lead",
            message: `Lead from "${lead.fullName}" has been unworked for more than 3 days.`
          });
          await notifyAdmins(
            `⚠️ Stale Lead Alert: Inquiry from "${lead.fullName}" has been waiting for 3+ days.`,
            "admin_add",
            { leadId: lead._id }
          );
        }
      }

      // 7. Unworked contacted leads warning (status "contacted" and older than 7 days)
      const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      const unworkedLeads = await Lead.find({
        status: "contacted",
        createdAt: { $lte: sevenDaysAgo }
      });
      for (const lead of unworkedLeads) {
        const exists = await MarketplaceAlert.findOne({
          leadId: lead._id,
          type: "unworked_lead",
          status: "active"
        });
        if (!exists) {
          await MarketplaceAlert.create({
            leadId: lead._id,
            type: "unworked_lead",
            message: `Lead from "${lead.fullName}" has been in contacted status for more than 7 days.`
          });
          await notifyAdmins(
            `⚠️ Unworked contacted Lead Alert: Lead from "${lead.fullName}" needs advancement/closing.`,
            "admin_add",
            { leadId: lead._id }
          );
        }
      }

      // 8. Data Retention Cleanups
      // Activity Logs: Purge logs older than 30 days
      const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      const activityPurge = await AdminActivityLog.deleteMany({ createdAt: { $lte: thirtyDaysAgo } });
      console.log(`[Cron] Retention Cleanup: Purged ${activityPurge.deletedCount} admin activity logs older than 30 days.`);

      // Alerts: Purge resolved alerts older than 6 months (180 days)
      const sixMonthsAgo = new Date(Date.now() - 180 * 24 * 60 * 60 * 1000);
      const alertsPurge = await MarketplaceAlert.deleteMany({
        status: "resolved",
        updatedAt: { $lte: sixMonthsAgo }
      });
      console.log(`[Cron] Retention Cleanup: Purged ${alertsPurge.deletedCount} resolved alerts older than 6 months.`);
      
      // 9. Re-Engagement: Recently Viewed Reminder (no inquiry in 7 days)
      const reEngagementWindowDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      const recentViews = await RecentlyViewed.find({
        viewedAt: { $lte: reEngagementWindowDate }
      }).populate("listingId");

      for (const view of recentViews) {
        if (!view.listingId || !view.userId) continue;

        const hasInquiry = await Lead.exists({ userId: view.userId, listingId: view.listingId._id });
        if (!hasInquiry) {
          const alreadyNotified = await Notification.exists({
            userIds: view.userId,
            type: "recently_viewed_reminder",
            "meta.listingId": view.listingId._id
          });

          if (!alreadyNotified) {
            const listingTitle = view.listingId.overview || "Travel Deal";
            await sendNotification(
              io,
              users,
              view.userId,
              "recently_viewed_reminder",
              `✈️ Thinking about your next trip? You recently viewed "${listingTitle}". Send an inquiry today to get started!`,
              { listingId: view.listingId._id },
              "listings"
            );
          }
        }
      }

      // 10. Re-Engagement: Saved Listing Reminder (no inquiry in 14 days)
      const fourteenDaysAgo = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000);
      const savedListings = await SavedListing.find({
        createdAt: { $lte: fourteenDaysAgo }
      }).populate("listingId");

      for (const save of savedListings) {
        if (!save.listingId || !save.userId) continue;

        const hasInquiry = await Lead.exists({ userId: save.userId, listingId: save.listingId._id });
        if (!hasInquiry) {
          const alreadyNotified = await Notification.exists({
            userIds: save.userId,
            type: "saved_listing_reminder",
            "meta.listingId": save.listingId._id
          });

          if (!alreadyNotified) {
            const listingTitle = save.listingId.overview || "Saved Deal";
            await sendNotification(
              io,
              users,
              save.userId,
              "saved_listing_reminder",
              `🌟 Don't miss out! Your saved deal "${listingTitle}" is waiting. Send an inquiry to plan your travel!`,
              { listingId: save.listingId._id },
              "listings"
            );
          }
        }
      }

      // 11. Win-Back Automation: Dormant users (idle 30+ days)
      const dormantUsers = await User.find({ userSegment: "Dormant" });
      const last30d = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

      for (const user of dormantUsers) {
        const recentWinBack = await Notification.exists({
          userIds: user._id,
          type: "win_back_automation",
          createdAt: { $gte: last30d }
        });

        if (!recentWinBack) {
          const recs = await getRecommendedForYou(user._id, 3);
          const recIds = recs.map(r => r._id);

          await sendNotification(
            io,
            users,
            user._id,
            "win_back_automation",
            `👋 We miss you! We've selected some new deals just for you. Plus, invite a travel buddy and earn +25 points!`,
            { recommendedListingIds: recIds },
            "system"
          );
        }
      }

      // Log successful cron job execution
      await CronLog.create({ jobName, status: "success" });
    } catch (error) {
      await CronLog.create({ jobName, status: "failure", error: error.message });
      await dispatchAdminAlert({
        type: "cron_failure",
        message: `Cron job daily_audit failed: ${error.message}`
      });
    }
  });

  // Run weekly: 0 0 * * 0 (Sunday midnight)
  cron.schedule("0 0 * * 0", async () => {
    const jobName = "weekly_summary";
    try {
      const now = new Date();
      const weekStart = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      
      const newListingsCount = await Listing.countDocuments({ createdAt: { $gte: weekStart } });
      const leadsCount = await Lead.countDocuments({ createdAt: { $gte: weekStart } });
      const closedLeadsCount = await Lead.countDocuments({ status: "closed", updatedAt: { $gte: weekStart } });
      const conversionRate = leadsCount > 0 ? Math.round((closedLeadsCount / leadsCount) * 100) : 0;
      
      const topListingsRaw = await Listing.find({})
        .sort({ views: -1 })
        .limit(5);
        
      const topListings = [];
      for (const listing of topListingsRaw) {
        const leads = await Lead.countDocuments({ listingId: listing._id });
        topListings.push({
          listingId: listing._id,
          overview: listing.overview,
          views: listing.views || 0,
          leads
        });
      }
      
      await WeeklySummary.create({
        weekStart,
        weekEnd: now,
        newListingsCount,
        leadsCount,
        closedLeadsCount,
        conversionRate,
        topListings
      });

      await CronLog.create({ jobName, status: "success" });
    } catch (error) {
      await CronLog.create({ jobName, status: "failure", error: error.message });
      await dispatchAdminAlert({
        type: "cron_failure",
        message: `Cron job weekly_summary failed: ${error.message}`
      });
    }
  });


};

