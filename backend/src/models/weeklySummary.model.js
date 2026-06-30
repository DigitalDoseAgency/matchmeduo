import mongoose from "mongoose";

const weeklySummarySchema = new mongoose.Schema(
  {
    weekStart: {
      type: Date,
      required: true
    },
    weekEnd: {
      type: Date,
      required: true
    },
    newListingsCount: {
      type: Number,
      default: 0
    },
    leadsCount: {
      type: Number,
      default: 0
    },
    closedLeadsCount: {
      type: Number,
      default: 0
    },
    conversionRate: {
      type: Number,
      default: 0 // In percentage (0-100)
    },
    topListings: [
      {
        listingId: { type: mongoose.Schema.Types.ObjectId, ref: "Listing" },
        overview: String,
        views: Number,
        leads: Number,
        conversions: Number
      }
    ]
  },
  { timestamps: true }
);

export default mongoose.model("WeeklySummary", weeklySummarySchema);
