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
      enum: [
        "buddy_request",
        "subscription",
        "communityPost",
        "trip",
        "trip_request",
        "ticket",
        "coupon",
        "addon",
        "admin_add",
      ],
      required: true,
    },
    message: { type: String, required: true },
    readBy: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    meta: { type: Object, default: {} },
  },
  { timestamps: true },
);

export const Notification = mongoose.model("Notification", notificationSchema);
