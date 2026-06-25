import { useMemo } from "react";

export default function NotificationList({
  notifications,
  unreadCount,
  onMarkAsRead,
  onDelete,
  onClearAll,
  onMarkAllRead,
  showActions = true,
  limit = 10,
}) {
  const recentNotifications = useMemo(() => {
    if (limit == null) {
      return notifications;
    }

    return notifications.slice(0, limit);
  }, [notifications, limit]);

  const getNotificationIcon = (type) => {
    switch (type) {
      case "TRANSFER_SUCCESS":
      case "TRANSFER_RECEIVED":
        return "✓";
      case "TRANSFER_FAILED":
        return "✗";
      case "DEPOSIT_SUCCESS":
        return "💰";
      case "LOW_BALANCE":
        return "⚠";
      default:
        return "ℹ";
    }
  };

  const getNotificationColor = (type) => {
    switch (type) {
      case "TRANSFER_SUCCESS":
      case "TRANSFER_RECEIVED":
      case "DEPOSIT_SUCCESS":
        return "border-l-4 border-green-500";
      case "TRANSFER_FAILED":
        return "border-l-4 border-red-500";
      case "LOW_BALANCE":
        return "border-l-4 border-yellow-500";
      default:
        return "border-l-4 border-blue-500";
    }
  };

  const title = limit == null ? "All Notifications" : "Recent Notifications";

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            {title}
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {unreadCount} unread notification{unreadCount === 1 ? "" : "s"}
          </p>
        </div>
        {showActions && unreadCount > 0 && (
          <button
            onClick={onMarkAllRead}
            className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            Mark all as read
          </button>
        )}
      </div>

      {recentNotifications.length === 0 ? (
        <div className="rounded-lg border bg-gray-50 p-6 text-center text-gray-500 dark:bg-gray-800 dark:text-gray-400">
          No notifications yet.
        </div>
      ) : (
        <div className="space-y-4">
          {recentNotifications.map((notification) => (
            <div
              key={notification.id}
              className={`rounded-lg border bg-white p-4 shadow-sm transition hover:shadow-md dark:bg-gray-800 ${getNotificationColor(
                notification.notification_type
              )} ${
                !notification.is_read
                  ? "bg-blue-50 dark:bg-gray-700"
                  : ""
              }`}
              onClick={() => !notification.is_read && onMarkAsRead(notification.id)}
            >
              <div className="flex justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span className="text-xl">{getNotificationIcon(notification.notification_type)}</span>
                  <div>
                    <h3 className="font-semibold text-gray-800 dark:text-white">
                      {notification.title}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                      {notification.message}
                    </p>
                    <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                      {new Date(notification.created_at).toLocaleString()}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  {!notification.is_read && (
                    <span className="mt-1 h-2 w-2 rounded-full bg-blue-600" />
                  )}
                  {showActions && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDelete(notification.id);
                      }}
                      className="text-gray-400 hover:text-red-600 dark:hover:text-red-400 transition"
                      title="Delete notification"
                    >
                      ✕
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showActions && recentNotifications.length > 0 && (
        <div className="flex items-center justify-end gap-2 pt-3">
          <button
            onClick={onClearAll}
            className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition"
          >
            Clear All
          </button>
        </div>
      )}
    </div>
  );
}
