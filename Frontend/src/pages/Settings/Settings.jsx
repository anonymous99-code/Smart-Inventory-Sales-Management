import { useEffect, useState } from "react";
import { FaUser, FaBuilding, FaBell, FaLock } from "react-icons/fa";
import {
  getBusinessSettings,
  updateBusinessSettings,
} from "../../api/businessSettings";
import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/AuthContext";
import * as auth from "../../api/auth";

import {
  getNotificationPreferences,
  updateNotificationPreferences,
} from "../../api/notifications";

const Settings = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("profile");

  const [notifications, setNotifications] = useState({
    low_stock_alerts: true,
    new_sale_alerts: true,
    inventory_alerts: true,
  });

  const [savingNotifications, setSavingNotifications] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState("");

  const [business, setBusiness] = useState({
    business_name: "",
    business_email: "",
    phone: "",
    address: "",
  });
  const [savingBusiness, setSavingBusiness] = useState(false);
  const [businessMessage, setBusinessMessage] = useState("");
  const [businessError, setBusinessError] = useState("");

  const [passwordData, setPasswordData] = useState({
    old_password: "",
    new_password1: "",
    new_password2: "",
  });
  const [changingPassword, setChangingPassword] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const loadBusinessSettings = async () => {
    try {
      const response = await getBusinessSettings();
      setBusiness(response.data);
    } catch (error) {
      console.error("Failed to load business settings:", error);
    }
  };

  const loadNotificationPreferences = async () => {
    try {
      const response = await getNotificationPreferences();
      setNotifications(response.data);
    } catch (error) {
      console.error("Failed to load notification preferences:", error);
    }
  };

  useEffect(() => {
    if (activeTab === "business") {
      loadBusinessSettings();
    }

    if (activeTab === "notifications") {
      loadNotificationPreferences();
    }
  }, [activeTab]);

  const saveNotificationPreferences = async () => {
    try {
      setSavingNotifications(true);
      setNotificationMessage("");

      const response = await updateNotificationPreferences(notifications);
      setNotifications(response.data);

      setNotificationMessage("Notification preferences saved successfully.");
    } catch (error) {
      console.error("Failed to save notification preferences:", error);
      setNotificationMessage("Failed to save notification preferences.");
    } finally {
      setSavingNotifications(false);
    }
  };

  const saveBusinessSettings = async (event) => {
    event.preventDefault();
    try {
      setSavingBusiness(true);
      setBusinessMessage("");
      setBusinessError("");

      const response = await updateBusinessSettings(business);
      setBusiness(response.data);

      setBusinessMessage("Business settings updated successfully.");
    } catch (error) {
      console.error("Failed to save business settings:", error);
      setBusinessError("Failed to save business information.");
    } finally {
      setSavingBusiness(false);
    }
  };

  const handleChangePassword = async (event) => {
    event.preventDefault();
    setPasswordMessage("");
    setPasswordError("");

    if (passwordData.new_password1 !== passwordData.new_password2) {
      setPasswordError("The new passwords do not match.");
      return;
    }

    try {
      setChangingPassword(true);

      const payload = {
        old_password: passwordData.old_password,
        new_password: passwordData.new_password1,
      };

      const response = await auth.changePassword(payload);

      setPasswordMessage(
        response.data?.message || "Password changed successfully.",
      );
      setPasswordData({
        old_password: "",
        new_password1: "",
        new_password2: "",
      });
    } catch (error) {
      if (error.response && error.response.data) {
        const data = error.response.data;

        const errorMessages = Object.entries(data)
          .map(
            ([field, msgs]) => `${Array.isArray(msgs) ? msgs.join(" ") : msgs}`,
          )
          .join(" ");

        setPasswordError(errorMessages || "Unable to change password.");
      } else {
        setPasswordError(
          "Unable to connect to server. Please try again later.",
        );
      }
    } finally {
      setChangingPassword(false);
    }
  };

  const tabs = [
    { id: "profile", name: "Profile", icon: <FaUser /> },
    { id: "business", name: "Business", icon: <FaBuilding /> },
    { id: "notifications", name: "Notifications", icon: <FaBell /> },
    { id: "security", name: "Security", icon: <FaLock /> },
  ];

  return (
    <DashboardLayout>
      <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 sm:space-y-8">
        
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Settings
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-500">
            Manage your account and business preferences.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
          
          <div className="bg-white border border-slate-200/80 rounded-2xl p-2 sm:p-3 shadow-xs flex flex-row lg:flex-col overflow-x-auto gap-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
                  activeTab === tab.id
                    ? "bg-blue-600 text-white shadow-xs shadow-blue-500/20"
                    : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
                }`}
              >
                <span className="text-sm sm:text-base">{tab.icon}</span>
                <span>{tab.name}</span>
              </button>
            ))}
          </div>

          
          <div className="lg:col-span-3 space-y-6">
            
            {activeTab === "profile" && (
              <div className="bg-white border border-slate-200/80 rounded-2xl p-5 sm:p-6 shadow-xs">
                <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                  Profile Details
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-1 mb-6">
                  Your personal user account information.
                </p>

                <div className="space-y-5">
                  <div>
                    <label className="block text-xs sm:text-sm font-semibold text-slate-700 mb-2">
                      Full Name
                    </label>
                    <input
                      type="text"
                      disabled
                      value={user?.name || user?.username || "User"}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-600 text-xs sm:text-sm cursor-not-allowed"
                    />
                  </div>

                  <div>
                    <label className="block text-xs sm:text-sm font-semibold text-slate-700 mb-2">
                      Email Address
                    </label>
                    <input
                      type="email"
                      disabled
                      value={user?.email || "user@example.com"}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-600 text-xs sm:text-sm cursor-not-allowed"
                    />
                  </div>
                </div>
              </div>
            )}

            
            {activeTab === "business" && (
              <div className="bg-white border border-slate-200/80 rounded-2xl p-5 sm:p-6 shadow-xs">
                <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                  Business Information
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-1 mb-6">
                  Configure your business details and contact parameters.
                </p>

                <form onSubmit={saveBusinessSettings} className="space-y-5">
                  
                  <div>
                    <label className="block text-xs sm:text-sm font-semibold text-slate-700 mb-2">
                      Business Name
                    </label>
                    <input
                      type="text"
                      value={business.business_name}
                      onChange={(event) =>
                        setBusiness({
                          ...business,
                          business_name: event.target.value,
                        })
                      }
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                    />
                  </div>

                  
                  <div>
                    <label className="block text-xs sm:text-sm font-semibold text-slate-700 mb-2">
                      Business Email
                    </label>
                    <input
                      type="email"
                      value={business.business_email}
                      onChange={(event) =>
                        setBusiness({
                          ...business,
                          business_email: event.target.value,
                        })
                      }
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                    />
                  </div>

                  
                  <div>
                    <label className="block text-xs sm:text-sm font-semibold text-slate-700 mb-2">
                      Phone Number
                    </label>
                    <input
                      type="text"
                      value={business.phone}
                      onChange={(event) =>
                        setBusiness({
                          ...business,
                          phone: event.target.value,
                        })
                      }
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                    />
                  </div>

                  
                  <div>
                    <label className="block text-xs sm:text-sm font-semibold text-slate-700 mb-2">
                      Business Address
                    </label>
                    <textarea
                      rows="4"
                      value={business.address}
                      onChange={(event) =>
                        setBusiness({
                          ...business,
                          address: event.target.value,
                        })
                      }
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all resize-none"
                    />
                  </div>

                  
                  {businessError && (
                    <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs sm:text-sm font-medium text-rose-700">
                      {businessError}
                    </div>
                  )}

                  
                  {businessMessage && (
                    <div className="p-3.5 rounded-xl bg-green-50 border border-green-200 text-xs sm:text-sm font-medium text-green-700">
                      {businessMessage}
                    </div>
                  )}

                  
                  <button
                    type="submit"
                    disabled={savingBusiness}
                    className="w-full sm:w-auto px-6 py-3 rounded-xl bg-blue-600 text-white text-xs sm:text-sm font-semibold hover:bg-blue-700 active:bg-blue-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-xs shadow-blue-500/20 cursor-pointer"
                  >
                    {savingBusiness ? "Saving..." : "Save Business Information"}
                  </button>
                </form>
              </div>
            )}

            
            {activeTab === "notifications" && (
              <div className="bg-white border border-slate-200/80 rounded-2xl p-5 sm:p-6 shadow-xs">
                <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                  Notifications
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-1 mb-6">
                  Choose which notifications you receive.
                </p>

                
                <div className="flex items-center justify-between py-4 sm:py-5 border-b border-slate-100">
                  <div>
                    <h3 className="font-semibold text-slate-800 text-xs sm:text-sm">
                      Low Stock Alerts
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                      Notify me when products reach minimum stock.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={notifications.low_stock_alerts}
                    onChange={(event) =>
                      setNotifications({
                        ...notifications,
                        low_stock_alerts: event.target.checked,
                      })
                    }
                    className="w-5 h-5 accent-blue-600 cursor-pointer"
                  />
                </div>

                
                <div className="flex items-center justify-between py-4 sm:py-5 border-b border-slate-100">
                  <div>
                    <h3 className="font-semibold text-slate-800 text-xs sm:text-sm">
                      New Sales
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                      Notify me whenever a sale is completed.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={notifications.new_sale_alerts}
                    onChange={(event) =>
                      setNotifications({
                        ...notifications,
                        new_sale_alerts: event.target.checked,
                      })
                    }
                    className="w-5 h-5 accent-blue-600 cursor-pointer"
                  />
                </div>

                
                <div className="flex items-center justify-between py-4 sm:py-5 border-b border-slate-100">
                  <div>
                    <h3 className="font-semibold text-slate-800 text-xs sm:text-sm">
                      Inventory Updates
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                      Notify me when inventory changes.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={notifications.inventory_alerts}
                    onChange={(event) =>
                      setNotifications({
                        ...notifications,
                        inventory_alerts: event.target.checked,
                      })
                    }
                    className="w-5 h-5 accent-blue-600 cursor-pointer"
                  />
                </div>

                
                {notificationMessage && (
                  <div className="mt-5 p-3.5 rounded-xl bg-green-50 border border-green-200 text-xs sm:text-sm font-medium text-green-700">
                    {notificationMessage}
                  </div>
                )}

                
                <div className="mt-6">
                  <button
                    onClick={saveNotificationPreferences}
                    disabled={savingNotifications}
                    className="w-full sm:w-auto px-6 py-3 rounded-xl bg-blue-600 text-white text-xs sm:text-sm font-semibold hover:bg-blue-700 active:bg-blue-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-xs shadow-blue-500/20 cursor-pointer"
                  >
                    {savingNotifications
                      ? "Saving..."
                      : "Save Notification Preferences"}
                  </button>
                </div>
              </div>
            )}

            
            {activeTab === "security" && (
              <div className="bg-white border border-slate-200/80 rounded-2xl p-5 sm:p-6 shadow-xs">
                <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                  Security
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-1 mb-6">
                  Manage your account password and security.
                </p>

                <form onSubmit={handleChangePassword} className="space-y-5">
                  
                  <div>
                    <label className="block text-xs sm:text-sm font-semibold text-slate-700 mb-2">
                      Current Password
                    </label>
                    <input
                      type="password"
                      value={passwordData.old_password}
                      onChange={(event) =>
                        setPasswordData({
                          ...passwordData,
                          old_password: event.target.value,
                        })
                      }
                      required
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                    />
                  </div>

                  
                  <div>
                    <label className="block text-xs sm:text-sm font-semibold text-slate-700 mb-2">
                      New Password
                    </label>
                    <input
                      type="password"
                      value={passwordData.new_password1}
                      onChange={(event) =>
                        setPasswordData({
                          ...passwordData,
                          new_password1: event.target.value,
                        })
                      }
                      required
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                    />
                  </div>

                  
                  <div>
                    <label className="block text-xs sm:text-sm font-semibold text-slate-700 mb-2">
                      Confirm New Password
                    </label>
                    <input
                      type="password"
                      value={passwordData.new_password2}
                      onChange={(event) =>
                        setPasswordData({
                          ...passwordData,
                          new_password2: event.target.value,
                        })
                      }
                      required
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                    />
                  </div>

                  
                  {passwordError && (
                    <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs sm:text-sm font-medium text-rose-700">
                      {passwordError}
                    </div>
                  )}

                  
                  {passwordMessage && (
                    <div className="p-3.5 rounded-xl bg-green-50 border border-green-200 text-xs sm:text-sm font-medium text-green-700">
                      {passwordMessage}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={changingPassword}
                    className="w-full sm:w-auto px-6 py-3 rounded-xl bg-blue-600 text-white text-xs sm:text-sm font-semibold hover:bg-blue-700 active:bg-blue-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-xs shadow-blue-500/20 cursor-pointer"
                  >
                    {changingPassword
                      ? "Changing Password..."
                      : "Change Password"}
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Settings;
