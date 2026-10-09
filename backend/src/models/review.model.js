import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
  {
    listingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Listing",
      required: true
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5
    },
    title: {
      type: String,
      required: true,
      trim: true
    },
    review: {
      type: String,
      required: true,
      trim: true
    },
    images: [{
      type: String
    }],
    // True when the reviewer submitted a lead inquiry for this listing
    isVerifiedLead: {
      type: Boolean,
      default: false
    },
    // Denormalised count kept in sync with helpfulVotes.length for fast reads
    helpfulCount: {
      type: Number,
      default: 0
    },
    helpfulVotes: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    }],
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
      index: true
    }
  },
  {
    timestamps: true
  }
);

// Compound index covers both individual (userId, listingId) and joint lookups.
// The status single-field index above supports admin queue filtering.
reviewSchema.index({ userId: 1, listingId: 1 });

export default mongoose.model("Review", reviewSchema);
