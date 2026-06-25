/* eslint-disable react-refresh/only-export-components, react-hooks/set-state-in-effect */
import { createContext, useState, useEffect, useCallback, useContext } from "react";
import { AuthContext } from "./AuthContext";
import api from "../services/api";

export const NotificationContext = createContext();

export default function NotificationProvider({ children }) {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);

  const { token } = useContext(AuthContext);
  const API_BASE_URL = "/notifications";

  // Fetch notifications
  const fetchNotifications = useCallback(
    async () => {
      if (!token) return;

      try {
        setLoading(true);
        const res = await api.get(API_BASE_URL);

        if (Array.isArray(res.data)) {
          // Direct array response
          setNotifications(res.data);
        } else if (res.data && Array.isArray(res.data.results)) {
          // Paginated response (DRF default)
          setNotifications(res.data.results);
        } else if (res.data && Array.isArray(res.data.notifications)) {
          // Wrapped response
          setNotifications(res.data.notifications);
        } else {
          setNotifications([]);
        }
      } catch (error) {
        console.error("Failed to fetch notifications:", error);
      } finally {
        setLoading(false);
      }
    },
    [token]
  );

  // Fetch unread count
  const fetchUnreadCount = useCallback(async () => {
    if (!token) return;

    try {
      const res = await api.get(`${API_BASE_URL}/unread/`);
      if (res.data && typeof res.data.count === "number") {
        setUnreadCount(res.data.count);
      } else {
        setUnreadCount(0);
      }
    } catch (error) {
      console.error("Failed to fetch unread count:", error);
    }
  }, [token]);

  // Mark notification as read
  const markAsRead = async (notificationId) => {
    if (!token) return;

    try {
      await api.patch(`${API_BASE_URL}/${notificationId}/read/`);
      setNotifications((prev) =>
        prev.map((notif) => (notif.id === notificationId ? { ...notif, is_read: true } : notif))
      );
      fetchUnreadCount();
    } catch (error) {
      console.error("Failed to mark notification as read:", error);
    }
  };

  // Mark all as read
  const markAllAsRead = async () => {
    if (!token) return;

    try {
      await api.patch(`${API_BASE_URL}/mark-all-read/`);
      setNotifications((prev) => prev.map((notif) => ({ ...notif, is_read: true })));
      setUnreadCount(0);
    } catch (error) {
      console.error("Failed to mark all as read:", error);
    }
  };

  // Delete notification
  const deleteNotification = async (notificationId) => {
    if (!token) return;

    try {
      await api.delete(`${API_BASE_URL}/${notificationId}/delete/`);
      setNotifications((prev) => prev.filter((notif) => notif.id !== notificationId));
      fetchUnreadCount();
    } catch (error) {
      console.error("Failed to delete notification:", error);
    }
  };

  // Clear all notifications
  const clearAllNotifications = async () => {
    if (!token) return;

    try {
      await api.delete(`${API_BASE_URL}/delete-all/`);
      setNotifications([]);
      setUnreadCount(0);
    } catch (error) {
      console.error("Failed to clear all notifications:", error);
    }
  };

  // Fetch on mount and set up polling
  useEffect(() => {
    if (!token) {
      setNotifications([]);
      setUnreadCount(0);
      setLoading(false);
      return;
    }

    fetchNotifications();
    fetchUnreadCount();

    // Poll for new notifications every 10 seconds
    const interval = setInterval(() => {
      fetchUnreadCount();
    }, 10000);

    return () => clearInterval(interval);
  }, [token, fetchNotifications, fetchUnreadCount]);

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        loading,
        fetchNotifications,
        fetchUnreadCount,
        markAsRead,
        markAllAsRead,
        deleteNotification,
        clearAllNotifications,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}
