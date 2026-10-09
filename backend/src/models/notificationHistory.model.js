import mongoose from "mongoose";

const notificationHistorySchema = new mongoose.Schema(
  {
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    type: {
      type: String,
      required: true,
      index: true,
    },
    channel: {
      type: String,
      enum: ["in-app", "email"],
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "success", "failed"],
      default: "pending",
      index: true,
    },
    deliveryResult: {
      type: String,
      default: null,
    },
    retryCount: {
      type: Number,
      default: 0,
    },
    referenceEntity: {
      type: mongoose.Schema.Types.ObjectId,
      refPath: "referenceModel",
      default: null,
    },
    referenceModel: {
      type: String,
      enum: ["UserSubscriptions", "Subscription"],
      default: null,
    },
    sentTime: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

export const NotificationHistory = mongoose.model(
  "NotificationHistory",
  notificationHistorySchema
);
