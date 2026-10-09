import React, { useState } from "react";
import { useLocation } from "react-router";
import {
  FaUser,
  FaBell,
  FaTrophy,
  FaQuestionCircle,
  FaSignOutAlt,
  FaArrowLeft,
} from "react-icons/fa";
import AccountSetting from "@components/User/Settings/AccountSetting";
import PrivacySetting from "@components/User/Settings/PrivacySetting";
import NotificationSetting from "@components/User/Settings/NotificationSetting";
import HelpSetting from "@components/User/Settings/HelpSetting";
import SubscriptionSetting from "@components/User/Settings/SubscriptionSetting";
import TravelPreferencesSetting from "@components/User/Settings/TravelPreferencesSetting";

const UserSettings = () => {
  const location = useLocation();
  const [activeTab, setActiveTab] = useState(location.state?.activeTab || "account");
  const [showContent, setShowContent] = useState(!!location.state?.activeTab);

  const tabNames = {
    account: "Account",
    privacy: "Privacy & Visibility",
    notifications: "Notifications",
    preferences: "Travel Preferences",
    help: "Help & Support",
    subscription: "Subscription"
  };

  const handleTabClick = (tab) => {
    setActiveTab(tab);
    setShowContent(true);
  };

  const handleBack = () => {
    setShowContent(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6 lg:p-8 mt-18">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Sidebar */}
          <div className={`w-full lg:w-64 shrink-0 ${showContent ? 'hidden lg:block' : 'block'}`}>
            <div className="bg-white rounded-lg shadow-sm p-4 space-y-2">
              <button
                onClick={() => handleTabClick("account")}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  activeTab === "account"
                    ? "bg-teal-600 text-white"
                    : "text-gray-700 hover:bg-gray-100"
                }`}
              >
                <FaUser /> Account
              </button>
              <button
                onClick={() => handleTabClick("privacy")}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  activeTab === "privacy"
                    ? "bg-teal-600 text-white"
                    : "text-gray-700 hover:bg-gray-100"
                }`}
              >
                <FaBell /> Privacy & Visibility
              </button>
              <button
                onClick={() => handleTabClick("notifications")}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg  transition-colors ${
                  activeTab === "notifications"
                    ? "bg-teal-600 text-white"
                    : "text-gray-700 hover:bg-gray-100"
                }`}
              >
                <FaBell /> Notifications
              </button>
              <button
                onClick={() => handleTabClick("preferences")}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg  transition-colors ${
                  activeTab === "preferences"
                    ? "bg-teal-600 text-white"
                    : "text-gray-700 hover:bg-gray-100"
                }`}
              >
                <FaTrophy /> Travel Preferences
              </button>
              <button
                onClick={() => handleTabClick("help")}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg  transition-colors ${
                  activeTab === "help"
                    ? "bg-teal-600 text-white"
                    : "text-gray-700 hover:bg-gray-100"
                }`}
              >
                <FaQuestionCircle /> Help & Support
              </button>
              <button
                onClick={() => handleTabClick("subscription")}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg  transition-colors ${
                  activeTab === "subscription"
                    ? "bg-teal-600 text-white"
                    : "text-gray-700 hover:bg-gray-100"
                }`}
              >
                <FaSignOutAlt /> Subscription
              </button>
            </div>
          </div>

          {/* Main Content */}
          <div className={`flex-1 ${!showContent ? 'hidden lg:block' : 'block'}`}>
            <div className="lg:hidden flex items-center mb-4 px-4 py-2">
              <button
                onClick={handleBack}
                className="text-teal-600 hover:text-teal-700"
              >
                <FaArrowLeft size={20} />
              </button>
              <h2 className="flex-1 text-center text-lg font-semibold text-gray-800">
                {tabNames[activeTab]}
              </h2>
            </div>
            {activeTab === "account" && <AccountSetting />}
            {activeTab === "privacy" && <PrivacySetting />}
            {activeTab === "notifications" && <NotificationSetting />}
            {activeTab === "preferences" && <TravelPreferencesSetting />}
            {activeTab === "help" && <HelpSetting />}
            {activeTab === "subscription" && <SubscriptionSetting />}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserSettings;
