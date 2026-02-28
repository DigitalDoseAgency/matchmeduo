import { API_PATHS } from "@utils/config";
import axios from "axios";
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router";
import {
  IoIosHeartEmpty,
  IoMdShare,
  IoMdEye,
  IoIosTrendingUp,
  IoMdTrash,
  IoMdCalendar,
} from "react-icons/io";
import { MdEdit, MdOutlineLocationOn } from "react-icons/md";
import useAdminStore from "@stores/admin-store";
import toast from "react-hot-toast";

const CommunityPost = () => {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editedContent, setEditedContent] = useState("");
  const { accessToken } = useAdminStore();
  const navigate = useNavigate();

  const fetchPostById = async () => {
    try {
      const response = await axios.get(API_PATHS.COMMUNITY.GET_POST_BY_ID(id));
      //   console.log(response.data.data);
      setPost(response.data.data);
    } catch (error) {
      console.error("Error fetching post:", error);
    }
  };

  useEffect(() => {
    fetchPostById();
  }, [id]);

  const handleDeletePost = async (id) => {
    try {
      const res = await axios.delete(API_PATHS.COMMUNITY.DELETE_POST, {
        headers: { Authorization: `Bearer ${accessToken}` },
        data: { id },
      });
      console.log(res);
      toast.success(res.data.message);
      navigate(-1);
    } catch (error) {
      console.error("Error deleting post:", error);
      alert("Failed to delete post");
    }
  };

  const handleEditCaption = () => {
    setEditedContent(post.content);
    setIsEditing(true);
  };

  const handleSaveCaption = async () => {
    try {
      const res = await axios.patch(
        API_PATHS.COMMUNITY.UPDATE_POST,
        { id: post._id, content: editedContent },
        { headers: { Authorization: `Bearer ${accessToken}` } },
      );
      toast.success(res.data.message);
      setPost({ ...post, content: editedContent });
      setIsEditing(false);
    } catch (error) {
      console.error("Error updating post:", error);
      toast.error("Failed to update caption");
    }
  };

  if (!post)
    return (
      <div className="flex items-center justify-center h-screen">
        Loading...
      </div>
    );

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* User Profile Card */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-4">
                <img
                  src={post.author.profilephoto}
                  alt={post.author.firstname + " " + post.author.lastname}
                  className="w-20 h-20 rounded-full object-cover"
                />
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">
                    {post.author.firstname + " " + post.author.lastname}
                  </h2>
                  {/* <p className="text-gray-500">
                    @{post.user?.username || "priya_sharma"}
                  </p> */}
                </div>
              </div>
              <button
                className="px-4 py-2 bg-teal-600 text-white rounded-md hover:bg-teal-700 transition"
                onClick={() =>
                  navigate(`/admin/userdetails/${post.author._id}`)
                }
              >
                View User Profile
              </button>
            </div>
          </div>

          {/* Post Image */}
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <img
              src={post.postImg}
              alt="Post"
              className="w-full h-auto object-cover"
            />
            <div className="p-6">
              {isEditing ? (
                <textarea
                  value={editedContent}
                  onChange={(e) => setEditedContent(e.target.value)}
                  className="w-full p-2 border rounded-md text-gray-700"
                  rows="4"
                />
              ) : (
                <p className="text-gray-700">{post.content}</p>
              )}
              <div className="flex items-center gap-1 ">
                <MdOutlineLocationOn />
                {post.location}
              </div>
              <div className="flex items-center gap-1">
                <IoMdCalendar />{" "}
                {new Date(post.createdAt).toLocaleDateString("en-US", {
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                })}{" "}
                at{" "}
                {new Date(post.createdAt).toLocaleTimeString("en-US", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Admin Actions */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Admin actions
            </h3>
            <div className="space-y-3">
              {isEditing ? (
                <button
                  onClick={handleSaveCaption}
                  className="w-full px-4 py-2 bg-teal-600 text-white rounded-md hover:bg-teal-700 transition flex items-center justify-center gap-2"
                >
                  <MdEdit /> Save Caption
                </button>
              ) : (
                <button
                  onClick={handleEditCaption}
                  className="w-full px-4 py-2 border border-teal-600 text-teal-600 rounded-md hover:bg-teal-50 transition flex items-center justify-center gap-2"
                >
                  <MdEdit /> Edit Caption
                </button>
              )}
              <button
                className="w-full px-4 py-2 border border-red-500 text-red-500 rounded-md hover:bg-red-50 transition flex items-center justify-center gap-2"
                onClick={() =>
                  document.getElementById("delete_modal").showModal()
                }
              >
                <IoMdTrash /> Remove post
              </button>
              {/* Delete Confirmation Modal */}
              <dialog id="delete_modal" className="modal">
                <div className="modal-box">
                  <h3 className="font-bold text-lg">Confirm Delete</h3>
                  <p className="py-4">
                    Are you sure you want to delete this post
                  </p>
                  <div className="modal-action">
                    <form method="dialog">
                      <button className="btn btn-outline mr-2">Cancel</button>
                      <button
                        className="btn btn-error"
                        onClick={() => handleDeletePost(post._id)}
                      >
                        Yes, Delete
                      </button>
                    </form>
                  </div>
                </div>
              </dialog>{" "}
            </div>
          </div>

          {/* Stats */}
          <div className="space-y-4">
            {/* Likes */}
            <div className="bg-white rounded-lg shadow p-4 flex items-center gap-4">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <IoIosHeartEmpty className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Likes</p>
                <p className="text-2xl font-bold text-gray-900">
                  {post.likes.length}
                </p>
              </div>
            </div>

            {/* Shares */}
            <div className="bg-white rounded-lg shadow p-4 flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <IoMdShare className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Shares</p>
                <p className="text-2xl font-bold text-gray-900">
                  {post.shares || "1582"}
                </p>
              </div>
            </div>

            {/* Views */}
            <div className="bg-white rounded-lg shadow p-4 flex items-center gap-4">
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                <IoMdEye className="w-6 h-6 text-orange-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Views</p>
                <p className="text-2xl font-bold text-gray-900">
                  {post.views || "10k"}
                </p>
              </div>
            </div>

            {/* Engagement */}
            <div className="bg-white rounded-lg shadow p-4 flex items-center gap-4">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <IoIosTrendingUp className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Engagement</p>
                <p className="text-2xl font-bold text-gray-900">
                  {post.engagement || "10k"}
                </p>
              </div>
            </div>

            {/* Reach */}
            <div className="bg-white rounded-lg shadow p-4 flex items-center gap-4">
              <div className="w-12 h-12 bg-pink-100 rounded-lg flex items-center justify-center">
                <IoIosTrendingUp className="w-6 h-6 text-pink-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Reach</p>
                <p className="text-2xl font-bold text-gray-900">
                  {post.reach || "10k"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CommunityPost;
