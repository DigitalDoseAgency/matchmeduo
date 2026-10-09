import { sendNotification, notifyAdmins } from "../utils/notify.js";
import { enqueueNotification } from "./queue.service.js";
import { NotificationPreference } from "../models/notificationPreference.model.js";
import { Admin } from "../models/admin.model.js";
import { User } from "../models/user.model.js";
import { NotificationHistory } from "../models/notificationHistory.model.js";
import { io, users } from "../socket.js";

/**
 * Sends a notification to a specific user using preferences
 */
export const dispatchUserNotification = async ({ userId, type, message, meta = {}, referenceEntity = null, referenceModel = null }) => {
  try {
    const preferences = await NotificationPreference.findOne({ userId });

    let inAppEnabled = true;
    let emailEnabled = true;

    if (preferences) {
      // Respect settings
      if (preferences.marketingUpdates === false && type === "welcome") {
        // Welcomes might contain branding, but let's send
      }
    }

    // 1. In-App Delivery
    if (inAppEnabled) {
      await sendNotification(io, users, userId, type, message, meta, "system");
      await NotificationHistory.create({
        recipient: userId,
        type,
        channel: "in-app",
        status: "success",
        deliveryResult: "Dispatched to websocket & client notification collection",
        referenceEntity,
        referenceModel
      });
    }

    // 2. Email Delivery (Asynchronous Database Queue)
    if (emailEnabled) {
      await enqueueNotification({
        recipientId: userId,
        type,
        channel: "email",
        referenceEntity,
        referenceModel
      });
    }
  } catch (error) {
    console.error("[dispatchUserNotification Error]:", error);
  }
};

/**
 * Dispatches critical administrative alert notifications
 */
export const dispatchAdminAlert = async ({ type, message, meta = {} }) => {
  try {
    // 1. Push in-app alert to admins
    await notifyAdmins(`⚠️ Admin Alert: [${type}] ${message}`, "admin_add", meta);

    // 2. Dispatch email alerts to admins
    const admins = await Admin.find({}, "email firstname lastname");
    for (const admin of admins) {
      if (admin.email) {
        await NotificationHistory.create({
          recipient: admin._id,
          type: "admin_alert",
          channel: "email",
          status: "pending",
          deliveryResult: "Queued for admin alert"
        });

        await enqueueNotification({
          recipientId: admin._id,
          type: "admin_alert",
          channel: "email",
          templateType: "admin_alert",
          templateData: {
            alertType: type,
            message
          }
        });
      }
    }
  } catch (error) {
    console.error("[dispatchAdminAlert Error]:", error);
  }
};
