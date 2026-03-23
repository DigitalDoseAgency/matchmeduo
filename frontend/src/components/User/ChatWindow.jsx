import React, { useEffect, useRef, useState } from "react";
import { IoSend, IoArrowBack } from "react-icons/io5";
import { useSocket } from "../../hooks/useSocket";
import useUserStore from "@stores/user-store.js";

const ChatWindow = ({ selectedUser, setSelectedUser, isMobile }) => {
  const [message, setMessage] = useState("");
  const msgEndRef = useRef(null);
  const { user } = useUserStore();
  const socket = useSocket();
  const [messages, setMessages] = useState([]);
  const [onlineState, setOnlineState] = useState([]);

  useEffect(() => {
    if (!socket) return;
    if (selectedUser) {
      socket.emit("messages:load", selectedUser._id);
    }
    socket.on("online_users", (users) => setOnlineState(users));
    socket.on("messages:initial", ({ res }) => {
      const formattedMsg = res.map((msg) => ({
        id: msg._id,
        sender_id: msg.senderId,
        receiver_id: msg.receiverId,
        message: msg.message,
        time: msg.createdAt,
      }));
      setMessages(formattedMsg);
    });
    socket.on("chat-message:receive", (data) => {
      setMessages((prev) => [...prev, data]);
    });
    return () => {
      socket.off("online_users");
      socket.off("messages:initial");
      socket.off("chat-message:receive");
    };
  }, [socket, selectedUser]);

  useEffect(() => {
    msgEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMsg = () => {
    socket.emit("chat-message:send", {
      receiver_id: selectedUser._id,
      message,
    });
    setMessages((prev) => [
      ...prev,
      {
        id: Date.now(),
        sender_id: user._id,
        message,
        time: new Date(),
      },
    ]);
    setMessage("");
  };

  if (!selectedUser) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-50">
        <p className="text-gray-400">Select a chat to start messaging</p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-white h-full overflow-hidden">
      {/* Header */}
      <div className="bg-teal-700 text-white px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {isMobile && (
            <button onClick={() => setSelectedUser(null)} className="mr-2">
              <IoArrowBack size={20} />
            </button>
          )}
          <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-teal-700 font-semibold">
            <img
              src={selectedUser.profilephoto}
              className="rounded-full w-10 h-10 "
            />
          </div>
          <div>
            <h3 className="font-semibold text-sm">
              {selectedUser.firstname + " " + selectedUser.lastname}
            </h3>
            <p className="text-xs opacity-90">
              {onlineState.includes(selectedUser._id) && "Online"}
            </p>
          </div>
        </div>
        {/* <button>
          <FiSearch size={20} />
        </button> */}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 bg-gray-50">
        {messages.map((msg, index) => (
          <div key={index}>
            {/* Date msg */}
            {(index === 0 ||
              new Date(msg.time).toLocaleDateString() !==
                new Date(messages[index - 1].time).toLocaleDateString()) && (
              <div className="text-center text-xs text-gray-500 mb-4">
                {new Date(msg.time).toLocaleDateString(["en-US"], {
                  month: "short",
                  day: "numeric",
                })}
              </div>
            )}
            <div
              key={msg.id}
              className={`flex mb-3 ${msg.sender_id === user._id ? "justify-end" : "justify-start"}`}
            >
              {/* {console.log(msg)} */}
              <div
                className={`max-w-[75%] md:max-w-[60%] rounded-lg px-4 py-2 ${msg.sender_id === user._id ? "bg-teal-600 text-white rounded-br-none" : "bg-white text-primary rounded-bl-none shadow-sm"}`}
              >
                <p className="text-sm wrap-break-word">{msg.message}</p>
                <p
                  className={`text-xs mt-1 ${msg.sender_id === user._id ? "text-white/70 text-right" : "text-gray-500"}`}
                >
                  {new Date(msg.time).toLocaleTimeString(["en-US"], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
            </div>
          </div>
        ))}

        <div ref={msgEndRef} />
      </div>

      {/* Input */}
      <div className="bg-white border-t border-gray-200 px-4 py-3">
        <div className="flex items-center gap-2">
          {/* <button className="text-gray-500 hover:text-teal-600">
            <BsEmojiSmile size={22} />
          </button> */}
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyPress={(e) => e.key === "Enter" && handleSendMsg()}
            placeholder="Type here....."
            className="flex-1 bg-gray-100 rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
          />
          {/* <button className="text-gray-500 hover:text-teal-600">
            <FiPaperclip size={22} />
          </button> */}
          <button
            onClick={handleSendMsg}
            className="bg-teal-600 text-white rounded-full p-2 hover:bg-teal-700"
          >
            <IoSend size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatWindow;
