import mongoose from "mongoose";

const inquiryAnalyticsSchema = new mongoose.Schema(
  {
    listingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Listing",
      required: true,
      index: true
    },
    visitorId: {
      type: String,
      required: true,
      index: true
    },
    event: {
      type: String,
      enum: ["form_view", "step1_complete", "step2_complete", "submit"],
      required: true,
      index: true
    },
    timestamp: {
      type: Date,
      default: Date.now,
      index: true
    }
  }
);

// Index to optimize querying specific visitor actions per listing
inquiryAnalyticsSchema.index({ visitorId: 1, listingId: 1, event: 1 });

const InquiryAnalytics = mongoose.model("InquiryAnalytics", inquiryAnalyticsSchema);
export default InquiryAnalytics;
