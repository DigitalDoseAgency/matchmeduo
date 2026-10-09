import React, { useEffect, useState } from "react";
import useUserStore from "@stores/user-store";
import { useNavigate } from "react-router";
import axios from "axios";
import { API_PATHS } from "@utils/config";
import toast from "react-hot-toast";
import { FaBell, FaSuitcase, FaStar, FaUserFriends, FaTrophy, FaUsers, FaBullhorn, FaArrowLeft, FaLock } from "react-icons/fa";

const NotificationPreferences = () => {
  const { accessToken, isAuthenticated } = useUserStore();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Preference states
  const [preferences, setPreferences] = useState({
    savedListingAlerts: true,
    reviewAlerts: true,
    referralAlerts: true,
    achievementAlerts: true,
    communityAlerts: true,
    marketingUpdates: true
  });

  const fetchPreferences = async () => {
    if (!isAuthenticated) return;
    try {
      const response = await axios.get(API_PATHS.NOTIFICATION.GET_PREFERENCES, {
        headers: { Authorization: `Bearer ${accessToken}` }
      });
      if (response.data.success) {
        setPreferences(response.data.data);
      }
    } catch (error) {
      console.error("Error loading notification preferences:", error);
      toast.error("Failed to load your notification preferences");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchPreferences();
    } else {
      setLoading(false);
    }
  }, [isAuthenticated]);

  const handleToggle = (key) => {
    setPreferences(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const response = await axios.put(API_PATHS.NOTIFICATION.UPDATE_PREFERENCES, preferences, {
        headers: { Authorization: `Bearer ${accessToken}` }
      });
      if (response.data.success) {
        setPreferences(response.data.data);
        toast.success("Preferences updated successfully");
      }
    } catch (error) {
      console.error("Error saving notification preferences:", error);
      toast.error("Failed to save notification preferences");
    } finally {
      setSaving(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="bg-base-300 min-h-screen py-20 px-4 flex flex-col justify-center items-center text-center">
        <div className="bg-white rounded-3xl p-10 max-w-md shadow-md border border-slate-100 flex flex-col items-center">
          <div className="w-16 h-16 bg-[#236b72]/10 rounded-full flex items-center justify-center mb-6">
            <FaLock className="text-[#236b72] text-2xl" />
          </div>
          <h1 className="text-2xl font-playfair font-bold text-slate-800 mb-3">Saved Preferences</h1>
          <p className="text-slate-500 text-sm mb-8 leading-relaxed">
            Please log in to manage your notification and email re-engagement alerts.
          </p>
          <button
            onClick={() => navigate("/auth", { state: { redirectTo: "/account/notification-preferences" } })}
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

  return (
    <div className="bg-base-300 md:py-18 md:px-28 py-20 min-h-screen text-left">
      <div className="max-w-3xl mx-auto px-4">
        {/* Back navigation */}
        <button
          onClick={() => navigate("/account/notifications")}
          className="flex items-center gap-2 text-[#236b72] hover:underline font-semibold mb-6 cursor-pointer"
        >
          <FaArrowLeft /> Back to Notification Center
        </button>

        {/* Card Header */}
        <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100 mb-8">
          <div className="flex items-center gap-4 mb-3">
            <div className="w-12 h-12 bg-[#236b72]/10 rounded-full flex items-center justify-center">
              <FaBell className="text-[#236b72] text-xl" />
            </div>
            <div>
              <h1 className="text-2xl font-bold font-playfair text-slate-800">Notification Preferences</h1>
              <p className="text-slate-500 text-sm">Control how and when you want to receive alerts.</p>
            </div>
          </div>
          <hr className="border-slate-100 my-6" />

          {/* Toggle Switches */}
          <div className="space-y-6">
            {/* Saved Listing Alerts */}
            <div className="flex items-start justify-between gap-6">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center shrink-0 mt-1">
                  <FaSuitcase />
                </div>
                <div>
                  <h3 className="text-slate-800 font-bold text-base">Saved Listing Alerts</h3>
                  <p className="text-slate-500 text-xs mt-0.5 leading-relaxed">
                    Receive price drop updates, availability changes, or milestones on deals you've saved.
                  </p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={preferences.savedListingAlerts}
                onChange={() => handleToggle("savedListingAlerts")}
                className="toggle toggle-success cursor-pointer mt-2"
              />
            </div>

            {/* Review Alerts */}
            <div className="flex items-start justify-between gap-6 border-t border-slate-100 pt-6">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center shrink-0 mt-1">
                  <FaStar />
                </div>
                <div>
                  <h3 className="text-slate-800 font-bold text-base">Review & Social Proof Alerts</h3>
                  <p className="text-slate-500 text-xs mt-0.5 leading-relaxed">
                    Get notified when listings you've saved receive new travel reviews or helpful ratings.
                  </p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={preferences.reviewAlerts}
                onChange={() => handleToggle("reviewAlerts")}
                className="toggle toggle-success cursor-pointer mt-2"
              />
            </div>

            {/* Referral Alerts */}
            <div className="flex items-start justify-between gap-6 border-t border-slate-100 pt-6">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-teal-50 text-teal-600 rounded-xl flex items-center justify-center shrink-0 mt-1">
                  <FaUserFriends />
                </div>
                <div>
                  <h3 className="text-slate-800 font-bold text-base">Referral & Connection Updates</h3>
                  <p className="text-slate-500 text-xs mt-0.5 leading-relaxed">
                    Get alerted when buddy invites are accepted, or when a friend signs up with your referral code.
                  </p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={preferences.referralAlerts}
                onChange={() => handleToggle("referralAlerts")}
                className="toggle toggle-success cursor-pointer mt-2"
              />
            </div>

            {/* Achievement Alerts */}
            <div className="flex items-start justify-between gap-6 border-t border-slate-100 pt-6">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center shrink-0 mt-1">
                  <FaTrophy />
                </div>
                <div>
                  <h3 className="text-slate-800 font-bold text-base">Achievement & Points Milestones</h3>
                  <p className="text-slate-500 text-xs mt-0.5 leading-relaxed">
                    Stay motivated! Receive points updates, achievement badges, and reward redemption offers.
                  </p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={preferences.achievementAlerts}
                onChange={() => handleToggle("achievementAlerts")}
                className="toggle toggle-success cursor-pointer mt-2"
              />
            </div>

            {/* Community Alerts */}
            <div className="flex items-start justify-between gap-6 border-t border-slate-100 pt-6">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center shrink-0 mt-1">
                  <FaUsers />
                </div>
                <div>
                  <h3 className="text-slate-800 font-bold text-base">Community Board Alerts</h3>
                  <p className="text-slate-500 text-xs mt-0.5 leading-relaxed">
                    Receive updates on likes, comments, and posts from travel groups or discussion forums.
                  </p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={preferences.communityAlerts}
                onChange={() => handleToggle("communityAlerts")}
                className="toggle toggle-success cursor-pointer mt-2"
              />
            </div>

            {/* Marketing Updates */}
            <div className="flex items-start justify-between gap-6 border-t border-slate-100 pt-6">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-rose-50 text-rose-600 rounded-xl flex items-center justify-center shrink-0 mt-1">
                  <FaBullhorn />
                </div>
                <div>
                  <h3 className="text-slate-800 font-bold text-base">Marketing & Periodic Updates</h3>
                  <p className="text-slate-500 text-xs mt-0.5 leading-relaxed">
                    Receive announcements regarding newly released features, destination guides, and promotional coupons.
                  </p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={preferences.marketingUpdates}
                onChange={() => handleToggle("marketingUpdates")}
                className="toggle toggle-success cursor-pointer mt-2"
              />
            </div>
          </div>

          <hr className="border-slate-100 my-6" />

          {/* Action Button */}
          <div className="flex justify-end">
            <button
              onClick={handleSave}
              disabled={saving}
              className={`btn bg-[#236b72] hover:bg-[#1a5359] text-white border-none rounded-xl px-8 font-semibold cursor-pointer ${
                saving ? "loading" : ""
              }`}
            >
              {saving ? "Saving Changes..." : "Save Preferences"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotificationPreferences;
