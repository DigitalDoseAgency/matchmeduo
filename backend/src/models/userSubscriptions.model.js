import mongoose from "mongoose";

const userSubscriptionSchema = new mongoose.Schema(
  {
    order_id: { type: String, default: null },
    payment_id: { type: String, default: null },
    signature: { type: String, default: null },
    amount: {
      type: Number,
      required: true,
    },
    currency: { type: String, required: true },
    status: { type: String, required: true },
    paymentMethod: { type: String, default: null },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    subscriptions: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Subscriptions",
    },
    addOns: [{ type: mongoose.Schema.Types.ObjectId, ref: "AddOns" }],
    coupon: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Coupon",
    },
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
      required: true,
    },
    lifecycleEvent: {
      type: String,
      enum: ["created", "activated", "renewed", "upgraded", "downgraded", "cancelled", "expired", "refunded"],
      default: "created",
    },
    previousSubscription: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserSubscriptions",
      default: null,
    },
    invoiceNumber: {
      type: String,
      default: null,
    },
    isDeveloperIssue: {
      type: Boolean,
      default: false,
    },
    errorMessage: {
      type: String,
      default: null,
    },
  },
  { timestamps: true },
);

export const UserSubscriptions = mongoose.model(
  "UserSubscriptions",
  userSubscriptionSchema,
);
