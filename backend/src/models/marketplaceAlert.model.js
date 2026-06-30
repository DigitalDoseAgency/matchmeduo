import mongoose from "mongoose";

const marketplaceAlertSchema = new mongoose.Schema(
  {
    listingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Listing",
      default: null
    },
    leadId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Lead",
      default: null
    },
    type: {
      type: String,
      required: true,
      enum: [
        "low_quality",
        "expiring_soon",
        "no_images",
        "poor_performance",
        "stale_lead",
        "unworked_lead"
      ]
    },
    message: {
      type: String,
      required: true
    },
    status: {
      type: String,
      required: true,
      enum: ["active", "resolved"],
      default: "active"
    },
    resolvedAt: {
      type: Date,
      default: null
    }
  },
  { timestamps: true }
);

export default mongoose.model("MarketplaceAlert", marketplaceAlertSchema);
