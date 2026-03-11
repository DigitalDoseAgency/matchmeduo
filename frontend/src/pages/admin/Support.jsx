import React, { useState, useEffect } from "react";
import { FiSearch, FiChevronDown, FiEye, FiCheck } from "react-icons/fi";
import axios from "axios";
import { API_PATHS } from "../../utils/config";
import useAdminStore from "../../stores/admin-store";
import toast from "react-hot-toast";
import AdminTicketDetails from "../../components/Admin/AdminTicketDetails";
import { LuBadgePercent } from "react-icons/lu";

const Support = () => {
  const [tickets, setTickets] = useState([]);
  const [filteredTickets, setFilteredTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [isViewingTicket, setIsViewingTicket] = useState(false);
  const [priorityFilter, setPriorityFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [showPriorityDropdown, setShowPriorityDropdown] = useState(false);
  const [showStatusDropdown, setShowStatusDropdown] = useState(false);
  const [stats, setStats] = useState({
    total: 0,
    resolved: 0,
    pending: 0,
    today: 0,
  });

  const { accessToken, admin } = useAdminStore();

  const fetchTickets = async () => {
    try {
      setLoading(true);
      const response = await axios.get(API_PATHS.TICKET.GET_ALL_TICKETS, {
        headers: {
          Authorization: `Bearer ${accessToken}`, // Includes token if API expects it
        },
        withCredentials: true,
      });

      if (response.status === 200) {
        const fetchedTickets = response.data.tickets || [];
        const filteredByAdmin =
          admin.role === "super_admin"
            ? fetchedTickets
            : fetchedTickets.filter(
                (ticket) => ticket.adminId?._id === admin._id,
              );
        setTickets(filteredByAdmin);
        setFilteredTickets(filteredByAdmin);
        calculateStats(filteredByAdmin);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to fetch tickets");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchTickets();
  }, [admin]);

  useEffect(() => {
    let filtered = tickets;

    if (searchQuery) {
      filtered = filtered.filter((ticket) => {
        const ticketId = `TK-${ticket._id?.slice(-4).toUpperCase()}`;
        const userName =
          `${ticket.userId?.firstname || ""} ${ticket.userId?.lastname || ""}`.toLowerCase();
        const category = (ticket.category || "").toLowerCase();
        const query = searchQuery.toLowerCase();

        return (
          ticketId.toLowerCase().includes(query) ||
          userName.includes(query) ||
          category.includes(query)
        );
      });
    }

    if (priorityFilter) {
      filtered = filtered.filter(
        (ticket) =>
          ticket.priority?.toLowerCase() === priorityFilter.toLowerCase(),
      );
    }

    if (statusFilter) {
      filtered = filtered.filter(
        (ticket) => ticket.status?.toLowerCase() === statusFilter.toLowerCase(),
      );
    }

    setFilteredTickets(filtered);
  }, [priorityFilter, statusFilter, searchQuery, tickets]);

  const calculateStats = (data) => {
    const total = data.length;
    let resolved = 0;
    let pending = 0;
    let todayCount = 0;

    const todayString = new Date().toDateString();

    data.forEach((t) => {
      if (t.status?.toLowerCase() === "resolved") resolved++;
      if (
        t.status?.toLowerCase() === "open" ||
        t.status?.toLowerCase() === "in-progress"
      )
        pending++;

      const createdDateString = new Date(t.createdAt).toDateString();
      if (createdDateString === todayString) todayCount++;
    });

    setStats({
      total,
      resolved,
      pending,
      today: todayCount,
    });
  };

  const getPriorityColor = (priority) => {
    switch (priority?.toLowerCase()) {
      case "high":
        return "bg-[#FFE8E8] text-[#D32F2F]";
      case "medium":
        return "bg-[#FFF4E5] text-[#ED6C02]";
      case "low":
        return "bg-[#E8EAF6] text-[#5E6C84]";
      default:
        return "bg-gray-100 text-gray-600";
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "resolved":
        return "bg-[#4CAF50] text-white";
      case "in-progress":
        return "bg-[#FF9800] text-white";
      case "open":
        return "bg-[#F44336] text-white";
      case "closed":
        return "bg-gray-500 text-white";
      default:
        return "bg-gray-500 text-white";
    }
  };

  if (isViewingTicket && selectedTicket) {
    return (
      <AdminTicketDetails
        ticket={selectedTicket}
        onBack={() => setIsViewingTicket(false)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#EBEEF2] p-6">
      <div className="max-w-7xl mx-auto space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold text-[#172B4D]">
              {admin.role === "super_admin"
                ? "Support Ticket Management"
                : "Your Tickets"}
            </h1>
            <p className="text-sm text-[#5E6C84] mt-0.5">
              Manage and respond to user tickets
            </p>
          </div>
        </div>

        {admin.role === "super_admin" && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-xl p-5 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <p className="text-[#5E6C84] text-sm font-medium">
                  Total tickets
                </p>
                <div className="w-8 h-8 rounded-full bg-[#FFF4E5] flex items-center justify-center">
                  <LuBadgePercent className="text-[#FF9800] w-4 h-4" />
                </div>
              </div>
              <h2 className="text-3xl font-bold text-[#172B4D]">
                {stats.total}
              </h2>
              <p className="text-xs text-[#5E6C84] mt-2">+8 this month</p>
            </div>
            <div className="bg-white rounded-xl p-5 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <p className="text-[#5E6C84] text-sm font-medium">
                  Tickets resolved
                </p>
                <div className="w-8 h-8 rounded-full bg-[#E3F2FD] flex items-center justify-center">
                  <LuBadgePercent className="text-[#2196F3] w-4 h-4" />
                </div>
              </div>
              <h2 className="text-3xl font-bold text-[#172B4D]">
                {stats.resolved}
              </h2>
              <p className="text-xs text-[#5E6C84] mt-2">+5 this month</p>
            </div>
            <div className="bg-white rounded-xl p-5 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <p className="text-[#5E6C84] text-sm font-medium">
                  Pending tickets
                </p>
                <div className="w-8 h-8 rounded-full bg-[#E8F5E9] flex items-center justify-center">
                  <LuBadgePercent className="text-[#4CAF50] w-4 h-4" />
                </div>
              </div>
              <h2 className="text-3xl font-bold text-[#172B4D]">
                {stats.pending}
              </h2>
              <p className="text-xs text-[#5E6C84] mt-2">+3 this month</p>
            </div>
            <div className="bg-white rounded-xl p-5 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <p className="text-[#5E6C84] text-sm font-medium">
                  Tickets raised today
                </p>
                <div className="w-8 h-8 rounded-full bg-[#FFEBEE] flex items-center justify-center">
                  <LuBadgePercent className="text-[#F44336] w-4 h-4" />
                </div>
              </div>
              <h2 className="text-3xl font-bold text-[#172B4D]">
                {stats.today}
              </h2>
              <p className="text-xs text-[#5E6C84] mt-2">+12 from yesterday</p>
            </div>
          </div>
        )}

        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-base font-semibold text-[#172B4D] mb-5">
            All Support Tickets
          </h2>
          <div className="flex flex-col md:flex-row gap-3 mb-5">
            <div className="relative flex-1">
              <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-[#5E6C84] w-4 h-4" />
              <input
                type="text"
                placeholder="Search for ID, user or description"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 border border-[#DFE1E6] rounded-md text-sm focus:outline-none focus:border-[#0052CC] focus:ring-1 focus:ring-[#0052CC]"
              />
            </div>
            <div className="flex gap-2">
              <div className="relative">
                <button
                  onClick={() => setShowPriorityDropdown(!showPriorityDropdown)}
                  className="flex items-center gap-2 px-4 py-2.5 text-sm text-[#42526E] border border-[#DFE1E6] rounded-md hover:bg-[#F4F5F7]"
                >
                  {priorityFilter || "Priority"}{" "}
                  <FiChevronDown className="w-4 h-4" />
                </button>
                {showPriorityDropdown && (
                  <div className="absolute top-full mt-1 bg-white border border-[#DFE1E6] rounded-md shadow-lg z-10 min-w-[120px]">
                    <button
                      onClick={() => {
                        setPriorityFilter("");
                        setShowPriorityDropdown(false);
                      }}
                      className="w-full text-left px-4 py-2 text-sm text-[#42526E] hover:bg-[#F4F5F7]"
                    >
                      All
                    </button>
                    <button
                      onClick={() => {
                        setPriorityFilter("High");
                        setShowPriorityDropdown(false);
                      }}
                      className="w-full text-left px-4 py-2 text-sm text-[#42526E] hover:bg-[#F4F5F7]"
                    >
                      High
                    </button>
                    <button
                      onClick={() => {
                        setPriorityFilter("Medium");
                        setShowPriorityDropdown(false);
                      }}
                      className="w-full text-left px-4 py-2 text-sm text-[#42526E] hover:bg-[#F4F5F7]"
                    >
                      Medium
                    </button>
                    <button
                      onClick={() => {
                        setPriorityFilter("Low");
                        setShowPriorityDropdown(false);
                      }}
                      className="w-full text-left px-4 py-2 text-sm text-[#42526E] hover:bg-[#F4F5F7]"
                    >
                      Low
                    </button>
                  </div>
                )}
              </div>
              <div className="relative">
                <button
                  onClick={() => setShowStatusDropdown(!showStatusDropdown)}
                  className="flex items-center gap-2 px-4 py-2.5 text-sm text-[#42526E] border border-[#DFE1E6] rounded-md hover:bg-[#F4F5F7]"
                >
                  {statusFilter || "Status"}{" "}
                  <FiChevronDown className="w-4 h-4" />
                </button>
                {showStatusDropdown && (
                  <div className="absolute top-full mt-1 bg-white border border-[#DFE1E6] rounded-md shadow-lg z-10 min-w-[120px]">
                    <button
                      onClick={() => {
                        setStatusFilter("");
                        setShowStatusDropdown(false);
                      }}
                      className="w-full text-left px-4 py-2 text-sm text-[#42526E] hover:bg-[#F4F5F7]"
                    >
                      All
                    </button>
                    <button
                      onClick={() => {
                        setStatusFilter("Open");
                        setShowStatusDropdown(false);
                      }}
                      className="w-full text-left px-4 py-2 text-sm text-[#42526E] hover:bg-[#F4F5F7]"
                    >
                      Open
                    </button>
                    <button
                      onClick={() => {
                        setStatusFilter("In-progress");
                        setShowStatusDropdown(false);
                      }}
                      className="w-full text-left px-4 py-2 text-sm text-[#42526E] hover:bg-[#F4F5F7]"
                    >
                      In-progress
                    </button>
                    <button
                      onClick={() => {
                        setStatusFilter("Resolved");
                        setShowStatusDropdown(false);
                      }}
                      className="w-full text-left px-4 py-2 text-sm text-[#42526E] hover:bg-[#F4F5F7]"
                    >
                      Resolved
                    </button>
                    <button
                      onClick={() => {
                        setStatusFilter("Closed");
                        setShowStatusDropdown(false);
                      }}
                      className="w-full text-left px-4 py-2 text-sm text-[#42526E] hover:bg-[#F4F5F7]"
                    >
                      Closed
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[#DFE1E6] text-sm">
                  <th className="py-3 px-4  font-semibold uppercase tracking-wider">
                    Ticket ID
                  </th>
                  <th className="py-3 px-4  font-semibold uppercase tracking-wider">
                    User name
                  </th>
                  <th className="py-3 px-4  font-semibold  uppercase tracking-wider">
                    Priority
                  </th>
                  <th className="py-3 px-4  font-semibold uppercase tracking-wider">
                    Created
                  </th>
                  <th className="py-3 px-4  font-semibold uppercase tracking-wider">
                    Admin assigned
                  </th>
                  <th className="py-3 px-4  font-semibold uppercase tracking-wider">
                    Issue
                  </th>
                  <th className="py-3 px-4  font-semibold  uppercase tracking-wider">
                    Status
                  </th>
                  <th className="py-3 px-4  font-semibold  uppercase tracking-wider">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="8" className="py-8 text-center text-[#5E6C84]">
                      Loading tickets...
                    </td>
                  </tr>
                ) : filteredTickets.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="py-8 text-center text-[#5E6C84]">
                      No support tickets found
                    </td>
                  </tr>
                ) : (
                  filteredTickets.map((ticket, index) => (
                    <tr
                      key={index}
                      className="border-b border-[#F4F5F7] hover:bg-[#FAFBFC]"
                    >
                      <td className="py-4 px-4 text-sm font-medium text-[#172B4D]">
                        TK{index + 1}-{ticket._id?.slice(-4).toUpperCase()}
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-base-300 border border-secondary flex items-center justify-center text-accent font-semibold text-sm">
                            {ticket.userId?.firstname?.charAt(0).toUpperCase()}
                            {ticket.userId?.lastname?.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="text-sm font-medium text-[#172B4D]">
                              {ticket.userId.firstname} {ticket.userId.lastname}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-center">
                        <span
                          className={`inline-block px-3 py-1 rounded text-xs font-medium ${getPriorityColor(ticket.priority)}`}
                        >
                          {ticket.priority?.charAt(0).toUpperCase() +
                            ticket.priority?.slice(1)}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-sm text-[#42526E]">
                        <p>
                          {" "}
                          {new Date(ticket.createdAt).toLocaleDateString(
                            "en-US",
                            {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            },
                          )}
                        </p>

                        {ticket.reopencount === 1 && (
                          <>
                            <p> Reopen</p>
                            <p>
                              {new Date(ticket.updatedAt).toLocaleDateString(
                                "en-US",
                                {
                                  day: "2-digit",
                                  month: "short",
                                  year: "numeric",
                                },
                              )}
                            </p>
                          </>
                        )}
                      </td>
                      <td className="py-4 px-4 text-sm text-[#42526E]">
                        {ticket.adminId.adminname}
                      </td>
                      <td className="py-4 px-4 text-sm text-[#42526E]">
                        {ticket.category}
                      </td>
                      <td className="py-4 px-4 text-center">
                        <span
                          className={`inline-block px-3 py-1.5 rounded-full text-xs font-medium ${getStatusColor(ticket.status)}`}
                        >
                          {ticket.status === "in-progress"
                            ? "In process"
                            : ticket.status?.charAt(0).toUpperCase() +
                                ticket.status?.slice(1) || "Open"}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-center">
                        <button
                          className="text-[#5E6C84] hover:text-[#0052CC]"
                          onClick={() => {
                            setSelectedTicket(ticket);
                            setIsViewingTicket(true);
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

export default Support;
