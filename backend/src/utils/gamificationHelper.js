import mongoose from "mongoose";
import crypto from "crypto";
import { User } from "../models/user.model.js";
import SavedListing from "../models/savedListing.model.js";
import RecentlyViewed from "../models/recentlyViewed.model.js";
import Review from "../models/review.model.js";
import Lead from "../models/lead.model.js";
import { Notification } from "../models/notification.model.js";
import Activity from "../models/activity.model.js";
import { updateUserEngagementScore } from "./engagementHelper.js";

/**
 * Generates a unique, high-trust referral code for a user (e.g. MDUO-XXXXXX)
 */
export const generateUniqueReferralCode = async () => {
  let code = "";
  let exists = true;
  while (exists) {
    const rand = crypto.randomBytes(3).toString("hex").toUpperCase();
    code = `MDUO-${rand}`;
    const user = await User.findOne({ referralCode: code });
    if (!user) {
      exists = false;
    }
  }
  return code;
};

/**
 * Awards rewardPoints to a user and logs an event notification.
 */
export const awardPoints = async (userId, eventType) => {
  const pointsMap = {
    REGISTRATION: 10,
    SAVE_LISTING: 2,
    SUBMIT_LEAD: 10,
    APPROVED_REVIEW: 15,
    REFERRAL_ACTIVATION: 25
  };
  const points = pointsMap[eventType] || 0;
  if (points === 0) return;

  try {
    const user = await User.findById(userId);
    if (!user) return;

    user.rewardPoints = (user.rewardPoints || 0) + points;
    await user.save();

    await calculateUserReputation(userId);

    await Notification.create({
      userIds: [userId],
      type: "points_earned",
      category: "rewards",
      message: `🎉 You earned +${points} points for: ${eventType.toLowerCase().replace(/_/g, " ")}!`,
      meta: { eventType, points }
    });

    await updateUserEngagementScore(userId);
  } catch (error) {
    console.error("Error awarding points:", error);
  }
};

/**
 * Checks B2B milestones and unlocks user achievements dynamically.
 */
export const checkAndUnlockAchievements = async (userId) => {
  try {
    const user = await User.findById(userId);
    if (!user) return;

    const achievementsToUnlock = [];
    const currentAchievements = user.achievements || [];

    // 1. Explorer: Viewed 10 listings
    if (!currentAchievements.includes("Explorer")) {
      const viewsCount = await RecentlyViewed.countDocuments({ userId });
      if (viewsCount >= 10) {
        achievementsToUnlock.push("Explorer");
      }
    }

    // 2. Collector: Saved 10 listings
    if (!currentAchievements.includes("Collector")) {
      const savesCount = await SavedListing.countDocuments({ userId });
      if (savesCount >= 10) {
        achievementsToUnlock.push("Collector");
      }
    }

    // 3. Reviewer: Published 5 reviews
    if (!currentAchievements.includes("Reviewer")) {
      const reviewsCount = await Review.countDocuments({ userId, status: "approved" });
      if (reviewsCount >= 5) {
        achievementsToUnlock.push("Reviewer");
      }
    }

    // 4. Planner: Submitted 5 inquiries
    if (!currentAchievements.includes("Planner")) {
      const leadsCount = await Lead.countDocuments({ userId });
      if (leadsCount >= 5) {
        achievementsToUnlock.push("Planner");
      }
    }

    // 5. Ambassador: Referred 3 active users (disabled as referrals are removed)
    if (!currentAchievements.includes("Ambassador")) {
      const activeReferralsCount = 0;
      if (activeReferralsCount >= 3) {
        achievementsToUnlock.push("Ambassador");
      }
    }

    if (achievementsToUnlock.length > 0) {
      user.achievements = [...currentAchievements, ...achievementsToUnlock];
      await user.save();

      // Trigger achievement notifications and activities
      for (const ach of achievementsToUnlock) {
        await Notification.create({
          userIds: [userId],
          type: "achievement_unlocked",
          category: "rewards",
          message: `🏆 Achievement Unlocked: You are now an ${ach}!`,
          meta: { achievement: ach }
        });
        await logUserActivity(userId, "achievement_unlocked", `🏆 Achievement Unlocked: ${ach}!`, { achievement: ach });
      }
      await calculateUserReputation(userId);
    }
  } catch (error) {
    console.error("Error checking achievements:", error);
  }
};

/**
 * Activates a pending/registered referral upon referred user action.
 * (Stubbed out as referrals database collection is deleted)
 */
export const triggerReferralActivation = async (userId) => {
  // No-op
};

/**
 * Logs a new user activity to the database feed.
 */
export const logUserActivity = async (userId, type, message, meta = {}) => {
  try {
    await Activity.create({ userId, type, message, meta });
  } catch (error) {
    console.error("Error logging user activity:", error);
  }
};

/**
 * Calculates and updates user's reputation score (0 - 1000) automatically.
 */
export const calculateUserReputation = async (userId) => {
  try {
    const user = await User.findById(userId);
    if (!user) return 0;

    let score = 0;

    // 1. Approved Reviews: +20 points each
    const approvedReviews = await Review.find({ userId, status: "approved" });
    score += approvedReviews.length * 20;

    // 2. Helpful Votes Received: +10 points each
    const helpfulVotesCount = approvedReviews.reduce((sum, review) => sum + (review.helpfulCount || 0), 0);
    score += helpfulVotesCount * 10;

    // 3. Achievements: +50 points each
    const achievementsCount = user.achievements?.length || 0;
    score += achievementsCount * 50;

    // 4. Referral Activations: +100 points each (disabled)
    const activeReferralsCount = 0;
    score += activeReferralsCount * 100;

    // 5. Completed Inquiries: +30 points each
    const completedLeadsCount = await Lead.countDocuments({ userId, status: "closed" });
    score += completedLeadsCount * 30;

    const finalScore = Math.min(1000, Math.max(0, score));

    // Check milestones and notify
    const oldScore = user.reputationScore || 0;
    const milestones = [100, 250, 500, 750, 1000];
    for (const mil of milestones) {
      if (oldScore < mil && finalScore >= mil) {
        await Notification.create({
          userIds: [userId],
          type: "reputation_milestone",
          category: "community",
          message: `⭐ Reputation Milestone: You've reached a reputation score of ${mil}!`,
          meta: { score: mil }
        });
      }
    }

    user.reputationScore = finalScore;
    await user.save();

    return finalScore;
  } catch (error) {
    console.error("Error calculating reputation score:", error);
    return 0;
  }
};

/**
 * Generates a unique indexable username slug from firstname and lastname.
 */
export const generateUniqueUsername = async (firstname, lastname) => {
  const base = `${firstname}-${lastname}`
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]/g, "-")
    .replace(/-+/g, "-");
  let slug = base;
  let exists = true;
  let count = 0;
  while (exists) {
    const user = await User.findOne({ username: slug });
    if (!user) {
      exists = false;
    } else {
      count++;
      slug = `${base}-${count}`;
    }
  }
  return slug;
};
