import { useState } from "react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import {
  FaChartPie,
  FaBoxOpen,
  FaTags,
  FaTruck,
  FaUsers,
  FaCashRegister,
  FaWarehouse,
  FaChartBar,
  FaCog,
  FaSignOutAlt,
  FaBars,
  FaTimes,
  FaUserShield,
} from "react-icons/fa";

const menuItems = [
  { name: "Dashboard", icon: <FaChartPie />, path: "/dashboard" },
  { name: "Products", icon: <FaBoxOpen />, path: "/products" },
  { name: "Categories", icon: <FaTags />, path: "/categories" },
  { name: "Suppliers", icon: <FaTruck />, path: "/suppliers" },
  { name: "Customers", icon: <FaUsers />, path: "/customers" },
  { name: "Sales", icon: <FaCashRegister />, path: "/sales" },
  { name: "Inventory", icon: <FaWarehouse />, path: "/inventory" },
  { name: "Reports", icon: <FaChartBar />, path: "/reports" },
  { name: "Settings", icon: <FaCog />, path: "/settings" },
];

const Sidebar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { user, logout } = useAuth();

  const toggleSidebar = () => setIsOpen(!isOpen);

  return (
    <>
      <button
        onClick={toggleSidebar}
        aria-label="Toggle Navigation"
        className="lg:hidden fixed top-4 left-4 z-50 p-2.5 rounded-xl bg-slate-900 text-white shadow-lg hover:bg-slate-800 transition duration-150 focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        {isOpen ? (
          <FaTimes className="w-5 h-5" />
        ) : (
          <FaBars className="w-5 h-5" />
        )}
      </button>

      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="lg:hidden fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-40 transition-opacity duration-200"
        />
      )}

      <aside
        className={`fixed lg:static top-0 left-0 z-40 w-72 bg-slate-900 text-white h-screen flex flex-col justify-between shadow-2xl transition-transform duration-300 ease-in-out shrink-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="flex flex-col flex-1 min-h-0">
          <div className="p-6 border-b border-slate-800/80 flex items-center justify-between shrink-0">
            <div>
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-white shadow-md shadow-blue-500/20">
                  S
                </div>
                <h1 className="text-xl font-bold tracking-tight text-white">
                  Smart Inventory
                </h1>
              </div>
              <p className="text-xs font-medium text-slate-400 mt-1 pl-10">
                Sales Management
              </p>
            </div>
          </div>

          <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto custom-scrollbar">

            {user && ["owner", "system"].includes(user.role) && (
              <NavLink
                to="/admin"
                onClick={() => setIsOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 group relative ${
                    isActive
                      ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
                      : "text-slate-400 hover:text-slate-100 hover:bg-slate-800/60"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span
                      className={`text-base transition-transform duration-150 group-hover:scale-110 ${
                        isActive
                          ? "text-white"
                          : "text-slate-400 group-hover:text-blue-400"
                      }`}
                    >
                      <FaUserShield />
                    </span>
                    <span className="truncate">Admin Panel</span>
                    {isActive && (
                      <span className="absolute right-2.5 w-1.5 h-1.5 rounded-full bg-white shadow-sm" />
                    )}
                  </>
                )}
              </NavLink>
            )}

            {menuItems.map((item) => (
              <NavLink
                key={item.name}
                to={item.path}
                onClick={() => setIsOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 group relative ${
                    isActive
                      ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
                      : "text-slate-400 hover:text-slate-100 hover:bg-slate-800/60"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span
                      className={`text-base transition-transform duration-150 group-hover:scale-110 ${
                        isActive
                          ? "text-white"
                          : "text-slate-400 group-hover:text-blue-400"
                      }`}
                    >
                      {item.icon}
                    </span>
                    <span className="truncate">{item.name}</span>
                    {isActive && (
                      <span className="absolute right-2.5 w-1.5 h-1.5 rounded-full bg-white shadow-sm" />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="p-4 border-t border-slate-800/80 bg-slate-900/50 shrink-0">
          <button
            onClick={logout}
            className="w-full flex items-center justify-center gap-2.5 px-4 py-2.5 rounded-xl text-sm font-semibold text-rose-300 bg-rose-500/10 border border-rose-500/20 hover:bg-rose-600 hover:text-white hover:border-transparent active:bg-rose-700 transition duration-150 shadow-sm focus:outline-none focus:ring-2 focus:ring-rose-500/40"
          >
            <FaSignOutAlt className="text-base" />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
