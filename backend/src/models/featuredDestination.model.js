import mongoose from "mongoose";
const featuredDestinationSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    image: {
      type: String,
      required: true,
    },
  },
  { timestamps: true },
);
export const FeaturedDestination = mongoose.model(
  "FeaturedDestination",
  featuredDestinationSchema,
);
