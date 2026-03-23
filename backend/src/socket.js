import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import { ACCESS_TOKEN_SECRET } from "./utils/constant.js";
import Message from "./models/messages.model.js";

import { getAllMessages, getChat } from "./controllers/message.controller.js";
import { TicketChat } from "./models/ticketChat.model.js";
import { getTicketChat } from "./controllers/ticketChat.controller.js";
import { Notification } from "./models/notification.model.js";

export let io;
export const users = new Map();

export function connectSocket(httpServer) {
  io = new Server(httpServer, {
    cors: { origin: "*", credentials: true },
  });
  console.log("socket running");
  io.use((socket, next) => {
    const token = socket.handshake.auth.token;
    if (!token) {
      next(new Error("Unauthorized"));
      return;
    }

    const decoded = jwt.decode(token, ACCESS_TOKEN_SECRET);
    if (!decoded) {
      next(new Error("Unauthorized"));
      return;
    }

    socket.data["user_id"] = decoded._id;
    users.set(decoded._id, socket.id);
    next();
  });

  io.on("connection", async (socket) => {
    console.log("Websocket connected");

    // Broadcast online users
    io.emit("online_users", Array.from(users.keys()));

    socket.on("messages:load", async (otherUserId) => {
      const res = await getChat(socket.data.user_id, otherUserId);
      socket.emit("messages:initial", { res });
    });
    socket.on("chat-message:send", async (data) => {
      const { receiver_id, message } = data;
      const storedmsg = new Message({
        senderId: socket.data.user_id,
        receiverId: receiver_id,
        message,
      });
      await storedmsg.save();
      const receiverSocketId = users.get(receiver_id);
      socket.to(receiverSocketId).emit("chat-message:receive", {
        id: storedmsg._id,
        sender_id: socket.data.user_id,
        message,
        time: storedmsg.createdAt,
      });
    });

    //TicketChat Events
    socket.on("ticket-messages:load", async (otherUserId, ticketId) => {
      const res = await getTicketChat(
        socket.data.user_id,
        otherUserId,
        ticketId,
      );
      socket.emit("ticket-messages:initial", { res });
    });
    socket.on("ticket-message:send", async (data) => {
      const { receiver_id, message, ticket_id, imageUrl } = data;

      const storedmsg = new TicketChat({
        senderId: socket.data.user_id,
        receiverId: receiver_id,
        message,
        ticketId: ticket_id,
        image: imageUrl,
      });
      await storedmsg.save();
      const receiverSocketId = users.get(receiver_id);
      if (!receiverSocketId) return;
      socket.to(receiverSocketId).emit("ticket-message:receive", {
        id: storedmsg._id,
        sender_id: socket.data.user_id,
        ticketId: storedmsg.ticketId,
        message,
        image: storedmsg.image,
        time: storedmsg.createdAt,
      });
    });

    // Notification Events
    socket.on("notifications:load", async () => {
      const userId = socket.data.user_id;
      const notifications = await Notification.find({ userIds: userId })
        .sort({ createdAt: -1 })
        .limit(30);
      const mapped = notifications.map((n) => ({
        _id: n._id,
        type: n.type,
        message: n.message,
        meta: n.meta,
        isRead: n.readBy.some((id) => id.toString() === userId.toString()),
        createdAt: n.createdAt,
      }));
      socket.emit("notifications:initial", mapped);
    });

    socket.on("notifications:read", async (notificationId) => {
      await Notification.findByIdAndUpdate(notificationId, {
        $addToSet: { readBy: socket.data.user_id },
      });
    });

    socket.on("notifications:read_all", async () => {
      await Notification.updateMany(
        { userIds: socket.data.user_id, readBy: { $ne: socket.data.user_id } },
        { $addToSet: { readBy: socket.data.user_id } }
      );
    });

    socket.on("disconnect", () => {
      console.log("user disconnected", socket.id);
      users.delete(socket.data.user_id);

      // Broadcast updated online users
      io.emit("online_users", Array.from(users.keys()));
    });
  });
}
