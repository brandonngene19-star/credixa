import { useContext, useEffect, useMemo, useState } from "react";

import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import { NotificationContext } from "../context/NotificationContext";
import NotificationList from "../components/NotificationList";

export default function Notifications() {
  const [filter, setFilter] = useState("all");

  const {
    notifications,
    unreadCount,
    fetchNotifications,
    markAsRead,
    deleteNotification,
    markAllAsRead,
    clearAllNotifications,
  } = useContext(NotificationContext);

  const filteredNotifications = useMemo(() => {
    if (filter === "unread") {
      return notifications.filter((notification) => !notification.is_read);
    }

    if (filter === "read") {
      return notifications.filter((notification) => notification.is_read);
    }

    return notifications;
  }, [filter, notifications]);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  return (
    <div className="md:flex bg-gray-100 dark:bg-gray-900 min-h-screen">
      <Sidebar />
      <div className="flex-1 p-4 md:p-8 space-y-8">
        <Topbar />

        <section className="space-y-6">
          <div className="rounded-xl border border-white/80 bg-white px-6 py-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-600 dark:text-blue-400">
                  Notifications
                </p>
                <h1 className="mt-2 text-3xl font-black text-slate-950 dark:text-white">
                  Activity center
                </h1>
                <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                  Review all recent notifications, manage alerts, and clear your notification history.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setFilter("all")}
                  className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                    filter === "all"
                      ? "bg-blue-600 text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                  }`}
                >
                  All
                </button>
                <button
                  type="button"
                  onClick={() => setFilter("unread")}
                  className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                    filter === "unread"
                      ? "bg-blue-600 text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                  }`}
                >
                  Unread
                </button>
                <button
                  type="button"
                  onClick={() => setFilter("read")}
                  className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                    filter === "read"
                      ? "bg-blue-600 text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                  }`}
                >
                  Read
                </button>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
            <NotificationList
              notifications={filteredNotifications}
              unreadCount={unreadCount}
              onMarkAsRead={markAsRead}
              onDelete={deleteNotification}
              onClearAll={clearAllNotifications}
              onMarkAllRead={markAllAsRead}
              showActions={true}
              limit={null}
            />
          </div>
        </section>
      </div>
    </div>
  );
}
