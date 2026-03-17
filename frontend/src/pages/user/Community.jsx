import React, { useEffect, useState } from "react";
import useUserStore from "@stores/user-store";
import { useNavigate } from "react-router";
import axios, { AxiosError } from "axios";
import { API_PATHS } from "@utils/config";
import toast from "react-hot-toast";

import CommunitySidebar from "@components/User/CommunitySidebar";
import PostForm from "@components/User/PostForm";
import PostsGrid from "@components/User/PostsGrid";
import Leaderboard from "@components/User/Leaderboard";

const Community = () => {
  const [postData, setPostData] = useState({
    content: "",
    postImg: null,
    location: "",
  });
  const [imagePreview, setImagePreview] = useState(null);
  const [posts, setPosts] = useState([]);
  const [activeTab, setActiveTab] = useState("posts");
  const [activeView, setActiveView] = useState("home");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [filterValue, setFilterValue] = useState("");
  const [editingPost, setEditingPost] = useState(null);

  const { isAuthenticated, user, accessToken } = useUserStore();
  const navigate = useNavigate();

  const handleImageUpload = (e) => {
    if (editingPost) {
      toast.error("Cannot change image while editing");
      return;
    }
    const file = e.target.files[0];
    if (file) {
      setPostData((prev) => ({ ...prev, postImg: file }));
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handlePostSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append("content", postData.content);
    if (postData.postImg) formData.append("postImg", postData.postImg);
    formData.append("location", postData.location);

    try {
      if (editingPost) {
        const response = await axios.patch(
          API_PATHS.COMMUNITY.UPDATE_POST(editingPost._id),
          { content: postData.content },
          {
            headers: { Authorization: `Bearer ${accessToken}` },
          },
        );
        if (response.status === 200) {
          toast.success("Post updated successfully");
          setEditingPost(null);
        }
      } else {
        const response = await axios.post(
          API_PATHS.COMMUNITY.CREATE_POST,
          formData,
          {
            headers: {
              Authorization: `Bearer ${accessToken}`,
              "Content-Type": "multipart/form-data",
            },
          },
        );
        if (response.status === 201) {
          toast.success(response.data.message);
        }
      }
      setPostData({ content: "", postImg: null, location: "" });
      setImagePreview(null);
      fetchPosts();
    } catch (error) {
      toast.error(
        error instanceof AxiosError
          ? error.response.data.message
          : "Failed to save post",
      );
    }
  };

  const fetchPosts = async () => {
    try {
      const response = await axios.get(API_PATHS.COMMUNITY.GET_ALL_POSTS);
      setPosts(response.data.data);
    } catch (error) {
      toast.error("Failed to fetch posts");
    }
  };

  const GUEST_LIKES_KEY = "guestLikedPosts";

  const getGuestLikes = () =>
    JSON.parse(localStorage.getItem(GUEST_LIKES_KEY) || "[]");

  const handleLike = async (postId) => {
    if (!isAuthenticated) {
      const guestLikes = getGuestLikes();
      const alreadyLiked = guestLikes.includes(postId);
      const action = alreadyLiked ? "unlike" : "like";
      try {
        const response = await axios.post(
          API_PATHS.COMMUNITY.GUEST_LIKE_POST(postId),
          { action },
        );
        if (response.status === 200) {
          const updated = alreadyLiked
            ? guestLikes.filter((id) => id !== postId)
            : [...guestLikes, postId];
          localStorage.setItem(GUEST_LIKES_KEY, JSON.stringify(updated));
          setPosts((prevPosts) =>
            prevPosts.map((post) =>
              post._id === postId
                ? { ...post, guestLikes: response.data.guestLikes }
                : post,
            ),
          );
        }
      } catch {
        toast.error("Failed to like post");
      }
      return;
    }
    try {
      const response = await axios.post(
        API_PATHS.COMMUNITY.LIKE_POST(postId),
        {},
        { headers: { Authorization: `Bearer ${accessToken}` } },
      );
      if (response.status === 200) {
        setPosts((prevPosts) =>
          prevPosts.map((post) =>
            post._id === postId
              ? { ...post, likes: response.data.likes }
              : post,
          ),
        );
      }
    } catch {
      toast.error("Failed to like post");
    }
  };

  const handleEdit = (post) => {
    setEditingPost(post);
    setPostData({
      content: post.content,
      postImg: null,
      location: post.location,
    });
    setImagePreview(post.postImg);
    setActiveView("home");
    toast("Note: You can only edit content and location, not images", {
      icon: "ℹ️",
    });
  };

  const handleDelete = async (postId) => {
    if (!window.confirm("Are you sure you want to delete this post?")) return;
    try {
      const response = await axios.delete(
        API_PATHS.COMMUNITY.DELETE_POST(postId),
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        },
      );
      if (response.status === 200) {
        toast.success("Post deleted successfully");
        fetchPosts();
      }
    } catch (error) {
      toast.error("Failed to delete post");
    }
  };

  const displayedPosts = isAuthenticated
    ? activeView === "myPosts"
      ? posts.filter((post) => post.author._id === user._id)
      : activeView === "search"
        ? posts.filter((post) => {
            const matchesSearch =
              post.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
              `${post.author.firstname} ${post.author.lastname}`
                .toLowerCase()
                .includes(searchQuery.toLowerCase()) ||
              post.location.toLowerCase().includes(searchQuery.toLowerCase());

            if (filterType === "location" && filterValue) {
              return (
                matchesSearch &&
                post.location.toLowerCase().includes(filterValue.toLowerCase())
              );
            }
            if (filterType === "date" && filterValue) {
              const postDate = new Date(post.createdAt)
                .toISOString()
                .split("T")[0];
              return matchesSearch && postDate === filterValue;
            }
            return matchesSearch;
          })
        : posts
    : posts.slice(0, 5);

  useEffect(() => {
    fetchPosts();
  }, []);

  return (
    <>
      <div className="flex h-screen bg-gray-50 overflow-hidden mt-18">
        {/* Desktop Sidebar */}
        {isAuthenticated && (
          <div className="hidden md:block w-64 shrink-0 overflow-y-auto">
            <CommunitySidebar
              onHomeClick={() => setActiveView("home")}
              onSearchClick={() => setActiveView("search")}
              onMyPostClick={() =>
                setActiveView(activeView === "myPosts" ? "home" : "myPosts")
              }
              onLeaderboardClick={() => setActiveView("leaderboard")}
              activeView={activeView}
            />
          </div>
        )}

        <div className="flex-1 overflow-y-auto">
          <div className="max-w-6xl mx-auto p-6">
            {/* Mobile Tabs for Authenticated Users */}
            {isAuthenticated && (
              <div className="md:hidden bg-white rounded-lg shadow mb-6">
                <div className="flex border-b">
                  <button
                    onClick={() => setActiveView("home")}
                    className={`flex-1 py-3 px-2 text-center text-sm font-medium transition-colors ${
                      activeView === "home"
                        ? "text-teal-700 border-b-2 border-teal-700"
                        : "text-gray-500 hover:text-gray-700"
                    }`}
                  >
                    Home
                  </button>
                  <button
                    onClick={() => setActiveView("myPosts")}
                    className={`flex-1 py-3 px-2 text-center text-sm font-medium transition-colors ${
                      activeView === "myPosts"
                        ? "text-teal-700 border-b-2 border-teal-700"
                        : "text-gray-500 hover:text-gray-700"
                    }`}
                  >
                    My Posts
                  </button>
                  <button
                    onClick={() => setActiveView("leaderboard")}
                    className={`flex-1 py-3 px-2 text-center text-sm font-medium transition-colors ${
                      activeView === "leaderboard"
                        ? "text-teal-700 border-b-2 border-teal-700"
                        : "text-gray-500 hover:text-gray-700"
                    }`}
                  >
                    Leaderboard
                  </button>
                  <button
                    onClick={() => setActiveView("search")}
                    className={`flex-1 py-3 px-2 text-center text-sm font-medium transition-colors ${
                      activeView === "search"
                        ? "text-teal-700 border-b-2 border-teal-700"
                        : "text-gray-500 hover:text-gray-700"
                    }`}
                  >
                    search
                  </button>
                  <button
                    onClick={() => navigate("/myprofile")}
                    className={`flex-1 py-3 px-2 text-center text-sm font-medium transition-colors ${
                      activeView === "myProfile"
                        ? "text-teal-700 border-b-2 border-teal-700"
                        : "text-gray-500 hover:text-gray-700"
                    }`}
                  >
                    My Profile
                  </button>
                </div>
              </div>
            )}
            {isAuthenticated && activeView === "search" && (
              <div className="bg-white rounded-lg shadow mb-6 p-4">
                <div className="flex gap-3">
                  <input
                    type="text"
                    placeholder="Search by content, author, or location..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="input input-bordered flex-1 border-teal-700 focus:border-teal-700 focus:outline-none"
                  />
                  <select
                    value={filterType}
                    onChange={(e) => {
                      setFilterType(e.target.value);
                      setFilterValue("");
                    }}
                    className="select select-bordered border-teal-700 focus:border-teal-700 focus:outline-none w-48"
                  >
                    <option value="all">All Posts</option>
                    <option value="location">By Location</option>
                    <option value="date">By Date</option>
                  </select>
                  {filterType === "location" && (
                    <input
                      type="text"
                      placeholder="Enter location..."
                      value={filterValue}
                      onChange={(e) => setFilterValue(e.target.value)}
                      className="input input-bordered w-48 border-teal-700 focus:border-teal-700 focus:outline-none"
                    />
                  )}
                  {filterType === "date" && (
                    <input
                      type="date"
                      value={filterValue}
                      onChange={(e) => setFilterValue(e.target.value)}
                      className="input input-bordered w-48 border-teal-700 focus:border-teal-700 focus:outline-none"
                    />
                  )}
                </div>
              </div>
            )}

            {isAuthenticated &&
              activeView !== "leaderboard" &&
              activeView !== "search" && (
                <PostForm
                  user={user}
                  postData={postData}
                  setPostData={setPostData}
                  imagePreview={imagePreview}
                  setImagePreview={setImagePreview}
                  handleImageUpload={handleImageUpload}
                  handlePostSubmit={handlePostSubmit}
                  editingPost={editingPost}
                />
              )}

            {!isAuthenticated && (
              <div className="bg-white rounded-lg shadow mb-6">
                <div className="flex border-b">
                  <button
                    onClick={() => setActiveTab("posts")}
                    className={`flex-1 py-3 px-4 text-center font-medium transition-colors ${
                      activeTab === "posts"
                        ? "text-teal-700 border-b-2 border-teal-700"
                        : "text-gray-500 hover:text-gray-700"
                    }`}
                  >
                    Posts
                  </button>
                  <button
                    onClick={() => setActiveTab("leaderboard")}
                    className={`flex-1 py-3 px-4 text-center font-medium transition-colors ${
                      activeTab === "leaderboard"
                        ? "text-teal-700 border-b-2 border-teal-700"
                        : "text-gray-500 hover:text-gray-700"
                    }`}
                  >
                    Leaderboard
                  </button>
                </div>
              </div>
            )}

            {(isAuthenticated
              ? activeView !== "leaderboard"
              : activeTab === "posts") && (
              <>
                {activeView === "search" &&
                  displayedPosts.length === 0 &&
                  searchQuery && (
                    <div className="text-center py-10 text-gray-500">
                      No posts found matching "{searchQuery}"
                    </div>
                  )}
                <PostsGrid
                  posts={displayedPosts}
                  isAuthenticated={isAuthenticated}
                  user={user}
                  guestLikedPosts={JSON.parse(localStorage.getItem("guestLikedPosts") || "[]")}
                  handleLike={handleLike}
                  handleEdit={handleEdit}
                  handleDelete={handleDelete}
                />
              </>
            )}

            {(isAuthenticated
              ? activeView === "leaderboard"
              : activeTab === "leaderboard") && (
              <Leaderboard isAuthenticated={isAuthenticated} />
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default Community;
