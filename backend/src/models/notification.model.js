import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    userIds: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    type: {
      type: String,
      required: true,
      index: true,
    },
    category: {
      type: String,
      enum: [
        "marketplace",
        "listings",
        "reviews",
        "rewards",
        "referrals",
        "community",
        "system"
      ],
      default: "system",
      index: true,
    },
    message: { type: String, required: true },
    readBy: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    archivedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    deletedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    meta: { type: Object, default: {} },
  },
  { timestamps: true },
);

export const Notification = mongoose.model("Notification", notificationSchema);
