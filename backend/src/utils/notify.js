import { Notification } from "../models/notification.model.js";
import { Admin } from "../models/admin.model.js";
import { io, users } from "../socket.js";
import { NotificationPreference } from "../models/notificationPreference.model.js";

/**
 * Pushes a notification to a specific user/session (backward compatibility).
 */
export async function sendNotification(ioInstance, usersMap, userId, type, message, meta = {}, category = "system") {
  try {
    // Check preferences
    const preferences = await NotificationPreference.findOne({ userId });
    if (preferences) {
      let isEnabled = true;
      if (category === "listings" && !preferences.savedListingAlerts) isEnabled = false;
      if (category === "reviews" && !preferences.reviewAlerts) isEnabled = false;
      if (category === "referrals" && !preferences.referralAlerts) isEnabled = false;
      if (category === "rewards" && !preferences.achievementAlerts) isEnabled = false;
      if (category === "community" && !preferences.communityAlerts) isEnabled = false;
      if ((category === "marketplace" || category === "system") && !preferences.marketingUpdates) {
        if (meta?.isMarketing) isEnabled = false;
      }
      if (!isEnabled) {
        return; // User has disabled this category of notifications
      }
    }

    const notification = await Notification.create({ userIds: [userId], type, category, message, meta });

    const socketId = usersMap.get(userId.toString());
    if (socketId) {
      ioInstance.to(socketId).emit("notification:new", {
        _id: notification._id,
        type,
        category,
        message,
        meta,
        isRead: false,
        createdAt: notification.createdAt,
      });
    }
  } catch (error) {
    console.error("Error in sendNotification:", error);
  }
}

/**
 * Audit and notify all administrators immediately of critical marketplace developments.
 * Creates a notification record for all admins and attempts to broadcast via websocket.
 * 
 * @param {string} message - Notification text
 * @param {string} [type] - Enum code (defaults to "admin_add")
 * @param {Object} [meta] - Context details (e.g. listingId, leadId)
 */
export async function notifyAdmins(message, type = "admin_add", meta = {}) {
  try {
    const admins = await Admin.find({}, "_id");
    const adminIds = admins.map((admin) => admin._id);
    if (adminIds.length === 0) return;

    // Create the DB notification record
    const notification = await Notification.create({
      userIds: adminIds,
      type,
      message,
      meta,
    });

    // If socket server is initialized, push real-time alerts
    if (io) {
      const payload = {
        _id: notification._id,
        type,
        message,
        meta,
        isRead: false,
        createdAt: notification.createdAt,
      };

      adminIds.forEach((adminId) => {
        const socketId = users.get(adminId.toString());
        if (socketId) {
          io.to(socketId).emit("notification:new", payload);
        }
      });
    }
  } catch (error) {
    console.error("Failed to send admin notification:", error);
  }
}
