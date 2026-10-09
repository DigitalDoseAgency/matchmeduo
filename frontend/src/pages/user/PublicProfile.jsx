import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router";
import axios from "axios";
import { API_PATHS } from "@utils/config";
import useUserStore from "@stores/user-store";
import toast from "react-hot-toast";
import { 
  FaUserPlus, 
  FaUserMinus, 
  FaAward, 
  FaCrown, 
  FaStar, 
  FaCalendarAlt, 
  FaMapMarkerAlt, 
  FaUserFriends 
} from "react-icons/fa";
import { FiEye, FiHeart, FiMessageSquare, FiMail, FiEdit2, FiActivity } from "react-icons/fi";

const PublicProfile = () => {
  const { username } = useParams();
  const { accessToken, isAuthenticated, user: currentUser } = useUserStore();
  const [profile, setProfile] = useState(null);
  const [relations, setRelations] = useState({ followers: [], following: [] });
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("activities"); // 'activities', 'followers', 'following'
  const navigate = useNavigate();

  const fetchProfileData = async () => {
    try {
      setLoading(true);
      const config = {};
      if (accessToken) {
        config.headers = { Authorization: `Bearer ${accessToken}` };
      }

      // Fetch profile
      const response = await axios.get(API_PATHS.COMMUNITY_PROFILES.GET_PUBLIC(username), config);
      if (response.data.success) {
        const profileData = response.data.data;
        setProfile(profileData);

        // Fetch follow relations (followers, following)
        const relResponse = await axios.get(`${API_PATHS.COMMUNITY_PROFILES.RELATIONS_LIST}?userId=${profileData._id}`);
        if (relResponse.data.success) {
          setRelations(relResponse.data.data);
        }

        // Fetch user activities
        const actConfig = {};
        if (accessToken) {
          actConfig.headers = { Authorization: `Bearer ${accessToken}` };
        }
        const actResponse = await axios.get(`${API_PATHS.COMMUNITY_PROFILES.ACTIVITY_FEED}?userId=${profileData._id}`, actConfig);
        if (actResponse.data.success) {
          setActivities(actResponse.data.data);
        }
      }
    } catch (error) {
      console.error("Error loading public profile:", error);
      toast.error("Failed to load traveler profile");
      navigate("/community");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfileData();
  }, [username, accessToken]);

  const handleFollowToggle = async () => {
    if (!isAuthenticated) {
      toast.error("Please log in to follow travelers");
      navigate("/auth", { state: { redirectTo: `/profile/${username}` } });
      return;
    }

    try {
      // Optimistic rendering
      const isFollowingPrev = profile.isFollowing;
      const countDiff = isFollowingPrev ? -1 : 1;
      
      setProfile(prev => ({
        ...prev,
        isFollowing: !isFollowingPrev,
        stats: {
          ...prev.stats,
          followersCount: Math.max(0, prev.stats.followersCount + countDiff)
        }
      }));

      const response = await axios.post(
        API_PATHS.COMMUNITY_PROFILES.FOLLOW(profile._id),
        {},
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );

      if (response.data.success) {
        toast.success(response.data.message);
        // Refresh relations list in background
        const relResponse = await axios.get(`${API_PATHS.COMMUNITY_PROFILES.RELATIONS_LIST}?userId=${profile._id}`);
        if (relResponse.data.success) {
          setRelations(relResponse.data.data);
        }
      }
    } catch (error) {
      console.error("Error toggling follow status:", error);
      toast.error("Failed to toggle follow status");
      // Revert optimistic update
      fetchProfileData();
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex justify-center items-center bg-base-300">
        <div className="loading loading-spinner loading-xl text-[#236b72]"></div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen flex flex-col justify-center items-center bg-base-300 py-20 text-center">
        <h2 className="text-2xl font-playfair font-bold text-slate-800 mb-2">Traveler Not Found</h2>
        <p className="text-slate-500 mb-6">The requested public profile does not exist or may have been deleted.</p>
        <Link to="/community" className="btn bg-[#236b72] text-white hover:bg-[#1a5359]">
          Back to Community
        </Link>
      </div>
    );
  }

  const isOwnProfile = currentUser && currentUser._id === profile._id;

  // Determine reputation badge tier
  const getReputationTier = (score) => {
    if (score >= 600) return { name: "Legendary Traveler", style: "bg-purple-100 text-purple-800 border-purple-200" };
    if (score >= 300) return { name: "Elite Companion", style: "bg-amber-100 text-amber-800 border-amber-200" };
    if (score >= 100) return { name: "Rising Explorer", style: "bg-blue-100 text-blue-800 border-blue-200" };
    return { name: "Novice Companion", style: "bg-slate-100 text-slate-700 border-slate-200" };
  };

  const tier = getReputationTier(profile.reputationScore);

  const getActivityMessage = (type) => {
    switch (type) {
      case "review_published": return "📝 Published a Listing Review";
      case "achievement_unlocked": return "🏆 Unlocked a Milestone Achievement";
      case "new_referral": return "🤝 Referred a New Active Traveler";
      case "listing_saved": return "❤️ Saved a Listing to Favorites";
      default: return "⚡ Engagement Action Recorded";
    }
  };

  return (
    <div className="bg-base-300 md:py-18 md:px-28 py-20 min-h-screen text-left">
      <div className="max-w-5xl mx-auto px-4">
        {/* Profile Card Header */}
        <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-slate-100 mb-8">
          <div className="flex flex-col md:flex-row gap-6 md:items-center justify-between">
            <div className="flex flex-col md:flex-row items-center gap-6 text-center md:text-left">
              <img 
                src={profile.profilephoto || "https://i.pravatar.cc/150"} 
                alt={`${profile.firstname} ${profile.lastname}`}
                className="w-24 h-24 md:w-28 md:h-28 rounded-full object-cover border-4 border-slate-50 shadow-md"
              />
              <div className="space-y-2">
                <div className="flex flex-col md:flex-row md:items-center gap-2.5">
                  <h1 className="text-2xl md:text-3xl font-playfair font-bold text-slate-800">
                    {profile.firstname} {profile.lastname}
                  </h1>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border uppercase tracking-wider inline-block ${tier.style}`}>
                    {tier.name}
                  </span>
                </div>
                <p className="text-slate-400 text-sm font-mono">@{profile.username}</p>
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-xs text-slate-500">
                  <span className="flex items-center gap-1"><FaCalendarAlt /> Member since {new Date(profile.memberSince).toLocaleDateString()}</span>
                  {(profile.country || profile.states) && (
                    <span className="flex items-center gap-1">
                      <FaMapMarkerAlt /> {profile.states ? `${profile.states}, ` : ""}{profile.country}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-center gap-3">
              {isOwnProfile ? (
                <Link
                  to="/account/profile"
                  className="btn bg-[#236b72] hover:bg-[#1a5359] text-white border-none rounded-xl px-6 py-2.5 font-semibold text-sm cursor-pointer flex items-center gap-2"
                >
                  <FiEdit2 size={14} /> Edit Profile Settings
                </Link>
              ) : (
                <button
                  onClick={handleFollowToggle}
                  className={`btn rounded-xl px-6 py-2.5 font-semibold text-sm cursor-pointer flex items-center gap-2 border transition-all ${
                    profile.isFollowing 
                      ? "bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200" 
                      : "bg-[#236b72] hover:bg-[#1a5359] text-white border-none"
                  }`}
                >
                  {profile.isFollowing ? (
                    <>
                      <FaUserMinus /> Unfollow Traveler
                    </>
                  ) : (
                    <>
                      <FaUserPlus /> Follow Traveler
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          {profile.shortbio && (
            <div className="mt-8 pt-6 border-t border-slate-100 text-center md:text-left">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Short Bio</h3>
              <p className="text-slate-600 text-sm leading-relaxed max-w-2xl">{profile.shortbio}</p>
            </div>
          )}
        </div>

        {/* User Stats Breakdown Grid */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
          <div className="bg-white p-5 rounded-2xl border border-slate-100 text-center shadow-xs">
            <span className="text-2xl font-bold text-slate-800 block">{profile.stats?.followersCount || 0}</span>
            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block mt-1">Followers</span>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-100 text-center shadow-xs">
            <span className="text-2xl font-bold text-slate-800 block">{profile.stats?.followingCount || 0}</span>
            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block mt-1">Following</span>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-100 text-center shadow-xs">
            <span className="text-2xl font-bold text-slate-800 block">{profile.stats?.reviewsCount || 0}</span>
            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block mt-1">Reviews</span>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-100 text-center shadow-xs">
            <span className="text-2xl font-bold text-indigo-600 block">{profile.rewardPoints || 0}</span>
            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block mt-1">Loyalty Pts</span>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-100 text-center shadow-xs col-span-2 md:col-span-1">
            <span className="text-2xl font-bold text-emerald-600 block">{profile.reputationScore || 0}</span>
            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block mt-1">Reputation</span>
          </div>
        </div>

        {/* Achievements list */}
        {profile.achievements?.length > 0 && (
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 mb-8">
            <h3 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2">
              <FaAward className="text-yellow-500" /> Earned B2B Badges
            </h3>
            <div className="flex flex-wrap gap-3">
              {profile.achievements.map((ach) => (
                <div key={ach} className="bg-amber-50 border border-amber-100 text-[#236b72] rounded-xl px-4 py-2 text-xs font-semibold flex items-center gap-1.5 shadow-xs">
                  <FaCrown className="text-amber-500 text-xs" /> {ach}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab Selection */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
          <div className="flex border-b border-slate-100 mb-6 gap-6">
            <button
              onClick={() => setActiveTab("activities")}
              className={`pb-3 font-semibold text-sm relative transition-colors cursor-pointer ${
                activeTab === "activities" ? "text-[#236b72]" : "text-slate-400 hover:text-slate-600"
              }`}
            >
              Recent Timeline
              {activeTab === "activities" && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#236b72] rounded-full" />
              )}
            </button>
            <button
              onClick={() => setActiveTab("followers")}
              className={`pb-3 font-semibold text-sm relative transition-colors cursor-pointer ${
                activeTab === "followers" ? "text-[#236b72]" : "text-slate-400 hover:text-slate-600"
              }`}
            >
              Followers ({relations.followers.length})
              {activeTab === "followers" && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#236b72] rounded-full" />
              )}
            </button>
            <button
              onClick={() => setActiveTab("following")}
              className={`pb-3 font-semibold text-sm relative transition-colors cursor-pointer ${
                activeTab === "following" ? "text-[#236b72]" : "text-slate-400 hover:text-slate-600"
              }`}
            >
              Following ({relations.following.length})
              {activeTab === "following" && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#236b72] rounded-full" />
              )}
            </button>
          </div>

          {/* Tab content */}
          {activeTab === "activities" && (
            <div className="space-y-6">
              {activities.length === 0 ? (
                <div className="text-center py-10 text-slate-400 text-sm flex flex-col items-center gap-2">
                  <FiActivity className="text-2xl text-slate-300" />
                  No recent activities recorded on this profile.
                </div>
              ) : (
                <div className="relative border-l-2 border-slate-100 ml-4 pl-6 space-y-6">
                  {activities.map((act) => (
                    <div key={act._id} className="relative">
                      {/* Timeline dot */}
                      <span className="absolute -left-[31px] top-1.5 w-3.5 h-3.5 bg-white border-2 border-[#236b72] rounded-full"></span>
                      
                      <div>
                        <span className="font-semibold text-slate-800 text-sm block">
                          {getActivityMessage(act.type)}
                        </span>
                        <p className="text-slate-500 text-xs mt-1">{act.message}</p>
                        <span className="text-[10px] text-slate-400 block mt-1.5">
                          {new Date(act.createdAt).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Followers / Following List */}
          {(activeTab === "followers" || activeTab === "following") && (
            <div className="space-y-4">
              {(() => {
                const list = activeTab === "followers" ? relations.followers : relations.following;
                if (list.length === 0) {
                  return (
                    <div className="text-center py-10 text-slate-450 text-sm">
                      No connections found under this tab category.
                    </div>
                  );
                }
                return list.map(item => (
                  <div 
                    key={item._id} 
                    className="flex items-center justify-between p-4 rounded-xl border border-slate-50 bg-slate-50/40 hover:bg-slate-50/70 transition-all duration-200"
                  >
                    <Link to={`/profile/${item.username || item._id}`} className="flex items-center gap-3 cursor-pointer">
                      <img 
                        src={item.profilephoto || "https://i.pravatar.cc/150"} 
                        alt={`${item.firstname} ${item.lastname}`} 
                        className="w-10 h-10 rounded-full object-cover border border-slate-200 shadow-xs"
                      />
                      <div>
                        <span className="font-semibold text-slate-800 text-sm block">
                          {item.firstname} {item.lastname}
                        </span>
                        <span className="text-slate-400 text-xs block font-mono">@{item.username}</span>
                      </div>
                    </Link>

                    <div className="text-right flex items-center gap-2">
                      <span className="bg-emerald-50 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded border border-emerald-100">
                        ⭐ {item.reputationScore || 0} rep
                      </span>
                    </div>
                  </div>
                ));
              })()}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PublicProfile;
