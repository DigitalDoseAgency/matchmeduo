import mongoose from "mongoose";

const partnerSchema = new mongoose.Schema(
  {
    partnerId: {
      type: String,
      unique: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    website: {
      type: String,
      trim: true,
      default: "",
    },
    status: {
      type: String,
      enum: ["Pending", "Verified"],
      default: "Pending",
    },
    listings: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true },
);

// Auto-generate a human-readable partnerId before saving
partnerSchema.pre("save", async function () {
  if (this.isNew && !this.partnerId) {
    const count = await mongoose.model("Partner").countDocuments();
    this.partnerId = `PT-${String(1001 + count).padStart(4, "0")}`;
  }
});

export default mongoose.model("Partner", partnerSchema);
