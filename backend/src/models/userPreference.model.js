import mongoose from "mongoose";

const userPreferenceSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true
    },
    preferredCategories: {
      type: [String],
      default: []
    },
    preferredLocations: {
      type: [String],
      default: []
    },
    searchInterests: {
      type: [String],
      default: []
    }
  },
  { timestamps: true }
);

const UserPreference = mongoose.model("UserPreference", userPreferenceSchema);
export default UserPreference;
