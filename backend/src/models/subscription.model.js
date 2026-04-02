import mongoose from "mongoose";

const subscriptionSchema = new mongoose.Schema(
  {
    planName: {
      type: String,
      required: true,
    },
    duration: {
      type: String,
      required: true,
    },
    price: {
      type: [
        {
          currency: { type: String, required: true },
          value: { type: Number, required: true },
        },
      ],
      required: true,
    },
    offerPrice: {
      type: [
        {
          currency: { type: String, required: true },
          value: { type: Number, required: true },
        },
      ],
      required: true,
    },
    subText: {
      type: String,
      required: true,
    },
    benefits: {
      type: [String],
      required: true,
    },
    isBestseller: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);

export const Subscription = mongoose.model("Subscriptions", subscriptionSchema);
