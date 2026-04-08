import mongoose from "mongoose";
const heroCMSSchema = new mongoose.Schema(
  {
    pageName: { type: String, required: true },
    title: { type: String, required: true },
    subtitle: { type: String },
    image: { type: String, required: true },
  },
  { timestamps: true },
);
export const HeroCMS = mongoose.model("HeroCMS", heroCMSSchema);
