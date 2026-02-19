import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import ChatSidebar from "@components/User/ChatSidebar";
import ChatWindow from "@components/User/ChatWindow";
import useUserStore from "@stores/user-store";

const Chat = () => {
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const [selectedUser, setSelectedUser] = useState(null);
  const navigate = useNavigate();
  const { user, accessToken } = useUserStore();
  useEffect(() => {
    if (!user && !accessToken) navigate("/auth");
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      {/* Sidebar - Show on desktop or mobile when no user selected */}
      {(!isMobile || !selectedUser) && (
        <ChatSidebar
          selectedUser={selectedUser}
          setSelectedUser={setSelectedUser}
          isMobile={isMobile}
          onBack={() => navigate("/")}
        />
      )}

      {/* Chat Window - Show on desktop or mobile when user selected */}
      {(!isMobile || selectedUser) && (
        <ChatWindow
          selectedUser={selectedUser}
          setSelectedUser={setSelectedUser}
          isMobile={isMobile}
        />
      )}
    </div>
  );
};

export default Chat;
