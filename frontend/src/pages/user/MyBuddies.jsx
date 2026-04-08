import React, { useState, useEffect } from "react";
import UserCard from "@components/User/UserCard";
import axios from "axios";
import { API_PATHS } from "@utils/config";

import { FaCheck, FaTimes } from "react-icons/fa";
import useUserStore from "@stores/user-store";
import toast from "react-hot-toast";

const tabs = ["Travelled with", "Favourites", "Buddy Requests"];

const MyBuddies = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [requests, setRequests] = useState([]);
  const [loadingRequests, setLoadingRequests] = useState(false);
  const [favourites, setFavourites] = useState([]);
  const [loadingFavourites, setLoadingFavourites] = useState(false);
  const [travelledBuddies, setTravelledBuddies] = useState([]);
  const [loadingTravelled, setLoadingTravelled] = useState(false);
  const { accessToken, updateUser, user } = useUserStore();

  const fetchTravelledBuddy = async () => {
    setLoadingTravelled(true);
    try {
      const res = await axios.get(API_PATHS.TRIP.GET_TRAVELLEDBUDDY, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });

      setTravelledBuddies(res.data.data);
    } catch (err) {
      console.error("Failed to fetch favourites:", err);
    } finally {
      setLoadingTravelled(false);
    }
  };

  const fetchFavourites = async () => {
    setLoadingFavourites(true);
    try {
      const res = await axios.get(API_PATHS.USER.GET_FAVOURITE_BUDDY, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });

      setFavourites(res.data.data.favorites);
    } catch (err) {
      console.error("Failed to fetch favourites:", err);
    } finally {
      setLoadingFavourites(false);
    }
  };

  const fetchRequests = async () => {
    setLoadingRequests(true);
    try {
      const res = await axios.get(
        API_PATHS.USER_REQUEST.GET_REQUESTS(user._id),
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        },
      );

      setRequests(res.data.data || []);
    } catch (err) {
      console.error("Failed to fetch buddy requests:", err);
    } finally {
      setLoadingRequests(false);
    }
  };
  useEffect(() => {
    if (activeTab === 0) fetchTravelledBuddy();
    if (activeTab === 1) fetchFavourites();
    if (activeTab === 2) fetchRequests();
  }, [activeTab]);

  const handleAccept = async (id) => {
    try {
      const res = await axios.patch(
        API_PATHS.USER_REQUEST.UPDATE_REQUESTS(id),
        {
          status: "accepted",
        },
        { headers: { Authorization: `Bearer ${accessToken}` } },
      );
      console.log(res);
      toast.success(res.data.message);
      updateUser(res.data.data);
      setRequests((prev) => prev.filter((r) => r._id !== id));
    } catch (err) {
      console.error("Accept failed:", err);
    }
  };

  const handleReject = async (id) => {
    try {
      const res = await axios.patch(
        API_PATHS.USER_REQUEST.UPDATE_REQUESTS(id),
        {
          status: "rejected",
        },
      );
      toast.error(res.data.message);
      setActiveTab(2);
    } catch (err) {
      console.error("Reject failed:", err);
    }
  };

  return (
    <div className="min-h-screen bg-[#d6eae8] py-10 px-4 mt-18">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-primary font-playfair">
          My Buddies
        </h1>
        <p className="text-gray-500 text-sm mt-1">
          Connect with fellow travelers and build your travel community
        </p>
      </div>

      {/* Tabs */}
      <div className="flex justify-center mb-8">
        <div className="flex bg-accent text-white rounded-xl p-1 shadow-sm border border-gray-200">
          {tabs.map((tab, i) => (
            <button
              key={tab}
              onClick={() => setActiveTab(i)}
              className={`px-5 py-2 rounded-xl text-sm font-medium  transition-colors ${
                activeTab === i && " bg-white text-primary"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Cards Grid / Requests */}
      <div className="max-w-6xl mx-auto">
        {activeTab === 0 ? (
          loadingTravelled ? (
            <div className="flex justify-center py-20">
              <div className="loading loading-spinner loading-lg text-teal-700"></div>
            </div>
          ) : travelledBuddies.length === 0 ? (
            <p className="text-center text-gray-500 py-20">
              No travelled buddies found.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 justify-items-center">
              {travelledBuddies.map((buddy) => (
                <UserCard key={buddy._id} users={buddy.travelbuddy} />
              ))}
            </div>
          )
        ) : activeTab === 1 ? (
          loadingFavourites ? (
            <div className="flex justify-center py-20">
              <div className="loading loading-spinner loading-lg text-teal-700"></div>
            </div>
          ) : favourites.length === 0 ? (
            <p className="text-center text-gray-500 py-20">
              No favourite buddies found.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 justify-items-center">
              {favourites.map((buddy) => (
                <UserCard key={buddy._id} users={buddy} />
              ))}
            </div>
          )
        ) : loadingRequests ? (
          <div className="flex justify-center py-20">
            <div className="loading loading-spinner loading-lg text-teal-700"></div>
          </div>
        ) : requests.length === 0 ? (
          <p className="text-center text-gray-500 py-20">
            No buddy requests found.
          </p>
        ) : (
          <div className="flex flex-col gap-4">
            {requests.map((request, index) => (
              <div
                key={index}
                className="bg-white rounded-xl shadow-sm border border-gray-200 flex items-center gap-4 px-5 py-4"
              >
                <img
                  src={request.senderId.profilephoto}
                  alt="avatar"
                  className="w-12 h-12 rounded-full object-cover shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1">
                    <span className="font-semibold text-gray-800 text-sm truncate">
                      {request.senderId.firstname} {request.senderId.lastname}
                    </span>
                  </div>
                  <p className="text-gray-500 text-xs">
                    {request.senderId.country}
                  </p>
                  <p className="text-gray-400 text-xs mt-0.5 truncate">
                    {request.senderId.shortbio}
                  </p>
                </div>
                {request.status === "pending" && (
                  <div className="flex gap-2 shrink-0">
                    <button
                      onClick={() => handleAccept(request._id)}
                      className="flex items-center gap-1 bg-teal-700 hover:bg-teal-800 text-white px-4 py-2 rounded-lg text-xs font-medium transition-colors"
                    >
                      <FaCheck className="w-3 h-3" /> Accept
                    </button>
                    <button
                      onClick={() => handleReject(request._id)}
                      className="flex items-center gap-1 border border-red-400 text-red-500 hover:bg-red-50 px-4 py-2 rounded-lg text-xs font-medium transition-colors"
                    >
                      <FaTimes className="w-3 h-3" /> Reject
                    </button>
                  </div>
                )}
                {request.status === "rejected" && (
                  <div className="text-red-500">Rejected</div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyBuddies;
