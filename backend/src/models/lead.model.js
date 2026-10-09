import mongoose from "mongoose";

const leadSchema = new mongoose.Schema(
  {
    listingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Listing",
      required: true,
    },
    // Optional — null for guest (unauthenticated) inquiries
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    fullName: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    message: {
      type: String,
      required: true,
      trim: true,
    },
    travelDates: {
      type: String,
      trim: true,
    },
    travelersCount: {
      type: Number,
    },
    budgetRange: {
      type: String,
      trim: true,
    },
    // Computed on creation (0–100) based on user behaviour signals:
    // login status, saved listing, reviewed similar, budget/date provided,
    // detailed message, and returning visitor signals.
    intentScore: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    status: {
      type: String,
      enum: ["new", "contacted", "qualified", "closed", "rejected"],
      default: "new",
    },
    adminNotes: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

// ── Indexes for production query performance ───────────────────────────────────
leadSchema.index({ listingId: 1, createdAt: -1 });
leadSchema.index({ userId: 1 }, { sparse: true });
leadSchema.index({ status: 1, createdAt: -1 });
leadSchema.index({ createdAt: -1 });

const Lead = mongoose.model("Lead", leadSchema);
export default Lead;
