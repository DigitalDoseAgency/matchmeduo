import { useEffect } from "react";
import { useSocket } from "@hooks/useSocket";
import useUserStore from "@stores/user-store";

import { RiNotificationLine } from "react-icons/ri";

const Notifications = () => {
  const {
    notifications,
    setNotifications,
    addNotification,
    markRead,
    markAllRead,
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
