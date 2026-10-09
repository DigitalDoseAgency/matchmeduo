import mongoose from "mongoose";

const listingViewSchema = new mongoose.Schema(
  {
    listingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Listing",
      required: true,
    },
    viewerId: {
      type: String,
      required: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
      expires: 86400, // Expires in 24 hours (automatic TTL cleanup)
    },
  }
);

// Compound index on listingId and viewerId for unique checks
listingViewSchema.index({ listingId: 1, viewerId: 1 }, { unique: true });

const ListingView = mongoose.model("ListingView", listingViewSchema);
export default ListingView;
