import React, { useEffect, useState } from "react";
import useUserStore from "@stores/user-store";
import axios from "axios";
import { API_PATHS } from "@utils/config";
import toast from "react-hot-toast";

const NotificationSetting = () => {
  const { accessToken, isAuthenticated } = useUserStore();
  const [loading, setLoading] = useState(true);
  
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
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPreferences();
  }, [isAuthenticated]);

  const handleToggle = async (key, value) => {
    const updatedPrefs = { ...preferences, [key]: value };
    setPreferences(updatedPrefs);
    try {
      const response = await axios.put(API_PATHS.NOTIFICATION.UPDATE_PREFERENCES, updatedPrefs, {
        headers: { Authorization: `Bearer ${accessToken}` }
      });
      if (response.data.success) {
        toast.success("Notification preferences updated");
      }
    } catch (error) {
      console.error("Error updating preferences:", error);
      toast.error("Failed to update preferences");
      // Revert state
      setPreferences(preferences);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-10">
        <span className="loading loading-spinner text-[#236b72]"></span>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm p-6 w-full text-left">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-base sm:text-lg font-semibold text-gray-800">
          Notifications
        </h2>
        <p className="text-xs sm:text-sm text-teal-600 mt-1">
          Choose what updates you receive
        </p>
      </div>

      <div className="border-t border-gray-200 pt-6">
        {/* Email Notifications Section */}
        <div className="mb-6">
          <h3 className="text-sm sm:text-base font-semibold text-gray-800 mb-4">
            Marketplace Re-Engagement
          </h3>
          <div className="space-y-4">
            {/* Saved Listing Alerts */}
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="font-medium text-gray-900 text-sm sm:text-base">
                  Saved Listing Alerts
                </div>
                <div className="text-xs sm:text-sm text-teal-600">
                  Receive price drop notifications and re-engagement updates
                </div>
              </div>
              <input
                type="checkbox"
                checked={preferences.savedListingAlerts}
                onChange={(e) => handleToggle("savedListingAlerts", e.target.checked)}
                className="toggle toggle-success flex-shrink-0"
              />
            </div>

            {/* Review Alerts */}
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="font-medium text-gray-900 text-sm sm:text-base">
                  Review & Social Proof Alerts
                </div>
                <div className="text-xs sm:text-sm text-teal-600">
                  Alerts when your saved listings get new customer reviews
                </div>
              </div>
              <input
                type="checkbox"
                checked={preferences.reviewAlerts}
                onChange={(e) => handleToggle("reviewAlerts", e.target.checked)}
                className="toggle toggle-success flex-shrink-0"
              />
            </div>

            {/* Referral Alerts */}
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="font-medium text-gray-900 text-sm sm:text-base">
                  Referral & Invite Alerts
                </div>
                <div className="text-xs sm:text-sm text-teal-600">
                  Alerts when friends register or buddy invites are accepted
                </div>
              </div>
              <input
                type="checkbox"
                checked={preferences.referralAlerts}
                onChange={(e) => handleToggle("referralAlerts", e.target.checked)}
                className="toggle toggle-success flex-shrink-0"
              />
            </div>
          </div>
        </div>

        {/* Push Notifications Section */}
        <div className="pt-6 border-t border-gray-200">
          <h3 className="text-sm sm:text-base font-semibold text-gray-800 mb-4">
            Engagement & Updates
          </h3>
          <div className="space-y-4">
            {/* Achievements */}
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="font-medium text-gray-900 text-sm sm:text-base">
                  Milestones & Achievements
                </div>
                <div className="text-xs sm:text-sm text-teal-600">
                  Gamification points milestones and unlocked badges alerts
                </div>
              </div>
              <input
                type="checkbox"
                checked={preferences.achievementAlerts}
                onChange={(e) => handleToggle("achievementAlerts", e.target.checked)}
                className="toggle toggle-success flex-shrink-0"
              />
            </div>

            {/* Community */}
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="font-medium text-gray-900 text-sm sm:text-base">
                  Community Activities
                </div>
                <div className="text-xs sm:text-sm text-teal-600">
                  Likes and comments on your community forum posts
                </div>
              </div>
              <input
                type="checkbox"
                checked={preferences.communityAlerts}
                onChange={(e) => handleToggle("communityAlerts", e.target.checked)}
                className="toggle toggle-success flex-shrink-0"
              />
            </div>

            {/* Marketing */}
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="font-medium text-gray-900 text-sm sm:text-base">
                  Marketing & System Updates
                </div>
                <div className="text-xs sm:text-sm text-teal-600">
                  Receive recommendations, trending listing digests, and promotional coupons
                </div>
              </div>
              <input
                type="checkbox"
                checked={preferences.marketingUpdates}
                onChange={(e) => handleToggle("marketingUpdates", e.target.checked)}
                className="toggle toggle-success flex-shrink-0"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotificationSetting;
