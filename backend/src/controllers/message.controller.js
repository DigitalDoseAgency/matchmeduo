import Message from "../models/messages.model.js";
import cron from "node-cron";

const sendMessage = (req, res) => {
  try {
    const { receiverId, message } = req.body;
    const { senderId } = req.user._id;
    const msg = new Message({
      senderId,
      receiverId,
      message,
    });
    msg.save();
    return res.status(201).json({
      message: "Message sent successfully",
      payload: msg,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Internal server error",
      error,
    });
  }
};
const getAllMessages = async (id) => {
  try {
    // console.log(senderId);
    const messages = await Message.find({
      $or: [{ senderId: id }, { receiverId: id }],
    });
    // console.log(messages);
    return messages;
  } catch (error) {
    console.log(error);
    return null;
  }
};
const getChat = async (user1Id, user2Id) => {
  try {
    const messages = await Message.find({
      $or: [
        { $and: [{ senderId: user1Id }, { receiverId: user2Id }] },
        { $and: [{ senderId: user2Id }, { receiverId: user1Id }] },
      ],
    });
    return messages;
  } catch (error) {
    console.log(error);
    return null;
  }
};

export { sendMessage, getAllMessages, getChat };

// Auto-delete messages older than 1 day - runs daily at midnight
cron.schedule("0 0 * * *", async () => {
  try {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const result = await Message.deleteMany({
      createdAt: { $lt: thirtyDaysAgo },
    });
    console.log(
      `Auto-deleted ${result.deletedCount} messages older than 1 day`,
    );
  } catch (error) {
    console.error("Error in auto-delete messages cron job:", error.message);
  }
});
