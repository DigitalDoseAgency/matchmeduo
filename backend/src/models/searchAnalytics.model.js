import mongoose from "mongoose";

const searchAnalyticsSchema = new mongoose.Schema(
  {
    query: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      unique: true,
      index: true
    },
    count: {
      type: Number,
      default: 0
    },
    clicks: [
      {
        listingId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Listing",
          required: true
        },
        count: {
          type: Number,
          default: 1
        }
      }
    ]
  },
  { timestamps: true }
);

export default mongoose.model("SearchAnalytics", searchAnalyticsSchema);
