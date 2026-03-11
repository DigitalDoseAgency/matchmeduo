import React, { useState, useEffect, useRef } from "react";
import {
  FiSearch,
  FiChevronDown,
  FiEye,
  FiArrowLeft,
  FiSend,
  FiImage,
  FiX,
  FiPaperclip,
} from "react-icons/fi";
import axios from "axios";
import toast from "react-hot-toast";
import { API_PATHS, BASE_URL } from "@utils/config";
import useUserStore from "@stores/user-store";
import { connectionWS } from "./../../ws.js";
import { IoSend } from "react-icons/io5";

const MyTickets = ({ onBack }) => {
  const [activeView, setActiveView] = useState("list");
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [isLoadingTickets, setIsLoadingTickets] = useState(false);
  const { accessToken, user } = useUserStore();
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");
  const socketRef = useRef(null);
  const msgEndRef = useRef(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showReopenModal, setShowReopenModal] = useState(false);
  const [editForm, setEditForm] = useState({
    category: "",
    subject: "",
    description: "",
    images: [],
  });
  const fileInputRef = useRef(null);
  const [isReopening, setIsReopening] = useState(false);
  const [uploadFile, setUploadFile] = useState(null);

  const fetchMyTickets = async () => {
    setIsLoadingTickets(true);
    try {
      const response = await axios.get(API_PATHS.TICKET.GET_MY_TICKETS, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });
      if (response.status === 200) {
        setTickets(response.data.tickets || []);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to fetch tickets");
    } finally {
      setIsLoadingTickets(false);
    }
  };

  const handleReopenTicket = async (e) => {
    e.preventDefault();
    setIsReopening(true);
    try {
      const response = await axios.patch(
        API_PATHS.TICKET.REOPEN_TICKET,
        { ...editForm, ticketId: selectedTicket._id },
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "multipart/form-data",
          },
          formSerializer: {
            indexes: null,
          },
        },
      );
      if (response.status === 200) {
        toast.success("Ticket reopened successfully");
        setShowReopenModal(false);
        fetchMyTickets();
        setActiveView("list");
        setSelectedTicket(null);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to reopen ticket");
    } finally {
      setIsReopening(false);
    }
  };

  useEffect(() => {
    fetchMyTickets();
  }, [accessToken]);

  useEffect(() => {
    socketRef.current = connectionWS(accessToken);
    socketRef.current.on("connection", () => {});
    socketRef.current.emit(
      "ticket-messages:load",
      selectedTicket?.adminId._id,
      selectedTicket?._id,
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
  }, [activeView, selectedTicket]);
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
      receiver_id: selectedTicket.adminId._id,
      message,
      ticket_id: selectedTicket._id,
      imageUrl,
    });
    setMessages((prev) => [
      ...prev,
      {
        id: Date.now(),
        sender_id: user._id,
        message,
        time: new Date(),
        imageUrl: imageUrl,
      },
    ]);
    setMessage("");
    setUploadFile(null);
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "resolved":
        return "bg-green-500 text-white";
      case "in-progress":
        return "bg-yellow-500 text-white";
      case "open":
        return "bg-red-500 text-white";
      default:
        return "bg-gray-500 text-white";
    }
  };

  const filteredTickets = tickets.filter((ticket) => {
    const matchesSearch =
      searchQuery === "" ||
      ticket._id?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ticket.subject?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ticket.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ticket.category?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus =
      statusFilter === "all" ||
      ticket.status?.toLowerCase() === statusFilter.toLowerCase();

    return matchesSearch && matchesStatus;
  });

  if (activeView === "details" && selectedTicket) {
    const ticketId = `TKT-${selectedTicket._id?.slice(-4).toUpperCase()}`;

    return (
      <div className="flex-1 p-4 md:p-6 bg-gray-50 min-h-screen">
        <div className="max-w-7xl mx-auto">
          {/* Back Button */}
          <button
            onClick={() => setActiveView("list")}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
          >
            <FiArrowLeft className="w-5 h-5" />
            <span className="text-sm font-medium">Back to Tickets</span>
          </button>

          {/* Header Card */}
          <div className="bg-white rounded-lg shadow-sm p-4 md:p-6 mb-4">
            <div className="flex flex-wrap items-center gap-2 md:gap-3">
              <h1 className="text-xl md:text-2xl font-bold text-gray-800">
                {ticketId}
              </h1>
              <span className="badge badge-error badge-outline text-xs">
                {selectedTicket.priority}
              </span>
              <span
                className={`badge text-xs ${selectedTicket.status?.toLowerCase() === "open" ? "bg-red-500" : "bg-teal-600"} text-white border-none`}
              >
                {selectedTicket.status?.toUpperCase() || "OPEN"}
              </span>
            </div>
            <p className="text-gray-600 text-sm md:text-base mt-2">
              {selectedTicket.subject}
            </p>
          </div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 md:gap-4">
            {/* Left Column - Issue Description */}
            <div className="lg:col-span-3 space-y-4">
              {/* Issue Description Card */}
              <div className="bg-white rounded-lg shadow-sm p-4 md:p-6 border-l-4 border-accent">
                <h2 className="text-base md:text-lg font-semibold text-gray-800 mb-4">
                  Issue Description
                </h2>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <p className="text-gray-700 text-sm md:text-base leading-relaxed whitespace-pre-wrap">
                    {selectedTicket.description}
                  </p>
                </div>

                {/* Attachments */}
                {selectedTicket.images && selectedTicket.images.length > 0 && (
                  <div className="mt-6">
                    <h3 className="text-sm font-semibold text-gray-700 mb-3">
                      Attachments
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {selectedTicket.images.map(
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

              {/* Ticket Details Card */}
              <div className="bg-white rounded-lg shadow-sm p-4 md:p-6 ">
                <h3 className="text-base md:text-lg font-semibold text-gray-800 mb-4">
                  Ticket detail
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Category</p>
                    <p className="text-sm font-semibold text-gray-900">
                      {selectedTicket.category}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Assigned admin</p>
                    <p className="text-sm font-semibold text-gray-900">
                      {selectedTicket.adminId.adminname}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Created on</p>
                    <p className="text-sm font-semibold text-gray-900">
                      {new Date(selectedTicket.createdAt).toLocaleDateString(
                        "en-US",
                        {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        },
                      )}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Status</p>
                    <p
                      className={`text-sm font-bold ${selectedTicket.status?.toLowerCase() === "open" ? "text-red-600" : "text-accent"}`}
                    >
                      {selectedTicket.status?.toUpperCase() || "OPEN"}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column - Conversation Thread or Reopen Button */}
            <div className="lg:col-span-2">
              {selectedTicket.status?.toLowerCase() === "resolved" ? (
                <div className="bg-white rounded-lg shadow-sm p-6 sticky top-6">
                  <div className="text-center">
                    <div className="mb-4">
                      <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-3">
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
                      <h3 className="text-lg font-semibold text-gray-800 mb-2">
                        Ticket Resolved
                      </h3>
                      <p className="text-sm text-gray-600 mb-6">
                        This ticket has been marked as resolved.{" "}
                        {(selectedTicket.reopencount || 0) < 1
                          ? "You can reopen it once if needed."
                          : "This ticket cannot be reopened again."}
                      </p>
                    </div>
                    {selectedTicket.reopencount === 0 && (
                      <button
                        onClick={() => {
                          setEditForm({
                            subject: selectedTicket.subject,
                            description: selectedTicket.description,
                            category: selectedTicket.category,
                            images: [],
                          });
                          setShowReopenModal(true);
                        }}
                        className="btn btn-outline border-teal-600 text-teal-600 hover:bg-teal-600 hover:text-white hover:border-teal-600 normal-case"
                      >
                        Reopen Ticket
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <div className="bg-white rounded-lg shadow-sm flex flex-col h-125 lg:h-150 sticky top-6">
                  <div className="p-4 border-b border-gray-200">
                    <h3 className="text-base md:text-lg font-semibold text-gray-800">
                      Conversation Thread
                    </h3>
                  </div>

                  <div className="flex-1 overflow-y-auto p-4 space-y-4">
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
                            className={`flex mb-3 ${msg.sender_id === user._id ? "justify-end" : "justify-start"}`}
                          >
                            {/* {console.log(msg)} */}
                            <div
                              className={`max-w-[75%] md:max-w-[60%] rounded-lg ${msg.message ? "px-4 py-2" : "p-1"} ${msg.sender_id === user._id ? "bg-teal-600 text-white rounded-br-none" : "bg-white text-primary rounded-bl-none shadow-sm"}`}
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
                                className={`text-xs mt-1 ${msg.sender_id === user._id ? "text-white/70 text-right" : "text-gray-500"}`}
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
              )}
            </div>
          </div>
        </div>

        {/* Reopen Ticket Modal */}
        {showReopenModal && (
          <div className="modal modal-open">
            <div className="modal-box max-w-2xl w-full mx-4">
              <h3 className="font-bold text-xl text-gray-800 mb-4">
                Edit & Reopen Ticket
              </h3>

              <form
                onSubmit={handleReopenTicket}
                encType="multipart/form-data"
                className="space-y-4"
              >
                {/* Category */}
                <div className="form-control w-full">
                  <label className="label">
                    <span className="label-text font-semibold text-gray-700">
                      Category
                    </span>
                  </label>
                  <select
                    className="select select-bordered w-full focus:outline-none focus:border-teal-600"
                    value={editForm.category}
                    onChange={(e) =>
                      setEditForm({ ...editForm, category: e.target.value })
                    }
                    disabled
                  >
                    <option value="Payment Issue">Payment Issue</option>
                    <option value="Profile creation">Profile creation</option>
                    <option value="Trip creation">Trip creation</option>
                    <option value="Login Issue">Login Issue</option>
                  </select>
                </div>

                {/* Subject */}
                <div className="form-control w-full">
                  <label className="label">
                    <span className="label-text font-semibold text-gray-700">
                      Subject
                    </span>
                  </label>
                  <input
                    type="text"
                    placeholder="Enter ticket subject"
                    className="input input-bordered w-full focus:outline-none focus:border-teal-600"
                    value={editForm.subject}
                    onChange={(e) =>
                      setEditForm({ ...editForm, subject: e.target.value })
                    }
                    disabled
                  />
                </div>

                {/* Description */}
                <div className="form-control w-full">
                  <label className="label">
                    <span className="label-text font-semibold text-gray-700">
                      Description
                    </span>
                  </label>
                  <textarea
                    className="textarea textarea-bordered h-32 w-full focus:outline-none focus:border-teal-600 resize-none"
                    placeholder="Describe your issue in detail"
                    value={editForm.description}
                    onChange={(e) =>
                      setEditForm({ ...editForm, description: e.target.value })
                    }
                  ></textarea>
                </div>

                {/* File Upload */}
                <div className="form-control w-full">
                  <label className="label">
                    <span className="label-text font-semibold text-gray-700">
                      Attachments
                    </span>
                    <span className="label-text-alt text-gray-500">
                      Max 2 images
                    </span>
                  </label>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      const files = Array.from(e.target.files);
                      if (editForm.images.length + files.length > 2) {
                        toast.error("You can only upload up to 2 images");
                        return;
                      }
                      setEditForm({
                        ...editForm,
                        images: [
                          ...editForm.images,
                          ...files.slice(0, 2 - editForm.images.length),
                        ],
                      });
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={editForm.images.length >= 2}
                    className="btn btn-outline border-teal-600 text-teal-600 hover:bg-teal-600 hover:text-white hover:border-teal-600 normal-case w-full disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <FiImage className="mr-2" size={20} />
                    {editForm.images.length >= 2
                      ? "Maximum images reached"
                      : "Attach Images"}
                  </button>

                  {/* Image Previews */}
                  {editForm.images.length > 0 && (
                    <div className="grid grid-cols-2 gap-3 mt-3">
                      {editForm.images.map((file, idx) => (
                        <div key={idx} className="relative group">
                          <img
                            src={URL.createObjectURL(file)}
                            alt={`Preview ${idx + 1}`}
                            className="w-full h-32 object-cover rounded-lg border-2 border-gray-200"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setEditForm({
                                ...editForm,
                                images: editForm.images.filter(
                                  (_, i) => i !== idx,
                                ),
                              })
                            }
                            className="absolute -top-2 -right-2 btn btn-circle btn-sm bg-red-500 hover:bg-red-600 text-white border-none"
                          >
                            <FiX size={16} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Info Alert */}
                <div className="alert alert-info bg-blue-50 border-blue-200">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    className="stroke-blue-600 shrink-0 w-5 h-5"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    ></path>
                  </svg>
                  <span className="text-sm text-blue-800">
                    You can only reopen this ticket once. Make sure to provide
                    all necessary details.
                  </span>
                </div>
                <div className="modal-action">
                  <button
                    className="btn btn-ghost normal-case"
                    onClick={() => setShowReopenModal(false)}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn bg-teal-600 hover:bg-teal-700 text-white border-none normal-case"
                    onClick={handleReopenTicket}
                    disabled={isReopening}
                  >
                    {isReopening ? "Reopening..." : "Reopen Ticket"}
                  </button>
                </div>
              </form>

              {/* Modal Actions */}
            </div>
            <div
              className="modal-backdrop"
              onClick={() => setShowReopenModal(false)}
            >
              <button className="cursor-default">close</button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex-1 space-y-6">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-lg shadow-sm p-6">
          {/* Header */}
          <div className="mb-6">
            <button
              onClick={onBack}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-3"
            >
              <FiArrowLeft className="w-5 h-5" />
              <span className="text-sm font-medium">Back</span>
            </button>
            <h2 className="text-2xl font-bold text-gray-900 mb-1">
              My Tickets
            </h2>
            <p className="text-sm text-gray-600">
              Track and manage your support tickets
            </p>
          </div>

          {/* Search and Filters */}
          <div className="flex flex-col sm:flex-row gap-3 mb-6">
            <div className="relative flex-1">
              <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search for ID, issue or description"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
            <div className="dropdown dropdown-end">
              <button
                tabIndex={0}
                className="btn btn-outline border-gray-300 bg-white hover:bg-gray-50 text-gray-700 normal-case font-normal"
              >
                {statusFilter === "all"
                  ? "Status"
                  : statusFilter.charAt(0).toUpperCase() +
                    statusFilter.slice(1)}{" "}
                <FiChevronDown className="ml-1" />
              </button>
              <ul
                tabIndex={0}
                className="dropdown-content z-[1] menu p-2 shadow bg-base-100 rounded-box w-52 mt-2"
              >
                <li>
                  <a onClick={() => setStatusFilter("all")}>All</a>
                </li>
                <li>
                  <a onClick={() => setStatusFilter("open")}>Open</a>
                </li>
                <li>
                  <a onClick={() => setStatusFilter("in-progress")}>
                    In-Progress
                  </a>
                </li>
                <li>
                  <a onClick={() => setStatusFilter("resolved")}>Resolved</a>
                </li>
              </ul>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="table w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="bg-white text-gray-700 font-semibold text-sm">
                    Ticket ID
                  </th>
                  <th className="bg-white text-gray-700 font-semibold text-sm">
                    Category
                  </th>
                  <th className="bg-white text-gray-700 font-semibold text-sm">
                    Issue title
                  </th>
                  <th className="bg-white text-gray-700 font-semibold text-sm">
                    Submitted on
                  </th>
                  <th className="bg-white text-gray-700 font-semibold text-sm">
                    Status
                  </th>
                  <th className="bg-white text-gray-700 font-semibold text-sm">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody>
                {isLoadingTickets ? (
                  <tr>
                    <td colSpan="6" className="text-center py-4 text-gray-500">
                      Loading tickets...
                    </td>
                  </tr>
                ) : filteredTickets.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="text-center py-4 text-gray-500">
                      No tickets found.
                    </td>
                  </tr>
                ) : (
                  filteredTickets.map((ticket, index) => (
                    <tr
                      key={index}
                      className="border-b border-gray-100 hover:bg-gray-50"
                    >
                      <td className="text-gray-900 text-sm">
                        TKD-{ticket._id?.slice(-6).toUpperCase()}
                      </td>
                      <td className="text-gray-900 text-sm">
                        {ticket.category}
                      </td>
                      <td className="text-gray-900 text-sm">
                        {ticket.subject}
                      </td>
                      <td className="text-gray-900 text-sm">
                        {new Date(ticket.createdAt).toLocaleDateString(
                          "en-US",
                          { month: "short", day: "numeric", year: "numeric" },
                        )}
                      </td>
                      <td>
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${getStatusColor(ticket.status)}`}
                        >
                          {ticket.status}
                        </span>
                      </td>
                      <td>
                        <button
                          className="text-gray-400 hover:text-gray-600"
                          onClick={() => {
                            setSelectedTicket(ticket);
                            setActiveView("details");
                          }}
                        >
                          <FiEye className="w-5 h-5" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MyTickets;
