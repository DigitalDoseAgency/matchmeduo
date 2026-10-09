import CommunityPost from "../models/communitypost.model.js";
import {
  deleteFromCloudinary,
  uploadOnCloudinary,
} from "../utils/cloudinary.js";
import { sendNotification } from "../utils/notify.js";
import { io, users } from "../socket.js";
import { updateUserEngagementScore } from "../utils/engagementHelper.js";

export const createCommunityPost = async (req, res) => {
  try {
    const { content, location } = req.body;

    const author = req.user._id;
    if (!req.file || !req.file.path) {
      return res.status(400).json({ message: "Post image is required." });
    }
    const PostImagePath = req.file.path;
    const upload = [uploadOnCloudinary(PostImagePath, "communityPosts")];
    const [postImg] = await Promise.all(upload);
    if (!postImg) {
      return res.status(500).json({ message: "Failed to upload post image." });
    }
    const newPost = new CommunityPost({
      content,
      location,
      author,
      postImg: postImg.url,
    });
    await newPost.save();
    if (newPost) {
      await updateUserEngagementScore(author);
      return res.status(201).json({
        message: "Community post created successfully.",
      });
    }
  } catch (error) {
    return res.status(500).json({ message: error });
  }
};

export const getCommunityPostById = async (req, res) => {
  try {
    const { id } = req.params;
    const post = await CommunityPost.findById(id).populate(
      "author",
      "firstname lastname profilephoto",
    );
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }
    return res.status(200).json({ data: post });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const getAllCommunityPosts = async (req, res) => {
  try {
    const posts = await CommunityPost.find()
      .populate("author", "firstname lastname profilephoto")
      .sort({ createdAt: -1 });
    return res.status(200).json({ data: posts });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const deleteCommunityPost = async (req, res) => {
  try {
    const { id } = req.params;
    console.log(id);
    const postimg = await CommunityPost.findById(id);
    if (!postimg) {
      return res.status(404).json({ message: "Post not found" });
    }
    if (postimg.postImg) {
      await deleteFromCloudinary(postimg.postImg);
    }
    const post = await CommunityPost.findByIdAndDelete(id);
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }
    return res.status(200).json({ message: "Post deleted successfully" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const updateCommunityPost = async (req, res) => {
  try {
    const { id } = req.params;
    const { content } = req.body;
    const post = await CommunityPost.findByIdAndUpdate(
      id,
      { content },
      { new: true },
    );
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }
    return res.status(200).json({ message: "Post updated successfully" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const likeCommunityPost = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;
    console.log(id, userId);
    const post = await CommunityPost.findById(id);
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    const likeIndex = post.likes.indexOf(userId);

    if (likeIndex === -1) {
      post.likes.push(userId);
    } else {
      post.likes.splice(likeIndex, 1);
    }

    await post.save();

    if (likeIndex === -1) {
      await sendNotification(
        io,
        users,
        post.author.toString(),
        "communityPost",
        `${req.user.firstname} ${req.user.lastname} liked your post!`,
        { postId: id },
      );
    }

    return res.status(200).json({
      message:
        likeIndex === -1
          ? "Post liked successfully"
          : "Post unliked successfully",
      likes: post.likes,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const guestLikeCommunityPost = async (req, res) => {
  try {
    const { id } = req.params;
    const { action } = req.body;

    const post = await CommunityPost.findById(id);
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    if (action === "unlike" && post.guestLikes > 0) {
      post.guestLikes -= 1;
    } else if (action === "like") {
      post.guestLikes += 1;
    }

    await post.save();
    return res.status(200).json({ guestLikes: post.guestLikes });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const getCommunityPostsByUser = async (req, res) => {
  try {
    const { id } = req.params;
    const posts = await CommunityPost.find({ author: id })
      .populate("author", "firstname lastname profilephoto")
      .sort({ createdAt: -1 });
    return res.status(200).json({ data: posts });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const getCommunityStats = async (req, res) => {
  try {
    const { sort = "Recent" } = req.query;

    const totalPosts = await CommunityPost.countDocuments();
    const totalLikes = await CommunityPost.aggregate([
      {
        $project: {
          likesCount: { $size: "$likes" },
          guestLikes: { $ifNull: ["$guestLikes", 0] },
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: { $add: ["$likesCount", "$guestLikes"] } },
        },
      },
    ]);

    const leaderboard = await CommunityPost.aggregate([
      { $unwind: "$likes" },
      { $group: { _id: "$author", totalLikes: { $sum: 1 } } },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "author",
        },
      },
      { $unwind: "$author" },
      {
        $project: {
          authorId: "$author._id",
          firstname: "$author.firstname",
          lastname: "$author.lastname",
          totalLikes: 1,
          points: { $multiply: ["$totalLikes", 10] },
        },
      },
      { $sort: sort === "Most Liked" ? { totalLikes: -1 } : { points: -1 } },
      { $limit: 10 },
    ]);

    const rankedLeaderboard = leaderboard.map((user, index) => ({
      rank: index + 1,
      authorId: user.authorId,
      firstname: user.firstname,
      lastname: user.lastname,
      totalLikes: user.totalLikes,
      points: user.points,
    }));

    const topUser = rankedLeaderboard[0] || { name: "N/A", points: 0 };

    return res.status(200).json({
      leaderboard: rankedLeaderboard,
      stats: {
        topUser: {
          name: `${topUser.firstname} ${topUser.lastname}`,
          points: topUser.points,
        },
        totalPosts,
        totalLikes: totalLikes[0]?.total || 0,
        totalReports: 0,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const getLeaderboard = async (req, res) => {
  try {
    const { period = "weekly" } = req.query;
    const now = new Date();
    let startDate;

    if (period === "weekly") {
      startDate = new Date(now.setDate(now.getDate() - 7));
    } else if (period === "monthly") {
      startDate = new Date(now.setMonth(now.getMonth() - 1));
    }

    const posts = await CommunityPost.find(
      startDate ? { createdAt: { $gte: startDate } } : {},
    )
      .populate("author", "firstname lastname profilephoto")
      .sort({ likes: -1 })
      .limit(10);
    return res.status(200).json({ data: posts });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};
