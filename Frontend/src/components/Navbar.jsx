import { useState, useEffect, useRef, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FaBell,
  FaUserCircle,
  FaCog,
  FaSignOutAlt,
  FaExclamationTriangle,
  FaDollarSign,
  FaBox,
  FaCheckCircle,
} from "react-icons/fa";
import { useAuth } from "../context/AuthContext";

import {
  getNotifications,
  getUnreadNotificationCount,
  markNotificationAsRead,
} from "../api/notificationCenter";

const Navbar = () => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);

  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const navRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (navRef.current && !navRef.current.contains(event.target)) {
        setShowNotifications(false);
        setShowProfile(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setShowNotifications(false);
        setShowProfile(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const loadNotifications = useCallback(async () => {
    try {
      setLoading(true);
      const [notificationsResponse, countResponse] = await Promise.all([
        getNotifications(),
        getUnreadNotificationCount(),
      ]);

      setNotifications(notificationsResponse?.data || []);
      setUnreadCount(countResponse?.data?.count || 0);
    } catch (error) {
      console.error("Failed to load notifications:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadNotifications();

    const interval = setInterval(loadNotifications, 30000);

    return () => clearInterval(interval);
  }, [loadNotifications]);

  const handleNotificationClick = async (notification) => {
    if (!notification.is_read) {
      try {
        await markNotificationAsRead(notification.id);
        setNotifications((prev) =>
          prev.map((item) =>
            item.id === notification.id ? { ...item, is_read: true } : item,
          ),
        );
        setUnreadCount((prev) => Math.max(0, prev - 1));
      } catch (error) {
        console.error("Failed to mark notification as read:", error);
      }
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      const unreadItems = notifications.filter((item) => !item.is_read);
      await Promise.all(
        unreadItems.map((item) => markNotificationAsRead(item.id)),
      );
      setNotifications((prev) =>
        prev.map((item) => ({ ...item, is_read: true })),
      );
      setUnreadCount(0);
    } catch (error) {
      console.error("Failed to mark all as read:", error);
    }
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case "low_stock":
      case "warning":
        return (
          <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 border border-amber-100 flex items-center justify-center shrink-0 text-base">
            <FaExclamationTriangle />
          </div>
        );
      case "sale":
      case "transaction":
        return (
          <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center shrink-0 text-base">
            <FaDollarSign />
          </div>
        );
      default:
        return (
          <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center shrink-0 text-base">
            <FaBox />
          </div>
        );
    }
  };

  return (
    <header
      ref={navRef}
      className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200/80 shadow-xs h-16 sm:h-20 flex items-center justify-between px-4 sm:px-6 lg:px-8 transition-all duration-200"
    >
=      <div className="pl-10 lg:pl-0 min-w-0 pr-2">
        <h2 className="text-base sm:text-2xl font-bold tracking-tight text-slate-900 truncate">
          Welcome to Smart Inventory
        </h2>
        <p className="text-xs sm:text-sm font-medium text-slate-500 hidden sm:block truncate">
          Manage your sales and inventory efficiently
        </p>
      </div>

      <div className="flex items-center gap-2 sm:gap-4 shrink-0">

        <div className="relative">
          <button
            type="button"
            aria-label="View notifications"
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowProfile(false);
            }}
            className="relative p-2.5 rounded-xl text-slate-500 hover:text-blue-600 hover:bg-slate-100/80 active:bg-slate-200/60 transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/20 cursor-pointer"
          >
            <FaBell className="text-lg sm:text-xl" />

            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 h-4 w-4 sm:h-5 sm:w-5 rounded-full bg-rose-500 text-white text-[10px] sm:text-xs font-bold flex items-center justify-center border-2 border-white shadow-sm ring-1 ring-rose-500/20">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 top-12 sm:top-14 w-80 sm:w-96 max-w-[calc(100vw-2rem)] bg-white border border-slate-200/90 rounded-2xl shadow-xl z-50 overflow-hidden transition-all animate-in fade-in slide-in-from-top-2 duration-150">
              <div className="px-4 sm:px-5 py-3.5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                <div>
                  <h3 className="font-bold text-sm sm:text-base text-slate-900 leading-none">
                    Notifications
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">Recent activity</p>
                </div>

                {unreadCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 text-xs font-semibold">
                    {unreadCount} unread
                  </span>
                )}
              </div>

              <div className="max-h-90 overflow-y-auto divide-y divide-slate-100">
                {loading && notifications.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-400">
                    Loading notifications...
                  </div>
                ) : notifications.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-400">
                    No notifications yet.
                  </div>
                ) : (
                  notifications.map((item) => (
                    <div
                      key={item.id || item._id}
                      onClick={() => handleNotificationClick(item)}
                      className={`p-4 hover:bg-slate-50/80 cursor-pointer transition-colors group ${
                        !item.is_read ? "bg-blue-50/30" : ""
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        {getNotificationIcon(item.type)}

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-xs sm:text-sm font-semibold text-slate-800 group-hover:text-blue-600 transition-colors">
                              {item.title || "Notification"}
                            </p>
                            <span className="text-[10px] text-slate-400 shrink-0">
                              {item.created_at || item.time || "Just now"}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 mt-0.5 leading-relaxed line-clamp-2">
                            {item.message || item.description}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {notifications.length > 0 && (
                <div className="border-t border-slate-100 bg-slate-50/50 p-2">
                  <button
                    type="button"
                    onClick={handleMarkAllAsRead}
                    className="w-full py-2 px-4 text-xs font-semibold text-blue-600 hover:text-blue-700 hover:bg-blue-50/60 rounded-xl transition-colors cursor-pointer"
                  >
                    Mark all as read
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="h-6 w-px bg-slate-200 hidden sm:block" />

        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setShowProfile(!showProfile);
              setShowNotifications(false);
            }}
            className="flex items-center gap-2 sm:gap-3 p-1 rounded-xl hover:bg-slate-100/60 transition-colors cursor-pointer group focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/20"
          >
            <div className="relative flex items-center justify-center rounded-full">
              <FaUserCircle className="text-2xl sm:text-3xl text-blue-600 transition-transform duration-150 group-hover:scale-105" />
            </div>

            <div className="hidden xs:block sm:block text-left">
              <h3 className="text-xs sm:text-sm font-bold text-slate-800 leading-tight group-hover:text-blue-600 transition-colors">
                {user?.username || "Admin"}
              </h3>
              <p className="text-[11px] font-medium text-slate-400">
                {user?.role || "Administrator"}
              </p>
            </div>
          </button>

          {showProfile && (
            <div className="absolute right-0 top-12 sm:top-14 w-60 sm:w-64 max-w-[calc(100vw-2rem)] bg-white border border-slate-200/90 rounded-2xl shadow-xl z-50 overflow-hidden transition-all animate-in fade-in slide-in-from-top-2 duration-150">
              <div className="px-4 sm:px-5 py-3.5 border-b border-slate-100 bg-slate-50/50">
                <div className="flex items-center gap-3">
                  <FaUserCircle className="text-3xl text-blue-600 shrink-0" />
                  <div className="min-w-0">
                    <p className="font-bold text-sm text-slate-900 truncate">
                      {user?.username || "Admin"}
                    </p>
                    <p className="text-xs text-slate-500 truncate">
                      {user?.email || "Administrator"}
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-1.5 space-y-0.5">
                <Link
                  to="/settings"
                  onClick={() => setShowProfile(false)}
                  className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium text-slate-600 hover:bg-slate-100/80 hover:text-blue-600 transition-colors"
                >
                  <FaCog className="text-slate-400 group-hover:text-blue-600" />
                  <span>Settings</span>
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                >
                  <FaSignOutAlt />
                  <span>Logout</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
