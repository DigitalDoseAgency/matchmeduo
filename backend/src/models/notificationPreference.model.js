import mongoose from "mongoose";

const notificationPreferenceSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
    },
    savedListingAlerts: {
      type: Boolean,
      default: true,
    },
    reviewAlerts: {
      type: Boolean,
      default: true,
    },
    referralAlerts: {
      type: Boolean,
      default: true,
    },
    achievementAlerts: {
      type: Boolean,
      default: true,
    },
    communityAlerts: {
      type: Boolean,
      default: true,
    },
    marketingUpdates: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

export const NotificationPreference = mongoose.model(
  "NotificationPreference",
  notificationPreferenceSchema
);
