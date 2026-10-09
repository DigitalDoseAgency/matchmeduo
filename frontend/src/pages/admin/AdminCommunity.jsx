import { API_PATHS } from "@utils/config";
import axios from "axios";
import React, { useState, useEffect } from "react";
import {
  FaTrophy,
  FaRegFileAlt,
  FaRegHeart,
  FaRegFlag,
  FaTrash,
  FaRegEye,
} from "react-icons/fa";
import { useNavigate } from "react-router";

const AdminCommunity = () => {
  const [activeTab, setActiveTab] = useState("Leaderboard");
  const [sortBy, setSortBy] = useState("Recent");
  const [autoReset, setAutoReset] = useState({ weekly: true, monthly: true });
  const [leaderboardData, setLeaderboardData] = useState([]);
  const [postsData, setPostsData] = useState([]);
  const [stats, setStats] = useState({
    topUser: { name: "", points: 0 },
    totalPosts: 0,
    totalLikes: 0,
    totalReports: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchCommunityData();
    fetchAllPosts();
  }, []);

  const fetchCommunityData = async () => {
    try {
      setLoading(true);
      const response = await axios.get(API_PATHS.COMMUNITY.GET_STATS);
      // console.log("API Response:", response.data);
      setLeaderboardData(response.data.leaderboard || []);
      setStats(response.data.stats);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchAllPosts = async () => {
    try {
      const response = await axios.get(API_PATHS.COMMUNITY.GET_ALL_POSTS);
      setPostsData(response.data.data || []);
      // console.log("Posts API Response:", response.data.data);
    } catch (err) {
      console.error("Error fetching posts:", err);
    }
  };

  if (loading)
    return (
      <div className="min-h-screen bg-gray-50 p-6 flex items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  if (error)
    return (
      <div className="min-h-screen bg-gray-50 p-6 flex items-center justify-center">
        <p className="text-red-500">Error: {error}</p>
      </div>
    );

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-gray-800 mb-1">
            Community Management
          </h1>
          <p className="text-sm text-gray-500">
            Monitor posts, handle leaderboard rankings, manage reports, and
            maintain a safe & active community
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
            <div className="flex items-start justify-between">
              <div className="bg-orange-100 p-2 rounded-lg">
                <FaTrophy className="text-orange-500 text-xl" />
              </div>
            </div>
            <div className="mt-3">
              <p className="text-xs text-gray-500 mb-1">Top User of the week</p>
              <p className="text-lg font-semibold text-gray-800">
                {stats.topUser.name || "N/A"}
              </p>
              <p className="text-xs text-gray-400 mt-1">
                {stats.topUser.points} points this week
              </p>
            </div>
          </div>

          <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
            <div className="flex items-start justify-between">
              <div className="bg-blue-100 p-2 rounded-lg">
                <FaRegFileAlt className="text-blue-500 text-xl" />
              </div>
            </div>
            <div className="mt-3">
              <p className="text-xs text-gray-500 mb-1">Total Posts</p>
              <p className="text-lg font-semibold text-gray-800">
                {stats.totalPosts.toLocaleString()}
              </p>
              <p className="text-xs text-gray-400 mt-1">
                Active posts by all users
              </p>
            </div>
          </div>

          <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
            <div className="flex items-start justify-between">
              <div className="bg-green-100 p-2 rounded-lg">
                <FaRegHeart className="text-green-500 text-xl" />
              </div>
            </div>
            <div className="mt-3">
              <p className="text-xs text-gray-500 mb-1">Total Likes</p>
              <p className="text-lg font-semibold text-gray-800">
                {stats.totalLikes.toLocaleString()}
              </p>
              <p className="text-xs text-gray-400 mt-1">
                Likes across the platform
              </p>
            </div>
          </div>

          <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
            <div className="flex items-start justify-between">
              <div className="bg-red-100 p-2 rounded-lg">
                <FaRegFlag className="text-red-500 text-xl" />
              </div>
            </div>
            <div className="mt-3">
              <p className="text-xs text-gray-500 mb-1">
                Total reports Flagged
              </p>
              <p className="text-lg font-semibold text-gray-800">
                {stats.totalReports}
              </p>
              <p className="text-xs text-gray-400 mt-1">Pending admin review</p>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex gap-6">
          {/* Left Section - Leaderboard */}
          <div className="flex-1 bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            {/* Tabs */}
            <div className="flex gap-2 mb-6 border-b border-gray-200">
              <button
                onClick={() => setActiveTab("Leaderboard")}
                className={`px-4 py-2 text-sm font-medium ${
                  activeTab === "Leaderboard"
                    ? "text-teal-600 border-b-2 border-teal-600"
                    : "text-gray-500"
                }`}
              >
                Leaderboard
              </button>
              <button
                onClick={() => setActiveTab("Posts")}
                className={`px-4 py-2 text-sm font-medium ${
                  activeTab === "Posts"
                    ? "text-teal-600 border-b-2 border-teal-600"
                    : "text-gray-500"
                }`}
              >
                Posts
              </button>
            </div>

            {/* Leaderboard/Posts Header */}
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-800">
                {activeTab === "Leaderboard"
                  ? "Leaderboard Rankings"
                  : "All Posts"}
              </h2>
              {activeTab === "Leaderboard" && (
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                >
                  <option>Recent</option>
                  <option>Top Rated</option>
                  <option>Most Liked</option>
                </select>
              )}
            </div>

            {/* Conditional Rendering */}
            {activeTab === "Leaderboard" ? (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-3 px-4 text-xs font-medium text-gray-500">
                        Rank
                      </th>
                      <th className="text-left py-3 px-4 text-xs font-medium text-gray-500">
                        User ID
                      </th>
                      <th className="text-left py-3 px-4 text-xs font-medium text-gray-500">
                        User profile
                      </th>
                      <th className="text-left py-3 px-4 text-xs font-medium text-gray-500">
                        Total Likes
                      </th>
                      <th className="text-left py-3 px-4 text-xs font-medium text-gray-500">
                        Points
                      </th>
                      <th className="text-left py-3 px-4 text-xs font-medium text-gray-500">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {leaderboardData.length === 0 ? (
                      <tr>
                        <td
                          colSpan="6"
                          className="text-center py-4 text-gray-500"
                        >
                          No data available
                        </td>
                      </tr>
                    ) : (
                      leaderboardData.map((user) => (
                        <tr
                          key={user.rank}
                          className="border-b border-gray-100 hover:bg-gray-50"
                        >
                          <td className="py-3 px-4 text-sm text-gray-700">
                            #{user.rank}
                          </td>
                          <td className="py-3 px-4 text-sm text-gray-700">
                            {user.authorId?.slice(-4) || "N/A"}
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 bg-teal-100 rounded-full flex items-center justify-center text-teal-600 font-medium text-sm">
                                {user.firstname?.charAt(0).toUpperCase()}
                                {user.lastname?.charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <p className="text-sm font-medium text-gray-800">
                                  {user.firstname} {user.lastname}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-sm text-gray-700">
                            {user.totalLikes}
                          </td>
                          <td className="py-3 px-4 text-sm text-gray-700">
                            {user.points}
                          </td>
                          <td className="py-3 px-4">
                            <button
                              onClick={() => navigate(`/admin/userdetails/${user.authorId}`)}
                              className="px-3 py-1 text-xs text-gray-600 border border-gray-300 rounded-full hover:bg-gray-50 flex items-center gap-1.5"
                            >
                              <FaRegEye /> View
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-3 px-4 text-xs font-medium text-gray-500">
                        Post ID
                      </th>
                      <th className="text-left py-3 px-4 text-xs font-medium text-gray-500">
                        User profile
                      </th>
                      <th className="text-left py-3 px-4 text-xs font-medium text-gray-500">
                        Likes
                      </th>
                      <th className="text-left py-3 px-4 text-xs font-medium text-gray-500">
                        Shares
                      </th>
                      <th className="text-left py-3 px-4 text-xs font-medium text-gray-500">
                        Image
                      </th>
                      <th className="text-left py-3 px-4 text-xs font-medium text-gray-500">
                        Posted on
                      </th>
                      <th className="text-left py-3 px-4 text-xs font-medium text-gray-500">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {postsData.length === 0 ? (
                      <tr>
                        <td
                          colSpan="7"
                          className="text-center py-4 text-gray-500"
                        >
                          No posts available
                        </td>
                      </tr>
                    ) : (
                      postsData.map((post) => (
                        <tr
                          key={post._id}
                          className="border-b border-gray-100 hover:bg-gray-50"
                        >
                          <td className="py-3 px-4 text-sm text-gray-700">
                            {post._id.slice(-4)}
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 bg-teal-100 rounded-full flex items-center justify-center text-teal-600 font-medium text-sm">
                                {post.author.firstname.charAt(0).toUpperCase()}
                                {post.author.lastname.charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <p className="text-sm font-medium text-gray-800">
                                  {post.author.firstname} {post.author.lastname}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-sm text-gray-700">
                            {post.likes?.length + post.guestLikes || 0}
                          </td>
                          <td className="py-3 px-4 text-sm text-gray-700">
                            {post.shareCount || 0}
                          </td>
                          <td className="py-3 px-4">
                            <div className="w-12 h-12 bg-gray-300 rounded">
                              <img src={post.postImg} />
                            </div>
                          </td>
                          <td className="py-3 px-4 text-sm text-gray-700">
                            {new Date(post.createdAt).toLocaleDateString(
                              "en-GB",
                              {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                              },
                            )}
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex gap-2">
                              <button
                                className="text-gray-600 hover:text-blue-700"
                                onClick={() =>
                                  navigate(`/admin/community/post/${post._id}`)
                                }
                              >
                                <FaRegEye />
                              </button>
                              <button className="text-red-600 hover:text-red-800">
                                <FaTrash />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Right Section - Controls */}
          {/* {activeTab === "Leaderboard" && (
            <div className="w-80 bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-6">
                Leaderboard Controls
              </h3>

               Points Calculation 
              <div className="mb-6">
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  Points calculation
                </label>
                <select className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500">
                  <option>Based on likes</option>
                  <option>Based on posts</option>
                  <option>Based on engagement</option>
                </select>
              </div>

               Time Reset 
              <div className="mb-6">
                <label className="text-sm font-medium text-gray-700 mb-3 block">
                  Time reset
                </label>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">
                      Auto-reset weekly
                    </span>
                    <button
                      onClick={() =>
                        setAutoReset({
                          ...autoReset,
                          weekly: !autoReset.weekly,
                        })
                      }
                      className={`relative w-11 h-6 rounded-full transition-colors ${
                        autoReset.weekly ? "bg-teal-500" : "bg-gray-300"
                      }`}
                    >
                      <span
                        className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform ${
                          autoReset.weekly ? "translate-x-5" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">
                      Auto-reset monthly
                    </span>
                    <button
                      onClick={() =>
                        setAutoReset({
                          ...autoReset,
                          monthly: !autoReset.monthly,
                        })
                      }
                      className={`relative w-11 h-6 rounded-full transition-colors ${
                        autoReset.monthly ? "bg-teal-500" : "bg-gray-300"
                      }`}
                    >
                      <span
                        className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform ${
                          autoReset.monthly ? "translate-x-5" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>
                </div>
              </div>

             Export Buttons 
              <div className="space-y-2">
                <button className="w-full flex items-center justify-center gap-2 px-4 py-2 text-sm text-teal-600 border border-teal-600 rounded-lg hover:bg-teal-50">
                   <Download className="text-sm" /> 
                  Export weekly
                </button>
                <button className="w-full flex items-center justify-center gap-2 px-4 py-2 text-sm text-teal-600 border border-teal-600 rounded-lg hover:bg-teal-50">
                   <Download className="text-sm" /> 
                  Export monthly
                </button>
              </div>
            </div>
          )} */}
        </div>
      </div>
    </div>
  );
};

export default AdminCommunity;
