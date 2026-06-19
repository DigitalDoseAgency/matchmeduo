import { User } from "../models/user.model.js";
import { Notification } from "../models/notification.model.js";
import { io, users } from "../socket.js";

export const broadcastNotification = async (req, res) => {
  try {
    const { message, meta = {} } = req.body;
    if (!message) {
      return res.status(400).json({ message: "Message is required" });
    }

    const allUsers = await User.find({}, "_id");
    const userIds = allUsers.map((u) => u._id);

    const notification = await Notification.create({
      userIds,
      type: "admin_add",
      message,
      meta,
    });

    const payload = {
      _id: notification._id,
      type: "admin_add",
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
    const notifications = await Notification.find({ type: "admin_add" }).sort({
      createdAt: -1,
    });

    return res.status(200).json({ data: notifications });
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
