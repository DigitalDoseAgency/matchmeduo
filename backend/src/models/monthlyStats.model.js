import mongoose from "mongoose";

const monthlyStatsSchema = new mongoose.Schema(
  {
    listingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Listing",
      required: true,
    },
    year: {
      type: Number,
      required: true,
    },
    month: {
      type: Number,
      required: true, // 1 to 12
    },
    views: {
      type: Number,
      default: 0,
    },
    leads: {
      type: Number,
      default: 0,
    },
    conversions: {
      type: Number,
      default: 0,
    },
  }
);

monthlyStatsSchema.index({ listingId: 1, year: 1, month: 1 }, { unique: true });

const MonthlyStats = mongoose.model("MonthlyStats", monthlyStatsSchema);
export default MonthlyStats;
