import React, { useState, useEffect } from "react";
import { FiSearch } from "react-icons/fi";
import { IoArrowBack } from "react-icons/io5";
import axios from "axios";
import { API_PATHS } from "@utils/config";
import useUserStore from "@stores/user-store.js";
import { connectionWS } from "../../ws.js";

const ChatSidebar = ({ selectedUser, setSelectedUser, isMobile, onBack }) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [users, setUsers] = useState([]);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const { accessToken, user } = useUserStore();
  useEffect(() => {
    const fetchFollowersAndFollowings = async () => {
      try {
        const response = await axios.get(
          API_PATHS.USER.GET_FOLLOWER_FOLLOWING,
          {
            headers: { Authorization: `Bearer ${accessToken}` },
          },
        );

        // Remove duplicates by filtering users with unique IDs only
        setUsers(
          [...response.data.followers, ...response.data.followings].filter(
            (obj, index, self) =>
              index === self.findIndex((user) => user._id === obj._id),
          ),
        );
      } catch (error) {
        console.error("Error fetching users:", error);
      }
    };

    fetchFollowersAndFollowings();

    // Listen for online users
    const socket = connectionWS(accessToken);
    socket.on("online_users", (users) => {
      setOnlineUsers(users);
    });

    return () => socket.disconnect();
  }, []);

  return (
    <div
      className={`${isMobile ? "w-full" : "w-80 lg:w-96"} bg-white border-r border-gray-200 flex flex-col h-full`}
    >
      {/* Header */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center gap-2 mb-4">
          <button
            onClick={onBack}
            className="p-1.5 rounded-full hover:bg-gray-100 text-gray-600 transition-colors"
            title="Back to Home"
          >
            <IoArrowBack size={20} />
          </button>
          <h2 className="text-xl font-semibold text-primary">My Chats</h2>
        </div>

        {/* Search */}
        <div className="relative">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-gray-50 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-accent"
          />
        </div>

        {/* Tabs */}
        {/* <div className="flex gap-6 mt-4 text-sm">
          {["Past", "Archived", "Current"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`pb-2 ${activeTab === tab ? 'text-primary font-semibold border-b-2 border-accent' : 'text-gray-500'}`}
            >
              {tab} {tab === "Current" && <span className="ml-1 text-xs">12</span>}
            </button>
          ))}
        </div> */}
      </div>

      {/* User List */}
      <div className="flex-1 overflow-y-auto">
        {users.map((user) => (
          <div
            key={user._id}
            onClick={() => setSelectedUser(user)}
            className={`flex items-center gap-3 p-4 hover:bg-gray-50 cursor-pointer border-b border-gray-100 ${selectedUser?.id === user.id ? "bg-gray-50" : ""}`}
          >
            <div className="w-12 h-12 rounded-full bg-accent flex items-center justify-center text-white font-semibold shrink-0 relative">
              <img src={user.profilephoto} className="rounded-full w-12 h-12" />
              {onlineUsers.includes(user._id) && (
                <div className="absolute bottom-0 right-0 w-4 h-4 bg-green-500 rounded-full border-2 border-white"></div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex justify-between items-start">
                <h3 className="font-semibold text-primary text-sm truncate">
                  {user.firstname + " " + user.lastname}
                </h3>
                <span className="text-xs text-gray-500 shrink-0">
                  {user.time}
                </span>
              </div>
              <p className="text-xs text-gray-500 truncate">{user.message}</p>
            </div>
            {user.unread > 0 && (
              <div className="w-5 h-5 rounded-full bg-accent text-white text-xs flex items-center justify-center flex-shrink-0">
                {user.unread}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default ChatSidebar;
