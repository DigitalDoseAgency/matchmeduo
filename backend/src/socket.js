import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import { ACCESS_TOKEN_SECRET } from "./utils/constant.js";
import Message from "./models/messages.model.js";

import { getAllMessages, getChat } from "./controllers/message.controller.js";
import { TicketChat } from "./models/ticketChat.model.js";
import { getTicketChat } from "./controllers/ticketChat.controller.js";

const users = new Map();
export function connectSocket(httpServer) {
  const io = new Server(httpServer, {
    cors: { origin: "*", credentials: true },
  });
  const users = new Map();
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
    // console.log("a user connected", socket.id);

    // Broadcast online users
    io.emit("online_users", Array.from(users.keys()));

    socket.on("messages:load", async (otherUserId) => {
      const res = await getChat(socket.data.user_id, otherUserId);
      socket.emit("messages:initial", { res });
    });
    socket.on("chat-message:send", async (data) => {
      const { receiver_id, message } = data;
      //  console.log(receiver_id, message);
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

    socket.on("disconnect", () => {
      console.log("user disconnected", socket.id);
      users.delete(socket.data.user_id);

      // Broadcast updated online users
      io.emit("online_users", Array.from(users.keys()));
    });
  });
}
