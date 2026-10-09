import React, { useEffect, useState } from "react";
import useUserStore from "@stores/user-store";
import { useNavigate } from "react-router";
import axios from "axios";
import { API_PATHS } from "@utils/config";
import toast from "react-hot-toast";
import { 
  FaTrophy, 
  FaCopy, 
  FaShareAlt, 
  FaLock, 
  FaCrown, 
  FaCheckCircle, 
  FaHourglassHalf, 
  FaUserFriends, 
  FaMedal, 
  FaPaperPlane 
} from "react-icons/fa";
import { FiTrendingUp, FiEye, FiHeart, FiMessageSquare, FiMail } from "react-icons/fi";

const Rewards = () => {
  const { accessToken, isAuthenticated, user } = useUserStore();
  const [data, setData] = useState(null);
  const [leaderboards, setLeaderboards] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("achievements"); // 'achievements' or 'leaderboards'
  const [leaderboardCategory, setLeaderboardCategory] = useState("reviewers"); // 'reviewers', 'explorers', 'ambassadors'
  const navigate = useNavigate();

  const fetchData = async () => {
    try {
      const [dashResponse, leaderResponse] = await Promise.all([
        axios.get(API_PATHS.REWARDS.DASHBOARD, {
          headers: { Authorization: `Bearer ${accessToken}` }
        }),
        axios.get(API_PATHS.REWARDS.LEADERBOARD)
      ]);

      if (dashResponse.data.success) {
        setData(dashResponse.data.data);
      }
      if (leaderResponse.data.success) {
        setLeaderboards(leaderResponse.data.data);
      }
    } catch (error) {
      console.error("Error fetching rewards/gamification data:", error);
      toast.error("Failed to load rewards dashboard");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchData();
    } else {
      setLoading(false);
    }
  }, [isAuthenticated]);

  const handleCopyCode = () => {
    if (!data?.referralCode) return;
    navigator.clipboard.writeText(data.referralCode);
    toast.success("Referral code copied to clipboard!");
  };

  const handleShareLink = () => {
    if (!data?.referralCode) return;
    const shareUrl = `${window.location.origin}/auth?ref=${data.referralCode}`;
    navigator.clipboard.writeText(shareUrl);
    toast.success("Referral invite link copied to clipboard!");
  };

  if (!isAuthenticated) {
    return (
      <div className="bg-base-300 min-h-screen py-20 px-4 flex flex-col justify-center items-center text-center">
        <div className="bg-white rounded-3xl p-10 max-w-md shadow-md border border-slate-100 flex flex-col items-center">
          <div className="w-16 h-16 bg-[#236b72]/10 rounded-full flex items-center justify-center mb-6">
            <FaLock className="text-[#236b72] text-2xl" />
          </div>
          <h1 className="text-2xl font-playfair font-bold text-slate-800 mb-3">Rewards & Referrals</h1>
          <p className="text-slate-500 text-sm mb-8 leading-relaxed">
            Please log in to view your achievements, track referral statistics, and redeem your earned rewards.
          </p>
          <button
            onClick={() => navigate("/auth", { state: { redirectTo: "/account/rewards" } })}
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

  const getAchievementIcon = (name) => {
    switch (name) {
      case "Explorer": return <FiEye className="text-2xl text-blue-500" />;
      case "Collector": return <FiHeart className="text-2xl text-rose-500" />;
      case "Reviewer": return <FiMessageSquare className="text-2xl text-amber-500" />;
      case "Planner": return <FaPaperPlane className="text-xl text-teal-500" />;
      case "Ambassador": return <FaUserFriends className="text-2xl text-indigo-500" />;
      default: return <FaTrophy className="text-2xl text-yellow-500" />;
    }
  };

  return (
    <div className="bg-base-300 md:py-18 md:px-28 py-20 min-h-screen text-left">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
          <div>
            <h1 className="text-3xl font-playfair font-bold text-slate-800">Rewards & Gamification</h1>
            <p className="text-slate-500 text-sm mt-1">
              Invite colleagues, earn points, unlock prestigious traveler achievements, and dominate the leaderboard.
            </p>
          </div>
          
          <div className="flex items-center gap-3">
            <button
              onClick={() => setActiveTab("achievements")}
              className={`px-5 py-2.5 rounded-xl font-medium text-sm transition-all duration-300 cursor-pointer ${
                activeTab === "achievements" 
                  ? "bg-[#236b72] text-white shadow-md" 
                  : "bg-white text-slate-600 hover:bg-slate-50 border border-slate-100"
              }`}
            >
              My Achievements
            </button>
            <button
              onClick={() => setActiveTab("leaderboards")}
              className={`px-5 py-2.5 rounded-xl font-medium text-sm transition-all duration-300 cursor-pointer ${
                activeTab === "leaderboards" 
                  ? "bg-[#236b72] text-white shadow-md" 
                  : "bg-white text-slate-600 hover:bg-slate-50 border border-slate-100"
              }`}
            >
              Public Leaderboards
            </button>
          </div>
        </div>

        {activeTab === "achievements" ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left/Middle Columns: Stats and Achievements */}
            <div className="lg:col-span-2 space-y-8">
              {/* Points Summary Header Card */}
              <div className="relative overflow-hidden bg-gradient-to-br from-[#1e5c63] to-[#2b7e87] rounded-3xl p-8 text-white shadow-lg border-none">
                <div className="absolute right-0 top-0 translate-x-4 -translate-y-4 opacity-10 text-[180px] pointer-events-none font-bold">
                  ★
                </div>
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                  <div>
                    <span className="text-teal-200 text-xs font-semibold uppercase tracking-wider bg-teal-900/40 px-3 py-1 rounded-full">
                      Loyalty Account
                    </span>
                    <h2 className="text-5xl font-extrabold mt-3 tracking-tight">
                      {data?.rewardPoints || 0} <span className="text-xl font-normal text-teal-150">pts</span>
                    </h2>
                    <p className="text-teal-100 text-sm mt-2">
                      Accumulated B2B marketplace engagement points.
                    </p>
                  </div>
                  
                  {data?.nextAchievement && (
                    <div className="bg-white/10 backdrop-blur-md rounded-2xl p-5 border border-white/10 max-w-sm">
                      <span className="text-teal-200 text-xs font-medium">NEXT TARGET ACHIEVEMENT</span>
                      <h4 className="text-lg font-bold text-white mt-1 flex items-center gap-2">
                        {getAchievementIcon(data.nextAchievement.name)}
                        {data.nextAchievement.name}
                      </h4>
                      <p className="text-xs text-teal-100 mt-1">
                        {data.nextAchievement.description}.
                      </p>
                      
                      <div className="mt-4">
                        <div className="flex justify-between text-xs text-teal-200 mb-1">
                          <span>Progress</span>
                          <span>{data.nextAchievement.current} / {data.nextAchievement.target}</span>
                        </div>
                        <div className="w-full bg-white/20 h-2 rounded-full overflow-hidden">
                          <div 
                            className="bg-yellow-400 h-full rounded-full transition-all duration-500" 
                            style={{ width: `${Math.min(100, (data.nextAchievement.current / data.nextAchievement.target) * 100)}%` }}
                          />
                        </div>
                        <span className="text-[11px] text-yellow-300 font-medium block mt-1.5">
                          Need {data.nextAchievement.remaining} more to unlock!
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Achievements Progress Checklist */}
              <div>
                <h3 className="text-lg font-bold text-slate-800 mb-5">Milestone Achievements</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {data?.achievementProgress?.map((ach) => (
                    <div 
                      key={ach.name} 
                      className={`p-6 rounded-2xl bg-white border transition-all duration-300 relative overflow-hidden ${
                        ach.unlocked 
                          ? "border-emerald-200 shadow-sm" 
                          : "border-slate-100 shadow-sm opacity-90"
                      }`}
                    >
                      {ach.unlocked && (
                        <div className="absolute top-0 right-0 bg-emerald-500 text-white text-[10px] uppercase font-bold py-1 px-3.5 rounded-bl-xl flex items-center gap-1.5">
                          <FaCheckCircle className="text-xs" /> Unlocked
                        </div>
                      )}
                      
                      <div className="flex items-center gap-4 mb-4">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                          ach.unlocked ? "bg-emerald-50" : "bg-slate-50"
                        }`}>
                          {getAchievementIcon(ach.name)}
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-800 text-base">{ach.name}</h4>
                          <p className="text-slate-400 text-xs">{ach.description}</p>
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex justify-between text-xs text-slate-500">
                          <span>Overall Milestone Progress</span>
                          <span className="font-semibold">{ach.current} / {ach.target}</span>
                        </div>
                        <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full transition-all duration-500 ${
                              ach.unlocked ? "bg-emerald-500" : "bg-[#236b72]"
                            }`} 
                            style={{ width: `${Math.min(100, (ach.current / ach.target) * 100)}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Referral List / History */}
              <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
                <h3 className="text-lg font-bold text-slate-800 mb-4">Referrals & Signups Log</h3>
                {data?.referralStats?.list?.length === 0 ? (
                  <div className="text-center py-10">
                    <p className="text-slate-400 text-sm">No referrals tracked yet. Share your code to get started!</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="table w-full text-sm">
                      <thead>
                        <tr className="text-slate-400 border-b border-slate-100">
                          <th className="py-3 font-semibold text-left">Referee Name</th>
                          <th className="py-3 font-semibold text-left">Date Joined</th>
                          <th className="py-3 font-semibold text-center">Status</th>
                          <th className="py-3 font-semibold text-left">Activation Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data?.referralStats?.list?.map((ref, idx) => (
                          <tr key={idx} className="border-b border-slate-50 text-slate-700">
                            <td className="py-3.5 flex items-center gap-3">
                              <img 
                                src={ref.referredUser?.profilephoto || "https://i.pravatar.cc/150"} 
                                alt={ref.referredUser?.name || "Referee"} 
                                className="w-8 h-8 rounded-full object-cover"
                              />
                              <div>
                                <span className="font-semibold block">{ref.referredUser?.name || "Anonymous User"}</span>
                                <span className="text-slate-400 text-xs block md:inline">{ref.referredUser?.email}</span>
                              </div>
                            </td>
                            <td className="py-3.5 text-slate-500">
                              {new Date(ref.createdAt).toLocaleDateString()}
                            </td>
                            <td className="py-3.5 text-center">
                              <span className={`px-2.5 py-1 rounded-full text-xs font-semibold inline-flex items-center gap-1 ${
                                ref.status === "active" 
                                  ? "bg-emerald-100 text-emerald-800" 
                                  : ref.status === "registered" 
                                  ? "bg-blue-100 text-blue-800" 
                                  : "bg-amber-100 text-amber-800"
                              }`}>
                                {ref.status === "active" && <FaCheckCircle className="text-[10px]" />}
                                {ref.status === "registered" && <FaHourglassHalf className="text-[10px]" />}
                                {ref.status}
                              </span>
                            </td>
                            <td className="py-3.5 text-slate-500">
                              {ref.activatedAt ? new Date(ref.activatedAt).toLocaleDateString() : "Pending activation activity"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Code Share, Quick Stats, Activity Summary */}
            <div className="space-y-8">
              {/* Copy & Share referral code */}
              <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 text-center">
                <div className="w-12 h-12 bg-teal-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <FaUserFriends className="text-2xl text-[#236b72]" />
                </div>
                <h3 className="text-lg font-bold text-slate-800">Invite & Earn 25 Points</h3>
                <p className="text-xs text-slate-500 mt-1 mb-6 px-4">
                  Share your unique referral code. When your colleagues register and save a deal, submit a lead, or write a review, you get +25 points!
                </p>
                
                <div className="bg-slate-50 border border-dashed border-slate-200 rounded-2xl p-4 mb-4 flex items-center justify-between">
                  <div className="text-left">
                    <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider block">YOUR REFERRAL CODE</span>
                    <span className="text-lg font-mono font-bold text-slate-800 tracking-wide mt-0.5 block">{data?.referralCode}</span>
                  </div>
                  <button 
                    onClick={handleCopyCode}
                    className="p-3 bg-white hover:bg-slate-100 text-[#236b72] rounded-xl border border-slate-200 shadow-sm cursor-pointer transition-colors"
                  >
                    <FaCopy className="text-sm" />
                  </button>
                </div>

                <button
                  onClick={handleShareLink}
                  className="w-full btn bg-[#236b72] hover:bg-[#1a5359] text-white rounded-xl border-none font-semibold text-sm cursor-pointer flex items-center justify-center gap-2"
                >
                  <FaShareAlt className="text-xs" /> Share Referral Link
                </button>
              </div>

              {/* Referral Funnel Stats Breakdown */}
              <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
                <h3 className="text-base font-bold text-slate-800 mb-4">Referral Performance</h3>
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="bg-slate-50 rounded-2xl p-3">
                    <span className="text-2xl font-bold text-slate-800 block">{data?.referralStats?.pending || 0}</span>
                    <span className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">Pending</span>
                  </div>
                  <div className="bg-blue-50/50 rounded-2xl p-3">
                    <span className="text-2xl font-bold text-blue-700 block">{data?.referralStats?.registered || 0}</span>
                    <span className="text-[10px] font-medium text-blue-500 uppercase tracking-wider">Registered</span>
                  </div>
                  <div className="bg-emerald-50/50 rounded-2xl p-3">
                    <span className="text-2xl font-bold text-emerald-700 block">{data?.referralStats?.active || 0}</span>
                    <span className="text-[10px] font-medium text-emerald-500 uppercase tracking-wider">Active</span>
                  </div>
                </div>
              </div>

              {/* Weekly Activity Summary */}
              <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-base font-bold text-slate-800">Weekly Summary</h3>
                  <span className="bg-teal-50 text-[#236b72] text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                    <FiTrendingUp /> Active
                  </span>
                </div>
                <div className="space-y-4">
                  <div className="p-4 bg-slate-50 rounded-2xl flex items-center justify-between">
                    <div>
                      <span className="text-xs text-slate-400 block font-medium">Deals Viewed This Week</span>
                      <span className="text-xl font-bold text-slate-800 mt-1 block">{data?.weeklyViewsCount || 0} listings</span>
                    </div>
                    <div className="w-10 h-10 bg-white border border-slate-100 rounded-xl flex items-center justify-center shadow-sm">
                      <FiEye className="text-lg text-slate-500" />
                    </div>
                  </div>
                  <p className="text-xs text-slate-500 leading-relaxed italic">
                    💡 "Continuous exploration unlocks secret rewards. Search deals frequently to qualify for Explorer and Collector badges."
                  </p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Public Leaderboards View */
          <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
            {/* Category Select tabs */}
            <div className="flex border-b border-slate-100 mb-8 pb-1 gap-6">
              <button
                onClick={() => setLeaderboardCategory("reviewers")}
                className={`pb-3 font-semibold text-sm relative transition-colors cursor-pointer ${
                  leaderboardCategory === "reviewers" ? "text-[#236b72]" : "text-slate-400 hover:text-slate-600"
                }`}
              >
                Top Reviewers
                {leaderboardCategory === "reviewers" && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#236b72] rounded-full" />
                )}
              </button>
              
              <button
                onClick={() => setLeaderboardCategory("explorers")}
                className={`pb-3 font-semibold text-sm relative transition-colors cursor-pointer ${
                  leaderboardCategory === "explorers" ? "text-[#236b72]" : "text-slate-400 hover:text-slate-600"
                }`}
              >
                Top Explorers
                {leaderboardCategory === "explorers" && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#236b72] rounded-full" />
                )}
              </button>
              
              <button
                onClick={() => setLeaderboardCategory("ambassadors")}
                className={`pb-3 font-semibold text-sm relative transition-colors cursor-pointer ${
                  leaderboardCategory === "ambassadors" ? "text-[#236b72]" : "text-slate-400 hover:text-slate-600"
                }`}
              >
                Top Ambassadors
                {leaderboardCategory === "ambassadors" && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#236b72] rounded-full" />
                )}
              </button>
            </div>

            {/* List entries */}
            <div className="space-y-4">
              {(() => {
                let currentList = [];
                let actionLabel = "";
                
                if (leaderboardCategory === "reviewers") {
                  currentList = leaderboards?.topReviewers || [];
                  actionLabel = "Approved Reviews";
                } else if (leaderboardCategory === "explorers") {
                  currentList = leaderboards?.topExplorers || [];
                  actionLabel = "Listings Explored";
                } else {
                  currentList = leaderboards?.topAmbassadors || [];
                  actionLabel = "Active Referrals";
                }

                if (currentList.length === 0) {
                  return (
                    <div className="text-center py-20 text-slate-400 text-sm">
                      No active users on this leaderboard category yet. Be the first to claim the top spot!
                    </div>
                  );
                }

                return currentList.map((leader, index) => {
                  const isTopThree = index < 3;
                  const medalColors = [
                    "bg-yellow-100 text-yellow-800 border-yellow-200", 
                    "bg-slate-200 text-slate-800 border-slate-350", 
                    "bg-amber-100 text-amber-800 border-amber-250"
                  ];

                  return (
                    <div 
                      key={leader.userId} 
                      className={`flex items-center justify-between p-4 rounded-2xl border transition-all duration-200 hover:shadow-sm ${
                        leader.userId === user?._id 
                          ? "bg-teal-50/40 border-[#236b72]/30" 
                          : "bg-white border-slate-100"
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        {/* Rank indicator */}
                        <div className={`w-8 h-8 rounded-full font-bold text-xs flex items-center justify-center border ${
                          isTopThree 
                            ? medalColors[index] 
                            : "bg-slate-50 text-slate-500 border-slate-100"
                        }`}>
                          {index + 1}
                        </div>
                        
                        {/* User Profile */}
                        <div className="flex items-center gap-3">
                          <img 
                            src={leader.profilephoto || "https://i.pravatar.cc/150"} 
                            alt={leader.name} 
                            className="w-10 h-10 rounded-full object-cover border border-slate-100 shadow-sm"
                          />
                          <div>
                            <span className="font-semibold text-slate-800 text-sm flex items-center gap-1.5">
                              {leader.name}
                              {leader.userId === user?._id && (
                                <span className="bg-[#236b72] text-white text-[9px] font-bold px-1.5 py-0.5 rounded-md">You</span>
                              )}
                            </span>
                            <span className="text-slate-400 text-xs flex items-center gap-1">
                              <FaCrown className="text-[10px] text-yellow-500" /> {leader.rewardPoints} pts
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Stat display */}
                      <div className="text-right">
                        <span className="text-base font-extrabold text-slate-800">{leader.count}</span>
                        <span className="text-[10px] font-medium text-slate-400 uppercase tracking-wider block mt-0.5">{actionLabel}</span>
                      </div>
                    </div>
                  );
                });
              })()}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Rewards;
