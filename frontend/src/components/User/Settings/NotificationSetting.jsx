import React, { useState } from "react";

const NotificationSetting = () => {
  const [tripInvitations, setTripInvitations] = useState(true);
  const [buddyRequests, setBuddyRequests] = useState(true);
  const [destinationDeals, setDestinationDeals] = useState(true);
  const [buddyConnectionRequests, setBuddyConnectionRequests] = useState(false);
  const [newMessages, setNewMessages] = useState(true);
  const [tripInvitesRequests, setTripInvitesRequests] = useState(true);
  const [tripReminders, setTripReminders] = useState(false);
  const [newTripSuggestions, setNewTripSuggestions] = useState(true);

  return (
    <div className="bg-white  rounded-lg shadow-sm p-6 w-full">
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
            Email Notifications
          </h3>
          <div className="space-y-4">
            {/* Trip Invitations */}
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="font-medium text-gray-900 text-sm sm:text-base">
                  Trip Invitations
                </div>
                <div className="text-xs sm:text-sm text-teal-600">
                  When someone invites you to a trip
                </div>
              </div>
              <input
                type="checkbox"
                checked={tripInvitations}
                onChange={(e) => setTripInvitations(e.target.checked)}
                className="toggle toggle-success flex-shrink-0"
              />
            </div>

            {/* Buddy Requests */}
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="font-medium text-gray-900 text-sm sm:text-base">
                  Buddy Requests
                </div>
                <div className="text-xs sm:text-sm text-teal-600">
                  New travel buddy connection requests
                </div>
              </div>
              <input
                type="checkbox"
                checked={buddyRequests}
                onChange={(e) => setBuddyRequests(e.target.checked)}
                className="toggle toggle-success flex-shrink-0"
              />
            </div>

            {/* Destination Deals / Offers */}
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="font-medium text-gray-900 text-sm sm:text-base">
                  Destination Deals / Offers
                </div>
                <div className="text-xs sm:text-sm text-teal-600">
                  Alerts for travel deals on your saved destinations
                </div>
              </div>
              <input
                type="checkbox"
                checked={destinationDeals}
                onChange={(e) => setDestinationDeals(e.target.checked)}
                className="toggle toggle-success flex-shrink-0"
              />
            </div>

            {/* Buddy Connection Requests */}
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="font-medium text-gray-900 text-sm sm:text-base">
                  Buddy Requests
                </div>
                <div className="text-xs sm:text-sm text-teal-600">
                  New travel buddy connection requests
                </div>
              </div>
              <input
                type="checkbox"
                checked={buddyConnectionRequests}
                onChange={(e) => setBuddyConnectionRequests(e.target.checked)}
                className="toggle toggle-success flex-shrink-0"
              />
            </div>
          </div>
        </div>

        {/* Push Notifications Section */}
        <div className="pt-6 border-t border-gray-200">
          <h3 className="text-sm sm:text-base font-semibold text-gray-800 mb-4">
            Push Notifications
          </h3>
          <div className="space-y-4">
            {/* New Messages */}
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="font-medium text-gray-900 text-sm sm:text-base">
                  New Messages
                </div>
                <div className="text-xs sm:text-sm text-teal-600">
                  Instant notification for direct messages
                </div>
              </div>
              <input
                type="checkbox"
                checked={newMessages}
                onChange={(e) => setNewMessages(e.target.checked)}
                className="toggle toggle-success flex-shrink-0"
              />
            </div>

            {/* Trip Invites & Requests */}
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="font-medium text-gray-900 text-sm sm:text-base">
                  Trip Invites & Requests
                </div>
                <div className="text-xs sm:text-sm text-teal-600">
                  Alerts for trip invites or request updates.
                </div>
              </div>
              <input
                type="checkbox"
                checked={tripInvitesRequests}
                onChange={(e) => setTripInvitesRequests(e.target.checked)}
                className="toggle toggle-success flex-shrink-0"
              />
            </div>

            {/* Trip Reminders */}
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="font-medium text-gray-900 text-sm sm:text-base">
                  Trip Reminders
                </div>
                <div className="text-xs sm:text-sm text-teal-600">
                  Reminders for upcoming trips
                </div>
              </div>
              <input
                type="checkbox"
                checked={tripReminders}
                onChange={(e) => setTripReminders(e.target.checked)}
                className="toggle toggle-success flex-shrink-0"
              />
            </div>

            {/* New Trip Suggestions */}
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="font-medium text-gray-900 text-sm sm:text-base">
                  New Trip Suggestions
                </div>
                <div className="text-xs sm:text-sm text-teal-600">
                  Personalized trip ideas based on your interests
                </div>
              </div>
              <input
                type="checkbox"
                checked={newTripSuggestions}
                onChange={(e) => setNewTripSuggestions(e.target.checked)}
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
