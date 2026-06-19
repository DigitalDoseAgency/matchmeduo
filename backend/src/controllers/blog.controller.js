import Blog from "../models/blog.model.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";

export const createBlog = async (req, res) => {
  try {
    const { title, tag, content, status } = req.body;
    // console.log(req.body);

    if (!title || !tag || !content) {
      return res.status(400).json({ message: "All fields are required" });
    }
    if (!req.file || !req.file.path) {
      return res.status(400).json({ message: "Blog image is required." });
    }
    const BlogImagePath = req.file.path;
    const upload = [uploadOnCloudinary(BlogImagePath, "Blogs")];
    const [BlogImg] = await Promise.all(upload);
    if (!BlogImg) {
      return res.status(500).json({ message: "Failed to upload Blog image." });
    }

    const blog = await Blog.create({
      title,
      tag,
      content,
      blogImg: BlogImg.url,
      status: status || "Draft",
    });

    res.status(201).json({ message: "Blog created successfully", blog });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

export const getAllBlogs = async (req, res) => {
  try {
    const blogs = await Blog.find().sort({ createdAt: -1 });
    res.status(200).json({ data: blogs });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

export const getBlogById = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) {
      return res.status(404).json({ message: "Blog not found" });
    }
    res.status(200).json({ data: blog });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

export const updateBlog = async (req, res) => {
  try {
    const { title, tag, content, status } = req.body;

    if (!title || !tag || !content || !status) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const updateData = { title, tag, content, status };

    const blog = await Blog.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
    });

    if (!blog) {
      return res.status(404).json({ message: "Blog not found" });
    }

    res.status(200).json({ message: "Blog updated successfully", blog });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

export const deleteBlog = async (req, res) => {
  try {
    const { id } = req.params;
    const BlogImg = await Blog.findById(id);
    if (!BlogImg) {
      return res.status(404).json({ message: "Blog not found" });
    }
    if (BlogImg.blogImg) {
      await deleteFromCloudinary(BlogImg.blogImg);
    }
    const blog = await Blog.findByIdAndDelete(id);
    if (!blog) {
      return res.status(404).json({ message: "Blog not found" });
    }
    res.status(200).json({ message: "Blog deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
