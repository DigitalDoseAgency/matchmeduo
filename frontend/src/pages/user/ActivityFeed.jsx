import React, { useEffect, useState } from "react";
import useUserStore from "@stores/user-store";
import { useNavigate, Link } from "react-router";
import axios from "axios";
import { API_PATHS } from "@utils/config";
import toast from "react-hot-toast";
import { FaLock, FaCalendarAlt, FaStar, FaAward, FaUserFriends, FaRegClock } from "react-icons/fa";
import { FiActivity, FiEye, FiHeart, FiMessageSquare } from "react-icons/fi";

const ActivityFeed = () => {
  const { accessToken, isAuthenticated } = useUserStore();
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchActivityFeed = async () => {
    try {
      const response = await axios.get(`${API_PATHS.COMMUNITY_PROFILES.ACTIVITY_FEED}`, {
        headers: { Authorization: `Bearer ${accessToken}` }
      });
      if (response.data.success) {
        setActivities(response.data.data);
      }
    } catch (error) {
      console.error("Error loading activity feed:", error);
      toast.error("Failed to load activity logs");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchActivityFeed();
    } else {
      setLoading(false);
    }
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    return (
      <div className="bg-base-300 min-h-screen py-20 px-4 flex flex-col justify-center items-center text-center">
        <div className="bg-white rounded-3xl p-10 max-w-md shadow-md border border-slate-100 flex flex-col items-center">
          <div className="w-16 h-16 bg-[#236b72]/10 rounded-full flex items-center justify-center mb-6">
            <FaLock className="text-[#236b72] text-2xl" />
          </div>
          <h1 className="text-2xl font-playfair font-bold text-slate-800 mb-3">Activity Feed</h1>
          <p className="text-slate-500 text-sm mb-8 leading-relaxed">
            Please log in to view your personalized activity feed and travel engagement logs.
          </p>
          <button
            onClick={() => navigate("/auth", { state: { redirectTo: "/account/activity" } })}
            className="btn bg-[#236b72] hover:bg-[#1a5359] text-white border-none rounded-xl w-full py-3 font-semibold cursor-pointer"
          >
            Log In Now
          </button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex justify-center items-center bg-base-300">
        <div className="loading loading-spinner loading-xl text-[#236b72]"></div>
      </div>
    );
  }

  const getActivityStyle = (type) => {
    switch (type) {
      case "review_published": 
        return { 
          icon: <FiMessageSquare className="text-amber-600 text-base" />, 
          bg: "bg-amber-50 border-amber-100" 
        };
      case "achievement_unlocked": 
        return { 
          icon: <FaAward className="text-yellow-600 text-sm" />, 
          bg: "bg-yellow-50 border-yellow-100" 
        };
      case "new_referral": 
        return { 
          icon: <FaUserFriends className="text-indigo-600 text-base" />, 
          bg: "bg-indigo-50 border-indigo-100" 
        };
      case "listing_saved": 
        return { 
          icon: <FiHeart className="text-rose-600 text-base" />, 
          bg: "bg-rose-50 border-rose-100" 
        };
      default: 
        return { 
          icon: <FiActivity className="text-slate-600 text-base" />, 
          bg: "bg-slate-50 border-slate-100" 
        };
    }
  };

  return (
    <div className="bg-base-300 md:py-18 md:px-28 py-20 min-h-screen text-left font-urbanist">
      <div className="max-w-3xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-playfair font-bold text-slate-800">My Engagement Feed</h1>
          <p className="text-slate-500 text-sm mt-1">
            Track reviews, unlocked badges, milestone saves, and referred traveler signups.
          </p>
        </div>

        {/* Timeline body */}
        <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-slate-100">
          {activities.length === 0 ? (
            <div className="text-center py-20 text-slate-400 text-sm flex flex-col items-center gap-2">
              <FiActivity size={32} className="text-slate-300" />
              <span>You don't have any recent activity events. Try exploring listing deals, writing approved reviews, or referring colleagues to populate your feed!</span>
            </div>
          ) : (
            <div className="relative border-l-2 border-slate-100 ml-5 pl-8 space-y-8">
              {activities.map((act) => {
                const style = getActivityStyle(act.type);
                return (
                  <div key={act._id} className="relative">
                    {/* Floating circular icon on the timeline line */}
                    <span className={`absolute -left-[49px] top-0.5 w-8 h-8 rounded-full flex items-center justify-center border shadow-sm bg-white ${style.bg}`}>
                      {style.icon}
                    </span>
                    
                    <div>
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                        <span className="font-bold text-slate-800 text-base">
                          {act.type.toUpperCase().replace(/_/g, " ")}
                        </span>
                        <span className="text-[10px] text-slate-400 font-semibold flex items-center gap-1">
                          <FaRegClock /> {new Date(act.createdAt).toLocaleString()}
                        </span>
                      </div>
                      <p className="text-slate-600 text-sm mt-1.5 leading-relaxed">{act.message}</p>
                      
                      {act.meta && Object.keys(act.meta).length > 0 && (
                        <div className="mt-3 flex gap-2">
                          {act.meta.listingId && (
                            <Link 
                              to={`/traveldeals/${act.meta.listingId}`}
                              className="text-xs text-[#236b72] hover:text-[#1a5359] font-bold hover:underline cursor-pointer"
                            >
                              View Deal Listing →
                            </Link>
                          )}
                          {act.meta.achievement && (
                            <Link 
                              to="/account/rewards"
                              className="text-xs text-amber-600 hover:text-amber-700 font-bold hover:underline cursor-pointer"
                            >
                              Check Achievements →
                            </Link>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ActivityFeed;
