import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import { ACCESS_TOKEN_SECRET } from "./utils/constant.js";
import Message from "./models/messages.model.js";
import { getAllMessages, getChat } from "./controllers/message.controller.js";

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

    socket.on("load_messages", async (otherUserId) => {
      const res = await getChat(socket.data.user_id, otherUserId);
      socket.emit("initial_messages", { res });
    });
    socket.on("send_message", async (data) => {
      const { receiver_id, message } = data;
      //  console.log(receiver_id, message);
      const storedmsg = new Message({
        senderId: socket.data.user_id,
        receiverId: receiver_id,
        message,
      });
      await storedmsg.save();
      const receiverSocketId = users.get(receiver_id);
      socket.to(receiverSocketId).emit("receive_message", {
        id: storedmsg._id,
        sender_id: socket.data.user_id,
        message,
        time: new Date(storedmsg.createdAt).toLocaleTimeString(["en-US"], {
          hour: "2-digit",
          minute: "2-digit",
        }),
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
