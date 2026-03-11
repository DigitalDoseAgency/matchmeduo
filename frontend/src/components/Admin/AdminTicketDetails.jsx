import { API_PATHS, BASE_URL } from "@utils/config";
import React, { useEffect, useRef, useState } from "react";
import { FaUser, FaEnvelope, FaEye } from "react-icons/fa";
import { useNavigate } from "react-router";
import axios from "axios";
import useAdminStore from "@stores/admin-store";
import toast from "react-hot-toast";
import { connectionWS } from "../../ws.js";
import { IoSend } from "react-icons/io5";
import { FiPaperclip, FiX } from "react-icons/fi";
const AdminTicketDetails = ({ ticket, onBack }) => {
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");
  const socketRef = useRef(null);
  const msgEndRef = useRef(null);
  const [status, setStatus] = useState(ticket.status);
  const [priority, setPriority] = useState(ticket.priority);

  const [adminList, setAdminList] = useState([]);
  const [assignedAdmin, setAssignedAdmin] = useState(ticket.adminId?._id);
  const navigate = useNavigate();
  const { accessToken, admin } = useAdminStore();
  const [uploadFile, setUploadFile] = useState(null);

  useEffect(() => {
    socketRef.current = connectionWS(accessToken);
    socketRef.current.on("connection", () => {});
    socketRef.current.emit(
      "ticket-messages:load",
      ticket.userId._id,
      ticket._id,
    );
    socketRef.current.on("ticket-messages:initial", ({ res }) => {
      //console.log(res);
      const formattedMsg = res.map((msg) => ({
        id: msg._id,
        sender_id: msg.senderId,
        receiver_id: msg.receiverId,
        message: msg.message,
        imageUrl: msg.image,
        time: msg.createdAt,
      }));
      setMessages(formattedMsg);
    });
    //=========================
    socketRef.current.on("ticket-message:receive", (data) => {
      // console.log(data);
      setMessages((prev) => [...prev, data]);
    });
    // }
    return function () {
      socketRef.current.disconnect();
    };
  }, []);
  useEffect(() => {
    msgEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMsg = async () => {
    let imageUrl = undefined;
    try {
      const { data } = await axios.post(
        API_PATHS.TICKETCHAT.UPLOAD,
        {
          image: uploadFile,
        },
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "multipart/form-data",
          },
        },
      );
      imageUrl = data.file;
    } catch (error) {
      console.log(error);
    }

    socketRef.current.emit("ticket-message:send", {
      receiver_id: ticket.userId._id,
      message,
      ticket_id: ticket._id,
      imageUrl,
    });
    setMessages((prev) => [
      ...prev,
      {
        id: Date.now(),
        sender_id: ticket.adminId._id,
        message,
        time: new Date(),
        imageUrl: imageUrl,
      },
    ]);
    setMessage("");
    setUploadFile(null);
  };

  useEffect(() => {
    const fetchAdmins = async () => {
      try {
        const response = await axios.get(API_PATHS.ADMIN.GET_ALL, {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        const admins = response.data.data;

        setAdminList(admins.filter((admin) => admin.role === "admin"));
      } catch (error) {
        console.error("Failed to fetch admins", error);
      }
    };
    fetchAdmins();
  }, [accessToken]);

  const handleUpdateStatus = async () => {
    try {
      const response = await axios.patch(
        API_PATHS.TICKET.UPDATE_STATUS(ticket._id),
        { status, priority, adminId: assignedAdmin },
        { headers: { Authorization: `Bearer ${accessToken}` } },
      );
      toast.success(response.data.message);
    } catch (error) {
      alert(error.response?.data?.message || "Failed to update ticket");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Back Button */}
        <button onClick={onBack} className="btn btn-ghost btn-sm mb-4 gap-2">
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
          Back
        </button>

        {/* Header */}
        {ticket.status === "resolved" ? (
          <div className="bg-white rounded-lg shadow-sm p-8">
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
                <svg
                  className="w-8 h-8 text-green-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
              <h1 className="text-2xl font-bold text-gray-800 mb-2">
                Ticket Resolved
              </h1>
              <p className="text-gray-500">
                TKT-{ticket._id.slice(-4).toUpperCase()}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-semibold text-gray-600">
                    Subject
                  </label>
                  <p className="text-gray-800 mt-1">{ticket.subject}</p>
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-600">
                    Category
                  </label>
                  <p className="text-gray-800 mt-1">{ticket.category}</p>
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-600">
                    Priority
                  </label>
                  <p className="mt-1">
                    <span className="badge badge-outline">
                      {ticket.priority}
                    </span>
                  </p>
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-600">
                    Description
                  </label>
                  <p className="text-gray-800 mt-1">{ticket.description}</p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-sm font-semibold text-gray-600">
                    Submitted By
                  </label>
                  <p className="text-gray-800 mt-1">
                    {ticket?.userId?.firstname} {ticket?.userId?.lastname}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-600">
                    Contact Mode
                  </label>
                  <p className="text-gray-800 mt-1">{ticket.contactMode}</p>
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-600">
                    Contact
                  </label>
                  <p className="text-gray-800 mt-1">{ticket.contact}</p>
                </div>
                {ticket.images && ticket.images.length > 0 && (
                  <div>
                    <label className="text-sm font-semibold text-gray-600 mb-2 block">
                      Attachments
                    </label>
                    <div className="flex gap-2">
                      {ticket.images.map(
                        (file, idx) =>
                          file && (
                            <img
                              key={idx}
                              src={`${BASE_URL}/${file}`}
                              alt={`Attachment ${idx + 1}`}
                              className="w-20 h-20 object-cover rounded border cursor-pointer hover:opacity-80"
                              onClick={() =>
                                window.open(`${BASE_URL}/${file}`, "_blank")
                              }
                            />
                          ),
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between p-6 ">
              <div>
                <div className="flex items-center gap-3">
                  <h1 className="text-2xl font-bold text-gray-800">
                    TKT-{ticket._id.slice(-4).toUpperCase()}
                  </h1>
                  <span className="badge badge-outline badge-error ">
                    {priority}
                  </span>
                  <span className="badge bg-red-500 text-white">{status}</span>
                </div>
                <p className="text-sm text-gray-500 mt-1">{ticket?.subject}</p>
              </div>
            </div>

            <div
              className={`grid  ${admin.role === "super_admin" ? "grid-cols-1" : "grid-cols-5"} gap-4`}
            >
              {/* Left Column */}
              <div className={`col-span-3 space-y-4`}>
                {/* Issue Description */}
                <div className="bg-white rounded-lg shadow-sm p-6">
                  <h2 className="text-lg font-semibold text-gray-800 mb-4">
                    Issue Description
                  </h2>
                  <p className="text-sm text-gray-700 leading-relaxed">
                    {ticket.description}
                  </p>

                  {/* Attachments */}
                  {ticket.images && ticket.images.length > 0 && (
                    <div className="mt-6">
                      <h3 className="text-sm font-semibold text-gray-700 mb-3">
                        Attachments
                      </h3>
                      <div className="flex gap-4">
                        {ticket.images.map(
                          (file, idx) =>
                            file && (
                              <div key={idx} className="flex-1">
                                <img
                                  src={`${BASE_URL}/${file}`}
                                  alt={`Attachment ${idx + 1}`}
                                  className="w-full h-48 object-cover rounded-lg border border-gray-200 cursor-pointer hover:opacity-80 transition"
                                  onClick={() =>
                                    window.open(`${BASE_URL}/${file}`, "_blank")
                                  }
                                />
                              </div>
                            ),
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Actions and User Information Row */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {/* User Information */}
                  <div className="bg-white rounded-lg shadow-md p-6 border border-gray-100">
                    <h2 className="text-lg font-semibold text-gray-800 mb-6 flex items-center gap-2">
                      <FaUser className="text-primary" />
                      User Information
                    </h2>
                    <div className="flex flex-col items-center text-center mb-6">
                      <div className="avatar placeholder mb-3">
                        <div className="w-16 h-16 rounded-full bg-base-300 text-accent flex items-center justify-center text-xl font-bold shadow-lg">
                          {ticket.userId?.firstname?.charAt(0).toUpperCase()}
                          {ticket.userId?.lastname?.charAt(0).toUpperCase()}
                        </div>
                      </div>
                      <h3 className="text-lg font-bold text-gray-800">
                        {ticket.userId.firstname + " " + ticket.userId.lastname}
                      </h3>
                      <p className="text-xs text-gray-500 mt-1">
                        Ticket Creator
                      </p>
                    </div>
                    <div className="space-y-3 mb-4">
                      <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border border-gray-200">
                        <FaEnvelope className="text-gray-400" />
                        <div className="flex-1">
                          <p className="text-xs text-gray-500">
                            {ticket.contactMode}
                          </p>
                          <p className="text-sm font-medium text-gray-800 break-all">
                            {ticket.contact}
                          </p>
                        </div>
                      </div>
                    </div>
                    <button
                      className="btn btn-primary btn-block gap-2"
                      onClick={() =>
                        navigate(`/admin/userdetails/${ticket.userId._id}`)
                      }
                    >
                      <FaEye />
                      View Profile
                    </button>
                  </div>
                  {/* Actions */}
                  <div className="bg-white rounded-lg shadow-sm p-6">
                    <h2 className="text-lg font-semibold text-gray-800 mb-4">
                      Actions
                    </h2>

                    <div className="space-y-4">
                      {admin._id === ticket.adminId._id && (
                        <>
                          <div>
                            <label className="text-sm font-medium text-gray-700 mb-2 block">
                              Change Status
                            </label>
                            <select
                              className="select select-bordered w-full"
                              value={status}
                              onChange={(e) => setStatus(e.target.value)}
                            >
                              <option value="open">Open</option>
                              <option value="in-progress">In Progress</option>
                              <option value="resolved">Resolved</option>
                            </select>
                          </div>

                          <div>
                            <label className="text-sm font-medium text-gray-700 mb-2 block">
                              Change Priority
                            </label>
                            <select
                              className="select select-bordered w-full"
                              value={priority}
                              onChange={(e) => setPriority(e.target.value)}
                            >
                              <option value="high">High</option>
                              <option value="medium">Medium</option>
                              <option value="low">Low</option>
                            </select>
                          </div>
                        </>
                      )}

                      <div>
                        <label className="text-sm font-medium text-gray-700 mb-2 block">
                          Assign ticket to other admin
                        </label>
                        <select
                          className="select select-bordered w-full"
                          value={assignedAdmin}
                          onChange={(e) => setAssignedAdmin(e.target.value)}
                        >
                          <option value="" hidden>
                            Select Admin
                          </option>
                          {adminList.map((adm) => (
                            <option key={adm._id} value={adm._id}>
                              {adm.adminname}
                            </option>
                          ))}
                        </select>
                      </div>

                      <button
                        className="btn btn-primary btn-block"
                        onClick={handleUpdateStatus}
                      >
                        Update Ticket
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column */}
              {admin._id === ticket.adminId?._id && (
                <div className="lg:col-span-2 space-y-6">
                  {/* Conversation Thread */}
                  <div className="bg-white rounded-lg shadow-sm p-6">
                    <h2 className="text-lg font-semibold text-gray-800 mb-4">
                      Conversation Thread
                    </h2>

                    <div className="space-y-4 max-h-96 overflow-y-auto mb-4">
                      {messages.length > 0 ? (
                        messages.map((msg, idx) => (
                          <div key={idx}>
                            {/* Date msg */}
                            {(idx === 0 ||
                              new Date(msg.time).toLocaleDateString() !==
                                new Date(
                                  messages[idx - 1].time,
                                ).toLocaleDateString()) && (
                              <div className="text-center text-xs text-gray-500 mb-4">
                                {new Date(msg.time).toLocaleDateString(
                                  ["en-US"],
                                  {
                                    month: "short",
                                    day: "numeric",
                                  },
                                )}
                              </div>
                            )}
                            <div
                              key={msg.id}
                              className={`flex mb-3 ${msg.sender_id === admin._id ? "justify-end" : "justify-start"}`}
                            >
                              <div
                                className={`max-w-[75%] md:max-w-[60%] rounded-lg ${msg.message ? "px-4 py-2" : "p-1"} ${msg.sender_id === admin._id ? "bg-teal-600 text-white rounded-br-none" : "bg-white text-primary rounded-bl-none shadow-sm"}`}
                              >
                                {msg.message && (
                                  <p className="text-sm wrap-break-word">
                                    {msg.message}
                                  </p>
                                )}
                                {msg.imageUrl && (
                                  <div className={msg.message ? "mt-2" : ""}>
                                    <img
                                      src={`${BASE_URL}/${msg.imageUrl}`}
                                      alt="Attachment"
                                      className="max-w-full h-auto rounded-lg cursor-pointer hover:opacity-80 transition"
                                      onClick={() =>
                                        window.open(
                                          `${BASE_URL}/${msg.imageUrl}`,
                                          "_blank",
                                        )
                                      }
                                    />
                                  </div>
                                )}
                                <p
                                  className={`text-xs mt-1 ${msg.sender_id === admin._id ? "text-white/70 text-right" : "text-gray-500"}`}
                                >
                                  {new Date(msg.time).toLocaleTimeString(
                                    ["en-US"],
                                    {
                                      hour: "2-digit",
                                      minute: "2-digit",
                                    },
                                  )}
                                </p>
                              </div>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="flex items-center justify-center h-full text-gray-400">
                          <p className="text-sm">No messages yet</p>
                        </div>
                      )}
                      <div ref={msgEndRef} />
                    </div>

                    <div className="p-4 bg-gray-50 border-t border-gray-200">
                      {uploadFile && (
                        <div className="mb-3 relative inline-block">
                          <img
                            src={URL.createObjectURL(uploadFile)}
                            alt="preview"
                            className="h-20 w-auto rounded-lg border border-gray-200 object-cover"
                          />
                          <button
                            onClick={() => setUploadFile(null)}
                            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 w-6 h-6 flex items-center justify-center shadow-md border-none"
                          >
                            <FiX size={14} />
                          </button>
                        </div>
                      )}
                      <div className="flex gap-2 items-center">
                        <input
                          type="text"
                          value={message}
                          onChange={(e) => setMessage(e.target.value)}
                          onKeyPress={(e) =>
                            e.key === "Enter" &&
                            (message.trim() || uploadFile) &&
                            handleSendMsg()
                          }
                          placeholder="Type here....."
                          className="flex-1 bg-gray-100 rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
                        />
                        <input
                          type="file"
                          id="uploadFile"
                          accept="image/*"
                          onChange={(e) => {
                            if (e.target.files[0]) {
                              setUploadFile(e.target.files[0]);
                            }
                          }}
                          className="hidden"
                        />
                        <label
                          htmlFor="uploadFile"
                          className="text-gray-500 hover:text-teal-600 cursor-pointer p-2 shrink-0"
                        >
                          <FiPaperclip size={22} />
                        </label>
                        <button
                          onClick={handleSendMsg}
                          disabled={!message.trim() && !uploadFile}
                          className={`text-white rounded-full p-2 shrink-0 transition-colors ${!message.trim() && !uploadFile ? "bg-gray-300 cursor-not-allowed" : "bg-teal-600 hover:bg-teal-700"}`}
                        >
                          <IoSend size={18} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default AdminTicketDetails;
