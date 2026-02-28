import mongoose from "mongoose";
const communityPostSchema = new mongoose.Schema(
  {
    content: {
      type: String,
      required: true,
    },
    postImg: {
      type: String,
      required: false,
    },
    location: {
      type: String,
      required: true,
    },
    likes: {
      type: [{type: mongoose.Schema.Types.ObjectId, ref: "User"}],
      default: [],
    },
    shareCount: {
      type: Number,
      default: 0,
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true },
);

export default mongoose.model("CommunityPost", communityPostSchema);
