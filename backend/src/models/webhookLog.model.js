import mongoose from "mongoose";

const webhookLogSchema = new mongoose.Schema(
  {
    provider: {
      type: String,
      required: true,
      enum: ["razorpay", "paypal"],
    },
    eventId: {
      type: String,
      required: true,
      index: true,
    },
    eventType: {
      type: String,
      required: true,
    },
    paymentId: {
      type: String,
      default: null,
    },
    orderId: {
      type: String,
      default: null,
      index: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    subscriptionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserSubscriptions",
      default: null,
    },
    processingStatus: {
      type: String,
      required: true,
      enum: ["pending", "processed", "ignored", "failed"],
      default: "pending",
    },
    processingResult: {
      type: String,
      default: null,
    },
    payloadHash: {
      type: String,
      required: true,
    },
    rawPayload: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Ensure index on combination of provider, eventId, and payloadHash for strict idempotency
webhookLogSchema.index({ provider: 1, eventId: 1 }, { unique: true });

export const WebhookLog = mongoose.model("WebhookLog", webhookLogSchema);
