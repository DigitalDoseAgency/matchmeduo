import mongoose from "mongoose";
const gallerySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    images: [
      {
        type: String,
      },
    ],
  },
  { timestamps: true },
);
export const Gallery = mongoose.model("Gallery", gallerySchema);
