import { User } from "../models/user.model.js";
import { Notification } from "../models/notification.model.js";
import { NotificationPreference } from "../models/notificationPreference.model.js";
import { io, users } from "../socket.js";

export const broadcastNotification = async (req, res) => {
  try {
    const { message, meta = {}, category = "system" } = req.body;
    if (!message) {
      return res.status(400).json({ message: "Message is required" });
    }

    const allUsers = await User.find({}, "_id");
    const userIds = allUsers.map((u) => u._id);

    const notification = await Notification.create({
      userIds,
      type: "admin_add",
      category,
      message,
      meta,
    });

    const payload = {
      _id: notification._id,
      type: "admin_add",
      category,
      message,
      meta,
      isRead: false,
      createdAt: notification.createdAt,
    };
    userIds.forEach((uid) => {
      const socketId = users.get(uid.toString());
      if (socketId) io.to(socketId).emit("notification:new", payload);
    });

    return res
      .status(201)
      .json({ message: "Notification sent", data: notification });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const getAdminNotifications = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const pageNum = Number(page);
    const limitNum = Number(limit);

    const query = { type: "admin_add" };

    const total = await Notification.countDocuments(query);
    const notifications = await Notification.find(query)
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .lean();

    return res.status(200).json({
      success: true,
      data: notifications,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum)
      }
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const deleteNotification = async (req, res) => {
  try {
    const { id } = req.params;
    await Notification.findByIdAndDelete(id);

    return res.status(200).json({ message: "Notification deleted" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// ─── CLIENT NOTIFICATION ENDPOINTS ───────────────────────────────────────────

export const getUserNotifications = async (req, res) => {
  try {
    const userId = req.user._id;
    const { category, startDate, endDate, archived = "false", page = 1, limit = 20 } = req.query;

    const pageNum = Number(page);
    const limitNum = Number(limit);

    // Query notifications directed to the user that they haven't deleted
    const query = {
      userIds: userId,
      deletedBy: { $ne: userId }
    };

    if (category) {
      query.category = category;
    }

    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    if (archived === "true") {
      query.archivedBy = userId;
    } else {
      query.archivedBy = { $ne: userId };
    }

    const total = await Notification.countDocuments(query);
    const notifications = await Notification.find(query)
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum);

    const mapped = notifications.map((n) => ({
      _id: n._id,
      type: n.type,
      category: n.category,
      message: n.message,
      meta: n.meta,
      isRead: n.readBy.some((id) => id.toString() === userId.toString()),
      isArchived: n.archivedBy.some((id) => id.toString() === userId.toString()),
      createdAt: n.createdAt,
    }));

    return res.status(200).json({
      success: true,
      data: mapped,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum)
      }
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const markNotificationRead = async (req, res) => {
  try {
    const userId = req.user._id;
    const { id } = req.params;

    const notification = await Notification.findOneAndUpdate(
      { _id: id, userIds: userId },
      { $addToSet: { readBy: userId } },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({ message: "Notification not found" });
    }

    return res.status(200).json({ success: true, message: "Notification marked read" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const markAllNotificationsRead = async (req, res) => {
  try {
    const userId = req.user._id;

    await Notification.updateMany(
      { userIds: userId, readBy: { $ne: userId } },
      { $addToSet: { readBy: userId } }
    );

    return res.status(200).json({ success: true, message: "All notifications marked read" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const archiveNotification = async (req, res) => {
  try {
    const userId = req.user._id;
    const { id } = req.params;

    const notification = await Notification.findOneAndUpdate(
      { _id: id, userIds: userId },
      { $addToSet: { archivedBy: userId } },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({ message: "Notification not found" });
    }

    return res.status(200).json({ success: true, message: "Notification archived" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const deleteUserNotification = async (req, res) => {
  try {
    const userId = req.user._id;
    const { id } = req.params;

    const notification = await Notification.findOneAndUpdate(
      { _id: id, userIds: userId },
      { $addToSet: { deletedBy: userId } },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({ message: "Notification not found" });
    }

    // Clean up DB if no users left on this notification
    if (notification.userIds.length === 1 && notification.deletedBy.length === 1) {
      await Notification.findByIdAndDelete(id);
    }

    return res.status(200).json({ success: true, message: "Notification deleted" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// ─── NOTIFICATION PREFERENCE ENDPOINTS ───────────────────────────────────────

export const getPreferences = async (req, res) => {
  try {
    const userId = req.user._id;
    let pref = await NotificationPreference.findOne({ userId });
    if (!pref) {
      pref = await NotificationPreference.create({ userId });
    }
    return res.status(200).json({ success: true, data: pref });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const updatePreferences = async (req, res) => {
  try {
    const userId = req.user._id;
    const {
      savedListingAlerts,
      reviewAlerts,
      referralAlerts,
      achievementAlerts,
      communityAlerts,
      marketingUpdates
    } = req.body;

    const updated = await NotificationPreference.findOneAndUpdate(
      { userId },
      {
        $set: {
          savedListingAlerts,
          reviewAlerts,
          referralAlerts,
          achievementAlerts,
          communityAlerts,
          marketingUpdates
        }
      },
      { new: true, upsert: true }
    );

    return res.status(200).json({ success: true, data: updated, message: "Preferences updated" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};
