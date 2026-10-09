import React, { useEffect, useState } from "react";
import useUserStore from "@stores/user-store";
import { Link, useNavigate } from "react-router";
import axios from "axios";
import { API_PATHS } from "@utils/config";
import toast from "react-hot-toast";
import { 
  FaBell, 
  FaCheck, 
  FaTrash, 
  FaArchive, 
  FaFilter, 
  FaCalendarAlt,
  FaShoppingBag, 
  FaSuitcase, 
  FaStar, 
  FaTrophy, 
  FaUserFriends, 
  FaUsers, 
  FaCog, 
  FaLifeRing,
  FaInfoCircle
} from "react-icons/fa";

const CATEGORIES = [
  { id: "", label: "All Feed", icon: FaBell },
  { id: "marketplace", label: "Marketplace", icon: FaShoppingBag },
  { id: "listings", label: "Listings", icon: FaSuitcase },
  { id: "reviews", label: "Reviews", icon: FaStar },
  { id: "rewards", label: "Rewards", icon: FaTrophy },
  { id: "referrals", label: "Referrals", icon: FaUserFriends },
  { id: "community", label: "Community", icon: FaUsers },
  { id: "system", label: "System", icon: FaCog }
];

const NotificationsCenter = () => {
  const { accessToken, isAuthenticated } = useUserStore();
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [showArchived, setShowArchived] = useState(false);
  
  // Pagination
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalNotifications, setTotalNotifications] = useState(0);

  const fetchNotifications = async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    try {
      const response = await axios.get(API_PATHS.NOTIFICATION.GET_ALL, {
        headers: { Authorization: `Bearer ${accessToken}` },
        params: {
          category: activeCategory || undefined,
          startDate: startDate || undefined,
          endDate: endDate || undefined,
          archived: showArchived ? "true" : "false",
          page,
          limit: 10
        }
      });
      if (response.data.success) {
        setNotifications(response.data.data);
        setTotalPages(response.data.pagination.totalPages);
        setTotalNotifications(response.data.pagination.total);
      }
    } catch (error) {
      console.error("Error fetching notifications:", error);
      toast.error("Failed to load notifications feed");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, [activeCategory, startDate, endDate, showArchived, page, isAuthenticated]);

  const handleMarkRead = async (id) => {
    try {
      const response = await axios.patch(API_PATHS.NOTIFICATION.READ(id), {}, {
        headers: { Authorization: `Bearer ${accessToken}` }
      });
      if (response.data.success) {
        setNotifications(prev => 
          prev.map(n => n._id === id ? { ...n, isRead: true } : n)
        );
        toast.success("Notification marked read");
      }
    } catch (error) {
      console.error("Error marking notification read:", error);
      toast.error("Failed to update notification");
    }
  };

  const handleMarkAllRead = async () => {
    try {
      const response = await axios.post(API_PATHS.NOTIFICATION.READ_ALL, {}, {
        headers: { Authorization: `Bearer ${accessToken}` }
      });
      if (response.data.success) {
        setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
        toast.success("All notifications marked read");
      }
    } catch (error) {
      console.error("Error marking all read:", error);
      toast.error("Failed to update notifications");
    }
  };

  const handleArchive = async (id) => {
    try {
      const response = await axios.patch(API_PATHS.NOTIFICATION.ARCHIVE(id), {}, {
        headers: { Authorization: `Bearer ${accessToken}` }
      });
      if (response.data.success) {
        setNotifications(prev => prev.filter(n => n._id !== id));
        setTotalNotifications(prev => prev - 1);
        toast.success("Notification archived");
      }
    } catch (error) {
      console.error("Error archiving notification:", error);
      toast.error("Failed to archive notification");
    }
  };

  const handleDelete = async (id) => {
    try {
      const response = await axios.delete(API_PATHS.NOTIFICATION.DELETE_USER(id), {
        headers: { Authorization: `Bearer ${accessToken}` }
      });
      if (response.data.success) {
        setNotifications(prev => prev.filter(n => n._id !== id));
        setTotalNotifications(prev => prev - 1);
        toast.success("Notification deleted");
      }
    } catch (error) {
      console.error("Error deleting notification:", error);
      toast.error("Failed to delete notification");
    }
  };

  const handleUpdateListingRequest = async (notificationId, requestId, status) => {
    try {
      const response = await axios.patch(API_PATHS.LISTING_REQUEST.UPDATE(requestId), { status }, {
        headers: { Authorization: `Bearer ${accessToken}` }
      });
      if (response.data.success) {
        toast.success(`Invitation ${status} successfully`);
        // Update local notification state immediately
        setNotifications(prev =>
          prev.map(n => {
            if (n._id === notificationId) {
              return {
                ...n,
                meta: {
                  ...n.meta,
                  status: status
                }
              };
            }
            return n;
          })
        );
      }
    } catch (error) {
      console.error(`Error updating listing request:`, error);
      const errMsg = error.response?.data?.message || `Failed to ${status} invitation`;
      toast.error(errMsg);
    }
  };

  const getCategoryIcon = (category) => {
    const matched = CATEGORIES.find(c => c.id === category);
    const IconComponent = matched ? matched.icon : FaBell;
    return <IconComponent className="text-[#236b72] text-lg" />;
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  if (!isAuthenticated) {
    return (
      <div className="bg-base-300 min-h-screen py-20 px-4 flex flex-col justify-center items-center text-center">
        <div className="bg-white rounded-3xl p-10 max-w-md shadow-md border border-slate-100 flex flex-col items-center">
          <div className="w-16 h-16 bg-[#236b72]/10 rounded-full flex items-center justify-center mb-6">
            <FaBell className="text-[#236b72] text-2xl" />
          </div>
          <h1 className="text-2xl font-playfair font-bold text-slate-800 mb-3">Notification Center</h1>
          <p className="text-slate-500 text-sm mb-8 leading-relaxed">
            Please log in to check your updates, rewards, community postings, and personalization deals.
          </p>
          <button
            onClick={() => navigate("/auth", { state: { redirectTo: "/account/notifications" } })}
            className="btn bg-[#236b72] hover:bg-[#1a5359] text-white border-none rounded-xl w-full py-3 font-semibold cursor-pointer"
          >
            Log In Now
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-base-300 md:py-18 md:px-28 py-20 min-h-screen text-left">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold font-playfair text-slate-800 mb-2">Smart Notification Center</h1>
            <p className="text-slate-500 text-sm">
              Manage your re-engagement reminders, achievements, community logs, and saved listing alerts.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/account/notification-preferences")}
              className="btn btn-outline border-[#236b72] text-[#236b72] hover:bg-[#236b72] hover:text-white rounded-xl"
            >
              Preferences Configuration
            </button>
            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllRead}
                className="btn bg-[#236b72] text-white hover:bg-[#1a5359] border-none rounded-xl"
              >
                Mark All Read
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar Filters */}
          <div className="lg:col-span-1 space-y-6">
            {/* Archive Toggle Card */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
              <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wider mb-4">View Type</h2>
              <div className="flex items-center gap-3 cursor-pointer" onClick={() => { setShowArchived(!showArchived); setPage(1); }}>
                <input 
                  type="checkbox" 
                  checked={showArchived}
                  onChange={() => {}}
                  className="checkbox checkbox-primary checkbox-sm border-slate-300"
                />
                <span className="text-slate-600 text-sm font-medium">Show Archived Only</span>
              </div>
            </div>

            {/* Date Filters Card */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 space-y-4">
              <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-2">
                <FaCalendarAlt className="text-slate-400" /> Filter By Date
              </h2>
              <div>
                <label className="label text-xs text-slate-500 font-medium pb-1">Start Date</label>
                <input 
                  type="date"
                  value={startDate}
                  onChange={(e) => { setStartDate(e.target.value); setPage(1); }}
                  className="input input-bordered input-sm w-full rounded-lg border-slate-200"
                />
              </div>
              <div>
                <label className="label text-xs text-slate-500 font-medium pb-1">End Date</label>
                <input 
                  type="date"
                  value={endDate}
                  onChange={(e) => { setEndDate(e.target.value); setPage(1); }}
                  className="input input-bordered input-sm w-full rounded-lg border-slate-200"
                />
              </div>
              {(startDate || endDate) && (
                <button
                  onClick={() => { setStartDate(""); setEndDate(""); }}
                  className="text-xs text-[#236b72] hover:underline block font-semibold cursor-pointer"
                >
                  Clear Date Filters
                </button>
              )}
            </div>

            {/* Categories Menu (Desktop) */}
            <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 hidden lg:block">
              <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wider px-2 mb-3">Categories</h2>
              <div className="space-y-1">
                {CATEGORIES.map(cat => {
                  const Icon = cat.icon;
                  const isActive = activeCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      onClick={() => { setActiveCategory(cat.id); setPage(1); }}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all cursor-pointer ${
                        isActive 
                          ? "bg-[#236b72]/10 text-[#236b72] font-semibold" 
                          : "text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Icon className={isActive ? "text-[#236b72]" : "text-slate-400"} />
                        <span className="text-sm">{cat.label}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Notifications Feed */}
          <div className="lg:col-span-3 space-y-4">
            {/* Category selection selector (Mobile) */}
            <div className="lg:hidden flex overflow-x-auto gap-2 pb-2 scrollbar-none">
              {CATEGORIES.map(cat => {
                const isActive = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    onClick={() => { setActiveCategory(cat.id); setPage(1); }}
                    className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap border cursor-pointer ${
                      isActive 
                        ? "bg-[#236b72] text-white border-none" 
                        : "bg-white text-slate-600 border-slate-200"
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>

            {/* Notifications List */}
            {loading ? (
              <div className="bg-white rounded-3xl p-20 flex justify-center items-center shadow-sm border border-slate-100">
                <span className="loading loading-spinner loading-lg text-[#236b72]"></span>
              </div>
            ) : notifications.length === 0 ? (
              <div className="bg-white rounded-3xl p-16 text-center shadow-sm border border-slate-100 flex flex-col items-center">
                <div className="w-14 h-14 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                  <FaInfoCircle className="text-slate-400 text-xl" />
                </div>
                <h3 className="text-lg font-semibold text-slate-800 mb-1">No notifications found</h3>
                <p className="text-slate-400 text-sm max-w-sm">
                  We couldn't find any notifications matching your selection. Try clearing filters or changing category.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {notifications.map(item => (
                  <div
                    key={item._id}
                    className={`bg-white p-5 rounded-2xl shadow-sm border transition-all duration-200 flex items-start gap-4 ${
                      item.isRead ? "opacity-75 border-slate-100" : "border-l-4 border-l-[#236b72] border-slate-200 bg-slate-50/50"
                    }`}
                  >
                    {/* Icon */}
                    <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center shrink-0">
                      {getCategoryIcon(item.category)}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-xs font-bold uppercase tracking-wider text-[#236b72]">
                          {item.category}
                        </span>
                        <span className="text-xs text-slate-400 font-medium">
                          {new Date(item.createdAt).toLocaleString()}
                        </span>
                      </div>
                      <p className={`text-sm ${item.isRead ? "text-slate-600" : "text-slate-800 font-medium"} leading-relaxed`}>
                        {item.message}
                      </p>
                      
                      {/* Listing request invite actions */}
                      {item.type === "listing_invite" && item.meta?.listingRequestId && (
                        <div className="mt-2.5 mb-2 flex flex-wrap items-center gap-2">
                          {(!item.meta.status || item.meta.status === "pending") ? (
                            <>
                              <button
                                onClick={() => handleUpdateListingRequest(item._id, item.meta.listingRequestId, "accepted")}
                                className="btn btn-xs bg-emerald-600 hover:bg-emerald-700 text-white border-none rounded-lg cursor-pointer px-3 py-1 font-bold"
                              >
                                Accept Invite
                              </button>
                              <button
                                onClick={() => handleUpdateListingRequest(item._id, item.meta.listingRequestId, "rejected")}
                                className="btn btn-xs btn-outline border-red-400 hover:bg-red-50 text-red-500 rounded-lg cursor-pointer px-3 py-1 font-bold"
                              >
                                Reject
                              </button>
                            </>
                          ) : item.meta.status === "accepted" ? (
                            <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-md border border-emerald-250">
                              Accepted Invitation
                            </span>
                          ) : (
                            <span className="text-[11px] font-bold text-red-500 bg-red-50 px-2.5 py-0.5 rounded-md border border-red-250">
                              Declined Invitation
                            </span>
                          )}
                        </div>
                      )}

                      {/* Meta context redirects */}
                      {item.meta?.listingId && (
                        <Link 
                          to={`/traveldeals/${item.meta.listingId}`}
                          className="text-xs text-[#236b72] hover:underline font-semibold mt-2 inline-flex items-center gap-1"
                        >
                          View Matching Travel Deal &rarr;
                        </Link>
                      )}
                    </div>

                    {/* Action buttons */}
                    <div className="flex items-center gap-1.5 shrink-0 ml-2">
                      {!item.isRead && (
                        <button
                          onClick={() => handleMarkRead(item._id)}
                          title="Mark read"
                          className="btn btn-ghost btn-xs btn-circle text-[#236b72] hover:bg-slate-100 cursor-pointer"
                        >
                          <FaCheck />
                        </button>
                      )}
                      {!item.isArchived && (
                        <button
                          onClick={() => handleArchive(item._id)}
                          title="Archive"
                          className="btn btn-ghost btn-xs btn-circle text-slate-400 hover:bg-slate-100 cursor-pointer"
                        >
                          <FaArchive />
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(item._id)}
                        title="Delete"
                        className="btn btn-ghost btn-xs btn-circle text-red-400 hover:bg-red-50 cursor-pointer"
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-4 mt-8">
                <button
                  disabled={page === 1}
                  onClick={() => setPage(prev => Math.max(prev - 1, 1))}
                  className="btn btn-sm btn-outline border-slate-200 rounded-lg cursor-pointer disabled:opacity-50"
                >
                  Previous
                </button>
                <span className="text-slate-600 text-sm font-medium">
                  Page {page} of {totalPages} ({totalNotifications} total)
                </span>
                <button
                  disabled={page === totalPages}
                  onClick={() => setPage(prev => Math.min(prev + 1, totalPages))}
                  className="btn btn-sm btn-outline border-slate-200 rounded-lg cursor-pointer disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotificationsCenter;
