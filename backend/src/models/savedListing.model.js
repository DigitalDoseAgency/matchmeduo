import mongoose from "mongoose";

const savedListingSchema = new mongoose.Schema(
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
    notifiedReviewCount: {
      type: Number,
      default: 0
    }
  },
  { timestamps: true }
);

// Compound index to guarantee uniqueness of saved listings per user
savedListingSchema.index({ userId: 1, listingId: 1 }, { unique: true });

const SavedListing = mongoose.model("SavedListing", savedListingSchema);
export default SavedListing;
