import React, { useState } from "react";
import UserCard from "@components/User/UserCard";

const MyBuddies = () => {
  const [activeTab, setActiveTab] = useState("travelled");

  // Dummy data for buddies
  const dummyBuddies = [
    {
      _id: "1",
      fullname: "John Doe",
      avatar: "https://i.pravatar.cc/150?u=john1",
      country: "Singapore",
      bio: "Easy-going traveler who enjoys good company, loves outdoor plans, and exploring new cultures together.",
    },
    {
      _id: "2",
      fullname: "John Doe",
      avatar: "https://i.pravatar.cc/150?u=john2",
      country: "Singapore",
      bio: "Easy-going traveler who enjoys good company, loves outdoor plans, and exploring new cultures together.",
    },
    {
      _id: "3",
      fullname: "John Doe",
      avatar: "https://i.pravatar.cc/150?u=john3",
      country: "Singapore",
      bio: "Easy-going traveler who enjoys good company, loves outdoor plans, and exploring new cultures together.",
    },
    {
      _id: "4",
      fullname: "John Doe",
      avatar: "https://i.pravatar.cc/150?u=john4",
      country: "Singapore",
      bio: "Easy-going traveler who enjoys good company, loves outdoor plans, and exploring new cultures together.",
    },
    {
      _id: "5",
      fullname: "Sarah Wilson",
      avatar: "https://i.pravatar.cc/150?u=sarah1",
      country: "Dubai",
      bio: "Adventure seeker who loves hiking, photography, and meeting new people from different cultures.",
    },
    {
      _id: "6",
      fullname: "Mike Johnson",
      avatar: "https://i.pravatar.cc/150?u=mike1",
      country: "London",
      bio: "Food enthusiast and culture explorer, always ready for spontaneous trips and local experiences.",
    },
  ];

  const getFilteredBuddies = () => {
    switch (activeTab) {
      case "travelled":
        return dummyBuddies.slice(0, 4);
      case "favourites":
        return dummyBuddies.slice(2, 5);
      case "requests":
        return dummyBuddies.slice(1, 3);
      default:
        return dummyBuddies.slice(0, 4);
    }
  };

  return (
    <>
      <div className="bg-base-300 md:py-18 md:px-28 py-18">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">My Buddies</h1>
          <p className="text-gray-600">
            Connect with fellow travelers and build your travel community
          </p>
        </div>

        {/* Tabs */}
        <div className="flex justify-center mb-8">
          <div className="tabs tabs-boxed bg-white shadow-sm">
            <button
              className={`tab tab-lg ${
                activeTab === "travelled"
                  ? "tab-active bg-primary text-white"
                  : "text-gray-600"
              }`}
              onClick={() => setActiveTab("travelled")}
            >
              Travelled with
            </button>
            <button
              className={`tab tab-lg ${
                activeTab === "favourites"
                  ? "tab-active bg-primary text-white"
                  : "text-gray-600"
              }`}
              onClick={() => setActiveTab("favourites")}
            >
              Favourites
            </button>
            <button
              className={`tab tab-lg ${
                activeTab === "requests"
                  ? "tab-active bg-primary text-white"
                  : "text-gray-600"
              }`}
              onClick={() => setActiveTab("requests")}
            >
              Buddy Requests
            </button>
          </div>
        </div>

        {/* Buddies Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {getFilteredBuddies().map((buddy) => (
            <UserCard key={buddy._id} user={buddy} />
          ))}
        </div>

        {/* Empty State */}
        {getFilteredBuddies().length === 0 && (
          <div className="text-center py-12">
            <div className="text-gray-400 text-6xl mb-4">👥</div>
            <h3 className="text-xl font-semibold text-gray-600 mb-2">
              No buddies found
            </h3>
            <p className="text-gray-500">
              Start connecting with travelers to build your buddy network!
            </p>
          </div>
        )}
      </div>
    </>
  );
};

export default MyBuddies;
