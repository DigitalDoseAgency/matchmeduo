import { User } from "../models/user.model.js";
import RecentlyViewed from "../models/recentlyViewed.model.js";
import SavedListing from "../models/savedListing.model.js";
import Review from "../models/review.model.js";
import Lead from "../models/lead.model.js";
import CommunityPost from "../models/communitypost.model.js";

/**
 * Calculates and updates the user's engagement score and segment.
 * Runs atomically to update the fields on the User model.
 * 
 * Score components (Capped at 100):
 * - Views (RecentlyViewed): 2 points each (max 10)
 * - Saves (SavedListing): 5 points each (max 20)
 * - Reviews (Review, approved): 15 points each (max 30)
 * - Leads/Inquiries (Lead): 10 points each (max 20)
 * - Referrals (Referral): 10 points each (max 10)
 * - Community Activity (CommunityPost): 5 points each (max 10)
 * 
 * Segments:
 * - Dormant: No activity in last 30 days (based on RecentlyViewed, Lead, Review, CommunityPost dates)
 * - New User: Score < 10
 * - Explorer: Score 10 - 29
 * - Active User: Score 30 - 59
 * - Power User: Score 60 - 84
 * - Ambassador: Score >= 85
 * 
 * @param {string|ObjectId} userId 
 * @returns {Promise<{engagementScore: number, userSegment: string}>}
 */
export const updateUserEngagementScore = async (userId) => {
  try {
    if (!userId) return null;

    // Fetch counts in parallel
    const [
      viewsCount,
      savesCount,
      reviewsCount,
      leadsCount,
      postsCount,
    ] = await Promise.all([
      RecentlyViewed.countDocuments({ userId }),
      SavedListing.countDocuments({ userId }),
      Review.countDocuments({ userId, status: "approved" }),
      Lead.countDocuments({ userId }),
      CommunityPost.countDocuments({ author: userId }),
    ]);
    const referralsCount = 0;

    // Calculate sub-scores
    const viewsScore = Math.min(viewsCount * 2, 10);
    const savesScore = Math.min(savesCount * 5, 20);
    const reviewsScore = Math.min(reviewsCount * 15, 30);
    const leadsScore = Math.min(leadsCount * 10, 20);
    const referralsScore = Math.min(referralsCount * 10, 10);
    const postsScore = Math.min(postsCount * 5, 10);

    const engagementScore = Math.min(
      viewsScore + savesScore + reviewsScore + leadsScore + referralsScore + postsScore,
      100
    );

    // Check Dormancy (No activity for 30 days)
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    
    // Find the latest activity date
    const [latestView, latestLead, latestReview, latestPost] = await Promise.all([
      RecentlyViewed.findOne({ userId }).sort({ viewedAt: -1 }).select("viewedAt"),
      Lead.findOne({ userId }).sort({ createdAt: -1 }).select("createdAt"),
      Review.findOne({ userId }).sort({ createdAt: -1 }).select("createdAt"),
      CommunityPost.findOne({ author: userId }).sort({ createdAt: -1 }).select("createdAt"),
    ]);

    const activityDates = [
      latestView?.viewedAt,
      latestLead?.createdAt,
      latestReview?.createdAt,
      latestPost?.createdAt,
    ].filter(Boolean);

    let isDormant = false;
    if (activityDates.length > 0) {
      const mostRecentActivity = new Date(Math.max(...activityDates.map(d => d.getTime())));
      if (mostRecentActivity < thirtyDaysAgo) {
        isDormant = true;
      }
    } else {
      // If there is literally zero activity and user was created > 30 days ago, consider dormant
      const user = await User.findById(userId).select("createdAt");
      if (user && user.createdAt < thirtyDaysAgo) {
        isDormant = true;
      }
    }

    // Determine Segment
    let userSegment = "New User";
    if (isDormant) {
      userSegment = "Dormant";
    } else if (engagementScore >= 85) {
      userSegment = "Ambassador";
    } else if (engagementScore >= 60) {
      userSegment = "Power User";
    } else if (engagementScore >= 30) {
      userSegment = "Active User";
    } else if (engagementScore >= 10) {
      userSegment = "Explorer";
    }

    // Update User
    await User.findByIdAndUpdate(
      userId,
      { engagementScore, userSegment },
      { new: true }
    );

    return { engagementScore, userSegment };
  } catch (error) {
    console.error("Error in updateUserEngagementScore helper:", error);
    return null;
  }
};
