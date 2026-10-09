import { useEffect } from "react";
import { useSocket } from "@hooks/useSocket";
import useUserStore from "@stores/user-store";
import { Link } from "react-router";
import axios from "axios";
import toast from "react-hot-toast";
import { API_PATHS } from "@utils/config";

import { RiNotificationLine } from "react-icons/ri";

const Notifications = () => {
  const {
    notifications,
    setNotifications,
    addNotification,
    markRead,
    markAllRead,
    accessToken,
  } = useUserStore();
  const socket = useSocket();

  useEffect(() => {
    if (!socket) return;
    socket.emit("notifications:load");
    socket.on("notifications:initial", (data) => setNotifications(data));
    socket.on("notification:new", (notif) => addNotification(notif));
    return () => {
      socket.off("notifications:initial");
      socket.off("notification:new");
    };
  }, [socket]);

  const handleRead = (id) => {
    markRead(id);
    if (socket) socket.emit("notifications:read", id);
  };

  const handleMarkAllRead = () => {
    markAllRead();
    if (socket) socket.emit("notifications:read_all");
  };

  const handleUpdateListingRequest = async (notificationId, requestId, status) => {
    try {
      const response = await axios.patch(API_PATHS.LISTING_REQUEST.UPDATE(requestId), { status }, {
        headers: { Authorization: `Bearer ${accessToken}` }
      });
      if (response.data.success) {
        toast.success(`Invitation ${status} successfully`);
        // Update local notification state immediately
        setNotifications(
          notifications.map(n => {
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

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="min-h-screen bg-base-300 pt-20 px-4">
      <div className="max-w-2xl mx-auto">
        {/* header part */}
        <div className="mt-8 text-center mb-10">
          <h1 className="text-2xl sm:text-3xl font-bold text-primary font-playfair mb-1">
            Notifications
          </h1>
          <p className="text-sm sm:text-base text-gray-500">
            Stay updated on your trips, connections, and offers — all in one
            place.
          </p>
          {unreadCount > 0 && (
            <div className="flex items-center justify-center gap-3 mt-3">
              <span className="badge badge-primary badge-sm">
                {unreadCount} unread
              </span>
              <button
                onClick={handleMarkAllRead}
                className="text-sm text-accent hover:underline"
              >
                Mark all as read
              </button>
            </div>
          )}
        </div>

        {notifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-gray-400">
            <p className="mt-3 text-lg">No notifications yet</p>
            <p className="text-sm">
              Stay updated on your trips, connections, and offers.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {notifications.map((n) => (
              <div
                key={n._id}
                onClick={() => !n.isRead && handleRead(n._id)}
                className={`flex items-start gap-3 p-4 rounded-xl cursor-pointer transition-colors ${
                  n.isRead
                    ? "bg-base-100 opacity-60"
                    : "bg-white shadow-sm border-l-4 border-primary"
                }`}
              >
                <div className="mt-0.5">{<RiNotificationLine size={20} />}</div>
                <div className="flex-1">
                  <p
                    className={`text-sm ${n.isRead ? "text-gray-500" : "text-gray-800 font-medium"}`}
                  >
                    {n.message}
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    {new Date(n.createdAt).toLocaleString()}
                  </p>
                  
                  {/* Listing request invite actions */}
                  {n.type === "listing_invite" && n.meta?.listingRequestId && (
                    <div className="mt-2.5 mb-2 flex flex-wrap items-center gap-2" onClick={(e) => e.stopPropagation()}>
                      {(!n.meta.status || n.meta.status === "pending") ? (
                        <>
                          <button
                            onClick={() => handleUpdateListingRequest(n._id, n.meta.listingRequestId, "accepted")}
                            className="btn btn-xs bg-teal-700 hover:bg-teal-800 text-white border-none rounded-lg cursor-pointer px-3 py-1 font-bold"
                          >
                            Accept Invite
                          </button>
                          <button
                            onClick={() => handleUpdateListingRequest(n._id, n.meta.listingRequestId, "rejected")}
                            className="btn btn-xs btn-outline border-red-400 hover:bg-red-50 text-red-500 rounded-lg cursor-pointer px-3 py-1 font-bold"
                          >
                            Reject
                          </button>
                        </>
                      ) : n.meta.status === "accepted" ? (
                        <span className="text-[11px] font-bold text-teal-700 bg-teal-50 px-2.5 py-0.5 rounded-md border border-teal-200">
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
                  {n.meta?.listingId && (
                    <div className="mt-1.5" onClick={(e) => e.stopPropagation()}>
                      <Link 
                        to={`/traveldeals/${n.meta.listingId}`}
                        className="text-xs text-teal-700 hover:underline font-semibold inline-flex items-center gap-1"
                      >
                        View Travel Deal &rarr;
                      </Link>
                    </div>
                  )}
                </div>
                {!n.isRead && (
                  <span className="w-2 h-2 rounded-full bg-primary mt-1.5 shrink-0" />
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Notifications;
