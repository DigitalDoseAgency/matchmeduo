import { Notification } from "../models/notification.model.js";

export async function sendNotification(io, users, userId, type, message, meta = {}) {
  const notification = await Notification.create({ userIds: [userId], type, message, meta });

  const socketId = users.get(userId.toString());
  if (socketId) {
    io.to(socketId).emit("notification:new", {
      _id: notification._id,
      type,
      message,
      meta,
      isRead: false,
      createdAt: notification.createdAt,
    });
  }
}
