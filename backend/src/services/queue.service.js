import { NotificationHistory } from "../models/notificationHistory.model.js";
import { sendEmail } from "./email.service.js";

/**
 * Enqueues a notification job.
 */
export const enqueueNotification = async ({ recipientId, type, channel, subject, templateType, templateData, referenceEntity = null, referenceModel = null }) => {
  try {
    // 1. Prevent duplicate logs within the last 5 minutes
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
    const exists = await NotificationHistory.findOne({
      recipient: recipientId,
      type,
      channel,
      createdAt: { $gte: fiveMinutesAgo }
    });

    if (exists) {
      console.log(`[Queue Service] De-duplicated notification of type ${type} for user ${recipientId}`);
      return exists;
    }

    // 2. Create Pending History Log
    const log = await NotificationHistory.create({
      recipient: recipientId,
      type,
      channel,
      status: "pending",
      referenceEntity,
      referenceModel,
    });

    // 3. Trigger worker process asynchronously
    processQueue().catch((err) => console.error("[Queue Service Process Error]:", err));

    return log;
  } catch (error) {
    console.error("[Enqueue Error]:", error);
    throw error;
  }
};

/**
 * Main queue processing worker loop.
 */
export const processQueue = async () => {
  try {
    // Find all pending logs or failed logs with less than 3 retries
    const pendingJobs = await NotificationHistory.find({
      status: { $in: ["pending", "failed"] },
      retryCount: { $lt: 3 }
    }).populate("recipient");

    if (pendingJobs.length === 0) return;

    console.log(`[Queue Worker] Processing ${pendingJobs.length} notification jobs...`);

    for (const job of pendingJobs) {
      if (!job.recipient || !job.recipient.email) {
        job.status = "failed";
        job.deliveryResult = "Error: Recipient has no valid email address";
        await job.save();
        continue;
      }

      try {
        if (job.channel === "email") {
          // Construct templates dynamically or pass down stored fields
          const result = await sendEmail({
            to: job.recipient.email,
            subject: `MatchMeDuo: ${job.type.replace(/_/g, ' ')}`,
            templateType: job.type,
            templateData: {
              name: `${job.recipient.firstname || ''} ${job.recipient.lastname || ''}`.trim() || "Traveler",
              message: `Update regarding your subscription lifecycle event: ${job.type}`
            },
            userId: job.recipient._id
          });

          job.status = "success";
          job.deliveryResult = result.method || "Delivered successfully";
        } else {
          // in-app notification processing (can bridge to websockets if needed)
          job.status = "success";
          job.deliveryResult = "Delivered to in-app notification feed";
        }
        await job.save();
      } catch (err) {
        job.retryCount += 1;
        job.deliveryResult = err.message || "Unknown delivery error";
        if (job.retryCount >= 3) {
          job.status = "failed";
        } else {
          job.status = "failed"; // stays failed but worker will retry since retryCount < 3
        }
        await job.save();
        console.error(`[Queue Worker] Retry #${job.retryCount} failed for job ID: ${job._id}. Error: ${err.message}`);
      }
    }
  } catch (error) {
    console.error("[Queue Worker Process Loop Error]:", error);
  }
};
