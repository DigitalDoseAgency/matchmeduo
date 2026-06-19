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

    try {
      const decoded = jwt.verify(token, ACCESS_TOKEN_SECRET);
      socket.data["user_id"] = decoded._id;
      users.set(decoded._id, socket.id);
      next();
    } catch (error) {
      next(new Error("Unauthorized"));
    }
  });

  io.on("connection", async (socket) => {
    console.log("Websocket connected");

    // Broadcast online users
    try {
      io.emit("online_users", Array.from(users.keys()));
    } catch (error) {
      console.error("Socket online_users emit error:", error);
    }

    socket.on("messages:load", async (otherUserId) => {
      try {
        const res = await getChat(socket.data.user_id, otherUserId);
        socket.emit("messages:initial", { res });
      } catch (error) {
        console.error("Socket messages:load error:", error);
      }
    });

    socket.on("chat-message:send", async (data) => {
      try {
        const { receiver_id, message } = data;
        const storedmsg = new Message({
          senderId: socket.data.user_id,
          receiverId: receiver_id,
          message,
        });
        await storedmsg.save();
        const receiverSocketId = users.get(receiver_id);
        if (receiverSocketId) {
          socket.to(receiverSocketId).emit("chat-message:receive", {
            id: storedmsg._id,
            sender_id: socket.data.user_id,
            message,
            time: storedmsg.createdAt,
          });
        }
      } catch (error) {
        console.error("Socket chat-message:send error:", error);
      }
    });

    //TicketChat Events
    socket.on("ticket-messages:load", async (otherUserId, ticketId) => {
      try {
        const res = await getTicketChat(
          socket.data.user_id,
          otherUserId,
          ticketId,
        );
        socket.emit("ticket-messages:initial", { res });
      } catch (error) {
        console.error("Socket ticket-messages:load error:", error);
      }
    });

    socket.on("ticket-message:send", async (data) => {
      try {
        const { receiver_id, message, ticket_id, imageUrl } = data;

        const storedmsg = new TicketChat({
          senderId: socket.data.user_id,
          receiverId: receiver_id,
          message,
          ticketId: ticket_id,
          image: imageUrl,
        });
        await storedmsg.save();
        const receiverSocketId = users.get(receiver_id.toString());
        if (!receiverSocketId) return;
        socket.to(receiverSocketId).emit("ticket-message:receive", {
          id: storedmsg._id,
          sender_id: socket.data.user_id,
          ticketId: storedmsg.ticketId,
          message,
          imageUrl: storedmsg.image,
          time: storedmsg.createdAt,
        });
      } catch (error) {
        console.error("Socket ticket-message:send error:", error);
      }
    });

    // Notification Events
    socket.on("notifications:load", async () => {
      try {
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
      } catch (error) {
        console.error("Socket notifications:load error:", error);
      }
    });

    socket.on("notifications:read", async (notificationId) => {
      try {
        await Notification.findByIdAndUpdate(notificationId, {
          $addToSet: { readBy: socket.data.user_id },
        });
      } catch (error) {
        console.error("Socket notifications:read error:", error);
      }
    });

    socket.on("notifications:read_all", async () => {
      try {
        await Notification.updateMany(
          { userIds: socket.data.user_id, readBy: { $ne: socket.data.user_id } },
          { $addToSet: { readBy: socket.data.user_id } }
        );
      } catch (error) {
        console.error("Socket notifications:read_all error:", error);
      }
    });

    socket.on("disconnect", () => {
      try {
        console.log("user disconnected", socket.id);
        users.delete(socket.data.user_id);

        // Broadcast updated online users
        io.emit("online_users", Array.from(users.keys()));
      } catch (error) {
        console.error("Socket disconnect error:", error);
      }
    });
  });
}
