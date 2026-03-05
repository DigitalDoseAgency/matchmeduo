import React, { useState } from "react";

const PrivacySetting = () => {
  const [visibility, setVisibility] = useState("public");
  const [allowTravelRequests, setAllowTravelRequests] = useState(true);
  const [allowFriendRequests, setAllowFriendRequests] = useState(true);
  const [showActivityStatus, setShowActivityStatus] = useState(false);
  const [showLastSeen, setShowLastSeen] = useState(false);
  const [locationVisibility, setLocationVisibility] = useState(true);

  return (
    <div className=" bg-white  rounded-lg shadow-sm p-6 w-full">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-base sm:text-lg font-semibold text-teal-700">
          Privacy & Visibility
        </h2>
        <p className="text-xs sm:text-sm text-gray-500 mt-1">
          Control who can see your profile and activity
        </p>
      </div>

      <div className="border-t border-gray-200 pt-6">
        {/* Profile Visibility */}
        <div className="mb-6">
          <h3 className="text-sm sm:text-base font-semibold text-gray-800 mb-4">
            Profile Visibility
          </h3>
          <div className="space-y-3">
            {/* Public Option */}
            <label className="flex items-start gap-3 p-4 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
              <input
                type="radio"
                name="visibility"
                value="public"
                checked={visibility === "public"}
                onChange={(e) => setVisibility(e.target.value)}
                className="radio radio-sm radio-primary mt-0.5 flex-shrink-0"
              />
              <div className="flex-1">
                <div className="font-medium text-gray-900 text-sm sm:text-base">
                  Public
                </div>
                <div className="text-xs sm:text-sm text-gray-500">
                  Anyone can view your profile
                </div>
              </div>
            </label>

            {/* Friends Only Option */}
            <label className="flex items-start gap-3 p-4 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
              <input
                type="radio"
                name="visibility"
                value="friends"
                checked={visibility === "friends"}
                onChange={(e) => setVisibility(e.target.value)}
                className="radio radio-sm radio-primary mt-0.5 flex-shrink-0"
              />
              <div className="flex-1">
                <div className="font-medium text-gray-900 text-sm sm:text-base">
                  Friends Only
                </div>
                <div className="text-xs sm:text-sm text-gray-500">
                  Only your connections can see your profile
                </div>
              </div>
            </label>

            {/* Private Option */}
            <label className="flex items-start gap-3 p-4 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
              <input
                type="radio"
                name="visibility"
                value="private"
                checked={visibility === "private"}
                onChange={(e) => setVisibility(e.target.value)}
                className="radio radio-sm radio-primary mt-0.5 flex-shrink-0"
              />
              <div className="flex-1">
                <div className="font-medium text-gray-900 text-sm sm:text-base">
                  Private
                </div>
                <div className="text-xs sm:text-sm text-gray-500">
                  Keep your profile private
                </div>
              </div>
            </label>
          </div>
        </div>

        {/* Toggle Settings */}
        <div className="space-y-4 pt-4 border-t border-gray-200">
          {/* Allow Travel Requests */}
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <div className="font-medium text-gray-900 text-sm sm:text-base">
                Allow Travel Requests
              </div>
              <div className="text-xs sm:text-sm text-gray-500">
                Let others invite you to join trips
              </div>
            </div>
            <input
              type="checkbox"
              checked={allowTravelRequests}
              onChange={(e) => setAllowTravelRequests(e.target.checked)}
              className="toggle toggle-success flex-shrink-0"
            />
          </div>

          {/* Allow Friend Requests */}
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <div className="font-medium text-gray-900 text-sm sm:text-base">
                Allow Friend Requests
              </div>
              <div className="text-xs sm:text-sm text-gray-500">
                Receive connection requests from other travelers
              </div>
            </div>
            <input
              type="checkbox"
              checked={allowFriendRequests}
              onChange={(e) => setAllowFriendRequests(e.target.checked)}
              className="toggle toggle-success flex-shrink-0"
            />
          </div>

          {/* Show Activity Status */}
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <div className="font-medium text-gray-900 text-sm sm:text-base">
                Show Activity Status
              </div>
              <div className="text-xs sm:text-sm text-gray-500">
                Display when you're online
              </div>
            </div>
            <input
              type="checkbox"
              checked={showActivityStatus}
              onChange={(e) => setShowActivityStatus(e.target.checked)}
              className="toggle toggle-success flex-shrink-0"
            />
          </div>

          {/* Show Last Seen */}
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <div className="font-medium text-gray-900 text-sm sm:text-base">
                Show Last Seen
              </div>
              <div className="text-xs sm:text-sm text-gray-500">
                Let others see when you were last active
              </div>
            </div>
            <input
              type="checkbox"
              checked={showLastSeen}
              onChange={(e) => setShowLastSeen(e.target.checked)}
              className="toggle toggle-success flex-shrink-0"
            />
          </div>

          {/* Location Visibility */}
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <div className="font-medium text-gray-900 text-sm sm:text-base">
                Location Visibility
              </div>
              <div className="text-xs sm:text-sm text-gray-500">
                Share your travel destinations on posts
              </div>
            </div>
            <input
              type="checkbox"
              checked={locationVisibility}
              onChange={(e) => setLocationVisibility(e.target.checked)}
              className="toggle toggle-success flex-shrink-0"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default PrivacySetting;
