import react from "react";
import { FaHome, FaSearch, FaTrophy, FaUser, FaBookmark } from "react-icons/fa";
import { useNavigate } from "react-router";

const CommunitySidebar = ({ onHomeClick, onSearchClick, onMyPostClick, onLeaderboardClick, activeView }) => {
  const navigate = useNavigate();
  return (
    <div className="w-64 bg-white p-4 shadow-lg h-full">
      <div className="space-y-2">
        <button
          onClick={onHomeClick}
          className={`flex items-center gap-3 w-full p-3 rounded-lg ${activeView === "home" ? "bg-teal-700 text-white" : "hover:bg-gray-100"}`}
        >
          <FaHome /> Home
        </button>
        <button
          onClick={onSearchClick}
          className={`flex items-center gap-3 w-full p-3 rounded-lg ${activeView === "search" ? "bg-teal-700 text-white" : "hover:bg-gray-100"}`}
        >
          <FaSearch /> Search
        </button>
        <button
          onClick={onLeaderboardClick}
          className={`flex items-center gap-3 w-full p-3 rounded-lg ${activeView === "leaderboard" ? "bg-teal-700 text-white" : "hover:bg-gray-100"}`}
        >
          <FaTrophy /> Leaderboard
        </button>
        <button
          onClick={onMyPostClick}
          className={`flex items-center gap-3 w-full p-3 rounded-lg ${activeView === "myPosts" ? "bg-teal-700 text-white" : "hover:bg-gray-100"}`}
        >
          <FaBookmark /> MyPost
        </button>
        <button
          className="flex items-center gap-3 w-full p-3 rounded-lg hover:bg-gray-100"
          onClick={() => navigate("/myprofile")}
        >
          <FaUser /> Profile
        </button>
      </div>
    </div>
  );
};

export default CommunitySidebar;
