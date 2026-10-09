import mongoose from "mongoose";

const recentlyViewedSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    listingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Listing",
      required: true,
      index: true
    },
    viewedAt: {
      type: Date,
      default: Date.now,
      index: true
    }
  },
  { timestamps: true }
);

// Compound index to quickly find and update viewedAt for existing views
recentlyViewedSchema.index({ userId: 1, listingId: 1 }, { unique: true });

const RecentlyViewed = mongoose.model("RecentlyViewed", recentlyViewedSchema);
export default RecentlyViewed;
