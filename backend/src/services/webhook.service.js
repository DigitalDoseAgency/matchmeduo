import crypto from "crypto";
import { WebhookLog } from "../models/webhookLog.model.js";

/**
 * Generates a consistent hash for JSON payloads.
 * @param {object} payload 
 * @returns {string}
 */
export const generatePayloadHash = (payload) => {
  const data = typeof payload === "string" ? payload : JSON.stringify(payload);
  return crypto.createHash("sha256").update(data).digest("hex");
};

/**
 * Validates webhook idempotency by searching for duplicate events.
 * If event is new, registers a "pending" log record.
 * @param {string} provider 
 * @param {string} eventId 
 * @param {object} payload 
 * @returns {Promise<{ isDuplicate: boolean, log: any }>}
 */
export const validateIdempotency = async (provider, eventId, payload) => {
  const hash = generatePayloadHash(payload);

  // Check database for existing log
  const existingLog = await WebhookLog.findOne({ provider, eventId });

  if (existingLog) {
    if (existingLog.processingStatus === "processed" || existingLog.processingStatus === "ignored") {
      console.log(`[Idempotency Check] Duplicate event detected for provider: ${provider}, eventId: ${eventId}. Current status: ${existingLog.processingStatus}`);
      return { isDuplicate: true, log: existingLog };
    }
    // If it failed or is pending, we allow processing again
    console.log(`[Idempotency Check] Retry event detected for provider: ${provider}, eventId: ${eventId}. Retrying processing.`);
    return { isDuplicate: false, log: existingLog };
  }

  // Create new log record in pending state
  const log = await WebhookLog.create({
    provider,
    eventId,
    eventType: payload.event || payload.event_type || "unknown",
    payloadHash: hash,
    rawPayload: payload,
    processingStatus: "pending",
  });

  return { isDuplicate: false, log };
};

/**
 * Updates the processing status and results of a webhook log.
 * @param {string} provider 
 * @param {string} eventId 
 * @param {string} status 
 * @param {string} result 
 * @param {object} metadata 
 * @returns {Promise<any>}
 */
export const updateWebhookStatus = async (provider, eventId, status, result, metadata = {}) => {
  const { userId, subscriptionId, paymentId, orderId } = metadata;
  
  return await WebhookLog.findOneAndUpdate(
    { provider, eventId },
    {
      $set: {
        processingStatus: status,
        processingResult: result,
        userId: userId || undefined,
        subscriptionId: subscriptionId || undefined,
        paymentId: paymentId || null,
        orderId: orderId || null,
      },
    },
    { new: true }
  );
};
