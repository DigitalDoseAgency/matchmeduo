import React, { useEffect, useState } from "react";
import { FaHeart, FaMedal } from "react-icons/fa";
import { useNavigate } from "react-router";
import axios from "axios";
import { API_PATHS } from "@utils/config";
import toast from "react-hot-toast";
import useUserStore from "@stores/user-store";

const Leaderboard = ({ isAuthenticated }) => {
  const navigate = useNavigate();
  const [leaderboardData, setLeaderboardData] = useState([]);
  const [allPosts, setAllPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("weekly");
  const { accessToken } = useUserStore();

  const filterByPeriod = (posts, period) => {
    const now = new Date();
    const filtered = posts.filter((post) => {
      const postDate = new Date(post.createdAt);
      if (period === "weekly") {
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        return postDate >= weekAgo;
      } else if (period === "monthly") {
        const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        return postDate >= monthAgo;
      }
      return true;
    });

    const authorMap = {};
    filtered.forEach((post) => {
      const authorId = post.author._id;
      if (!authorMap[authorId]) {
        authorMap[authorId] = [];
      }
      authorMap[authorId].push(post);
    });

    const leaderboard = Object.values(authorMap).map((posts) => {
      const latest3 = posts
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 3);
      const totalLikes = latest3.reduce(
        (sum, post) => sum + (post.likes?.length || 0),
        0,
      );
      const highestLikedPost = latest3.sort(
        (a, b) => (b.likes?.length || 0) - (a.likes?.length || 0),
      )[0];
      return { ...highestLikedPost, totalLikes };
    });

    return leaderboard.sort((a, b) => b.totalLikes - a.totalLikes);
  };

  useEffect(() => {
    const fetchLeaderboard = async () => {
      setLoading(true);
      try {
        const response = await axios.get(API_PATHS.COMMUNITY.GET_ALL_POSTS, {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        setAllPosts(response.data.data);
        const filtered = filterByPeriod(response.data.data, activeTab);
        setLeaderboardData(filtered);
      } catch (error) {
        toast.error("Failed to fetch leaderboard");
      } finally {
        setLoading(false);
      }
    };
    fetchLeaderboard();
  }, []);

  useEffect(() => {
    const filtered = filterByPeriod(allPosts, activeTab);
    setLeaderboardData(filtered);
  }, [activeTab]);

  const getRankBadge = (rank) => {
    const colors = {
      1: "text-yellow-500",
      2: "text-gray-400",
      3: "text-orange-600",
    };
    return (
      <div className="flex flex-col items-center">
        <FaMedal className={`${colors[rank] || "text-gray-500"} text-2xl`} />
        <span className="text-xs text-gray-500 mt-1">{rank}</span>
      </div>
    );
  };

  return (
    <div className="relative">
      <div className="bg-primary rounded-lg p-1 mb-4 inline-flex gap-1">
        <button
          onClick={() => setActiveTab("weekly")}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            activeTab === "weekly"
              ? "bg-white text-primary"
              : "text-white hover:bg-white/10"
          }`}
        >
          Weekly
        </button>
        <button
          onClick={() => setActiveTab("monthly")}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            activeTab === "monthly"
              ? "bg-white text-primary"
              : "text-white hover:bg-white/10"
          }`}
        >
          Monthly
        </button>
      </div>
      {loading ? (
        <div className="flex justify-center items-center py-10">
          <span className="loading loading-spinner loading-lg text-teal-700"></span>
        </div>
      ) : (
        <div className={!isAuthenticated ? "blur-md" : ""}>
          {leaderboardData.map((user, index) => (
            <div
              key={user._id || user.id}
              className="bg-white border-b border-gray-200 p-4"
            >
              <div className="flex items-start gap-4">
                <div className="shrink-0">{getRankBadge(index + 1)}</div>

                <div className="avatar shrink-0">
                  <div className="w-12 h-12 rounded-full">
                    <img
                      src={user.author?.profilephoto || user.avatar}
                      alt={user.author?.firstname || user.name}
                    />
                  </div>
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold text-gray-900 text-base">
                      {user.author
                        ? `${user.author.firstname} ${user.author.lastname}`
                        : user.name}
                    </h3>
                    <div className="flex gap-2">
                      <button
                        className="btn btn-sm btn-outline border-primary text-accent hover:bg-teal-50"
                        onClick={() => {
                          navigate(`/users/${user.author._id}`);
                        }}
                      >
                        View Profile
                      </button>
                      <button className="btn btn-sm bg-accent text-white hover:bg-teal-800 border-none">
                        Follow
                      </button>
                    </div>
                  </div>
                  <div className="bg-gray-100 p-3 rounded-lg">
                    <p className="text-gray-700 text-sm mb-2">
                      {user.content || user.description}
                    </p>
                    <div className="flex items-center justify-between">
                      <p className="flex items-center gap-2">
                        <FaHeart className="text-gray-400" size={18} />
                        {user.likes?.length || 0} likes
                      </p>
                      {/* <button className="btn btn-sm btn-outline border-teal-700 text-teal-700 hover:bg-teal-50">
                        View Post
                      </button> */}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {!isAuthenticated && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="relative z-10 bg-white rounded-lg shadow-xl p-8 text-center max-w-md">
            <h3 className="text-2xl font-bold text-teal-700 mb-3">
              Login Required
            </h3>
            <p className="text-gray-600 mb-6">
              Please login to view the leaderboard
            </p>
            <button
              onClick={() => navigate("/auth")}
              className="btn bg-teal-700 text-white hover:bg-teal-800 border-none px-8"
            >
              Login Now
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Leaderboard;
