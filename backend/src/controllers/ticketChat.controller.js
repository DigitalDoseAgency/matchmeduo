import { TicketChat } from "../models/ticketChat.model.js";
import cron from "node-cron";
import fs from "fs";
import path from "path";

export const uploadFile = async (req, res) => {
  try {
    // const { ticketId, message, senderId, receiverId } = req.body;

    if (!req.file || !req.file.path) {
      return res.status(400).json({ success: false, message: "No file uploaded" });
    }
    const file = req.file.path;
    return res.status(200).json({ success: true, file });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const getTicketChat = async (user1Id, user2Id, ticketId) => {
  try {
    const messages = await TicketChat.find({
      $and: [
        { ticketId: ticketId },
        {
          $or: [
            { $and: [{ senderId: user1Id }, { receiverId: user2Id }] },
            { $and: [{ senderId: user2Id }, { receiverId: user1Id }] },
          ],
        },
      ],
    });
    return messages;
  } catch (error) {
    console.log(error);
    return null;
  }
};

// Cron job to delete messages older than 30 days

cron.schedule("0 0 * * *", async () => {
  try {
    console.log("Running message cleanup cron job...");

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    // Find messages older than 30 days
    const oldMessages = await TicketChat.find({
      createdAt: { $lt: thirtyDaysAgo },
    });

    console.log(`Found ${oldMessages.length} messages older than 30 days`);

    // Delete images from server
    for (const message of oldMessages) {
      if (message.image) {
        const imagePath = message.image;

        // Check if file exists and delete it
        if (fs.existsSync(imagePath)) {
          fs.unlinkSync(imagePath);
          console.log(`Deleted image: ${imagePath}`);
        }
      }
    }

    // Delete messages from database
    const result = await TicketChat.deleteMany({
      createdAt: { $lt: thirtyDaysAgo },
    });

    console.log(`Deleted ${result.deletedCount} messages older than 30 days`);
  } catch (error) {
    console.error("Error in message cleanup cron job:", error);
  }
});
