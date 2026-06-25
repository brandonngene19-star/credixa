import { useContext, useEffect } from "react";
import { Link } from "react-router-dom";
import { NotificationContext } from "../context/NotificationContext";
import NotificationList from "./NotificationList";

function NotificationPanel({ onClose, onMarkAllRead }) {
  const {
    notifications,
    unreadCount,
    fetchNotifications,
    markAsRead,
    deleteNotification,
    clearAllNotifications,
  } = useContext(NotificationContext);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  return (
    <div className="absolute right-0 mt-2 w-96 bg-white dark:bg-gray-800 rounded-lg shadow-lg z-50 max-h-96 overflow-y-auto p-4">
      <NotificationList
        notifications={notifications}
        unreadCount={unreadCount}
        onMarkAsRead={markAsRead}
        onDelete={deleteNotification}
        onClearAll={clearAllNotifications}
        onMarkAllRead={onMarkAllRead}
        showActions={true}
        limit={5}
      />
      <div className="mt-3 flex items-center justify-between gap-3 border-t border-gray-200 px-2 pt-3 dark:border-gray-700">
        <Link
          to="/notifications"
          onClick={onClose}
          className="text-sm font-semibold text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-200 transition"
        >
          View all notifications
        </Link>
        <button
          onClick={onClose}
          className="text-sm text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition"
        >
          Close
        </button>
      </div>
    </div>
  );
}

export default NotificationPanel;
