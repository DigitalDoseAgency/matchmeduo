import mongoose from "mongoose";
const couponSchema = new mongoose.Schema(
  {
    couponName: { type: String, required: true },
    couponCode: { type: String, required: true, unique: true },
    description: { type: String },
    discountType: {
      type: String,
      enum: ["percentage", "flat"],
      default: "percentage",
      required: true,
    },
    discountValue: { type: Number },
    INRPrice: { type: Number },
    USDPrice: { type: Number },
    selectedPlans: [
      { type: mongoose.Schema.Types.ObjectId, ref: "Subscriptions" },
    ],
    totalUsageLimit: { type: Number },
    perUserLimit: { type: Number },
    newUsersOnly: { type: Boolean, default: false },
    neverExpiry: { type: Boolean, default: false },
    startDate: { type: Date },
    expiryDate: { type: Date },
    isActive: { type: Boolean, default: true },
    usageCount: { type: Number, default: 0 },
  },
  {
    timestamps: true,
  },
);

export default mongoose.model("Coupon", couponSchema);
