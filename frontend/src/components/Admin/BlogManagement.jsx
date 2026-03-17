import { API_PATHS } from "@utils/config";
import axios, { AxiosError } from "axios";
import React, { useState, useEffect } from "react";
import toast from "react-hot-toast";
import {
  MdVisibility,
  MdEdit,
  MdDelete,
  MdClose,
  MdImage,
} from "react-icons/md";
import useAdminStore from "@stores/admin-store";

const BlogManagement = () => {
  const [blogs, setBlogs] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [viewBlog, setViewBlog] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedBlogId, setSelectedBlogId] = useState(null);
  const [formData, setFormData] = useState({
    title: "",
    tag: "",
    content: "",
    blogImg: null,
    status: "",
  });
  const [imagePreview, setImagePreview] = useState(null);
  const { accessToken } = useAdminStore();

  const fetchBlogs = async () => {
    try {
      const response = await axios.get(API_PATHS.BLOG.GET_ALL_BLOGS, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });
      if (response.status === 200) {
        setBlogs(response.data.data);
      }
    } catch (error) {
      toast.error("Failed to fetch blogs");
      console.log(error);
    }
  };
  useEffect(() => {
    fetchBlogs();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    // console.log(formData);

    if (isEditMode) {
      // Update existing blog
      try {
        const response = await axios.patch(
          API_PATHS.BLOG.UPDATE_BLOG(selectedBlogId),
          formData,
          {
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          },
        );
        if (response.status === 200) {
          toast.success("Blog updated successfully");
          fetchBlogs();
          setIsModalOpen(false);
          setIsEditMode(false);
          setSelectedBlogId(null);
          setFormData({
            title: "",
            tag: "",
            content: "",
            blogImg: null,
            status: "",
          });
          setImagePreview(null);
        }
      } catch (error) {
        toast.error("Failed to update blog");
        console.log(error);
      }
    } else {
      // Create new blog
      try {
        const response = await axios.post(
          API_PATHS.BLOG.CREATE_BLOG,
          formData,
          {
            headers: {
              Authorization: `Bearer ${accessToken}`,
              "Content-Type": "multipart/form-data",
            },
          },
        );
        if (response.status === 201) {
          toast.success("Blog created successfully");
          fetchBlogs();
          setIsModalOpen(false);
          setFormData({
            title: "",
            tag: "",
            content: "",
            blogImg: null,
            status: "",
          });
          setImagePreview(null);
        }
      } catch (error) {
        toast.error("Failed to create blog");
        console.log(error);
      }
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData({ ...formData, blogImg: file });
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleDeleteClick = (blogId) => {
    setSelectedBlogId(blogId);
    setIsDeleteModalOpen(true);
  };

  const handleEditClick = (blog) => {
    setIsEditMode(true);
    setSelectedBlogId(blog._id);
    setFormData({
      title: blog.title,
      tag: blog.tag,
      content: blog.content,
      blogImg: blog.blogImg,
      status: blog.status,
    });
    setImagePreview(blog.blogImg);
    setIsModalOpen(true);
  };

  const handleViewClick = (blog) => {
    setViewBlog(blog);
    setIsViewModalOpen(true);
  };

  const handleDeleteConfirm = async () => {
    try {
      const response = await axios.delete(
        API_PATHS.BLOG.DELETE_BLOG(selectedBlogId),
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        },
      );
      if (response.status === 200) {
        fetchBlogs();
        setIsDeleteModalOpen(false);
        setSelectedBlogId(null);
        toast.success("Blog deleted successfully");
      }
    } catch (error) {
      toast.error("Failed to delete blog");
      console.log(error);
    }
  };

  return (
    <>
      {/* Blog Overview */}
      <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">
          Blog Overview
        </h2>
        <div className="grid grid-cols-3 gap-4">
          <div className="p-4 bg-blue-50 rounded-lg">
            <p className="text-sm text-gray-600">Total Blogs</p>
            <p className="text-2xl font-bold text-gray-800">{blogs.length}</p>
          </div>
          <div className="p-4 bg-green-50 rounded-lg">
            <p className="text-sm text-gray-600">Published</p>
            <p className="text-2xl font-bold text-gray-800">
              {blogs.filter((b) => b.status === "Published").length}
            </p>
          </div>
          <div className="p-4 bg-yellow-50 rounded-lg">
            <p className="text-sm text-gray-600">Drafts</p>
            <p className="text-2xl font-bold text-gray-800">
              {blogs.filter((b) => b.status === "Draft").length}
            </p>
          </div>
        </div>
      </div>

      {/* Blogs List */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold text-gray-800">Blogs List</h2>
          <button
            onClick={() => setIsModalOpen(true)}
            className="btn btn-sm bg-teal-600 hover:bg-teal-700 text-white border-none"
          >
            Add New Blog
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="table w-full">
            <thead>
              <tr>
                <th>ID</th>
                <th>Title</th>
                <th>Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {blogs.length === 0 ? (
                <tr>
                  <td colSpan="5" className="text-center py-4 text-gray-500">
                    No Blogs Available
                  </td>
                </tr>
              ) : (
                blogs.map((blog) => (
                  <tr key={blog._id}>
                    <td>{blog._id}</td>
                    <td>{blog.title}</td>
                    <td>{new Date(blog.createdAt).toLocaleDateString()}</td>
                    <td>
                      <span
                        className={`badge ${
                          blog.status === "Published"
                            ? "badge-success"
                            : "badge-warning"
                        }`}
                      >
                        {blog.status}
                      </span>
                    </td>
                    <td className="space-x-2">
                      <button
                        className="btn hover:text-blue-600"
                        title="View"
                        onClick={() => handleViewClick(blog)}
                      >
                        <MdVisibility size={20} />
                      </button>
                      <button
                        className="btn hover:text-blue-600"
                        title="Edit"
                        onClick={() => handleEditClick(blog)}
                      >
                        <MdEdit size={20} />
                      </button>
                      <button
                        className="btn hover:text-red-600"
                        title="Delete"
                        onClick={() => handleDeleteClick(blog._id)}
                      >
                        <MdDelete size={20} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Blog Modal */}
      {isModalOpen && (
        <div className="modal modal-open">
          <div className="modal-box max-w-2xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-xl text-gray-800">
                {isEditMode ? "Edit Blog" : "Add New Blog"}
              </h3>
              <button
                onClick={() => {
                  setIsModalOpen(false);
                  setIsEditMode(false);
                  setSelectedBlogId(null);
                  setFormData({
                    title: "",
                    tag: "",
                    content: "",
                    blogImg: null,
                    status: "",
                  });
                  setImagePreview(null);
                }}
                className="btn btn-sm btn-circle btn-ghost"
              >
                <MdClose size={20} />
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="space-y-4"
              encType="multipart/form-data"
            >
              {/* Title */}
              <div>
                <label className="label">
                  <span className="label-text font-medium">Title</span>
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="Enter blog title"
                  className="input input-bordered w-full"
                />
              </div>

              {/* Tag */}
              <div>
                <label className="label">
                  <span className="label-text font-medium">Tag</span>
                </label>
                <input
                  type="text"
                  name="tag"
                  value={formData.tag}
                  onChange={handleChange}
                  placeholder="Enter tag (e.g., Travel, Food)"
                  className="input input-bordered w-full"
                />
              </div>

              {/* Content */}
              <div>
                <label className="label">
                  <span className="label-text font-medium">Content</span>
                </label>
                <textarea
                  name="content"
                  value={formData.content}
                  onChange={handleChange}
                  placeholder="Write your blog content here..."
                  className="textarea textarea-bordered w-full h-32"
                />
              </div>

              {/* Image Upload */}
              <div>
                <label className="label">
                  <span className="label-text font-medium">Image</span>
                </label>
                {isEditMode ? (
                  <div className="space-y-3">
                    <p className="text-sm text-gray-500">
                      Current Image (cannot be changed in edit mode)
                    </p>
                    {formData.blogImg && (
                      <div className="relative w-full h-48 border-2 border-gray-300 rounded-lg overflow-hidden">
                        <img
                          src={formData.blogImg}
                          alt="Preview"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-3">
                    <label className="btn btn-outline btn-sm">
                      <MdImage className="mr-2" size={18} />
                      Choose Image
                      <input
                        type="file"
                        name="blogImg"
                        accept="image/*"
                        onChange={handleImageChange}
                        className="hidden"
                      />
                    </label>
                    {imagePreview && (
                      <div className="relative w-full h-48 border-2 border-dashed border-gray-300 rounded-lg overflow-hidden">
                        <img
                          src={imagePreview}
                          alt="Preview"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>
              {/* Status */}
              <div>
                <label className="label">
                  <span className="label-text font-medium">Status</span>
                </label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="select select-bordered w-full"
                  required
                >
                  <option value="" hidden>
                    Select status
                  </option>
                  <option value="Draft">Save as Draft</option>
                  <option value="Published">Published</option>
                </select>
              </div>
            </form>

            {/* Action Buttons */}
            <div className="modal-action">
              <button
                type="submit"
                onClick={handleSubmit}
                className="btn bg-teal-600 hover:bg-teal-700 text-white border-none"
              >
                {isEditMode ? "Update Blog" : "Add Blog"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* View Blog Modal */}
      {isViewModalOpen && viewBlog && (
        <div className="modal modal-open">
          <div className="modal-box max-w-3xl">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-bold text-2xl text-gray-800">Blog Details</h3>
              {/* <button
                onClick={() => {
                  setIsViewModalOpen(false);
                  setViewBlog(null);
                }}
                className="btn btn-sm btn-circle btn-ghost"
              >
                <MdClose size={20} />
              </button> */}
            </div>

            <div className="space-y-6">
              {/* Blog Image */}
              {viewBlog.blogImg && (
                <div className="w-full h-64 rounded-lg overflow-hidden shadow-md">
                  <img
                    src={viewBlog.blogImg}
                    alt={viewBlog.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              {/* Title and Status */}
              <div className="flex justify-between items-start">
                <h2 className="text-2xl font-bold text-gray-800">
                  {viewBlog.title}
                </h2>
                <span
                  className={`badge badge-lg ${
                    viewBlog.status === "Published"
                      ? "badge-success"
                      : "badge-warning"
                  }`}
                >
                  {viewBlog.status}
                </span>
              </div>

              {/* Content */}
              <div className="bg-gray-50 rounded-lg p-6">
                <h4 className="font-semibold text-gray-800 mb-3">Content</h4>
                <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                  {viewBlog.content}
                </p>
              </div>
              {/* Tag */}
              <div className="flex items-center gap-2">
                <span className="font-semibold text-gray-700">Tag:</span>
                <span className="badge badge-outline badge-lg">
                  {viewBlog.tag}
                </span>
              </div>

              {/* Date */}

              <div className="flex items-center gap-2 text-sm text-gray-600">
                <span className="font-semibold">Published on:</span>
                <span>
                  {new Date(viewBlog.createdAt).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </span>
              </div>
            </div>

            <div className="modal-action">
              <button
                onClick={() => {
                  setIsViewModalOpen(false);
                  setViewBlog(null);
                }}
                className="btn bg-teal-600 hover:bg-teal-700 text-white border-none"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {isDeleteModalOpen && (
        <div className="modal modal-open">
          <div className="modal-box">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center">
                <MdDelete size={24} className="text-red-600" />
              </div>
              <div>
                <h3 className="font-bold text-lg text-gray-800">Delete Blog</h3>
              </div>
            </div>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete this blog? All data associated
              with this blog will be permanently removed.
            </p>
            <div className="modal-action">
              <button
                onClick={() => {
                  setIsDeleteModalOpen(false);
                  setSelectedBlogId(null);
                }}
                className="btn btn-outline"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteConfirm}
                className="btn bg-red-600 hover:bg-red-700 text-white border-none"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default BlogManagement;
